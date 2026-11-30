# SupportDesk AI assessment audit

**Historical baseline:** remediation and current verification results are tracked in [REMEDIATION_STATUS.md](REMEDIATION_STATUS.md).

Audit date: 30 November 2026. Verdict: **core functionality works, but the project does not yet meet full production-quality acceptance.** No application fixes were made during this audit. Temporary API/browser test tickets were removed.

## Scope and evidence

The complete `master-prompt.md` and the user's six audit sections were checked. The separate original assessment document is not present in the workspace, so compliance with that missing document cannot be certified. The user's final code-quality bullet was truncated after “No d”.

Evidence includes source inspection, TypeScript/Angular compilation, executable tests, all twelve live API endpoints, direct PostgreSQL queries, and a real headless Microsoft Edge browser controlled through the Chrome DevTools Protocol. The API target was `http://127.0.0.1:3100/api`; the browser used `http://localhost:4200`.

The baseline database contained **5 users and 19 tickets: all 18 original seed tickets plus one existing user ticket, SUP-1023**. This is not a seed-count failure. The existing user ticket was preserved. The final audited count returned to 19.

Evidence files and reproducible audit scripts are in [audit](audit/). Browser screenshots: [desktop dashboard](audit/dashboard-desktop.png), [mobile dashboard](audit/dashboard-mobile.png), [ticket details](audit/ticket-details-desktop.png).

## Confirmed findings

### F1 High severity — concurrent creates fail with HTTP 500

Three simultaneous valid `POST /api/tickets` requests produced **500, 500, 201**. The existing optional database integration test independently failed with Prisma **P2028: Unable to start a transaction in the given time**. One subsequent isolated audit-ticket creation also transiently returned 500; retry succeeded.

The sequence prevents duplicate IDs among successful inserts, but concurrent request reliability fails acceptance. `TicketService.create` wraps an already atomic nested create in an interactive transaction using unconfigured transaction defaults. Investigate pool/transaction contention, remove unnecessary interactive wrappers where nested writes already provide atomicity, and configure bounded waiting/retry/error handling as appropriate. Do not treat ID uniqueness alone as successful concurrency handling.

Source: `backend/src/services/ticket.service.ts:31`, `backend/src/repositories/ticket.repository.ts:9`. Evidence: [API results](audit/baseline/api-results.json), failed existing database integration run observed in the terminal.

### F2 Medium severity — restored dropdowns disagree with applied filters

Set status In Progress and priority High, open details, then return to the list. Both the store and sessionStorage retain those values, but the rendered status and priority selects display their empty “All” options. Search text restores correctly. The same discrepancy occurs after a full browser reload. Filtering continues using the hidden stored values, misleading the user about why results are excluded.

Dynamic option creation and direct `[value]` binding need reliable control synchronization, such as properly bound form controls. This is a **presentation failure**, not loss of the saved store state.

Source: `frontend/src/app/features/tickets/ticket-list.page.html:4`. Evidence: [filter/store comparison](audit/baseline/accessibility-results.json), [reload follow-up](audit/baseline/browser-followup.json).

### F3 Medium severity — failed mutations leave misleading control values

Injected HTTP 503 responses for status/assignment operations. The database and store correctly remained Open/unassigned, but the status selector displayed In Progress and the assignee selector displayed the rejected user. The status badge still said Open. Error handling therefore protects data but leaves contradictory UI until the controls are reset or the page is reopened.

Source: `frontend/src/app/features/tickets/ticket-detail.page.ts:26` and its template controls. Evidence: [failure UI results](audit/baseline/failure-ui-results.json).

### F4 Medium severity — closed mobile sidebar receives invisible keyboard focus

At 390px, two Tab presses focused the SupportDesk brand link inside the closed sidebar. Its rectangle was **left -216px, right -17px**, completely outside the viewport. The sidebar is translated away rather than removed from keyboard interaction. The menu button also lacks aria-expanded.

Use an appropriate hidden/inert state or equivalent responsive focus management, expose expanded state, and verify focus restoration. This prevents a WCAG keyboard-accessibility pass.

Source: `frontend/src/app/layout/sidebar.component.css:1`, `sidebar.component.html:1`, `header.component.ts:6`. Evidence: [mobile focus coordinates](audit/baseline/accessibility-results.json).

### F5 Medium severity — high-priority queue link includes every priority

Dashboard “High-priority queue → View queue” clears filters and sorts by priority; it does not restrict the list. The browser showed Critical, High, Medium and Low tickets. The dashboard count and its three preview records are correct, but the linked destination does not represent the named queue.

Source: `frontend/src/app/features/dashboard/dashboard.page.ts:12`. Evidence: [queue contents](audit/baseline/browser-followup.json).

