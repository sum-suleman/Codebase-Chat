export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

interface RpcClient {
  rpc(name: string, args: Record<string, unknown>): PromiseLike<{
    data: unknown;
    error: unknown;
  }>;
}

export async function consumeRateLimit(
  client: RpcClient,
  bucket: string,
  limit: number,
  windowSeconds = 3600
): Promise<RateLimitResult> {
  const { data, error } = await client.rpc("consume_rate_limit", {
    p_bucket: bucket,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  if (error) throw new Error("Rate limit check failed.");
  const row = Array.isArray(data) ? data[0] : data;
  if (!row || typeof row !== "object") throw new Error("Rate limit check failed.");
  const result = row as Record<string, unknown>;
  if (typeof result.allowed !== "boolean") throw new Error("Rate limit check failed.");
  const retry = Number(result.retry_after_seconds);
  if (!Number.isFinite(retry)) throw new Error("Rate limit check failed.");
  return { allowed: result.allowed, retryAfterSeconds: Math.max(1, Math.ceil(retry)) };
}

export function configuredLimit(name: string, fallback: number): number {
  const value = Number(process.env[name]);
  return Number.isInteger(value) && value > 0 ? value : fallback;
}

export async function enforceRateLimit(
  client: RpcClient,
  bucket: string,
  limit: number
): Promise<RateLimitResult> {
  return consumeRateLimit(client, bucket, limit);
}
