# Thungatha — Architecture

**Document status:** Working architecture authority for review  
**Version:** 1.0  
**Last updated:** 21 November 2026

## 1. Purpose and architectural direction

Thungatha is one full-stack Next.js App Router application, in one repository and one deployment, using a **modular monolith**. Job Discovery, CV Studio, and Job Tracking are separate product experiences with direct routes, not separate applications or microservices.

The architecture must deliver the approved product specification and milestones without creating speculative layers or infrastructure. Prefer the current project's established conventions and extend them only when a real feature requires it.

### Architectural rules

1. AI is a first-class capability for contextual understanding, semantic comparison, and generated assistance in the owning product features; it is not restricted to optional extraction.
2. Application code—not the UI or model—owns identity, authorization, evidence validation, persistence, deterministic invariants, and state transitions.
3. Confirmed Profile data is authoritative; imported and AI-produced personal claims remain unconfirmed until reviewed.
4. Unknown data stays unknown; don't turn missing evidence into a negative conclusion.
5. User-owned reads and writes must use server-derived identity and enforce ownership.
6. External providers and AI models are replaceable adapters, not sources of authority.
7. Keep one deployable application. Do not add microservices, a mandatory queue, or a generic agent framework without an approved, evidenced need.
8. Preserve the approved milestone sequence. Architecture supports the plan; it does not redefine it.
9. Distinguish current files from planned structure. A folder in the target map is not evidence that the feature has already been implemented.

## 2. Runtime and deployment

- **Application:** Next.js App Router, React, strict TypeScript.
- **Hosting:** Vercel, using supported Next.js server rendering, Route Handlers, and server-side execution.
- **Authentication:** Clerk; resolve the authenticated identity on the server.
- **Database:** PostgreSQL through Supabase, with version-controlled SQL migrations.
- **Database access:** Supabase JavaScript client and SQL/migrations following the existing repository pattern. Do not introduce Prisma or Drizzle by default.
- **Validation:** Zod for untrusted requests and structured external/AI output, consistent with existing code.
- **UI:** Tailwind CSS v4, shadcn/ui patterns, and existing Base UI/shared controls. Reuse shared controls; do not add a dependency solely to imitate shadcn/ui. Component design values must come from shared tokens, not local overrides. Discuss and justify custom CSS before adding it; prefer Tailwind when it meets the requirement.
- **Source-file size:** Keep handwritten source files at 100 physical lines or fewer; warn at 80. Count blank/comment lines. Generated files, dependency lockfiles, and vendored code are excluded. Refactor by cohesive responsibility, never by compressing code.
- **Testing:** existing Vitest/React Testing Library and Playwright conventions, where present.
- **File storage:** Supabase Storage or another approved object-storage service when CV uploads/generated files are implemented. Do not depend on Vercel function local disk for durable files.
- **Local development:** Docker is optional, not a prerequisite.
- **Scheduled ingestion:** only add a Vercel-compatible scheduled invocation or another approved execution mechanism after source refresh needs, plan limits, and idempotency are defined.

Verify current platform limits and integration guidance before relying on function duration, scheduling, payload size, database connection, or provider quotas. Keep local, preview, and production secrets separate.

### Component discovery and ownership

Apply the repository's reuse-before-create rule to every new UI component:

1. Inspect the current feature's own components first and reuse or extend a suitable match.
2. If no suitable feature-owned component exists, inspect the global/shared component library.
3. Create a component only when neither level provides a suitable fit. Keep feature-specific components inside their owning feature; place genuinely cross-feature components in the global/shared library.
4. Never import another feature's private component directly. When a capability is needed by multiple features, evaluate whether it belongs in the shared layer rather than coupling features.
5. Do not force an unsuitable component into a new role. Briefly explain why existing candidates do not fit before adding a new one.

The purpose is to prevent avoidable duplication while preserving feature boundaries. Similar appearance alone does not make a component suitable for reuse.

## 3. System context and trust boundaries

```mermaid
flowchart TD
    User[Job seeker browser] --> Web[Next.js application on Vercel]
    Web --> Clerk[Clerk authentication]
    Web --> UseCases[Server-side application logic]
    UseCases --> DB[(Supabase PostgreSQL)]
    UseCases --> Storage[Object storage for CV files when introduced]
    UseCases --> Sources[Approved job-source adapters]
    Sources --> Providers[External job sources]
    UseCases --> AIAdapter[AI provider boundary]
    AIAdapter --> AIProviders[Ollama Local in development; Gemini and Groq when hosted]
```

