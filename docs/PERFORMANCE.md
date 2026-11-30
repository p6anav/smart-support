# Performance, accessibility and SSR verification

## Executed checks

Current evidence is in [REMEDIATION_STATUS.md](REMEDIATION_STATUS.md). Backend build and all 13 DB-enabled tests pass. The canonical Angular runner passes all 21 tests, and the optimized production build passes with a 338.71 kB initial browser bundle (94.21 kB estimated transfer). Production SSR and the same-origin API proxy return the expected HTML/JSON; a real headless Edge browser passes all 24 workflow checks against localhost:4000 with no uncaught hydration errors.

The Windows sandbox's parent-directory restriction was resolved for verification through a temporary workspace drive mapping; tools/verify.ps1 reproduces it. The mapping is removed after execution. A limited computed-text scan has no remaining contrast findings; it is not a full accessibility certification.

**Lighthouse has not been executed. Performance and accessibility scores of 95+ remain targets, not measured results.** Tool installation is blocked by terminal network permissions. The normal-terminal Lighthouse command is documented in REMEDIATION_STATUS.md.

## Implementation measures

Lazy `loadComponent` routes keep feature code separate. OnPush components and Signals limit reactive work. Lists track stable IDs. Dashboard values derive from centralized ticket state. Mutations replace only the returned ticket and avoid redundant GET calls. Fetch-based HttpClient, SSR rendering, hydration and event replay are configured. An SSR-only transfer-cache origin map aligns internal API and browser URLs. Browser storage is deferred until after initial rendering. There are no heavy chart libraries, external font downloads, image dependencies, gradients or shadows. The system font stack makes rendering independent of third-party resources. Production bundle budgets are enforced by Angular.

## Accessibility implementation

Semantic headers/navigation/main/sections/tables; visible focus outlines; skip link; form labels and validation descriptions; aria-invalid on validated fields; status/priority text in addition to color; SVG decoration hidden from assistive technology; live loading/error/result states; chart values available as text or a data table; keyboard-scrollable ticket table; native modal dialog for focus containment and Escape behavior; reduced-motion support; responsive layouts and controls. These are implemented measures, not a WCAG conformance certification. Automated and assistive-technology audits remain necessary.

## Complete local verification

1. Start PostgreSQL, migrate, seed, then run `npm test`, including `RUN_DB_TESTS=1` for database CRUD/audit/cascade/concurrency checks.
2. Run `npm run build`; start backend and `npm run serve:ssr -w frontend` as described in README.
3. Request `http://localhost:4000/dashboard` with JavaScript disabled or `Invoke-WebRequest`; verify ticket data and headings exist in HTML. Repeat for a direct `/tickets/SUP-1001` URL.
4. Enable JavaScript; inspect console for hydration errors. Check network transfer-cache reuse and absence of duplicate initial GETs.
5. Create, edit, comment, reassign, change status and delete a ticket. Check all derived dashboard/list values and audit details. Confirm invalid data and API failure/retry behavior.
6. Test at widths 390, 768 and 1440 pixels; navigate using only keyboard and verify modal focus return. Check 200% zoom and a screen reader.
7. Run Chrome DevTools Lighthouse against the production SSR server (desktop and mobile). Save the actual HTML/JSON reports before recording scores here.

## Remaining improvements

Database-level filtering/pagination and aggregate endpoints for large datasets, cached read models only if measured necessary, pagination/virtualization for long activity histories, ETag/version-based editing conflicts, an injected clock for deliberate midnight refresh behavior, and measured bundle/web-vital optimization. No performance score, full SSR runtime result, or browser audit is fabricated.