### F6 Low severity — breadcrumb does not react to route changes

On `/dashboard`, the breadcrumb remained “Tickets”. HeaderComponent reads Router.url directly in an OnPush template without subscribing to navigation state. The mismatch was visible in the desktop screenshot and repeated after navigation.

Source: `frontend/src/app/layout/header.component.ts:6`. Evidence: [breadcrumb result](audit/baseline/browser-followup.json).

### F7 Assessment gap — all writable signals are not private globally

TicketStore and AiAssistantService satisfy the private writable/read-only public requirement. Local component signals do not: examples include `menuOpen`, `query`, `deleting`, `applied`, and `initialized`, which are publicly accessible WritableSignals. If “all writable signals are private” applies literally across the application, this fails. There is no observed direct component mutation of ticket-store signals.

Source: `layout/app-shell.component.ts:10`, `layout/header.component.ts:9`, ticket feature component declarations.

### F8 Code quality and verification gaps

- Physical file limits pass, but CSS and HTML are heavily compressed. `styles.css` has a **6,749-character line**, dashboard CSS a **4,108-character line**, and several templates contain whole sections per line. This weakens readability and reviewability despite complying with literal line counts.
- Service code directly performs Prisma operations through transaction clients. Layers exist, but repository abstraction and dependency inversion are incomplete. Database filtering and sorting happen after loading all tickets and activities into memory.
- Assignment history shows raw UUIDs in JSON details rather than readable previous/new assignee names. The data is available, but the timeline exposes implementation details to agents.
- Existing documentation predates live database/browser verification and still says those checks were not executed. This report supersedes that verification status; the underlying documents were not rewritten during the audit.
- Git has **no commits** (`git log` reports the current branch has no commits), so meaningful commit-history acceptance fails.
- Production build, canonical Angular test execution, production SSR execution, Lighthouse and full WCAG conformance remain unverified. Reasons are documented below; they are not counted as passes.

## Functional requirements

| Requirement | Result | Evidence |
| --- | --- | --- |
| Total/status counts | PASS | Independently recalculated from live API records and compared with seven rendered browser KPI cards |
| High-priority count | PASS | High and Critical records counted; observed baseline 7 |
| Overdue tickets | PASS | UTC date-only comparison; finished tickets excluded; baseline 2 |
| Recently updated tickets | PASS | Compared actual updatedAt descending order with summary's five records |
| Status/priority distributions | PASS | API counts matched records; browser displayed the distributions |
| Monthly resolution summary | PASS | Six months checked against STATUS_CHANGE event timestamps; direct SQL agrees |
| Creation/resolution trends | PASS | Lightweight rendered chart and six-row text table; resolved workflow updated current month |
| Create/read/update/delete | PASS sequentially | Live endpoints and browser workflow; concurrency separately fails F1 |
| Assignment/unassignment/status/priority changes | PASS successful operations | Full responses, store/list/dashboard reactivity and audit events verified; failure presentation fails F3 |
| Five predefined categories | PASS | Seed coverage and individual API filter checks |
| Search title/ID | PASS | Case-insensitive API search and actual browser controls |
| Category/status/priority/assignee/date filters | PARTIAL | Combined filtering correct; restored select presentation fails F2 |
| Sorting createdAt/priority/status both directions | PASS | Live responses checked for actual monotonic ordering |
| Comments/conversation | PASS | API trims content, rejects blanks, updates timestamp; browser displays new comment |
| Status/assignment/edit timeline | PASS with usability issue | Previous/new data present; assignments expose UUIDs |
| AI analysis/resolution suggestions | PASS | Determinism/severity/category tests; real advisor displayed three solutions |
| AI loading/error/success/retry | PASS | Real browser 503 injection, disabled loading state, retry success; user explicitly applied suggestions |
| AI stale-response protection | PASS in executed service tests | Request-version tests and reset test passed in alternative AOT/Vitest execution |
| High-priority queue destination | FAIL | F5 |

## Angular requirements

