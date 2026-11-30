# AI-assisted development report

## Tools and prompts actually used

OpenAI Codex implemented this project using terminal commands, direct file patches, TypeScript/Angular compilers, and Node's executable test runner. The authoritative prompt was the user-provided [master-prompt.md](master-prompt.md), read in full. The user's subsequent direction was to proceed immediately, keep within limited time, and let them install dependencies manually after restricted network access blocked the agent terminal.

No subagents were used. No DeepSeek continuation or Codex usage-limit event occurred; neither is claimed. No paid AI or external language model is called by the application. Its dedicated AI service performs deterministic classification/summarization and returns `mock: true`.

## Development workflow

Created npm workspace manifests, implemented PostgreSQL/Prisma schema and migration plus relative seed fixtures, layered Express endpoints, then the centralized Angular signal store, dedicated API/AI services, lazy routes and shared UI. Built five screens and SSR configuration; added executable API/domain tests and Angular service/store/form specs. Reviewed mutation semantics, date behavior, concurrency, stale AI requests, browser storage, SSR API routing and test execution limitations. Generated equivalent SQL seed data from the same fixtures as the Prisma seed. Documentation distinguishes executed checks from pending environment checks.

## Review findings and corrections

- On the user's local startup, Angular SSR rejected localhost because `ng serve --host 0.0.0.0` only automatically allowed the bind hostname. Added explicit localhost/loopback host allowlists for the dev server and production build, retaining host validation. Also passed Angular's BootstrapContext through the server bootstrap for request-scoped platform initialization.

- Found that Zod 4 optional update fields with inner defaults could reset an omitted status/assignment/deadline. Removed defaults from the shared edit schema and added them only to create. Added a regression test asserting a title-only edit remains title-only.
- Added row locking inside update transactions so concurrent requests record accurate previous/new audit values.
- Found production browser `/api` requests needed a route to the backend. Added a bounded same-origin SSR proxy with a timeout and an explicit 502 response.
- Added an SSR transfer-cache origin map to reconcile internal backend URLs with incoming browser origin and avoid unnecessary hydration requests.
- Changed historical seed resolution timestamps to the first instant of the month, avoiding future events when seeding on the first day of a month.
- Removed an initially introduced remote font import and chart grid gradient to meet the no-gradient design requirement and avoid network-dependent builds.
- Backend tests initially used tsx, whose user-info lookup failed in this managed Windows runtime. Switched executable tests to TypeScript compilation plus Node's native test runner. Seed execution also uses compiled JavaScript.
- Tested esbuild preserveSymlinks as a workaround for restricted ancestor access; it did not resolve the environment denial and was removed.

## Architectural decisions

PostgreSQL sequence IDs are concurrency-safe. Audit events and mutations are transactional. UTC date-only semantics prevent timezone day shifts. Original overdue deadlines can remain on edits; replacements must be current/future dates. The store owns ticket data and computes all dashboard/filter results. HTTP responses synchronize activities without follow-up GETs. Store mutations have busy/error guards. Browser-only storage is delayed until after render; bad/unavailable storage is nonfatal. AI request versions reject stale results, and edits to the draft clear old suggestions. User choice is required to apply category/priority. Reusable OnPush standalone components use tracked Angular control flow.

## Validation record

The initial audit and its failures are preserved in docs/AUDIT_REPORT.md and docs/audit/baseline/. The subsequent remediation is recorded in docs/REMEDIATION_STATUS.md.

- Backend production build passes. All 13 backend tests pass with real PostgreSQL, including concurrent creates, audit mutations and cascade deletion.
- The standard Angular CLI/Vitest runner passes 21 tests across five files. Three new regression tests cover the combined high-priority filter and reverting rejected status/assignment controls.
- Strict Angular compilation and the optimized browser/server production build pass. The managed terminal's esbuild restriction was resolved using a temporary workspace drive mapping; Node symlink preservation and isolated, deduplicated Angular dependencies prevent duplicate framework instances during tests.
- The independent API audit passes 26 checks; the real Edge browser workflow passes 24 checks against the production SSR server. Evidence confirms all routes, persistence, no mutation refetches, AI failure/retry states, filter restoration, readable timeline entries, modal actions and responsive layout.
- Supplemental browser failure injection confirms that rejected status/assignment controls reset to the persisted values. Hidden mobile navigation no longer receives focus; the breadcrumb updates; the high-priority destination excludes Medium/Low.
- Lighthouse scores remain unmeasured: no installed CLI and terminal network permissions reject downloads. No score is fabricated. The second assessment document is unavailable.

## Rejected approaches and limitations

Did not implement an in-memory backend fallback that could disguise missing persistence. Did not add paid AI APIs, fabricated confidence values, authentication, global state libraries, heavy charts or additional services. Did not claim that type-checking alone establishes production readiness. See README and PERFORMANCE.md for environment setup, verification commands and scale/access-control limitations.
