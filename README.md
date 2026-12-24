# easyTimer

easyTimer is a free, local-first facilitation timer for focused timeboxes and
multi-phase workshop Rundowns. The production application is available at
[easytimer.at](https://easytimer.at/). PWA v94 was deployed and technically
verified on 2026-12-21. The [Production release record](docs/RC-002_PRODUCTION_DEPLOYMENT.md#v94-production-release-closure--2026-12-21)
contains the deployment and live verification evidence and the scope of Owner checks.

> **Contributors and coding agents:** Before making any changes, read
> [`docs/BRIEFING.md`](docs/BRIEFING.md) and follow its collaboration,
> architecture, UX, testing and release rules. Consult the canonical product
> decisions, backlog and changelog as relevant. Verify the actual repository and
> deployment state before acting. Do not expand scope, commit, push or deploy
> without explicit owner approval.

## What it does

See the [changelog](CHANGELOG.md) for verified production releases and their development history.

<a id="st-001-session-planner"></a>

- Quick Timer with additive READY timeboxes, runtime adjustments, pause,
  overtime and durable recovery.
- Event Timer for independent events with manual or automatic multi-phase
  Rundowns.
- Event Editor and unified Event Template and Event library with direct
  launch, explicit lifecycle actions and individual JSON portability. The
  [Slice 3 Import UX](docs/IMPORT_EXPORT_EVOLUTION.md#slice-3--import-ux-implementation-checkpoint)
  adds shared import/preview/confirmation for Event Templates and all inactive
  Events. Independent technical and screenshot-based UX review is accepted;
  The [Slice 4 integration](docs/IMPORT_EXPORT_EVOLUTION.md#slice-4--export-ux--portability-integration-checkpoint)
  completes matching individual exports, including both suspended variants with
  continuation information, JSON labels and readable filenames. Complete-data
  export is internal only. Independent technical, screenshot-based UX and integrated
  portability evidence review is accepted on 2026-12-08. Corrective Staging v94 is
  technically verified, including original-profile offline usability and remaining
  live smoke; PWA-F001 is CLOSED. The Owner confirmed Staging v94 acceptance on
  2026-12-21 (import preview, export, own sample files, actual cross-device
  continuation of a suspended Event, unchanged source Event) and Import/Export
  Evolution is closed ([record](docs/IMPORT_EXPORT_EVOLUTION.md#owner-acceptance-and-package-closure--2026-12-21));
  v93 remains historically NOT accepted. [RC-002](docs/RC-002_PRODUCTION_DEPLOYMENT.md#final-live-verification--2026-12-08)
  owns candidate, delivery, preserved harness failures and final live evidence.
  [Final technical release review](docs/RC-002_PRODUCTION_DEPLOYMENT.md#final-technical-release-acceptance--2026-12-09)
  is accepted on 2026-12-09. Further Editor/Library enhancements are deferred
  under the [Editor Freeze](docs/backlog.md#editor-freeze-and-production-readiness-priority--2026-12-21).
  Accepted
  [Slices 05.1/05.2](docs/PACKAGE_05_LIBRARY_UX.md#status-and-authority) add shared
  Library Cards, lifecycle context actions and completed-Event individual JSON
  export; these changes are deployed and Owner-accepted on Staging v92.
  Ordinary first Event Save is
  atomic, and local recovery retains new/existing planned drafts and pending Save
  confirmations across reload. Slice 03.2 is accepted and committed on develop.
  Accepted Slice 03.3 adds a sticky Save / Save & Back / explicit
  discard bar and write-free Back to Library for clean drafts;
  see the [checkpoint](docs/PACKAGE_03_SAVE_AND_DRAFT_LIFECYCLE.md). **Package 03
  and IOS-001 are accepted and closed for staging** on PWA v90 `8a45cb3`.
  The Owner confirms actual iPhone keyboard/sticky restoration and desktop
  functional acceptance; no broader device scenarios are implied. All 41 live
  files and 43 cache entries match the accepted package; see the
  [execution record](docs/archive/implementation/IOS-001_V90_STAGING_ROLLOUT.md).
  Adding a phase currently collapses other expanded details while retaining data;
  [Package 08 must preserve those states](docs/backlog.md#package-08--preserve-existing-phase-disclosure-states-acceptance-criterion).
  Reserved v89 remains exact and does not contain the keyboard correction; its
  [runbook](docs/PACKAGE_03_RECOVERY_V89.md) remains binding. Historical unresolved
  observations remain open; the production planning-write safeguard was retired on
  2026-12-21 ([record](docs/PACKAGE_02_PLANNING_AND_START.md#retirement-of-the-planning-write-safeguard--2026-12-21)).
  Slice 04.1 is accepted after independent re-review: accessible Event
  Templates / Events tabs, welcoming empty states, independent lifecycle
  disclosures and a shared task-oriented draft Recovery area. Templates sort
  by localized A–Z; Events show newest-created first using verified authoritative
  insertion order. See [Package 04 decisions and local evidence](docs/PACKAGE_04_LIBRARY.md).
  R-001/R-002 are closed in accepted Slice 04.1 commit `d0b1f5c`.
  Slice 04.2 adds fixed-five independent Library pages and returns to a record's
  current page. Package 04 is independently accepted and locally verified across
  all four regular suites and focused checks, in accepted commit `7b1c47b`.
  The subsequent Owner-accepted v91 release `dbd2a454` is deployed to staging:
  workflow 46991806003 succeeded, all 41 live files and 43 cache entries match,
  and fresh-profile Home/Library/information initialization passes. The Owner
  subsequently reports 40/40 manual staging checks PASS, including physical iPhone
  and IOS-001 keyboard/sticky-action verification. Package 04 is closed for staging. See [acceptance and delivery status](docs/PACKAGE_04_LIBRARY.md)
  for navigation clarification, non-blocking mobile follow-ups, operational
  confirmation, the v91-only disposable-data backup waiver and verification limits.
  Subsequent [UX-021 corrections](docs/backlog.md#ux-021--mobile-editor-focus-visibility-and-ios-auto-zoom)
  for resource-creation focus and information-field font sizes are independently
  accepted and locally verified. The Owner's subsequent physical iPhone follow-up
  accepts the residual findings as non-blocking UX debt; neither issue is fully
  resolved. Package 04 remains accepted and IOS-001 closed. These findings are deferred
  as non-blocking UX debt.
  The unused [prepared v92](docs/backlog.md#staging-v92-preparation--2026-12-03)
  has been reused for the accepted cumulative Library release. The
  [verified Staging rollout](docs/RC-002_PRODUCTION_DEPLOYMENT.md#v92-staging-rollout-checkpoint--2026-12-04)
  records the deployed source separately from the later documentation-only HEAD,
  fresh release verification and confirmed Owner acceptance. Manual Staging dispatch
  is registered with required expected-SHA validation. Current release precautions
  follow the risk-based policy.
- Home describes each mode, links to Quick Timer, Event Timer and Event Editor,
  and offers an optional introduction. Stopwatch (elapsed time in tenths with a lap panel with lap and total times) is available
  in the unreleased PWA v100 candidate (SW-001).
- Responsive DE/EN interface with Light, Dark and System themes.
- Installable, offline-capable PWA with no mandatory account or backend.

The large clock remains the primary focus. Controls are contextual, existing
timer and Event identity is protected during navigation, and elapsed time is
derived from real deadlines rather than animation ticks.

## Local-first and privacy

Event Templates, independent events, preferences and recoverable runtime state
stay in the browser. The
production release does not include Google Drive synchronization, analytics or
mandatory sign-in. The development Library imports one native Event Template or
inactive Event at a time as an independent copy after explicit review. Current
exports cover the same individual variants, including both suspended states and
completed archives. ACTIVE Events and complete-data snapshots have no public
import/export path. Full backup restore is not yet
supported. The last Owner-accepted Staging is v94 (2026-12-21); v93 was deployed but
NOT accepted. The linked RC-002 checkpoint owns corrective v94 status. See the public
[privacy information](https://easytimer.at/privacy.html) for the released
application disclosure.

## Run locally

Serve `src/` through an HTTP server; ES modules and the service worker do not
work reliably from `file://` URLs. The repository's normal local entry is:

```powershell
node tools/app-sync/server.mjs
```

Open the URL printed by the server. Development-only Google experiments require
their explicit development gate and are not part of the production package.

Common verification commands are documented in
[`docs/BRIEFING.md`](docs/BRIEFING.md#testing-and-quality-gates). The production
package is created with:

```powershell
node tools/release/package.mjs
```

## Documentation

- [`docs/BRIEFING.md`](docs/BRIEFING.md) — authoritative developer handover,
  workflow, architecture and release rules.
- [`docs/TERMINOLOGY_MAPPING.md`](docs/TERMINOLOGY_MAPPING.md) — required
  contributor reference for DE/EN labels and their technical counterparts.
- [`docs/EASYTIMER_UX_KONZEPT_v2.md`](docs/EASYTIMER_UX_KONZEPT_v2.md) — detailed
  binding product and UX decisions.
- [`docs/backlog.md`](docs/backlog.md) — future work and unresolved decisions.
- [`CHANGELOG.md`](CHANGELOG.md) — verified releases and meaningful changes.

Historical investigations and implementation records are retained under
`docs/archive/`; they are evidence, not automatically current instructions.

## License and project status

easyTimer is a private, free and noncommercial hobby project by Roland B.
Seper. No license for reuse or redistribution is granted merely by the public
repository; contact the operator if clarification is needed.
