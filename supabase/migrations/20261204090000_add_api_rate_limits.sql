create table if not exists public.api_rate_limits (
  user_id uuid not null references auth.users(id) on delete cascade,
  bucket text not null,
  window_start timestamptz not null,
  count integer not null default 0 check (count >= 0),
  primary key (user_id, bucket, window_start)
);

alter table public.api_rate_limits enable row level security;

create index if not exists api_rate_limits_window_start_idx
  on public.api_rate_limits (window_start);

create or replace function public.consume_rate_limit(
  p_bucket text,
  p_limit integer,
  p_window_seconds integer
)
returns table(allowed boolean, retry_after_seconds integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_start timestamptz;
  v_count integer;
  v_now timestamptz := clock_timestamp();
begin
  if v_user_id is null or p_bucket is null or p_bucket = '' or char_length(p_bucket) > 64
     or p_limit < 1 or p_window_seconds < 1 or p_window_seconds > 86400 then
    raise exception 'Invalid rate limit request';
  end if;
  v_start := to_timestamp(floor(extract(epoch from v_now) / p_window_seconds) * p_window_seconds);
  -- occasional cleanup so old windows don't accumulate forever
  if random() < 0.01 then
    delete from public.api_rate_limits where window_start < v_now - interval '2 days';
  end if;
  insert into public.api_rate_limits(user_id, bucket, window_start, count)
    values (v_user_id, p_bucket, v_start, 1)
  on conflict (user_id, bucket, window_start)
    do update set count = public.api_rate_limits.count + 1
  returning count into v_count;
  return query select v_count <= p_limit,
    greatest(1, ceil(extract(epoch from (v_start + make_interval(secs => p_window_seconds) - v_now)))::integer);
end;
$$;

revoke all on function public.consume_rate_limit(text, integer, integer) from public;
revoke all on function public.consume_rate_limit(text, integer, integer) from anon;
grant execute on function public.consume_rate_limit(text, integer, integer) to authenticated;
revoke all on table public.api_rate_limits from anon, authenticated;
