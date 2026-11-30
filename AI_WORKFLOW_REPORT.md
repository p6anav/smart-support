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

- `npm run build -w backend`: passed.
- `node node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js -p frontend/tsconfig.app.json`: passed.
- `node node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js -p frontend/tsconfig.spec.json`: passed, including strict template checks.
- Backend tests: **12 passing, 1 database integration test skipped** after the edit-default regression test was added. Covers validation, calendar rules, no default resets on partial edits, mock AI determinism/severity, resolution event counts, overdue exclusion, HTTP 422/404 behavior and a live HTTP AI response without requiring a database.
- Angular tests are written for loading, combined filtering, sorting, dashboard counts, immutable updates, status/activity synchronization, failed API requests, CRUD synchronization, persisted filters, AI loading/success/error/retry/stale/reset behavior, form validation, overdue edits, confirmed suggestions and submission. The Angular test runner could not execute because its esbuild stage was denied ancestor-directory access. These tests are not reported as passing.
- Full production Angular build: attempted, same esbuild directory-access restriction; not verified.
- Database integration test is executable using `RUN_DB_TESTS=1` and checks CRUD, status/assignment/comments, audit entries, concurrent ID creation and cascade deletion. Not executed because Docker Engine was not running in the session.
- Browser visual, hydration and Lighthouse measurements were not executed; no scores claimed.
- Three scoped Git commits (backend, frontend, documentation) were attempted. The managed workspace mounts `.git` read-only, so Git could not create `index.lock`. Files remain uncommitted; no successful commit history is claimed. Run the commands in README from a normal terminal to commit them.

## Rejected approaches and limitations

Did not implement an in-memory backend fallback that could disguise missing persistence. Did not add paid AI APIs, fabricated confidence values, authentication, global state libraries, heavy charts or additional services. Did not claim that type-checking alone establishes production readiness. See README and PERFORMANCE.md for environment setup, verification commands and scale/access-control limitations.