Trust boundaries:

- Browser input, URL parameters, IDs, profile data, and requested state changes are untrusted.
- External job data and AI responses are untrusted until normalized and validated.
- Authentication establishes identity; it does not by itself authorize access to every record.
- Privileged database credentials and provider keys remain server-side.
- Logs must not contain secrets, raw CVs, full job descriptions, or unnecessary personal information.

## 4. Logical layers and dependency rules

The app can organize code by feature and responsibility inside the existing `src/` tree. Do not create a separate package/class/folder for every box in a diagram.

- **Route and presentation layer:** App Router pages/layouts, route handlers, and React components. Compose screens and handle user interaction.
- **Application/use-case layer:** coordinates use cases, validation, authorization, persistence, provider calls, and state transitions.
- **Domain rules:** deterministic invariants such as deduplication, evidence-reference validation, approved categorical result rules, CV version rules, and application status transitions. Domain logic should not depend on Next.js, Clerk SDKs, database clients, or AI SDKs.
- **AI use cases:** feature-owned orchestration for job-description understanding, semantic role-to-Profile comparison, transferable-skill interpretation, grounded explanations, and CV assistance. These use cases call provider-neutral AI contracts and return schema-validated proposals with source references.
- **Infrastructure:** SQL/repository functions, Clerk identity integration, storage, job-source adapters, and AI-provider adapters.
- **Shared cross-cutting utilities:** authentication helpers, response/error conventions, schemas, environment validation, and logging. Do not turn `src/lib` into a catch-all for feature business logic.

Dependency rules:

1. UI components do not query PostgreSQL directly.
2. Route handlers validate requests, resolve the authenticated actor, call application logic, and translate outcomes into responses. Keep substantial business logic out of route handlers.
3. User IDs must be derived from the authenticated server identity, not accepted from the browser as authority.
4. Provider SDK imports stay inside the relevant adapter or explicitly approved integration boundary.
5. Keep module dependencies directional and avoid circular dependencies.
6. Reuse existing code after inspection; do not rebuild working authentication/profile foundation code just to fit a theoretical structure.

## 5. Agreed repository structure

The agreed target is a **feature-based modular monolith**. Keep Next.js routes and HTTP Route Handlers under `src/app/`; group feature-specific UI, browser-side code, types, utilities, and server-side business logic under `src/thungatha-features/<descriptive-feature-name>/`. Use explicit names such as `job-discovery`, `authentication`, `user-profile`, `user-account`, `cv-studio`, and `job-tracking`. Job listings are catalogue/domain data owned by Job Discovery, not a separate top-level feature by default. Keep truly cross-feature UI under `src/components/` and shared infrastructure under `src/lib/` unless an evidenced reason supports a move. Do not create two shared infrastructure locations for the same responsibility.

The first feature-folder migration is applied on `dev`: discovery UI and job server modules live under `src/thungatha-features/job-discovery/`; authentication UI/server identity live under `src/thungatha-features/authentication/`; and profile UI/server persistence and validation live under `src/thungatha-features/user-profile/`. The `user-account`, `cv-studio`, and `job-tracking` feature roots now exist with README.md scaffolds only; their workflows are not implemented yet. App Router entry points remain in their existing folders so URLs are unchanged. Continue incrementally and verify each coherent move.

