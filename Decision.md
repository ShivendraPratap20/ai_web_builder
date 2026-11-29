# Decisions

Key choices behind **AI Website Builder**, what was deliberately cut or deferred, and what comes next.

---

## 1. Key Decisions

### Architecture

| Decision | Choice | Why |
|---|---|---|
| **How sites are produced** | Gemini generates a structured **blueprint** (JSON); a React **site renderer** turns it into a site | No per-business source code to generate, build, or deploy. Blueprints are easy to validate, store, version, and edit later. Output is predictable compared with free-form generated code. |
| **Where AI work runs** | Asynchronous **queued jobs**, not inside request handlers | Gemini calls over assets are slow and can fail. Queues keep the API responsive and make each stage independently runnable. |
| **Pipeline shape** | Three separate jobs: `ExtractProjectInformation` → `ConsolidateProjectData` → `GenerateWebsiteBlueprint` | Each stage has one responsibility, a clear input and output, and can be re-run on its own. Consolidation is a **separate chained job** rather than part of extraction. |
| **Human in the loop** | AI flags conflicts; the **user resolves them** before generation | Conflict priority rules were left open on purpose. Letting the user decide avoids silently choosing the wrong source of truth. |
| **Re-running extraction** | Updates the existing extracted-data row instead of inserting a new one | One extracted record per project keeps consolidation simple and avoids stale duplicates. |

### Technology Choices

| Technology | Why it was chosen |
|---|---|
| **React + TypeScript + Vite** | Component model fits both the multi-step form and the blueprint renderer, where each section type is a reusable component. TypeScript gives types for blueprint shapes. Vite gives fast dev feedback. |
| **Tailwind CSS** | Utility classes make it easy to map design-system tokens (colors, typography, spacing) from a blueprint onto components. |
| **Redux** | The multi-step form has shared state across steps, which suits a single predictable store (`websiteCreationSlice`). |
| **Yup (frontend) + matching backend validation** | Users get fast feedback in the browser, and the backend re-enforces the same rules because client-side validation is never trusted. |
| **TanStack Query + Axios** | Handles loading, error, caching, and refetching for server data (projects, conflicts, blueprints) without hand-written state. |
| **Laravel** | Provides routing, middleware, validation, Eloquent, queues, and migrations out of the box, which suits an API-first backend with background jobs. |
| **MySQL** | Relational data (users, projects, extracted data, blueprints) with clear relationships, keyed by project UUID. |
| **Redis + Laravel Queues** | Reliable, low-latency queue backend for long-running AI jobs. Also leaves room for named queues (e.g. `project-extraction`). |
| **Google Gemini** | Handles multimodal input (images, PDFs, documents) and structured output, which fits extracting data from business assets and generating a blueprint. |
| **Cloudinary** | Offloads file storage and delivery from the app server. File metadata and URLs are stored in the database, so projects can always find their assets. |
| **JWT auth** | Stateless auth signed on user identity, set in a cookie and recorded in `auth_table`. The middleware resolves the user for project lookups. |

### Data and Schema Choices

- **Project status as a state machine.** `project_status` uses the `App\Enums\ProjectStatus` enum (`FAILED`, `DRAFTED`, `EXTRACTING INFO`, `WAITING`, `MERGING`, `CONFLICTS` `GENERATING`, `SUCCESS`,). The DB enum column is built from the enum cases, so code and schema can't drift.
- **Extracted data lives in its own table** (`project_extracted_data_table`), keyed by project UUID, separate from the main `project` table.
- **Consolidation output is stored separately**, shaped as `{ finalData: {}, conflicts: [{}, ...] }`, and served through the project endpoint when the status is `CLARIFYING`.
- **Projects are tied to users** via `userName` and `userEmail` columns filled from the JWT middleware, so `getMyProjects` filters by the logged-in user.
- **Schema changes edit the original create-table migration** instead of adding new ones. This is acceptable while the project is in active development with no production data.
- **Incremental delivery.** The first version of `/api/websitePreference` only logged the data. Saving, uploads, and AI jobs were added step by step.

---

## 2. What Was Cut or Deferred

| Item | Status | Notes |
|---|---|---|
| **Drag-and-drop website UI editing** | Deferred | Users cannot yet edit generated sites visually. Today, changes mean regenerating. |
| **Retries for failed AI jobs** | Deferred | A failed job sets the project to `FAILED`. There is no automatic retry or backoff yet. |
| **Real-time communication and status updates** | Deferred | The client does not receive live progress. Users must refresh or poll to see project status changes. |

---

## 3. What's Next

1. **Drag-and-drop website editing.** Let users edit generated sites visually. The blueprint-driven design is the foundation: edits become blueprint changes, with no regeneration needed.
2. **Real-time communication.** Push project status updates (extracting, clarifying, generating, success) to the client instead of requiring refreshes.
3. **Hosting generated websites.** Serve published sites from project-specific URLs under the platform domain, rendered from stored blueprints.

---

## 4. Open Questions and Known Gaps

- **Conflict priority.** There is no automatic rule for which source wins (user form vs. extracted data). The user decides for now.
- **Generation endpoint.** `POST /api/project/generate/` (accepts `{ resolveConflicts: [...] }`) is the bridge from conflict resolution to blueprint generation. Confirm it is complete before relying on it.
- **Failure handling.** Until retries exist, decide how users should recover from a `FAILED` project (re-submit, re-run a stage, or contact support).
- **Blueprint validation.** Consider validating Gemini's output against a schema before storing or rendering it.