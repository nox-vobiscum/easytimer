# Changelog

This file records meaningful user-visible changes and verified production
releases. It follows a lightweight Keep a Changelog structure. Implementation,
commit, staging and production deployment are distinct events.

## Unreleased

## PWA v112 — 2027-01-02

- Production commit `2f4f901` (PR #27). The Product Owner accepted v112, including Nano-View; the live service worker reports v112.
- **PWA v112:** The disc shows real minutes. The full circle stands for 60 minutes, with 15, 30, 45 and 60 on the edge.
  - Every further hour is a ring around the disc. The outer ring runs down first and disappears, and the disc grows into its place. The last hour is the disc alone in full size.
  - Above three hours a thin blue-grey ring runs down all time beyond them.
  - This replaces the disc of v110 and v111, where the full circle stood for the whole timebox. It also applies to Nano-View and the Audience View. There is no setting for it.
  - Digits remain the default view.

## PWA v111 — 2026-12-31

- Production commit `439bee7` (PR #25). The Product Owner accepted v111 on Staging and confirmed it live.
- **PWA v111:** Nano-View offers "+1 min" while a Quick Timer runs, is paused or is over time. A click that meets the end of the timebox still counts.
  - **Audience View (PRES-001):** a separate window for the projector shows only the time, the current and the next phase and the progress. The button is directly left of the disc button. The laptop keeps all controls; information and notes are never sent to the window. It follows the laptop's language, colours and digits or disc, keeps the time when easyTimer is reloaded or closed on the laptop, and ends an Event with a calm "Event finished". It asks the browser to keep the screen awake.
  - **Signals (SIGNAL-001):** an optional coloured frame and an optional sound (singing bowl, two tones, wood; with volume) when a Quick Timer, a phase or an Event runs out by itself. Both are off by default and are set in the menu. Clicks never cause a signal, and missed signals are not repeated later.
  - The FAQ explains in German and English how to show the time on a projector, with the Audience View or with Nano-View, and how the signals work.

## PWA v110 — 2026-12-30

- Production commit `6fef931` (PR #23). The Product Owner accepted v110 on Staging; a Production screenshot from 2026-12-31 shows the disc view.
- **PWA v110:** Quick Timer and Event Timer can show the time as a red disc beside the digits. The new button sits directly left of Nano-View and also changes Nano-View; digits only remains the default. The choice is remembered in the browser.
  - The full circle is the whole timebox, not 60 minutes as on common workshop timers. The FAQ explains the difference in German and English.
  - Overtime grows as a pale striped area from the top until it equals the timebox. It is a hint, not an alarm.
  - Long Event and phase titles stay clear of the view buttons on narrow screens.

## PWA v109 — 2026-12-30

- **PWA v109:** Events with automatic transitions offer "Next Phase", also in Nano-View. It ends the current phase early and starts the next one at once; later phases still change automatically. From a paused phase the next one waits for Start, as in manual mode. The last phase still ends by itself.
  - A click that meets the end of a phase advances only once: Next has no effect in the first second of an automatically running phase.
  - The archive keeps the actual duration of a phase that was ended early.
  - Rollback limit: v108 and older reject stored Events in which an automatic phase was ended early. Roll forward instead.
- Production commit `bdd5903` (PR #21). The Product Owner accepted v109 on Staging and confirmed it live with the same imported automatic Rundown. [Staging run #52638577439](https://github.com/nox-vobiscum/easytimer/actions/runs/52638577439) and [Production run #52639002145](https://github.com/nox-vobiscum/easytimer/actions/runs/52639002145) passed.

## PWA v108 — 2026-12-29

- About, FAQ, Imprint and Privacy have shorter, plainer texts in German and English and the layout shared with NoxPoll and Planning Poker. The FAQ is grouped and opens answer by answer.
- One way back scrolls along on every information page and replaces the links above and below the text.
- The imprint is reduced to the disclosure that section 25 of the Austrian Media Act requires. The privacy page names the legal basis of every processing, the right to object and the transfer to the USA when somebody writes an email.
- The German menu entry is now "Über", as in the other Toolbox apps.
- Production commit `a5b6e2d` (PR #17). The Product Owner released v108 and confirmed it live. [Staging run #52610623311](https://github.com/nox-vobiscum/easytimer/actions/runs/52610623311) and [Production run #52613173618](https://github.com/nox-vobiscum/easytimer/actions/runs/52613173618) passed.

## PWA v107 — 2026-12-29

- **PWA v107:** A new tab or window always opens Home. The separate timer recovery screen is gone.
  - Home tiles show started timers of closed tabs and earlier visits: Running, Paused, Time is up, or the number of open timers. Open returns to the timer; with several Quick Timers it opens a list where each one can be opened or discarded.
  - A timer in use in another tab is announced without an action. Events that were only opened, never started, are not announced.
  - A reload keeps the current page, including the Event Editor while an event is active.
  - Quick Timers are removed 72 hours after their tab was last open; a running countdown counts from its expiry. Events are never removed automatically.
  - Starting another event while one is open asks first, then suspends the open event with its progress.
  - Damaged data, a device clock set back and events in the old format are explained in the affected tile and no longer block Home.
  - The easyTimer logo in the header leads Home, on the information pages too. It follows the same rules as Home in the menu and is inactive while an event is open in the timer.
- Contact address on the imprint and privacy pages is now `kontakt@rbsnet.at`.

- Production commit `fec49b3`. The Product Owner accepted v107 on Staging and confirmed it live; the release script saw the v107 worker on both hosts. [Staging run #52520700499](https://github.com/nox-vobiscum/easytimer/actions/runs/52520700499) and [Production run #52522386951](https://github.com/nox-vobiscum/easytimer/actions/runs/52522386951) passed.

## PWA v106 — 2026-12-29

- **PWA v106:** New icon family for Quick Timer, Event Timer, Stopwatch and Event Editor, built on the redrawn outline of the easyTimer stopwatch. Quick Timer and Stopwatch are now distinct; the Event Timer shows three ordered phases. The brand logo and favicon are unchanged.

- Production commit `cd54655`. Staging and Production checks verified the v106 worker and the icons on Home, in the menu and in the Event picker. [Staging run #52486112932](https://github.com/nox-vobiscum/easytimer/actions/runs/52486112932) and [Production run #52486537574](https://github.com/nox-vobiscum/easytimer/actions/runs/52486537574) passed.

## PWA v103 to v105 — 2026-12-28

- Production: v104 at `0022ec8` ([run #52385552553](https://github.com/nox-vobiscum/easytimer/actions/runs/52385552553)), v105 at `acdeea6`. The Product Owner confirmed v105 live and checked it on an iPhone. The small footer links are harder to tap there; accepted.
- **PWA v105:** Landing page top shared with the other Toolbox apps: larger claim and punchline at the top of Home, an accent-coloured dot after the wordmark, a wider header and a short explanation line above the mode tiles.

- **PWA v104:** The other Toolbox apps and the external credit links open in new tabs. Internal footer links stay in the current tab.

- **PWA v103:** Shared Toolbox footer for Home, Quick Timer, Stopwatch and the information pages. The running Event Timer keeps the footer hidden. The production package adds the NoxPoll and Planning Poker icons.

## PWA v102 — 2026-12-25

- The application menu uses shared Facilitator Toolbox section labels, including Mode. The shared menu settings shipped in v101.
- Production commit `ada1657`. [Staging #51687734310](https://github.com/nox-vobiscum/easytimer/actions/runs/51687734310) and [production #51688299582](https://github.com/nox-vobiscum/easytimer/actions/runs/51688299582) passed. Both live service workers matched the v102 file on `main`. On production, the desktop menu opened and its final information link was present.

## Stopwatch releases — 2026-12-23 to 2026-12-24

- **PWA v100 — Stopwatch lap panel layout and label corrections (SW-001, 2026-12-24), deployed to Staging and Production:**
  - **Columns:** Rundennummer | Rundenzeit | Gesamtzeit (EN: Lap number | Lap time | Total time). Lap time is the duration
    since the previous mark (since Start for lap 1); total time is the stopwatch reading at the mark. Values move with
    their headers; stored laps are unchanged.
  - **Desktop:** the panel is open by default, also before the first lap, with the empty state "Noch keine Rundenzeiten." /
    "No lap times yet.". While open, clock and controls are centred in the space left of the panel; after a manual collapse
    the reserved width is released and they are centred across the full view. The per-tab collapse preference is honoured
    and now also survives Reset.
  - **Narrow screens:** unchanged structure (panel below the controls, opens with the first lap, only the list scrolls); the
    longer headers and hour-long values fit at 320 px in both languages without horizontal scrolling.
- **PWA v99 — Stopwatch lap panel (SW-001 follow-up, 2026-12-23), deployed to Staging (workflow 112), superseded by v100:**
  - **Lap table:** laps appear newest first with the columns Lap, Total (the stopwatch reading when the lap was
    recorded) and Delta (time since the previous lap, or since Start for lap 1), to tenths. Both values are derived
    from the stored lap readings; the v98 storage format and saved measurements are unchanged.
  - **Lap panel:** on screens of 760 px and wider the laps sit in a right-hand side panel with an edge tab (like the
    Facilitator Panel); on narrow screens in a height-bounded panel below the controls where only the list scrolls.
    The first lap opens the panel without moving keyboard focus; it can be collapsed and reopened, and a collapsed
    panel stays collapsed when more laps arrive (per tab, reset by Reset). Clock and controls never move when the
    panel opens, closes or grows; on wide screens the clock column therefore permanently reserves the panel width.
  - Verified: lap panel browser test at 1280 and 320 px (before lap 1, after auto-open, after 30 laps), the full
    browser regression set, packaging, offline cold start and the v98-to-v99 upgrade with saved laps.
- **PWA v98 — Stopwatch MVP (SW-001, 2026-12-23), deployed to Staging and superseded by v100 in Production:**
  - **Stopwatch:** the former disabled Home tile and a new menu entry open a dedicated view with a large
    elapsed-time readout in tenths of a second. Start, Stop and Reset; while running, Start becomes Lap.
    Stop freezes the time and Start resumes the same measurement without the stopped interval. Reset
    returns to zero and clears all laps. Laps are a plain, numbered list (newest first) showing the
    duration since the previous lap, or since Start for the first lap. Stop never creates a lap.
  - **Continuity:** elapsed time derives from wall-clock timestamps, so background tabs and delayed rendering
    cause no drift. The running or stopped state and all laps survive reload, browser or PWA restart, and
    a second tab of the same browser profile continues the same measurement and follows changes live.
    Quick Timer and Event runs are neither read nor written; entering the stopwatch uses Home's existing
    guards and confirmation. Event runs and unresolved recovery still block it.
  - **Storage failures:** there is no lap limit. If a write fails (for example, quota exceeded), earlier saved
    laps stay intact, the new state is shown with a notice that it is not saved, and the next successful
    write stores it.
  - **Not included:** lap names, lap deletion, export, rankings, Fullscreen/Nano-View support and
    cross-browser or cross-device synchronization (recorded as follow-ups under SW-001).
  - **Verification:** see the SW-001 record in the [backlog](docs/backlog.md#sw-001--stopwatch-with-time-marks).
    Node suite 737/737, full browser regression 71 PASS, packaged-offline and PWA upgrade checks, and an
    upgrade of the PWA v97 artifact (rebuilt from `b704871`, the source pushed to Staging) to this candidate.
  - **Inventory:** 48 files (v97: 46, plus `stopwatch.mjs` and `stopwatch-view.mjs`), `inventory.json`
    SHA-256 `3676526371da5be59221c08316f68a2c608c1df9e795ea800eff2781e14e8cfa`.
## PWA v95 — 2026-12-22

- **Facilitator Panel and Nano-View release, subsequently superseded:**
  - **Facilitator Panel (Infos & Notizen):** for the active Event, a right-edge tab opens the
    prepared Event and Phase Information read-only, with safe new-tab resource links and a
    current-phase marker plus jump. It also offers editable Event and Phase Notes: Save, Discard,
    Delete, and Save & Close on collapse and Panel close. Suspend and Archive keep open drafts.
  - **Archive:** shows archived Phase Notes.
  - **Nano-View:** an always-on-top Document Picture-in-Picture window of the same timer with its
    essential controls, offered only where the browser supports it.
  - **Verification:** complete Node suite 721/721 (v94 baseline 711 + 10 new) and packaging pass.
    Owner run 4 of the headed Panel/Nano browser acceptance passed 25/25. The four browser regression
    suites completed without unexpected failures. The final pre-staging Owner run passed 14/14 (0 FAIL,
    0 WARN): genuine Production v94 artifact (43 files matching the accepted inventory) to v95 with a
    running native Event, saved Event and Phase Notes, one v95 cache afterwards and an offline cold start;
    native Nano View with the Quick Timer (Start, Pause, Resume, overtime, close/reopen).
  - **Observed transient mixed-version first navigation:** on the first load after deployment the
    v95 document and `app.js?v=95` ran together with `editor-workspace.mjs` still served from the v94
    cache, until the v95 service worker activated. In that run the Event stayed RUNNING, nothing was
    written and no exception occurred; afterwards only `easytimer-shell-v95` remained. This is verified
    only for this transition (header-less static server) and does not claim wider compatibility.
  - **Inventory:** 46 files, SHA-256 `d80b5222a95e0f287502b630561ece9ba384859b4dac855f764f80138170faed`.

## PWA v94 — 2026-12-21

- Production release SHA `2bf9ad7cfbdae89091684d2a2d08f9dd6e38bc8f`.
  [Production workflow 50821606113](https://github.com/nox-vobiscum/easytimer/actions/runs/50821606113)
  completed Node 20 packaging, inventory verification and FTPS deployment.
- Owner-executed live verification passed **50/50**, with `complete=true` and
  all **43** inventory files matched. [RC-002](docs/RC-002_PRODUCTION_DEPLOYMENT.md#v94-production-release-closure--2026-12-21) records Production
  closure and the scope of individual Owner post-promotion confirmation.
- The release delivers the native Schema-2 Event Editor and Library, individual
  Event Template and inactive Event JSON portability, and the PWA-F001
  service-worker correction.

### Development and Staging history

The following checkpoints describe work leading up to v94 and retain their
original verification and release scope.

- **Production Readiness focused verification (2026-12-21):** the Owner confirms that existing
  Production V1 Rundowns are dispensable (no migration, no deletion) and that personal Firefox and
  installed-iPhone PWA acceptance was required (granted later the same day, below). Real historical reader code shows only Staging
  v86/02.3a rejects the three incompatible planning forms; Production v67 has no native reader, so
  the planning-write blocker (PR-1) was **retired by Owner decision (2026-12-21)**; PR-2 is moot, no
  safeguard is implemented, and the compatible-reader requirement stays binding. The
  v94 artifact is deterministic (inventory `1cba7de4…`) and is the proposed compatible recovery
  artifact under stated conditions; v67 is no rollback target once native data exists. A real-browser
  v67 → candidate harness was corrected after independent review (non-zero exit codes, awaited file
  operations, real Runtime continuity and countdown progression, isolated disposable profiles) but still
  could not start Chrome in the sandbox (exit 2). The Owner's local run 1 passed the real v67 install,
  the v67 → v94 cache transition (byte-identical) and document freshness; its three failures were harness
  defects (corrected). **Run 2 passed 35/35** (full upgrade, ownership, offline, restart, rollback boundary
  and recovery drill with Runtime continuity), closing PR-3 and PR-4 within the verified scope. The Owner
  accepted Staging v94 on Firefox and the installed iPhone PWA (PR-8/PR-9 closed); non-blocking findings
  recorded: UX-021 (Chrome on iPhone does not focus the new phase's title) and final visual polish
  (event-level information versus phases). Node 20 packaging stays a mandatory fail-closed release gate,
  analysed statically only. [RC-002](docs/RC-002_PRODUCTION_DEPLOYMENT.md#production-readiness-preflight--2026-12-21)
  owns evidence, gates and Owner acceptance instructions. Documentation only; Production v67 remains NO-GO.

- **Staging v94 Owner acceptance, Import/Export Evolution closed, Editor Freeze and
  Production Readiness preflight (2026-12-21):** the Owner confirms acceptance of
  Staging v94 for import preview/return to Library, export with filenames and copy,
  compatibility with personal sample files, actual cross-device continuation of a
  suspended Event and the unchanged source Event; no other scenario is inferred and
  automated evidence is unchanged. Further Editor/Library enhancements (Slice 05.3,
  Package 06, responsive Editor, phase-detail/overlay refinements, final polish,
  non-blocking mobile debt) are deferred with all accepted requirements retained;
  functional defects, data-integrity safeguards and production blockers are
  excluded. A read-only [RC-002 preflight](docs/RC-002_PRODUCTION_DEPLOYMENT.md#production-readiness-preflight--2026-12-21)
  classifies the remaining Production gates and proposes the smallest safeguard
  package. Documentation only: no product, version, deployment or release change;
  Production v67 remains NO-GO.

- **v94 final technical release review accepted (2026-12-09):** zero findings;
  PWA-F001 is CLOSED and deployed Staging v94 is technically verified. The
  [RC-002 acceptance checkpoint](docs/RC-002_PRODUCTION_DEPLOYMENT.md#final-technical-release-acceptance--2026-12-09)
  owns review evidence and limits. Live verification remains dated December 8;
  evidence packaging and acceptance December 9. This five-document closure is
  published with `[skip ci]`; deployed release `fe9a825` / Staging run 48046897823
  remains unchanged. Owner interactive UX, own samples, physical-device portability
  and package closure remain pending; Production v67 remains NO-GO.

- **Corrective Staging v94 final live verification (2026-12-08):** original-profile
  ordinary offline reload, preserved Template/Info usability and remaining DE/EN
  desktop/mobile live smoke pass. PWA-F001 is **CLOSED**; Staging v94 is
  **technically verified**, with Owner acceptance pending. The
  [final RC-002 checkpoint](docs/RC-002_PRODUCTION_DEPLOYMENT.md#final-live-verification--2026-12-08)
  owns evidence, the additional proven Recovery-view harness correction and limits.
  Only five pending Markdown files change; no product change, publication or
  deployment. Own samples, physical-device portability and package closure remain
  pending; Production v67 remains NO-GO.

- **Historical corrective Staging v94 harness diagnosis (2026-12-08):** the installed
  Playwright's asynchronous wait prematurely completes. Corrected scratch polling
  confirms actual original-profile v94 activation, 45 exact cache responses,
  online startup and unchanged native data. Offline UI verification stops at a
  separate Home-only predicate after Library navigation; remaining live smoke is
  not run. PWA-F001 remains OPEN; v94 is not fully technically verified or accepted.
  The [RC-002 v94 checkpoint](docs/RC-002_PRODUCTION_DEPLOYMENT.md#focused-live-verification-harness-diagnosis--2026-12-08)
  owns the preserved rollout history, diagnosis and verification limits. No product
  change, publication or deployment in this step. Owner interactive UX, own samples,
  physical-device portability and package closure remain pending; Production v67
  remains NO-GO.

- **PWA-F001 technical correction accepted (2026-12-08):** explicit reload Requests
  prevent stale ordinary HTTP-cache responses from entering a new shell cache.
  A permanent warm-profile regression covers the original failure, normal upgrade,
  mixed-cache recovery, offline startup and native-data preservation. Independent
  review accepts the technical correction with zero findings; its completed
  `[skip ci]` acceptance checkpoint is `5f7a57b`. The subsequent separately
  authorized coordinated v94 release/recovery is recorded above. [RC-002](docs/RC-002_PRODUCTION_DEPLOYMENT.md#pwa-f001-correction-preparation--2026-12-08)
  owns cause, verification and limits. Deployed v93 is **NOT accepted**.

- **Integrated Import/Export Evolution v93 Staging rollout (2026-12-08):**
  all four independently accepted slices are remotely secured at `4dd03214`.
  The Owner authorizes their integrated Staging rollout with coordinated v92→v93
  asset/cache references and no additional functional changes. The
  [RC-002 v93 checkpoint](docs/RC-002_PRODUCTION_DEPLOYMENT.md#v93-integrated-importexport-staging-rollout--2026-12-08)
  owns successful local verification/publication/deployment and the blocking live
  upgrade failure PWA-F001. Owner interactive UX,
  own sample compatibility, actual physical-device portability acceptance and
  package closure remain open. Production remains v67 and NO-GO.

- **Import/Export Evolution Slice 4 (technically accepted, 2026-12-08):** both
  suspended Event variants offer read-only JSON export with visible continuation
  information. Individual exports use consistent DE/EN JSON labels and readable
  type/name filenames from current validated source data. Public complete-data
  export is removed; internal serialization remains intact. Automated offline
  portability uses actual public downloads/imports across isolated browser profiles,
  including regular suspended continuation. Independent technical, screenshot-based
  UX and integrated portability evidence review is accepted with no findings;
  Owner visual/interactive and actual physical-device portability acceptance
  and package closure remain pending; the later integrated v93 rollout GO is
  recorded above.
  [Implementation, verification history and limits](docs/IMPORT_EXPORT_EVOLUTION.md#slice-4--export-ux--portability-integration-checkpoint).

- **Import/Export Evolution Slice 3 (technically accepted, 2026-12-07):** shared
  content-validated import from both Library tabs opens the native picker directly,
  previews the final named Card/type/lifecycle/file with Info, explicitly confirms
  the accepted candidate and navigates to its persisted identity. Localized
  collision/failure/reconciliation feedback and temporary follow-up import preserve
  existing Writer/runtime/archive/Recovery safeguards. Regular Resume/Completion
  explains clock incompatibility in DE/EN without changing guards. The two import
  modules join packaging/offline precache without a version change. Complete-data
  export remains until Slice 4; no export redesign or deployment. Independent
  technical and screenshot-based UX review accepted with no findings; Owner
  visual/interactive and integrated portability acceptance remain pending.
  [Implementation, acceptance, verification history and limits](docs/IMPORT_EXPORT_EVOLUTION.md#slice-3--import-ux-implementation-checkpoint).

- **Import/Export Evolution Slice 2 (technically accepted, 2026-12-07):**
  shared internal, content-validated preparation for Event Templates and all four
  inactive Event variants, reusing accepted independent-copy and persistence
  operations. Import-only naming uses complete separate namespaces, exact canonical
  comparisons, highest-suffix numbering and Unicode-safe length accommodation.
  The proposed name/identity and aggregate revision remain fixed through explicit
  persistence and read-only reconciliation. Independent technical review and
  focused S2-F001 re-review are accepted; the newline suffix finding is closed
  with no remaining findings. The reviewer independently reproduced both naming
  failures and their correction; full checkout reproduction and complete test
  re-execution were not performed. Acceptance closure reruns no product tests
  and preserves the complete verification history and unresolved browser limits.
  No public UX or integrated portability acceptance, public import/export, ordinary
  naming, timer, archive, schema, version or deployment change.
  [Implementation, verification and limits](docs/IMPORT_EXPORT_EVOLUTION.md#slice-2--import-preparation--naming-implementation-checkpoint).

- **Import/Export Evolution Slice 1 (technically accepted, 2026-12-07):** internal
  independent native insertion for planned, both suspended and completed Events,
  with preserved content/history, fresh Event identity/local revisions and
  consistently rebound checkpoints. Shared Template/Event import transactions
  retain exclusive writing, revision conflicts, readback and read-only uncertainty
  reconciliation. Regular Resume, clock and immutable-archive safeguards remain
  unchanged. Independent review accepted the implementation/evidence with no
  findings; tests and full checkout reproduction were not independently repeated.
  Acceptance closure reruns no product tests and preserves unresolved browser
  observations and all documented verification limits. No Owner visual or
  integrated portability acceptance, public v92 capability, schema, timer, version
  or deployment change.
  [Implementation, verification and limits](docs/IMPORT_EXPORT_EVOLUTION.md#slice-1--functional-portability-implementation-checkpoint).

- **Release process accepted / Staging v92 delivered (2026-12-04):** Owner-approved risk-based release
  policy is consolidated in [RC-002](docs/RC-002_PRODUCTION_DEPLOYMENT.md), explicitly
  superseding blanket v92 operational confirmations. Manual Staging dispatch and
  a develop-only job guard are accepted and registered alongside unchanged push deployment.
  Required `expected_sha` from the existing GO is checked against workflow and
  checkout SHA before FTP; no extra Owner input round. Release-process F-001 is
  closed. The accepted cumulative state is deployed to Staging using unused
  prepared v92. Fresh Node/browser/offline/mock-sync gates, runner/local inventory,
  live assets/cache and representative Library smokes pass; the
  [rollout record](docs/RC-002_PRODUCTION_DEPLOYMENT.md#v92-staging-rollout-checkpoint--2026-12-04)
  owns exact SHAs, workflow and limits. Final documentation-only closure performs
  no additional deployment or version change. Owner Staging acceptance is
  **CONFIRMED**: Slices 05.1/05.2 and release-process simplification are closed.
  The acceptance update runs no additional regressions; prior verification limits
  remain unchanged. Production v67, safeguards and NO-GO remain unchanged.

- **EDITOR-001 Slice 05.2 (technically and visually accepted):** final focused
  visual corrections F-007–F-010 use vertical overflow dots, shared wide-header
  management placement, a duration/phase divider and tighter Library density. Library
  actions follow the approved lifecycle matrix, with a direct edit pencil for
  startable Event Templates, labeled primary/secondary actions and always-operable
  context menus. Active Events expose the localized informational Empty State;
  completed Events export their existing full individual JSON. Shared native
  popover positioning/dismissal preserves Info and visible confirmation focus
  return. No new lifecycle/data contracts, Import/Export redesign or layouts.
  F-007–F-010 closed; local acceptance commit `3479aa32`. Newly executed browser
  checks and prior regression evidence are distinguished in the acceptance record.
  That local acceptance checkpoint included no push, version change or deployment;
  subsequent Staging delivery is recorded above. [Acceptance and scope](docs/PACKAGE_05_LIBRARY_UX.md).

- **EDITOR-001 Slice 05.1 (technically and visually accepted):** shared
  Library Cards show accessible Rundown category icons, dominant names, planned
  duration and actual phase counts (including zero). A keyboard, pointer and
  touch accessible, explicitly toggled Info popover holds full names, identity,
  revision and existing provenance/Attempt/completion metadata. Responsive outline actions, neutral
  preparation hints and a stronger neutral active Event preserve every existing
  action and safeguard. Focused Owner corrections restore the agreed category
  symbols, moderately tighten Library density and remove hover/focus opening.
  Final scoped refinements correct native Info viewport positioning, add a localized
  short tooltip, place lifecycle counts beside labels and reuse the existing
  icon/label category popover for Rundown selection.
  Context actions and completed-Event export are accepted separately in 05.2;
  layout selection remains gated in 05.3. No data-contract or version change;
  acceptance commit `60aed03c`; subsequent Staging delivery is recorded above.
  All focused findings are closed. [Acceptance and verification limits](docs/PACKAGE_05_LIBRARY_UX.md#status-and-authority).

- **UX-021 physical iPhone follow-up (2026-12-03):** Owner accepts the residual
  findings as non-blocking UX debt with manageable native workarounds; neither
  issue is fully resolved. Retain the bounded corrections; further work is
  deferred. [Canonical findings and risk acceptance](docs/backlog.md#ux-021--mobile-editor-focus-visibility-and-ios-auto-zoom).
  Package 04 remains ACCEPTED and IOS-001 closed. These findings are not
  production release blockers; overall production remains NO-GO. Documentation
  only, without further diagnosis or regression runs. Owner-authorized publication
  includes accepted local ancestry with `[skip ci]`, without deployment; the
  then-current operational rollout gate is historical; the later
  [RC-002 policy](docs/RC-002_PRODUCTION_DEPLOYMENT.md) now applies.

- **UX-021 staging v92 preparation (2026-12-03):** accepted implementation
  `fd193da` is packaged locally with coordinated shell/asset generation v92 and
  matching version assertions. All 18 version-affected checks, eight script syntax
  checks and the 41-file/43-cache-URL artifact verification pass. No further
  behavior change or complete-suite rerun. [Preparation and operational gate](docs/backlog.md#staging-v92-preparation--2026-12-03).
  The original blanket confirmation gate is explicitly superseded by the later
  [RC-002 policy](docs/RC-002_PRODUCTION_DEPLOYMENT.md).
  Subsequent UX-021 residual-debt disposition and publication authority are
  recorded above. Reserved v89 and
  all prior evidence are unchanged; production remains NO-GO.

- **UX-021 (independently accepted, locally verified):** adding a resource uses
  synchronous native focus scrolling; resource removal retains its prior focus
  behavior. Event/Phase Information textareas and the category select use a
  `max(1rem, 16px)` font floor while preserving larger text and manual zoom.
  Focused Workspace, keyboard and responsive checks pass. Phase focus remains
  unchanged. Subsequent physical findings are accepted as residual UX debt,
  not claimed resolved. [Status and evidence](docs/backlog.md#ux-021--mobile-editor-focus-visibility-and-ios-auto-zoom).

- **Package 04 staging v91 delivery (2026-12-03):** Owner-accepted release
  `dbd2a454` is pushed to `develop`; workflow 46991806003 succeeded. All 41 live
  files and 43 fresh-profile cache entries match the accepted artifact; Home,
  Library and information initialization pass. Coordinated version references
  preserve accepted implementation and synchronization semantics; all 18
  version-affected checks passed during preparation. [Delivery status](docs/PACKAGE_04_LIBRARY.md)
  records fresh Owner operational confirmation and the v91-only disposable-data
  backup waiver. Subsequent Owner manual acceptance is 40/40 PASS, including
  physical iPhone and IOS-001 keyboard/sticky-action verification. Package 04 is
  closed for staging; two non-blocking mobile follow-ups are recorded under
  [UX-021](docs/backlog.md#ux-021--mobile-editor-focus-visibility-and-ios-auto-zoom),
  with subsequently accepted localized corrections recorded above. Exact reserved v89 remains unchanged;
  production NO-GO and still Unreleased.

- **EDITOR-001 Slice 04.2 (accepted, locally verified, unreleased):** show five
  entries per page with independent visit-local pages for Event Templates and
  each Event lifecycle. Reconcile pages after confirmed changes and resolve
  Editor/archive returns to the target's current sorted page, with accessible
  focus and read-failure retention. Shared Recovery and authoritative data
  contracts are preserved. [Behavior and local evidence](docs/PACKAGE_04_LIBRARY.md#pagination-and-current-snapshot-navigation--slice-042).
  All four regular suites and supplementary checks passed; Package 04's
  implementation verification gate is closed and its local checkpoint commit
  is Owner-authorized. Three browser readiness corrections preserve all semantic
  assertions. Bounded DEVENV-001 Header module URL parity and Account test
  precondition corrections are accepted; unrelated findings remain open.
  [Integrated acceptance record](docs/archive/implementation/EDITOR-001_PACKAGE_04_SLICE_04_2.md#integrated-verification-and-independent-acceptance--2026-12-02).
  The subsequent v91 staging rollout and Owner manual/iPhone acceptance are
  recorded above; production release gates remain outstanding.

- **EDITOR-001 Slice 04.1 (accepted, unreleased):** split the Library into
  visit-local Event Templates / Events tabs; add welcoming empty states,
  counted independent lifecycle disclosures and identity-aware Library returns.
  Templates use localized A–Z; Events use verified reverse insertion order
  per lifecycle for newest-created first. Shared Recovery now emphasizes named
  drafts and continuation, retaining pending/conflict/error distinctions,
  diagnostics, exports and all safety rules. Existing import/full export and
  regular record actions remain. [Decisions, contract and evidence](docs/PACKAGE_04_LIBRARY.md).
  Focused independent re-review is ACCEPTED; R-001/R-002 are closed with no
  blocking findings. The Owner authorizes the local checkpoint commit. Package 04
  staging and physical-device acceptance remain separate; no push, deployment,
  release preparation or version bump is authorized.

- **IOS-001 / Package 03 / PWA v90 (accepted and closed for staging):** address
  the iPhone Editor keyboard blocker reported on staging v88. Remove continuous
  viewport-driven padding/offset/height compensation and scroll corrections;
  use browser-native added-phase focus scrolling. With focused input and a
  reduced visual viewport, actions use document flow; dismissal restores the
  normal sticky bar. Safe-area padding, zoom, DE/EN and data/navigation contracts
  are retained. The v88 package reproduces repeated scroll requests in a focused
  feedback model; v90 settles without JS scrolling. That automated model alone
  does not establish actual iPhone acceptance. Reserved v89 is byte-identical and does not include this fix.
  Independent review passed with exact inventory and 11/11 boundary/packaging
  checks. Fresh Owner shutdown/FTP backup confirmation and a v90-only profile
  backup waiver satisfy operational prerequisites; see the
  [rollout checkpoint](docs/archive/implementation/IOS-001_V90_STAGING_ROLLOUT.md)
  and [focused evidence](docs/archive/implementation/IOS-001_V90_EDITOR_KEYBOARD.md).
  Release `8a45cb3` and staging run 46535906517 succeeded: 41 exact live files,
  43 exact cache entries and fresh-document initialization PASS. Owner accepts
  actual iPhone keyboard/sticky restoration and desktop functional Package 03.
  Other device scenarios are not inferred. Adding a phase collapses prior expanded
  details without data loss; preserving existing disclosure states is a deferred
  Package 08 acceptance criterion. Historical observations remain unresolved;
  production remains NO-GO. This documentation-only closure uses `[skip ci]`
  with no application/version/deployment changes.

- **Package 03 reserved recovery v89 (accepted, reserved):** a
  separately packaged compatible reader uses a distinct coordinated cache
  generation; actual v87/v88 and failed/incomplete v88 install/activation paths,
  fresh initialization and offline browser restarts verify exact cache and
  persisted bytes. The accepted v88 candidate is unchanged; its independent
  review passed with the aggregate CDP exception retained. See the
  [artifact identity and recovery runbook](docs/PACKAGE_03_RECOVERY_V89.md) and
  [focused evidence](docs/archive/implementation/EDITOR-001_PACKAGE_03_V89_RECOVERY_PREPARATION.md).
  Focused independent re-review accepted the exact v89 artifact and unchanged
  v88 candidate. The recovery archive and accepted evidence are preserved outside
  temporary storage. A coordinated v88 staging rollout is authorized subject to
  fresh cohort and current backup confirmation; see the
  [rollout checkpoint](docs/archive/implementation/EDITOR-001_PACKAGE_03_V88_STAGING_ROLLOUT.md).
  The Owner now confirms shutdown including iPhone and fulfilled FTP backup
  prerequisites; full profile backups are waived only for this v88 staging
  rollout because all existing browser data is disposable test data. No production
  safeguard, future rollout, v89 recovery authorization or real-device acceptance
  is waived. Those retained gates remain open; v89 has not been deployed.

- **Package 03 / PWA v88 (historical staging release; superseded by accepted v90):** coordinated
  shell/cache references and matching tests; 41-file package and real packaged
  v87→v88 update, true offline recovery, compatible-reader rollback and
  roll-forward are verified. Deployed v87 is not a complete `executionCreate`
  rollback reader. Staging authorization and the Owner's fresh shutdown/FTP
  confirmations with bounded profile-backup waiver are recorded above; the old
  situational exception does not apply. iPhone, mandatory production safeguard, operational
  rollback approval and the legacy recovery refresh observation stay open.
  Commit `e888a942f874a6168614bf4a66140cb676f555dd` is pushed to develop;
  [staging run 46527909157](https://github.com/nox-vobiscum/easytimer/actions/runs/46527909157)
  succeeded and all 41 live package files match. Initial fresh-profile Home/worker
  control passed, but the next reload probe timed out before post-reload and
  43-cache-byte checks; stop with no deployment retry or automatic recovery.
  The cause is undetermined and Owner acceptance remains pending.
  Aggregate CDP handoff exceptions are retained in the
  [release evidence](docs/archive/implementation/EDITOR-001_PACKAGE_03_V88_RELEASE_CANDIDATE.md).

- **EDITOR-001 / Package 03 Slice 03.3 (accepted, unreleased):**
  one sticky Editor action bar provides Save, Save & Back and explicit discard
  with DE/EN labels. Clean persisted drafts show disabled Save and a write-free
  Back to Library. Save & Back returns to the exact Library record only after
  confirmed Save and successful refresh. Restored tickets reconcile in the
  Editor without replaying navigation. Dirty host exits use the shared guard;
  pending states and unsafe recovery cleanup protect drafts. Mobile/theme
  verification is documented in the [review report](docs/archive/implementation/EDITOR-001_PACKAGE_03_SLICE_03_3.md);
  Independent review accepted the slice except for R-001/R-002; delayed Editor
  retarget now presents loading and ignores obsolete reads, including initial
  Workspace loading. Untouched new, dirty and clean persisted drafts have
  distinct DE/EN status with unchanged Save/confirmation semantics. Focused
  re-review passed: both findings are resolved, no new blocking findings remain.
  Finalized and pushed at PWA v87 on develop,
  `127065061163c764bc3fabc7e6d7ecfe8a52e750`, using `[skip ci]`, without
  deployment. Installed iPhone Safari and production gates remain open.

- **EDITOR-001 / Package 03 Slice 03.2 (accepted, unreleased):**
  the first ordinary PLANNED Event Save now persists the final edited plan in
  one atomic write. New and existing Event drafts, including raw invalid input
  and pending Save confirmations, recover after reload through local recovery.
  Save stays in the Editor and the next update retains the confirmed Event ID
  and revisions. Read-only Recheck never writes; direct launch still uses its
  two writes into READY. Legacy partial-creation recovery now confirms all
  retained raw edits under the existing Event binding before retiring the exact
  old checkpoint; failed or uncertain replacement preserves the original ticket.
  Focused independent re-review accepted R-001 as resolved and proportionate
  revalidation. Finalized and pushed to `develop` at
  `5fb202d40b28e779e55d5b0d55e61501c49393da` without deployment or
  version bump; `[skip ci]` suppressed automatic staging.

- Home now opens with “Timing is everything.” and “Apparently.” in both
  languages. The redundant line below the mode tiles was removed. The staging
  shell advances to PWA v86 at `ebb0039ddaa096ab968554d62fcedfc6a499d7d6`;
  [staging workflow](https://github.com/nox-vobiscum/easytimer/actions/runs/45396888619)
  succeeded. The owner reported that all four modes initially fit without
  scrolling on iPhone 15 Safari in DE/Dark. Browser gate and final acceptance
  remain open.

- **Package 01 — Event terminology and Home usability:** public DE/EN copy uses
  Event, Event Template, Event Timer and Event Editor. Home explains all four
  modes and includes an optional information disclosure. The FAQ explains
  Rundowns, reusable templates and prepared information versus occurrence notes.
  Start Event still prepares the countdown in READY. The local PWA shell is v85.
  Independent static review was positive. Browser stabilization and final
  Product Owner acceptance are pending.

- **EDITOR-001 / UX-001 native phase drag-and-drop:** the accepted framework-free
  dnd-kit interaction is integrated into the Schema-2 Editor with a dedicated
  six-dot handle, full-card feedback, neighboring-row displacement and the
  existing position chooser as its keyboard and precision fallback. A confirmed
  drop invokes the stable-ID draft reposition operation exactly once; cancel and
  unchanged drops remain mutation-free. The dependency is locally bundled,
  offline-cached and documented without changing Store, Runtime or Recovery.
  The unreleased shell advances to PWA v80 pending independent review.

- **BUG-002 native Session action installation:** confirmed Session actions now
  install their exact Store-authoritative result into the local Timer without a
  false same-binding conflict. NEXT, later-phase START, PAUSE, RESUME, COMPLETE
  and STOP_OVERTIME retain their Execution, Attempt, Run, revision and Active
  Lock contracts; arbitrary, stale, foreign and unconfirmed records remain
  rejected, and local installation failure never retries the write. The
  unreleased shell advances to PWA v79.

- **EDITOR-001 / UX-001 compact phase-row slice:** the native Editor keeps its
  title and duration inputs directly editable in both collapsed and expanded
  phase rows, moves category selection into a dedicated five-icon DE/EN popover,
  and reserves the final chevron exclusively for phase details. Category
  selection, disclosure and existing position controls remain draft-only until
  global Save, preserve keyboard focus and use responsive 44-pixel controls
  without a duplicate details selector. The inert drag affordance remains
  deferred to its feasibility slice. This slice advanced the shell to PWA v78.

- **EDITOR-001 / UX-001 phase repositioning slice:** every native phase now
  exposes its computed two-digit position as an accessible DE/EN button. Its
  compact selector lists every current phase by position and title, requires
  explicit Move, and leaves the draft unchanged on selection, Cancel or Escape.
  Direct and earlier/later moves share the existing stable-ID draft operation
  while preserving phase disclosures, unsaved fields, focus and scroll context;
  only the global Save can persist the result. The unreleased shell advances to
  PWA v77 without changing Store, Runtime, Recovery or lifecycle contracts.

- **EDITOR-001 / UX-002 public view isolation:** the existing `hidden`
  orchestration now reliably removes the Timer container from layout and
  keyboard interaction while Home, the Session Picker or the Session Editor is
  active. Focused computed-style coverage verifies isolated Home, Quick Timer,
  Picker, Editor and ACTIVE Session views across repeated navigation and desktop
  and narrow viewports. Timer, Runtime, Recovery, Store and navigation state are
  unchanged. The unreleased application shell advances consistently to PWA v76.

- **EDITOR-001 native Editor interaction fixes:** Workspace Back now uses the
  same dirty-draft and pending-mutation close guard as host navigation and
  restores the originating Home, Quick or Session view without changing Timer,
  Recovery or ownership state. Adding and removing resource rows preserves open
  phase disclosures and moves keyboard focus to the new or nearest surviving
  control. Explicit Save omits only completely empty resource placeholders from
  its isolated write snapshot; partially completed or unsupported links remain
  in the editable draft, receive localized field-level errors and are focused
  before any Store write. Failed and uncertain writes retain the caller's
  original draft and complete reconciliation ticket. The application shell
  advances consistently to unreleased PWA v75.

- **EDITOR-001 Landing Page scaffold (implemented, not deployed):** a fresh
  ordinary visit now opens a small DE/EN Home view with Quick Timer, Session
  Timer and Session Editor entry points plus a clearly disabled Stopwatch
  placeholder. Existing menu artwork and central styles are reused. Active
  Runtime and Recovery restoration continue to take precedence. Confirmed
  ACTIVE exits and confirmed terminal actions on SUSPENDED executions return to
  Home only after persistence and safe handoff; failed or uncertain writes keep
  their existing draft/ticket and reconciliation path. Quick Stop remains a
  Timebox reset. When the Editor was opened over a progressed independent Quick
  Timer, terminal SUSPENDED actions now require the existing departure
  confirmation before their irreversible write; rejection changes neither
  timer nor Execution. Information-page origin continuity includes Home, and the
  application shell advanced consistently to unreleased PWA v74; the Editor
  interaction fixes now supersede that checkpoint with v75.

- **EDITOR-001 first-START hotfix:** installing a confirmed native
  ACTIVE/READY-to-STARTED write now accepts its one valid `null`-to-first-Attempt
  identity transition. The App proves the complete target by replaying the
  existing pure Store transformation against the authoritative READY source;
  every other Attempt replacement remains rejected. Store revisions, Run
  identity, first-start baseline, Active Lock ownership and reload adoption are
  unchanged, and a blocked local handoff never repeats the persisted START.

- **EDITOR-001 coordinated public Schema-2 cutover (implemented, not deployed):**
  the native Workspace is now the single public Session Editor and its native
  aggregate is the single public Template/Execution library. The Picker groups
  Templates and PLANNED, ACTIVE, SUSPENDED and COMPLETED Executions; direct
  launch, activation, ownership-safe ACTIVE entry, checkpoint-preserving resume,
  Suspend, Retain Plan/reset, discard, completion and a minimal read-only archive
  reuse the existing Store Writer, Runtime Bridge, Active Lock and Timer/Session
  engine. Exact aggregate/entity/runtime/Attempt/Run identities guard every
  mutation. Confirmed records are installed before further timer actions;
  uncertain writes retain their original ticket for read-only reconciliation and
  are never retried or rebased. Unsaved Workspace drafts now guard closing and
  navigation. Old V1 Session Recovery is not resumed, converted or silently
  deleted: DE/EN confirmation is required before discard, and candidate discard
  preserves the current Quick Recovery. Single-Template import/export remains;
  a complete local-data export is explicitly labelled as not restorable. Public
  V1 Planner, V1 Template Store and V1 JSON modules leave the production graph.
  Packaging and cache references advanced together to unreleased PWA v73; the
  Landing Page shell now supersedes that checkpoint with v74. The
  Facilitator Panel, full restore, migration, merge and deployment remain out of
  scope; real-browser acceptance remains a mandatory open gate until Chromium
  can initialize successfully in the test environment.
  Targeted integration hardening keeps asynchronous Picker results scoped to the
  navigation that requested them, avoids rerendering the Workspace on unchanged
  language ticks, retains late Activation/Resume lock failures for source/target
  reconciliation, and prevents stale or same-revision-divergent Workspace reads
  from replacing a newer owned Runtime or rewinding its in-memory clock.

- **EDITOR-001 internal CSS consolidation:** native phase-field styles now live
  in the central application stylesheet; their declarations and UI behavior are
  unchanged. Tests use that stylesheet directly. The briefing records the file
  architecture convention, and CSS/App shell references advance together to
  unreleased PWA v72 at that checkpoint; the coordinated cutover supersedes it
  with v73.

- **BUG-001 follow-up:** Escape now cancels the document-modal Session Stop
  confirmation without invoking the global fullscreen or expanded-view exit.
  The active Session and fullscreen presentation remain unchanged; ordinary
  Escape outside the dialog retains its existing presentation-exit behavior.

### Added

- **EDITOR-001 internal native Editor Workspace:** one directly mountable,
  localized Schema-2 workspace now presents Templates and Executions by
  lifecycle, complete Template editing, independent PLANNED Execution creation
  and editing, prepared rundown/phase information, labeled resource links and
  single-Template JSON portability. It reuses the authoritative Store Writer,
  Planner, draft, launch and import services. Edits remain local until explicit
  Save; Cancel is write-free, stale revisions retain the complete draft, and
  uncertain writes expose read-only reconciliation without retry or duplicate
  creation. ACTIVE, SUSPENDED and COMPLETED entries remain informational. The
  module is mounted only by the internal browser harness: public navigation,
  the V1 Editor/Picker, Timer/Runtime ownership and lifecycle controls are
  unchanged. Central style additions advance the unreleased PWA shell to v72.

- **EDITOR-001 internal Template CRUD reconciliation and workspace read:**
  native Template Create, Update and Delete now retain their exact operation and
  complete Store source/target snapshots when write confirmation or a late lock
  acknowledgement is uncertain. Caller-held tickets reconcile confirmed,
  absent or divergent state read-only without retry, identity regeneration,
  merge or overwrite; create/update drafts remain available. The Planner service
  also exposes one validated, copy-isolated native aggregate snapshot containing
  Templates, Executions, lifecycle metadata and active runtime state for the
  upcoming workspace. No cache, V1 access, public UI, lifecycle controller or
  PWA change is included.

- **EDITOR-001 internal Workshop-Notizen persistence:** complete rundown and
  sparse stable-phase note snapshots can now be explicitly loaded, saved,
  updated and cleared on an existing ACTIVE or SUSPENDED native Execution.
  Exact revision and identity checks reject concurrent Timer, note,
  plan/information and lifecycle changes; failed drafts remain available and
  uncertain writes reconcile complete source/target records read-only without
  retry. Runtime/Clock, checkpoints, prepared plans, first-START history,
  outcomes, Templates and unrelated Executions remain unchanged. Existing
  Suspend and Completion caller snapshots remain compatible, while stale callers
  cannot replace a newer note save. This is distinct from prepared information
  and COMPLETED reflection and adds no public Facilitator Panel or autosave.

- **EDITOR-001 internal ACTIVE/SUSPENDED information correction:** prepared
  rundown information and stable-ID phase notes/resources can now be corrected
  on one existing native Execution through the locked Store writer. Exact
  revision, lifecycle, Attempt and Run preconditions protect concurrent Timer
  persistence; stale saves fail without merge or retry. Runtime/Clock,
  checkpoints, structure/timing, first-START baseline, outcomes, Workshop-
  Notizen, source Templates and unrelated records remain unchanged. Uncertain
  writes retain complete source/target snapshots for read-only reconciliation.
  This operation remains separate from Workshop-Notizen persistence and adds no
  public Editor or Facilitator Panel UI.

- **EDITOR-001 internal PLANNED editing:** an isolated Execution draft reuses the
  existing native planning-field/phase operations and explicitly saves its full
  current plan to the same PLANNED Execution through the locked Store writer.
  Aggregate and Execution revisions advance once; source Template, runtime
  revision, separate workshop notes and unrelated records remain unchanged.
  Uncertain writes return a caller-held source/target ticket for read-only
  reconciliation without retry. No public Editor or ACTIVE/SUSPENDED editing is
  included.

- **EDITOR-001 internal App handoff:** confirmed native suspend, retain-plan,
  discard and completion now have an application-side exit boundary. It guards
  local identities and navigation, detaches before releasing ownership, and
  restores ordinary Quick Timer recovery in a fresh context without deleting
  unrelated recoverable timers. Uncertain writes reconcile read-only; confirmed
  persistence with failed cleanup is distinct and never repeats the write.
  The boundary is browser-tested directly; no public lifecycle controls or native
  Editor/Library cutover are included. Unreleased shell references advance to v71.

- **EDITOR-001 internal completion and archive:** explicit archival completion
  captures final authoritative phase results, caller-supplied Workshop-Notizen
  and separate workshop overtime, retains the original baseline and final plan,
  and removes the matching runtime/checkpoint in one confirmed Store write.
  Started suspended executions archive without activation or suspended-time
  accrual. Existing archived history is protected at write time; only the single
  reflection and its permitted revisions may change. COMPLETED backups and
  individual exports now round-trip passively. Conduct and removal remain
  independent historical facts. No public completion/archive UI, local timer
  detachment, ownership release, archive deletion or cloning is included.

- **EDITOR-001 internal actual phase outcomes:** started native executions now
  require compact per-phase conducted/active-duration/overtime records. Native
  Store transitions sample the existing authoritative clock before manual phase
  changes and preserve engine-confirmed automatic catch-up, pauses and suspended
  checkpoints. Final workshop overtime stays separate from settled phase results.
  Read-only reload adoption exposes current derived results without writing;
  retain/discard clears the selected history. Incomplete previously started
  native development records are intentionally rejected without repair, overwrite
  or migration. Unstarted native records and released V1 data remain unchanged.
  No archive/COMPLETED support or public Editor cutover is included.

- **EDITOR-001 internal non-archiving lifecycle exits:** explicit retain-plan and
  discard operations now persist ACTIVE or SUSPENDED executions through the
  existing Store writer and Runtime Bridge. Retain keeps the same execution and
  latest configured plan as PLANNED while clearing attempt, checkpoint and
  Workshop-Notizen; discard removes only the selected execution. Matching ACTIVE
  runtime is removed atomically, while unrelated active runtime is preserved.
  Revisions and identity bindings are checked; uncertain writes are reconciled
  read-only without retry. No operation releases ownership, detaches the local
  timer or navigates. Public UI, archival and actual phase results remain pending.

- **EDITOR-001 internal native Template import:** a UI-neutral service strictly
  parses a single Schema-2 Template document into an isolated review candidate
  with a fresh Template ID and revision 1, retaining phase identities and all
  planning content. Explicit confirmation inserts once through the existing
  locked Store writer with the reviewed aggregate revision. Uncertain write
  acknowledgements retain full source/target snapshots and the stable candidate
  for read-only reconciliation; there is no automatic retry or overwrite.
  Existing Templates, Executions and ACTIVE runtime remain unchanged. Execution
  import and backup restore remain unsupported; the public V1 Editor is unchanged.

- **EDITOR-001 internal phase presentation:** a reusable native phase field group
  edits title, minute duration and category through the existing native draft
  operations, with expandable category details, DE/EN labels, host-supplied
  validation feedback and keyboard/focus behavior. Incomplete numeric input is
  retained without persistence. The field group is internal preparation only;
  its styles live in the central stylesheet. The public V1 Planner does not
  import the native component.

- **EDITOR-001 native draft editing foundation:** pure operations edit complete
  native Planner Service drafts, including categories, prepared information,
  phase notes and labeled resources, and insert/remove/reposition phases by
  stable identity. Each edit returns an isolated copy with unchanged Template
  identity and revision bases. Incomplete inputs remain in the draft; validation
  and persistence still occur only through an explicit existing Planner Service
  Save. This is unreleased internal preparation without public UI integration.

- **EDITOR-001 internal Planner separation:** the public V1 Planner delegates
  draft preparation/materialization and Save/Delete/import aggregate preparation
  to a pure V1-specific module. Existing storage snapshots, asynchronous guards,
  navigation, backup and launch behavior remain in the existing Planner. The
  new production dependency is allowlisted and precached with PWA v69 asset
  references. This is unreleased refactoring; no native Editor cutover is included.

- **EDITOR-001 internal foundation:** the native Schema-2 Editor Store can
  validate, persist and conflict-safely update templates, and create independent
  PLANNED executions from stored templates. A UI-neutral integration boundary
  now maps prepared Editor data into native Templates, exposes a validated
  copy-isolated library snapshot, and saves creation, edits or deletion through
  the existing lock-protected writer. A stateless Planner-facing service now
  prepares complete isolated native drafts, carries their optimistic revision
  bases through save/delete operations, refreshes confirmed library snapshots
  after writes and preserves rejected unsaved drafts for later UI feedback.
  A separate UI-neutral launch service can create one independent PLANNED
  Execution from a Template and activate an explicitly selected PLANNED
  Execution into a confirmed READY runtime through the existing Runtime Bridge.
  Planning success remains durable if activation fails; ambiguous planning or
  activation writes are reported as uncertain and are never retried implicitly.
  Activation does not create an Attempt or start the countdown.
  Deleting a Template leaves every independent
  Execution, historical source reference and ACTIVE runtime unchanged. The Runtime
  Bridge can also claim ownership and adopt a
  persisted ACTIVE runtime after a validated post-claim re-read, reconciling only
  the returned in-memory running view. These are unreleased internal capabilities
  only; no Editor UI integration, unified visible library or production recovery
  availability is included.
- **EDITOR-001 native portability foundation:** versioned Schema-2 JSON contracts
  can serialize and strictly parse complete Template/Execution backups and
  individual Template or Execution snapshots. ACTIVE exports require their
  matching validated runtime, while suspended checkpoints remain attached to
  their Execution. These passive documents grant no ownership and parsing never
  restores, activates or persists data. Public import/export UI, restore policy,
  COMPLETED support and V1 conversion are not included.

## PWA v67 — 2026-11-01

- Production release and implementation commit:
  `72b2d28435ebb6b6e77739c454add57a49eee0f7`
- Verified staging workflow run:
  [`41322924175`](https://github.com/nox-vobiscum/easytimer/actions/runs/41322924175)
- Verified production workflow run:
  [`41323065346`](https://github.com/nox-vobiscum/easytimer/actions/runs/41323065346)
- **Fullscreen Workshop Stop confirmation:** the regular Session Stop action now
  uses a document-modal confirmation that remains visible in Firefox and Chrome
  fullscreen. Cancel and Escape preserve the active Session and fullscreen;
  confirmation retains the existing workshop reset semantics.
- **Consistent Session launch wording:** the Rundown picker now uses
  `Session starten` / `Start Session`; it still prepares the selected Rundown in
  READY and never starts the countdown automatically.

## PWA v66 — 2026-11-01

- Production release commit: `33635ea44939187cc4e7be834fad0eb70fb4f6a1`
- Implementation commit: `00323c5bb6e56c4f4dad6fbb559150aced46fc12`
- Verified production workflow run: [`41317875158`](https://github.com/nox-vobiscum/easytimer/actions/runs/41317875158)

### Changed

- **UX-015A/B:** the Session Timer footer presents workshop remaining time and
  the upcoming phase as matching two-line label/value groups, with a borderless
  Next Phase control. The upper context distinguishes the subdued workshop
  name, prominent current phase and utility-label phase progress. Timing,
  progress and next-phase behavior remain unchanged.
- PWA v66 was verified on staging and production with the deterministic 24-file
  package and direct checks of the deployed service worker, styles and app
  module.

## PWA v65 — 2026-11-01

- Production release commit: `56e02b5bc989359b3e1e15f817ec1b3886a7667b`
- Implementation commit: `56e02b5bc989359b3e1e15f817ec1b3886a7667b`
- Verified production workflow run: [`41302013099`](https://github.com/nox-vobiscum/easytimer/actions/runs/41302013099)

### Changed

- **PLAN-002:** planned workshop totals in the Session Editor, Rundown library
  and import review use concise `h` and `min` labels instead of clock-style
  values. Calculations, stored durations and live countdown formatting remain
  unchanged.
- PWA v65 was verified on staging and production with the deterministic 24-file
  package and direct checks of the deployed service worker and Planner module.

## Repository maintenance — 2026-10-30

- **CI-001:** documentation-only pushes no longer trigger staging. The
  conservative path allowlist still covers application sources, release
  tooling, tests, workflows/actions, package metadata and Git attribute
  changes. The change was committed as `30cc98723eb7e041d7e3663f1673ecb9b25c8322`
  and published to `develop` and `main`.
- **DOC-001:** documentation consolidation was committed as
  `3069802633d44e8216f83fd8e546b9a7d1b6ff3a` and published to `develop` and
  `main`. It did not change the application, production artifact or PWA v62.

## PWA v64 — 2026-10-31

- Production release commit: `81882746101db90a426397d92a761c9f8b13512f`
- Implementation commit: `81882746101db90a426397d92a761c9f8b13512f`
- Verified production workflow run: [`41236581208`](https://github.com/nox-vobiscum/easytimer/actions/runs/41236581208)

### Changed

- **UX-019:** Start and Resume actions use a restrained sage-green accent,
  while the regular Stop action uses a muted coral-red accent. Pause, Restart,
  Stop overtime and unrelated actions retain their established styling.
- PWA v64 was verified on staging and production with the deterministic 24-file
  package and isolated browser smoke tests.

## PWA v63 — 2026-10-31

- Production release commit: `00eb4a462b02961b7caac8c73fdffaea0ca9db04`
- Implementation commit: `00eb4a462b02961b7caac8c73fdffaea0ca9db04`
- Verified production workflow run: `41069275190`

### Changed

- **PLAN-001:** The Session Editor can insert a new phase immediately before a
  selected existing phase while retaining append behavior, stable phase
  identities and draft-only editing.

## PWA v62 — 2026-10-30

- Production release commit: `62531d9012f9c72d5a7b905a18ffac47f8b1bd18`
- Implementation commit: `62531d9012f9c72d5a7b905a18ffac47f8b1bd18`
- Verified production workflow run: `41030036312`

### Changed

- **UX-011:** Selecting an already active Quick Timer or Session Timer is
  view-only navigation and preserves the existing timer or Session identity.
- Existing unsaved Session Editor changes remain protected by the established
  discard guard.
- Genuine destructive Session departure or Rundown replacement retains explicit
  confirmation; an untouched phase-1 READY Session keeps the approved
  confirmation-free replacement behavior.
- PWA v62 was verified on staging and production with the 24-file package,
  isolated browser smoke tests and no unexpected external requests.

Detailed record:
[`docs/archive/implementation/UX-011_SAFE_SESSION_NAVIGATION.md`](docs/archive/implementation/UX-011_SAFE_SESSION_NAVIGATION.md).

## PWA v61 — 2026-10-30

- Production release commit: `4cf2c374a574c04ad0ba8938060820575f06553c`
- Implementation commit: `4cf2c374a574c04ad0ba8938060820575f06553c`
- Verified production workflow run: `40972161369`

### Changed

- **UX-018:** A genuinely new Quick Timer starts at `00:00`.
- READY duration buttons are additive; repeated and mixed selections accumulate.
- Shift + click or Shift + keyboard activation subtracts and clamps at zero.
- The READY reset control restores `00:00`; Start remains disabled at zero.
- Existing saved and recovered Quick Timer durations remain unchanged.
- Running, paused and overtime adjustment semantics from UX-016 remain intact.

Detailed record:
[`docs/archive/implementation/UX-018_CONTEXTUAL_TIMEBOX_CONTROLS.md`](docs/archive/implementation/UX-018_CONTEXTUAL_TIMEBOX_CONTROLS.md).

## PWA v60 — 2026-10-29

- Production release commit: `e9fd4b8506008cb5dcac883d3a805902dd2c03ee`
- Public information implementation: `4d1397570de06797175521656a39c1d1969d4a22`
- Production packaging implementation: `5aed4e2cb42d46f33970f53afdc044c08e4f088d`
- Manual production workflow implementation: `368ce319ee9ed31fe314e0d8b6f10b32dd5c8b3d`
- Verified production workflow run: `40950551257`

### Added

- First verified public easyTimer production baseline at
  [easytimer.at](https://easytimer.at/).
- Static About, FAQ, Imprint and Privacy pages with shared application header,
  DE/EN content, theme support and protected return-to-origin navigation.
- Deterministic 24-file production package, checksum inventory and genuine
  offline cold-start regression.
- Separate automatic staging deployment from `develop` and guarded manual
  production deployment from `main`, with dedicated environments and strict
  FTPS credentials.
- The production baseline includes Direct Session Launch (UX-012), Session
  Editor hierarchy (UX-013), durable Quick and Session recovery (REL-001A/B),
  refresh-safe navigation (UX-014), and clamped Shift-subtraction (UX-016).

### Release boundary

The production application is local-first. Google Account and Google Drive
experiments remain development-only and were not shipped as production
features.

Detailed records:
[`docs/RC-001_PRODUCTION_PACKAGING.md`](docs/RC-001_PRODUCTION_PACKAGING.md),
[`docs/RC-002_PRODUCTION_DEPLOYMENT.md`](docs/RC-002_PRODUCTION_DEPLOYMENT.md) and
[`docs/RC-003_PUBLIC_INFORMATION_PAGES.md`](docs/RC-003_PUBLIC_INFORMATION_PAGES.md).
