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
- Current milestone: Environment and repository setup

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

## 4. Proposed Technology Stack

These are proposed technologies, not finalized decisions:

- Frontend: Next.js, React, TypeScript
- Styling: Tailwind CSS and shadcn/ui
- Backend and database: Supabase and PostgreSQL
- Vector search: pgvector
- AI: Claude API
- Embeddings: OpenAI or Voyage
- Repository integrations: GitHub API and GitLab REST API
- Deployment: To be determined

Cursor must evaluate compatibility, current versions, architecture, security, and implementation complexity before finalizing this stack.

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
- [ ] Finalize technology stack.
- [ ] Establish application foundation.
- [ ] Implement MVP features.
- [ ] Test security and functionality.
- [ ] Deploy MVP.

## 8. Architecture Decisions

Architecture preparation is complete; see `ARCHITECTURE.md`. The proposal is awaiting project owner review. No stack or provider decisions are approved yet.

Record decisions here as they are approved.

## 9. Current Next Step

Project owner reviews `ARCHITECTURE.md` and answers the decision questions before application dependencies are installed.
