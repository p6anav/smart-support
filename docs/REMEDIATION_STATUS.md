# Audit remediation status

Verified on 30 November 2026. All confirmed application defects from the audit have been corrected. The original findings remain in AUDIT_REPORT.md as a historical baseline; original machine-readable evidence is archived under `audit/baseline/`.

| Finding | Correction | Verification |
| --- | --- | --- |
| Concurrent creates returned 500 | Removed unnecessary interactive transaction around Prisma atomic nested creation. Comments/deletion also use single atomic database operations. Audited edits retain row locking with bounded transaction timeouts. | 13 backend tests pass, including DB integration/concurrent IDs; 26/26 independent API checks pass |
| Restored dropdowns disagreed with saved filters | Bound selects through Angular's form value accessor so asynchronously registered options retain the store value | Full browser reload/back-navigation checks and explicit displayed-value inspection pass |
| Failed status/assignment left misleading selections | Reset controls from the successfully persisted store after the request completes; form value accessors also synchronize initial values | Two new HTTP-failure regression tests pass; browser-injected 503 leaves Open/unassigned visibly and in PostgreSQL |
| Hidden mobile navigation received focus | Closed sidebar uses visibility:hidden at the mobile breakpoint; added close action, focus containment, Escape handling and aria-expanded/controls | Mobile Tab now reaches the visible menu button, with coordinates left 18/right 50; menu navigation passes |
| High-priority destination included Low/Medium | Added High & Critical filter supported by frontend and API | New filtering regression test passes; linked queue shows only High/Critical |
| Breadcrumb stale | Derived label from NavigationEnd through a readonly signal/computed value | Browser shows Overview on /dashboard |
| Public writable UI signals | Writable signals are private and public state readonly; components expose explicit event methods | Source review and complete Angular compilation/tests |
| Assignment audit exposed UUIDs | Timeline resolves previous/new members to names and presents readable field changes | Browser shows “Assigned from Unassigned to Priya Sharma” |
| Compressed source and leaky repository layer | Extracted component HTML/CSS, formatted source, moved Prisma mutations/row-lock transaction into repository | Production build passes; all source limits retained |
| Test environment failures | Added Angular package deduplication, inline Angular dependencies and isolated Vitest workers; preserve symlinks for workspace aliases | Canonical Angular CLI runner: 21/21 tests pass |
| Production verification missing | Built optimized browser/server bundles and exercised the Node SSR server on port 4000 | All five routes return 200 SSR HTML; proxy returns JSON; production browser workflow passes 24/24 |
| Hydration repeated initial requests | Browser API uses an absolute same-origin URL matching the server transfer-cache origin mapping | Production browser network evidence records cache reuse and no mutation-triggered GET refetches |

## Final executed verification

- Backend production TypeScript build: passed.
- Backend tests with `RUN_DB_TESTS=1`: **13 passed, zero failed/skipped**.
- Standard Angular CLI/Vitest runner: **21 passed across five files**. Includes three added high-priority and rejected-mutation regression cases.
- Angular production build: passed. Initial browser bundle **338.71 kB**, estimated transfer **94.21 kB**.
- Independent live API suite: **26 checks passed**.
- Real headless Edge browser against **production SSR at localhost:4000**: **24 checks passed**. Includes create/edit/delete, comments, assignment, status, AI failure/retry/apply, preserved filters, database reload, dashboard reactivity, modal controls, all routes and mobile layouts.
- Supplemental checks: restored select values correct; rejected controls revert; assignment names readable; breadcrumb correct; linked high-priority queue excludes Low/Medium; no unlabelled form fields; no contrast failures in the limited computed-text scan; hidden navigation no longer receives Tab focus.
- Test-created tickets removed; existing user/seed records preserved.

Latest raw evidence: `audit/api-results.json`, `audit/browser-results.json`, `audit/accessibility-results.json`, `audit/failure-ui-results.json`, `audit/browser-followup.json`, and `audit/production-results.json`.

## Reproduction

Normal terminal: `npm run build`, then `$env:RUN_DB_TESTS='1'; npm test` with PostgreSQL running. The managed Windows terminal cannot let esbuild enumerate the parent user directory; the working, reversible workaround is:

```powershell
powershell -ExecutionPolicy Bypass -File tools/verify.ps1 -Database
```

This creates a temporary drive mapping only for the workspace, preserves Node symlink identities, runs the real Angular runner/build, and removes the mapping in finally. It does not disable tests or type checking.

## Remaining external verification

**Lighthouse scores remain unmeasured.** No Lighthouse CLI is installed. An attempted development-tool download was rejected by the terminal's network permissions. No performance/accessibility score or full WCAG certification is claimed. To measure from a normal terminal with production SSR running:

```powershell
npx --yes lighthouse http://localhost:4000/dashboard --only-categories=performance,accessibility --output=html --output=json --output-path=docs/audit/lighthouse --chrome-flags="--headless"
```

The separate original assessment document is still absent; full comparison against that unavailable document remains impossible. Authentication, pagination and real model integration remain deliberately outside the supplied assessment scope.
