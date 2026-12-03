# Security

Report suspected vulnerabilities privately to [sulemanshahzad.live@gmail.com](mailto:sulemanshahzad.live@gmail.com). Include a description, steps to reproduce, and any relevant impact. Please avoid publicly disclosing an issue until it has been reviewed and addressed.

Current security measures include:

- Supabase Auth with PKCE and row-level security on user-owned data.
- Server-side provider credentials, encrypted stored OAuth tokens, and least-scope GitHub/GitLab integrations.
- Per-user API rate limits persisted in Supabase for chat, search, and indexing.
- HTTP security headers including CSP and HSTS.
- Bounded chat request size, model history, repository indexing, and source content processing.
- Exclusion of common sensitive files from repository indexing.