| Requirement | Result | Evidence |
| --- | --- | --- |
| Angular 21+ | PASS | Installed @angular/core **21.2.26** |
| Standalone components | PASS | Angular 21 standalone defaults, component imports and actual lazy route rendering |
| Strict TypeScript/templates | PASS | strict options enabled; ngc compilation of app/specs succeeds |
| Root-provided TicketStore | PASS | @Injectable providedIn root and shared live state |
| Private writable domain/AI signals | PASS | All specified private signals present; public state asReadonly/computed |
| Every writable signal private application-wide | FAIL literal criterion | F7 |
| No duplicate ticket arrays in components | PASS | Components derive lists/ticket from the centralized store |
| Store-only domain mutations | PASS | UI calls store methods; HTTP lives in dedicated API services |
| Immutable updates after API success | PASS | map/filter/spread replacements; failed requests preserve stored records |
| Computed dashboard/filter/sort state | PASS | dashboardStats and filteredTickets computed; runtime reactivity observed |
| Filter persistence | PARTIAL | Store/sessionStorage survives navigation/reload, displayed select values fail F2 |
| Browser-safe sessionStorage | PASS | Access deferred with afterNextRender and guarded try/catch; dev SSR rendered without browser API crashes |
| API synchronization/no mutation refetch | PASS | Returned full records synchronize activities; only initial tickets/users GETs before reload |
| Loading/error/empty states | PARTIAL | Rendered/observed; failed detail controls are not reverted, F3 |
| Dedicated HTTP services | PASS | TicketApiService, UserApiService, AiAssistantService; withFetch configured |
| Reactive Forms/validation | PASS | Browser blank-submit rejection; form validation unit cases passed |
| Five lazy routes | PASS | loadComponent configured and all five direct paths rendered in real browser |
| OnPush | PASS | Production components declare it |
| @for with track | PASS | Template inspection; lists operate during browser mutations |
| SSR/hydration/event replay | PASS development, UNVERIFIED production | Raw HTML contains ticket content, ng-server-context, transfer state and hydration markers; browser logged no hydration exceptions |
| No duplicate initial browser requests | PASS scoped to browser | One tickets GET and one users GET observed; no additional GETs through the mutation/navigation workflow |
| SSR HTTP transfer-cache reuse | NOT ESTABLISHED | Server embeds GET responses, but browser still issued one GET for each resource; do not claim complete cache reuse |

## Backend endpoint checks

Every endpoint was called against the running API, not just imported or located in a route file.

| Endpoint | Observed result |
| --- | --- |
| GET /api/health | 200 JSON, PostgreSQL connected |
| GET /api/users | 200, five seeded users |
| GET /api/tickets | 200, full activities, filters/sorting exercised |
| GET /api/tickets/:id | 200 existing; 404 missing/deleted |
| POST /api/tickets | 201 valid sequentially; 422 invalid; concurrent valid requests fail F1 |
| PUT /api/tickets/:id | 200 with UPDATED/status/assignment audit events; 404 missing |
| DELETE /api/tickets/:id | 204 without body; 404 missing; activities cascade |
| PATCH /api/tickets/:id/status | 200 with prior/new status; 422 invalid enum |
| PATCH /api/tickets/:id/assignment | 200 for assignment/null; 422 nonexistent user |
| POST /api/tickets/:id/comments | 201 complete updated record; 422 whitespace-only |
| GET /api/dashboard/summary | 200; all counts/order/months independently verified |
| POST /api/ai/analyze | 200 deterministic mock result, categories/severity/three recommendations verified |

PostgreSQL **17.12** was queried directly. Tables, columns, migration completion, foreign keys, checks, enum types and cascade definition are real database objects. A new Prisma client read persisted edits. A real transaction inserted a valid ticket and then attempted an invalid activity FK; PostgreSQL returned **P2003** and the earlier insert rolled back, with row count unchanged. Successful deletion removed all activities.

The SQL schema exactly matches the checked-in initial migration. SQL seed generation shares the Prisma seed fixtures and was inspected; it was not reapplied to a fresh separate database during this audit. All 18 original seeded records and all enum/category coverage are present. Actual historical resolution events span June through November 2026.

Validation covers required fields, bounds, enums, UUIDs, impossible dates, past dates, reversed ranges and comments. Prisma calls and the explicit row-lock query are parameterized. An SQL-injection-shaped search remained ordinary text. UTC response timestamps and midnight date-only deadlines were observed. Central error handling returns JSON without stack traces. Local example database credentials are development defaults, not evidence of a leaked production secret; `.env` is ignored. Authentication was explicitly excluded and is not scored as a missing feature.

## End-to-end workflow evidence

The principal browser run used temporary ticket **SUP-1027**.

| Step | Result |
| --- | --- |
| 1 Create ticket | PASS, through Reactive Form |
| 2 Dashboard count increases | PASS, 19 → 20 |
| 3 Ticket appears in list | PASS |
| 4 Search ticket | PASS by title and ID |
| 5 Combined filters | PASS behavior |
| 6 Open details | PASS |
| 7 Set In Progress | PASS |
| 8 Assign user | PASS |
| 9 Add comment | PASS |
| 10 Verify timeline | PASS, creation/status/assignment/comment events |
| 11 Return to list | PASS |
| 12 Filters preserved | PARTIAL: stored state preserved, select presentation fails |
| 13 Updated status/assignee | PASS in matching rendered list row |
| 14 Dashboard updates | PASS without reload |
| 15 Edit ticket | PASS title/priority and UPDATED audit |
| 16 Resolve ticket | PASS |
| 17 Resolution statistics | PASS current-month increment |
| 18 Reload/persistence | PASS ticket/status/comment persistence; filter select presentation fails |
| 19 Delete temporary ticket | PASS, native modal/cancel/confirm checked |
| 20 Dashboard returns to baseline | PASS, 20 → 19 |

