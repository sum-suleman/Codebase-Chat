# Codebase Chat — Project Master Plan

## 1. Product Vision

Codebase Chat helps developers understand and explore software repositories by asking questions in natural language.

Users can connect authorized GitHub or GitLab repositories, explore their architecture, ask questions about their code, and receive evidence-based answers with file and line citations.

## 2. Project Status

- Project: Codebase Chat
- Development stage: Starting from zero
- Source control: Private GitLab repository
- GitLab namespace: sum-suleman
- Default branch: main
- Current milestone: Architecture approved — preparing application foundation.

## 3. MVP Scope

1. Application shell and landing page.
2. User authentication.
3. GitHub and GitLab repository integration.
4. Repository file fetching.
5. Background indexing.
6. File parsing and syntax-aware chunking.
7. Embeddings and vector storage.
8. Retrieval-augmented generation (RAG) chat.
9. Verifiable file and line citations.
10. Repository overview.
11. Saved repositories and chat history.

## APPROVED DECISIONS

All nine strategic decision areas are approved for the MVP. The detailed design is in `ARCHITECTURE.md`; implementation-level selections remain open as listed below.

1. **Product and account model — APPROVED.** Individual developer accounts only. Each user owns their repositories, indexing jobs and conversations. No team workspaces, invitations or organization billing in MVP. Design data ownership to allow future team support.
2. **Database and infrastructure — APPROVED.** Supabase PostgreSQL with pgvector in Mumbai (`ap-south-1`). Free plan for development; paid plan before production. Daily production backups and evaluate PITR. Verify actual latency and plan capabilities before production.
3. **Application hosting — APPROVED.** Vercel for the web application. A separate durable worker for repository indexing, using a persistent queue, retries, progress tracking and failure recovery. Worker host and queue technology remain implementation decisions.
4. **GitHub — APPROVED.** Dedicated GitHub App with minimum read-only repository Metadata and Contents permissions. Public and private repositories supported; organization repositories only when installation is authorized. No repository write permissions.
5. **GitLab — APPROVED.** GitLab.com only for MVP using OAuth 2.0 Authorization Code Flow with PKCE and narrow read-only repository scopes. Self-managed GitLab deferred. Supabase Auth remains separate for application authentication.
6. **AI providers and privacy — APPROVED.** Anthropic Claude API for answers. Benchmark OpenAI versus Voyage AI for embeddings; keep the embedding provider configurable. Customer repository content will not be used to train Codebase Chat's own models. Require explicit consent before private repository content is processed by external AI providers; send Claude only relevant retrieved chunks; exclude secrets and sensitive files; disclose and review provider retention policies before production.
7. **Repository storage and retention — APPROVED.** Persist extracted source text needed for indexing and exploration, chunks, embeddings, repository metadata and commit SHA. Do not retain original ZIP/archive files. Delete indexed repository data on disconnect/deletion; support conversation and account deletion. Publish reindexed versions atomically; remove superseded versions after a recovery period. Document backup retention separately from application-level deletion.
8. **MVP limits — APPROVED.** Maximum 5 active repositories/user; 5,000 files/repository; 1 MB/file; 100 MB eligible source/repository; one concurrent indexing job/user. Initial languages: JavaScript, TypeScript, HTML, CSS, Python, Java, Go, PHP, Ruby, C#, C, C++, Rust, SQL, JSON, YAML, TOML and Markdown. Exclude secrets, `.env` files, dependencies, binaries, generated code, build outputs and unnecessary lockfiles. AI request quotas are configurable; exact quotas await cost benchmarking.
9. **Browser, privacy and legal — APPROVED.** Current stable Chrome, Edge, Firefox and Safari; responsive interface; Internet Explorer unsupported. Before public launch establish Privacy Policy, Terms of Service, consent, subprocessor disclosure, retention/deletion, privacy request and security incident processes. Obtain appropriate legal review before commercial launch.

## OPEN IMPLEMENTATION DECISIONS

- Worker provider/host and queue technology.
- OpenAI versus Voyage AI embedding benchmark result and selected provider/model.
- Exact AI model IDs, embedding dimensions and model lifecycle policy.
- Daily AI request quota values after cost benchmarking.
- Precise retention/recovery periods, including conversation, operational-log, backup and superseded-index retention.
- Final production infrastructure configuration and costs; verify Mumbai latency and plan capabilities.
- Exact GitLab.com OAuth read-only scopes, file filtering/secret detection rules, parser versions and fallback behavior.
- Refresh frequency and monitoring/alerting choices.

These details do not override or reopen the approved strategic choices above.

## 4. Approved Technology Direction

- Frontend: Next.js, React and TypeScript; Tailwind CSS and shadcn/ui.
- Authentication/data: Supabase Auth and Supabase PostgreSQL with pgvector in Mumbai (`ap-south-1`).
- AI: Anthropic Claude API for answers; benchmark OpenAI and Voyage AI for embeddings, with a configurable provider.
- Repository integrations: dedicated GitHub App and GitLab.com OAuth 2.0 Authorization Code Flow with PKCE.
- Hosting: Vercel web application plus a separate durable indexing worker and persistent queue; worker/queue products remain open.

Select and verify current patched compatible package/model releases during implementation; strategic direction is approved, but no exact patch versions or model IDs are locked here.

## 5. Core Engineering Principles

- Answers must be grounded in retrieved repository evidence.
- Important claims must include verifiable file and line citations.
- Never pretend to know code that has not been retrieved.
- Respect repository permissions and provider rate limits.
- Protect credentials and secrets.
- Enforce authorization and database Row Level Security.
- Treat imported repository content as untrusted input.
- Never execute imported repository code.
- Preserve commit SHA and source line information.

## 6. Development Workflow

1. ChatGPT coordinates and guides development.
2. Cursor investigates architecture and handles technical implementation.
3. Claude assists with product design and UX.
4. Gemini assists with scoped code generation.
5. ChatGPT helps integrate, inspect, and verify changes.
6. The project owner reviews and approves important changes.

## 7. Milestones

- [x] Create local project folder.
- [x] Install and verify Git, Node.js, and npm.
- [x] Create private GitLab repository.
- [x] Connect local Git repository to GitLab.
- [x] Prepare technical architecture proposal.
- [x] Approve strategic technology direction.
- [ ] Verify exact package versions and compatibility at implementation start.
- [ ] Resolve implementation-level infrastructure decisions (worker host and queue technology).
- [ ] Establish application foundation.
- [ ] Implement MVP features.
- [ ] Test security and functionality.
- [ ] Deploy MVP.

## 8. Architecture Decisions

Architecture preparation and the nine strategic decision areas are approved; see `ARCHITECTURE.md`. Exact package-version verification and implementation-level infrastructure decisions remain pending.

Record future implementation decisions here as they are selected.

## 9. Current Next Step

Scaffold the approved Next.js application foundation first, as described in `ARCHITECTURE.md`. Do not wait for worker/queue selection, OAuth implementation details, database migrations, or AI provider implementation details before scaffolding. Verify exact package versions during foundation setup.