```text
thungatha/
├── README.md
├── AGENTS.md
├── IMPLEMENTATION-PLAN.md
├── DECISIONS.md
├── folder-structure.txt                # Agreed target map and migration notes
├── Project Documentation/
│   ├── PRODUCT-SPECIFICATION.md
│   ├── ARCHITECTURE.md
│   ├── FOLDER-NAMING-AND-API-ROUTE-MAP.md
│   └── PUBLIC-JOB-DISCOVERY-IMPLEMENTATION-PLAN.md
├── milestones/                         # Existing milestone records remain in place
├── public/
│   └── brand/
├── scripts/
├── src/
│   ├── app/                            # Next.js routes and HTTP endpoints
│   │   ├── (authentication)/
│   │   │   ├── sign-in/[[...sign-in]]/page.tsx  # URL remains /sign-in
│   │   │   └── sign-up/[[...sign-up]]/page.tsx  # URL remains /sign-up
│   │   ├── (job-discovery)/
│   │   │   ├── page.tsx                 # URL remains /
│   │   │   └── jobs/page.tsx            # URL remains /jobs
│   │   ├── (user-profile)/profile/page.tsx      # URL remains /profile
│   │   ├── (user-account)/account/page.tsx      # URL remains /account
│   │   ├── cv-studio/page.tsx           # URL remains /cv-studio
│   │   ├── (job-tracking)/applications/page.tsx # Current URL /applications; discrepancy remains open
│   │   ├── api/
│   │   │   ├── (job-listings)/jobs/     # Existing API URL remains /api/jobs
│   │   │   ├── (user-profile)/profile/  # Existing API URL remains /api/profile
│   │   │   └── (job-ingestion)/internal/jobs/ingest/
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── thungatha-features/              # Feature-owned implementation
│   │   ├── job-discovery/               # Current Job Discovery feature implementation
│   │   │   ├── ui/
│   │   │   │   ├── jobs-discovery.tsx
│   │   │   │   ├── jobs-discovery.css
│   │   │   │   ├── public-job-discovery.tsx
│   │   │   │   └── public-job-discovery.css
│   │   │   └── server/                  # Existing ingestion, providers, search, and schema modules
│   │   ├── authentication/
│   │   │   ├── ui/                      # Authentication pages, providers, and sign-out controls
│   │   │   └── server/                  # Server-side identity resolution
│   │   ├── user-profile/
│   │   │   ├── ui/                      # Profile form
│   │   │   └── server/                  # Profile persistence and validation
│   │   ├── user-account/
│   │   ├── cv-studio/
│   │   └── job-tracking/
│   ├── components/                     # Shared UI, layout, brand, theme
│   │   ├── layout/
│   │   ├── brand/
│   │   ├── theme/
│   │   └── ui/
│   ├── lib/                            # Cross-cutting helpers/infrastructure
│   │   ├── http/
│   │   ├── supabase/
│   │   └── theme.ts
│   ├── styles/
│   ├── theme/
│   └── proxy.ts
├── supabase/
│   └── migrations/
├── vitest.config.mts
├── playwright.config.ts
├── package.json
└── tsconfig.json
```

### Structure interpretation and migration constraints

- The tree is a **target map**, not an inventory of current files. The current repository tree is recorded in `../folder-structure.txt`; update that document when the actual tree changes. See `FOLDER-NAMING-AND-API-ROUTE-MAP.md` for the naming standard, verified endpoint inventory, URL-preserving route-group examples, and unresolved route discrepancy.
- Keep all existing routes, API paths, request/response shapes, authentication boundaries, and business behavior unchanged during structural-only changes. Because App Router folder names normally define URLs, use route groups such as `(user-profile)` around an existing `profile/` route when a clearer physical grouping is needed without changing `/profile`.
- Create the approved top-level feature roots early, even before implementation, and keep a concise README.md in each to record its ownership and planned responsibilities. Do not create empty ui/, server/, data/, or other implementation subfolders until code is ready.
  Keep tests under `tests/`, grouped by test type and feature. Use the `@/` alias for imports into source modules so moving a test does not depend on relative directory depth.
- Keep CSS with its owning feature when it is feature-specific. Shared design tokens and cross-feature styling remain in the existing shared styles/theme locations.
- Keep `src/app/api/**/route.ts` files as thin HTTP adapters over time; move business logic only when an isolated, tested extraction can preserve the endpoint contract.
- The `src/thungatha-features/job-discovery/` feature contains the shared discovery screen/controller used by both public `/` and authenticated `/jobs` entry points, plus job ingestion/provider/search/schema modules. Keep route/layout shells thin and share discovery UI, state, feed, filtering, pagination, selection, and detail logic; do not duplicate the feature into separate public and authenticated implementations or force it into one oversized component.
- Public discovery can browse/search/inspect jobs. User-owned saved/dismissed state, activity, and job tracking remain authenticated and server-authorized.
- Job Tracking is a private feature. CV Studio may have a public introduction/preview and authenticated authoring, but this is a product access rule, not a requirement to duplicate its implementation.
- The target uses the existing application stack: Next.js App Router, React, TypeScript, Clerk and Supabase, with the UI transition described by D-035. Do not add another UI framework or ORM as part of the folder migration.