Before reload, browser network evidence shows only the initial **one GET /tickets and one GET /users** plus mutation requests. No mutation-triggered ticket/user GETs occurred. The main browser suite recorded **23 passing checks and one failed combined reload/filter presentation check**. Follow-up isolated that failure to the dropdown presentation, not database persistence. Auxiliary failure tests used another temporary ticket and removed it too.

## Design and accessibility

All eight requested tokens were read from computed CSS and matched exactly: **#F8FAFC, #FFFFFF, #CBD5E1, #0F172A, #0369A1, #B91C1C, #B45309, #15803D**. Computed inspection of rendered elements found **zero box shadows and zero gradients**. Cards/tables use structural borders. IDs/KPIs use tabular numerals. Status/priority display text and icons/dots; they are not color-only.

All form inputs inspected on the create page had labels or accessible names. Skip navigation received a visible solid focus outline. The native delete modal opened with focus inside; cancel preserved the ticket and confirmation deleted it. Chart data is available in a semantic table; distribution counts are textual. All five routes had no horizontal page overflow at **390px**. Dashboard widths **320, 768 and 1440px** were also checked. Mobile menu opening and navigation worked.

Accessibility acceptance is **PARTIAL**, due to F4's invisible focus and missing expanded state. A small computed text-contrast scan additionally found decorative slash separators below text contrast thresholds; determine whether they should be hidden from assistive technology rather than treating them as essential text. This limited scan is not an axe audit or WCAG certification. Screen-reader testing, complete contrast/control-state audits and full keyboard traversal remain unverified. No Lighthouse score was measured.

## Code quality and source limits

All checked production files meet the requested physical line limits. Largest backend source: **81 lines**. Store: **88**. AI service: **33**. Shell: **13**. Largest feature TypeScript file: **53**. The audit's independent scripts are outside production source.

Feature-based layout, standalone reusable components, model types, shared badges/table/dialog/chart, separated templates/styles, dedicated HTTP services and a root signal store are established. There are no NgRx/heavy chart/auth/queue/cache dependencies. No duplicated component ticket arrays were found. The main quality weaknesses are F8's compressed source and incomplete repository abstraction; line-count compliance alone is not maintainability.

## Build and test results

| Check | Result |
| --- | --- |
| Backend production TypeScript build | PASS |
| Angular strict compiler including specs/templates | PASS |
| Existing backend default suite | **12 passed, 1 DB integration skipped** |
| Existing backend suite with RUN_DB_TESTS=1 | **12 passed, 1 failed**, concurrent-create P2028 |
| Independent live API audit | **25 passed, 1 failed**, concurrency |
| Real browser main workflow | **23 passed, 1 failed**, restored filter controls |
| Postman health assertions | **2 passed**, exit 0 |
| npm run build frontend stage | BLOCKED: esbuild ancestor-directory access denied |
| npm test frontend stage | BLOCKED at the same esbuild stage |
| Alternative ngc-output Vitest execution | **9 passed; 9 TicketStore cases could not initialize TestBed** |
| Production SSR server | UNVERIFIED; dev SSR responses verified separately |
| Lighthouse performance/accessibility | NOT RUN; no score claimed |

The alternative Angular run executes the compiled existing AI/form/store specs without the blocked CLI bundle step. Four AI and five form cases passed. All nine TicketStore cases failed during test-environment setup (`Need to call TestBed.initTestEnvironment() first`), before their behavior assertions. This audit harness result is **not evidence of nine product defects or of a passing canonical Angular suite**. Re-run the standard runner in an unrestricted terminal and resolve remaining setup issues.

## Recommended order before assessment submission

1. Fix concurrent transaction handling and rerun three-or-more parallel creates; require all to succeed with distinct IDs and complete audits.
2. Synchronize restored dropdown values and restore controls after rejected mutations.
3. Remove closed mobile navigation from focus order and add proper menu expanded/focus state.
4. Make the breadcrumb reactive; make the high-priority destination actually filter that queue.
5. Run the canonical Angular tests and production build, then production SSR and a Lighthouse/accessibility audit. Establish reproducible results rather than substituting file presence or type-checks.
6. Reformat source for review, improve assignment-history display, refresh verification docs and create meaningful Git commits.
7. Supply the missing original assessment document for the remaining compliance comparison.