## 6. File and folder guide

| Path                                           | Responsibility                                                                                                                         |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/`                                     | Next.js routes, page/layout composition and API Route Handlers                                                                         |
| `src/thungatha-features/job-discovery/`        | Current location for public and authenticated discovery UI and job server modules                                                      |
| `src/thungatha-features/job-discovery/client/` | Future browser-side API callers/hooks shared by both discovery experiences where behavior matches; create only when real code is moved |
| `src/thungatha-features/job-discovery/types/`  | Shared job and feed response types                                                                                                     |
| `src/thungatha-features/job-discovery/utils/`  | Shared pure helpers such as safe URL and display formatting                                                                            |
| `src/thungatha-features/job-discovery/server/` | Future home for extracted job use cases/data access when a tested refactor warrants it; do not create empty layers                     |
| `src/thungatha-features/cv-studio/`            | CV Studio feature code when M4 requires it                                                                                             |
| `src/thungatha-features/job-tracking/`         | Authenticated application lifecycle code when M5 requires it                                                                           |
| `src/components/ui/`                           | Generic buttons, modals, skeletons, toasts and other cross-feature primitives                                                          |
| `src/components/layout/`                       | Shared application shells and navigation                                                                                               |
| `src/lib/http/`, `src/lib/supabase/`           | Cross-cutting HTTP and Supabase infrastructure                                                                                         |
| `src/thungatha-features/authentication/`       | Authentication UI and server-side identity resolution                                                                                  |
| `supabase/migrations/`                         | Version-controlled database schema changes                                                                                             |
| `tests/end-to-end-tests/`                      | Playwright user journeys; configured through `playwright.config.ts`                                                                    |
| `tests/unit-tests/`                            | Isolated function, schema, provider, repository, and component tests                                                                   |
| `tests/integration-tests/`                     | API Route Handler tests for validation, authentication, ownership, and persistence                                                     |
| `tests/test-support/`                          | Shared Vitest setup and test-only mocks                                                                                                |

Feature-specific business rules must not drift into generic shared utilities. Avoid maintaining two competing locations for the same implementation.

## 7. Product module boundaries

| Module/experience | Owns                                                                                                                                                                                                       | Does not own                                                                |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Job Discovery     | Normalized job catalogue, source provenance, search/filter/detail, save/dismiss, availability status                                                                                                       | Application lifecycle, CV versions, candidate-specific matching in M1       |
| Profile           | Confirmed professional facts, import drafts, confirmation, profile history                                                                                                                                 | Silent AI-driven edits                                                      |
| Matching          | AI-assisted full-context job understanding, semantic candidate comparison, transferable-skill interpretation, evidence validation, Match/Relevant explanations, unavailable assessment state and freshness | Owning job listings or CV versions; identity, authorization, or persistence |
| CV Studio         | AI-assisted recommendations and tailoring, master CV and tailored versions, review, preview, comparison, export                                                                                            | Editing Profile silently; application status history                        |
| Job Tracking      | Actual application records, statuses/history, submitted-material reference, contacts, interviews, notes, follow-ups                                                                                        | Job-source catalogue ownership or CV authoring                              |
| Account           | User preferences and account-level settings defined in M6                                                                                                                                                  | Duplicating Clerk identity or feature data                                  |

Job Tracking links to the exact CV version or submitted-material snapshot used for an application. CV Studio remains the owner of CV versions. A user can record an externally sourced application in Job Tracking without first creating a Job Discovery catalogue record.

### Job-description retention and deletion boundaries

- Keep one canonical full job-description payload where practical; other features should reference it rather than persist redundant full copies.
- Rejected and Withdrawn Job Tracking applications trigger permanent deletion of the application-specific full-description snapshot and redundant copies. Preserve compact employer/job identity, application metadata, status history and tracking records.
- Job Discovery dismiss/unsave actions are per-user state changes and must never delete shared catalogue data.
- A source listing becoming closed, expired, removed or unavailable changes its lifecycle state; it does not by itself authorise immediate deletion. Transient provider failures never trigger cleanup.
- Purge bulky content from stale shared catalogue records only after a configured retention period and after checking that no active application, saved-user state or supported workflow still depends on it. Retain a compact catalogue identity and lifecycle history.
- Keep full descriptions out of logs, status events and duplicated analysis payloads. Preserve only the minimum evidence excerpts/references required for traceability.
- Cleanup must cover PostgreSQL content, Supabase Storage objects and application-managed caches where applicable; be idempotent, ownership-safe and retryable. Backup retention is separate.
- CV files and submitted-CV snapshots follow a separate policy and must not be deleted by job-description cleanup.


## 8. Data access, authentication, and ownership

- Resolve the authenticated user on the server through Clerk integration.
- Treat identity and record authorization as separate checks.
- Never accept a client-provided `userId` as proof of ownership.
- Apply ownership constraints to every user-owned read and write.
- Use Supabase/PostgreSQL Row Level Security where appropriate to the chosen connection and authorization pattern.
- Keep privileged credentials server-only. Never serialize them into client props or client bundles.
- Validate requests at runtime using Zod or the established project schema pattern.
- Keep migrations version-controlled and avoid untracked manual production schema changes.
- Test cross-user isolation and unauthorized access for each new user-owned resource.

The existing profile API/repository/migration provide a starting example. Inspect their implementation before copying the pattern to other features.

## 9. Job-source integrations

Each approved job source should sit behind a small server-side adapter with a normalized internal output. Source adapters should:

- preserve source-specific identifiers and original discovery/application URLs;
- validate and normalize provider responses;
- respect terms, attribution, quotas, and approved access methods;
- use bounded requests, timeouts, and explicit error handling;
- be safe to retry and idempotent where ingestion is repeated;
- avoid mass-marking listings unavailable because a provider temporarily failed;
- retain useful provenance and refresh history.

A source list found in research is not automatically approved. Confirm source-specific requirements during the appropriate M1 checkpoint. Do not add an unapproved source simply because it is technically convenient.

## 10. AI provider boundary

AI is integrated as a server-side application capability for concrete Thungatha workflows: job-fit analysis, CV improvement and career-related assistance. It must not become the authority for professional facts, authorization, persistence or state transitions.

### Provider/runtime roles

- **Ollama:** default local inference runtime and primary development/testing path. Use it for most local AI development and testing.
- **Qwen 3.5 4B:** initial local model candidate run through Ollama. Validate quality, structured-output reliability and local resource use.
- **Gemini:** intended hosted AI provider for supported career workflows.
- **Groq:** alternative hosted AI provider and optional fallback. Gemini and Groq may be used occasionally during development for comparison; once hosted, configure primary/fallback routing based on measured task quality, privacy, quotas, latency and cost.
- **Camber:** cloud coding agent for development assistance and data/scientific work, including PostgreSQL/crawler-result analysis and long-running experiments. It is not an inference provider or application runtime dependency; review tool interfaces and data handling before connecting project databases.

Keep hosted provider SDKs behind a small server-side interface. Configure one primary provider and optional fallback; do not call both for every request. Select models per task based on quality, structured-output reliability, latency, privacy and cost. Keep API keys out of client code.

### Data and safety boundary

- Send only the minimum profile/CV and vacancy context required for the user's requested task. Review provider terms and privacy/consent implications before sending personal data.
- Validate all structured responses against explicit runtime schemas using the existing Zod conventions.
- Treat AI output as untrusted suggestions. It cannot invent credentials or experience, silently overwrite confirmed Profile/CV facts, change application status, submit applications or take irreversible actions.
- Deterministic application code owns authorization, ownership checks, validation, matching calculations/rules, persistence, snapshots and state transitions.
- Apply bounded input/output sizes, timeouts and transient retries. Handle provider failure, malformed output and quota exhaustion without corrupting user data.
- Preserve the no-AI path for discovery, deterministic matching and user actions. AI being unavailable must not block unrelated core functionality.
- Do not build a generic agent framework for the MVP.

The confirmed product direction and tool roles are recorded in `DECISIONS.md` D-042. Exact model selection and production provider configuration remain subject to implementation and privacy/cost validation.
## 11. CV files and storage

When CV upload and export are implemented, use durable object storage approved for the project, such as Supabase Storage if suitable. Decide file type/size limits, access policies, signed URLs, retention, deletion, and privacy behaviour before release. Do not rely on the function's local filesystem for durable storage.

## 12. UI and navigation architecture

- `/` is the public landing page.
- `/jobs`, `/cv-studio`, and `/job-tracking` are the three primary authenticated experiences.
- `/profile` and `/account` are supporting areas.
- `/sign-in` and `/sign-up` provide authentication.
- Each primary experience must handle direct entry and missing prerequisites gracefully.
- Use the current shared theme and design tokens rather than creating feature-specific competing design systems.
- Keep only one dominant glow/high-emphasis action per screen, consistent with the supplied design direction.
- Follow D-035: use Tailwind CSS v4, shadcn/ui patterns, and existing Base UI/shared controls where suitable.
- Prefer accessible native controls or existing shared controls for interactions; use established primitives for dialogs, popovers, menus, tooltips and other complex interactions.
- Prefer Tailwind CSS v4 utilities for layout, spacing, flex/grid, responsive behavior and straightforward styling. Avoid standalone CSS for styles Tailwind can express clearly.
- Do not introduce CSS silently: explain why shared tokens, existing controls, and Tailwind CSS v4 are insufficient and obtain user agreement first. Keep approved standalone/scoped CSS minimal and reserve it for genuinely complex presentation or interactions that Tailwind cannot reasonably express. Consolidate selectors and avoid repeated override blocks.
- Components must not define local colors, typography, font sizes/families, shadows, radii, borders, or competing palettes. Use semantic theme classes and the shared `src/theme/tokens.json` / generated `src/styles/tokens.css` tokens for design-system values. Avoid arbitrary Tailwind color/typography values and inline styles for design decisions.
- Use the shared `src/theme/tokens.json` and generated `src/styles/tokens.css` as the source of truth for theme colors, surfaces, borders, text, accents, radii, and related design values. Do not add feature-specific competing palettes or edit generated token CSS by hand.
- Use `lucide-react` for icons; do not introduce another icon library without approval.
- When extracting shared UI, use Tailwind and shadcn/ui patterns. Remove old CSS only after confirming public and authenticated experiences retain their intended light/dark and responsive appearance.
- Inspect existing dashboard/auth-shell references before removal or migration.

## 13. Testing and operational visibility

For each checkpoint, select tests under `tests/` that prove the changed behaviour:

- unit tests for deterministic rules and state transitions;
- API/integration tests for validation, persistence, provider failures, and ownership;
- component tests for loading/empty/error/validation and accessible interactions;
- Playwright for critical end-to-end user journeys and responsive behaviour.

Before and after each meaningful coding change, check line counts for changed handwritten source files: warn at 80 lines and keep each at or below 100. Report exceptions and oversized legacy files; do not claim automated enforcement until a local/CI check is implemented and verified.

At release, run the available formatting, lint, type-check, test, build, browser, accessibility, privacy/security, and performance checks. Record actual results; never fabricate a passing check. Avoid adding telemetry that records raw CV content or unnecessary personal information.

## 14. How to change this architecture

Change the architecture when there is a demonstrated technical need, a product requirement that cannot be met with the current design, or an external constraint that invalidates an assumption.

Before making a structural change:

1. identify the requirement or evidence;
2. describe the alternatives and trade-offs;
3. identify effects on approved milestone scope and acceptance criteria;
4. update `DECISIONS.md` where appropriate;
5. obtain user approval before changing a locked scope or sequence.

Routine implementation details can evolve within these boundaries, but do not silently alter the approved roadmap or convert an open decision into a settled one.

## 15. Relationship to other documents

- `PRODUCT-SPECIFICATION.md` defines what the product must do and the user-facing rules.
- `IMPLEMENTATION-PLAN.md` defines the cross-milestone sequence, dependencies, progress, and overall acceptance.
- `../milestones/<folder>/<file>.md` defines detailed work, checkpoints, tests, evidence, and milestone acceptance.
- `DECISIONS.md` records rationale, status, and open decisions.
- `AGENTS.md` tells AI coding agents how to work safely and consistently.
- `README.md` explains setup, environment configuration, commands, and how to navigate project documentation.

When a conflict appears, identify it and ask for review instead of guessing. The feature-based folder structure and incremental Jobs migration approach are confirmed architecture decisions. Placing a target path in the map does not mean code has already moved there or that unresolved product/source-provider decisions are approved.
