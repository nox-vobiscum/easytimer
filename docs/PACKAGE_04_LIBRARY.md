# Package 04 — Library structure and presentation

## Status and scope

**Package 04 accepted and closed for staging v91 (2026-12-03):** The Owner
reports **40/40 manual checks PASS**, including physical iPhone verification and
successful verification of the accepted IOS-001 keyboard/sticky-action solution.
“Übersicht” correctly restores the Library context/page; “Zurück” returns Home.
This navigation distinction is accepted behavior, not a defect. The
[manual acceptance record](archive/implementation/EDITOR-001_PACKAGE_04_SLICE_04_2.md#owner-manual-staging-acceptance--2026-12-03)
owns the acceptance scope and limits. Two non-blocking mobile follow-ups are
tracked once under [UX-021](backlog.md#ux-021--mobile-editor-focus-visibility-and-ios-auto-zoom);
its bounded resource-focus/font corrections are independently accepted and locally
verified. Subsequent physical iPhone findings and explicit Owner risk acceptance
are recorded there as non-blocking residual UX debt; neither issue is fully
resolved. Phase focus remains unchanged, further work is deferred, and IOS-001
remains closed. These findings are not production release blockers. The Owner
authorizes the consolidated local commit and v92 preparation. Accepted implementation `fd193da`
is now packaged locally as v92; the
[UX-021 preparation record](backlog.md#staging-v92-preparation--2026-12-03)
owns version-only verification and original artifact identity. The subsequent
documentation publication is Owner-authorized with `[skip ci]` and accepted local
ancestry, without deployment. The later Owner-approved
[risk-based release policy](RC-002_PRODUCTION_DEPLOYMENT.md) explicitly supersedes
the blanket v92 operational gate; historical rollout evidence and unresolved
Production safeguards remain intact. Production remains NO-GO.

**Staging v91 technically verified (2026-12-03):** Owner-accepted release
`dbd2a454fd30013a3167d2697cf4300541f3c601` is pushed to `develop`.
[Workflow 46991806003](https://github.com/nox-vobiscum/easytimer/actions/runs/46991806003)
succeeded; all 41 live file bodies and 43 fresh-profile cache entries match the
accepted artifact. Home, Library and information-page initialization pass.
Fresh Owner shutdown/backup/account confirmation and the v91-only disposable-data
backup waiver are recorded in the [execution record](archive/implementation/EDITOR-001_PACKAGE_04_SLICE_04_2.md#staging-v91-execution--2026-12-03),
which owns operational evidence and limitations. This supersedes earlier local-only
and preparation-pending status solely for this staging rollout. Subsequent Owner
manual/iPhone acceptance is recorded above. Exact reserved v89 is preserved;
production remains NO-GO, with no main merge or Package 05 work.

**2026-12-02: Package 04 implementation accepted and locally verified.**
Slice 04.2 independent review is ACCEPTED, with no blocking findings. All four
regular verification suites and supplementary focused checks passed; the Owner
closes the implementation verification gate and authorizes the local checkpoint
commit. Slice 04.2 builds on accepted Slice 04.1 local checkpoint
`d0b1f5c6e882ef594d7f391b53b095492e7fe2c6` on `develop`;
`origin/develop` remains `8d897af6ec7e258a5317382f4aadb6f5778b2503`.
Preflight confirmed an empty index and clean tracked working tree. Existing
untracked review evidence is retained unchanged. The accepted 20-file inventory
includes the independently accepted test synchronization and bounded DEVENV-001
corrections, plus documentation-only acceptance updates. No push, merge, staging
deployment, release preparation or version bump is authorized. This scoped local
checkpoint authorization supersedes older Package 04 stop wording.

Approved design, local implementation, automated verification and Owner
acceptance are distinct. For Slice 04.1, independent review accepts the architecture, ordering,
functional Library structure and regression evidence. Focused independent
re-review accepts both Recovery corrections: R-001/R-002 are closed, with no
remaining blocking findings. This is implementation acceptance; subsequent
Package 04 staging and physical-device acceptance were separate and outstanding
at that implementation checkpoint; the later acceptance is recorded above.
At implementation acceptance, staging was the accepted Package 03 / IOS-001
v90 baseline; the subsequent v91 rollout is recorded above.
The [Package 03 closure](PACKAGE_03_SAVE_AND_DRAFT_LIFECYCLE.md),
[Package 02 safeguards](PACKAGE_02_PLANNING_AND_START.md), historical unresolved
observations, mandatory production safeguard, complete compatible-reader
requirements and [exact reserved v89 artifact](PACKAGE_03_RECOVERY_V89.md)
remain binding. No previous staging waiver carries forward.

Pagination and page-aware target resolution are accepted in Slice 04.2. Regular
card redesign, general context menus and three layouts belong to Package 05;
protected example and persistent Hide/Show belong to Package 06. No new
lifecycle actions, editing permissions, Editor/phase redesign, Schema, Store,
timer, ownership, synchronization or recovery architecture change is included.
The separate development-entry Header URL and Account browser precondition
corrections close only the demonstrated [DEVENV-001 scope](backlog.md#devenv-001--linux-development-verification-and-migration-findings).

## Approved decisions — D1 and D2

These are new Product Owner decisions from the current Slice 04.1 conversation,
not identifiers recovered from an older register. They refine the existing
[UX-001 Library design](EDITOR-001_UX-001_DECISIONS_2026-11-16.md#2-library-and-rundown-entry)
and [UX-002 empty/populated design](EDITOR-001_UX-002_MOBILE_DESIGN_2026-11-24.md#2-library--confirmed-c-empty--b-populated).
Current labels follow the [terminology mapping](TERMINOLOGY_MAPPING.md).

**D1 — visit-local tabs:** Event Templates is the default on a fresh Library
opening without a target. Retain the selected tab during that Library visit,
including temporary Editor navigation. An explicit existing record target
selects its tab and reveals its lifecycle group. Keep presentation state in
memory; no persistent tab preference. A new Library visit resets defaults.

**D2 — shared, user-oriented Recovery:** Place one Recovery area above the tab
contents, accessible from either tab even when the Library is empty. The Owner
explicitly requires substantial visual and language improvement in this slice;
this is an acceptance criterion, not deferred polish. Use the existing visual
identity, theme tokens and central CSS. Do not display the area without entries,
errors or relevant notices.

For ordinary restorable drafts, provide a warm task-oriented heading, meaningful
entity type, readable draft name, human recovery explanation and checkpoint
timestamp and prominent Continue editing. R-001 consolidates all secondary
actions under one initially closed native More options / Weitere Optionen
disclosure per ordinary draft, retaining deliberate choices during the visit
and rerenders. JSON diagnostics require a separate explicit details action;
even a newly detected conflict must not open them automatically. R-002 retains
the welcoming heading/intro only when restorable drafts are displayed; blocked,
pending, error-only or notice-only Recovery instead uses Review local drafts /
Lokale Entwürfe prüfen, without an invitation to continue safely.
Pending entries instead say Review pending
save and explain the read-only Recheck. Conflicts offer no writable continuation.
Corruption, failed reads and unresolved cleanup remain visible and truthful.
Preserve all eligibility rules, confirmations, actions, diagnostic/export access
and pending-operation safeguards, including the existing distinction between
pending Template and Event discard eligibility.

The welcoming empty experience derives from actual records, has concise
task-oriented copy, primary New Event Template and secondary Import using the
existing flow, a discreet local-browser-storage hint and both tabs. It returns
whenever appropriate; there is no onboarding screen or first-visit flag.

Event groups retain authoritative lifecycle order: Planned, Active in Timer,
Suspended, Completed. Omit empty groups, show counts and independent keyboard
operable disclosures. First three initially open; Completed initially closed.
Retain deliberate disclosure choices across tab switches, Editor returns and
Library rerenders. Explicit target navigation may open the target group.

## Ordering contract and verified basis

The requirement is **newest-created Events first**, not a creation timestamp.
Preflight found no such timestamp in the strict Event schema. The Owner
explicitly approved reverse authoritative insertion order independently within
each lifecycle group, conditional on verifying that supported paths preserve
creation order. No timestamp, Schema or Store change is required, and this
contract is not temporary technical debt.

The authoritative `executions` array orders persisted Event creation oldest to
newest. Each Event has one stable insertion position relative to surviving
Events; lifecycle changes and later edits never promote an older Event.
Presentation filters a copy for each lifecycle and reverses that copy. Unique
array positions give deterministic ordering without time or revision ties.
An unsaved draft does not yet have a persisted Event position.

Source inspection and focused regression established:

| Supported path | Ordering basis |
| --- | --- |
| Direct planning / template launch | `planExecutionFromTemplateInRecord` appends once. |
| Atomic first edited Event Save | `createPlannedExecutionFromDraftInRecord` delegates that append, then replaces the same entry with the edited plan. |
| Edits, READY/first Start, runtime actions, pause, suspend/resume, reset, completion, information, notes and reflection | Store transformations replace in place using `map`; no Event reinsertion. |
| Deletion | `filter` preserves survivor order. |
| Validation, persistence and fresh reload | Array validation maps in order; JSON serialization/readback retains that order. |
| Durable drafts, uncertain create/update and legacy partial-plan rollover | Recovery adopts retained drafts/tickets; reconciliation observes exact source/target without Store writes. A later explicit create appends, or an update keeps the existing position. |
| Portability | Single-Template import creates no Event. Passive Event/full-backup parsing preserves array order; Event import and full-backup restore are not supported public operations. |

See [Store transformations](../src/js/editor-storage.mjs),
[locked persistence](../src/js/editor-storage-lock.mjs),
[planner/reconciliation](../src/js/editor-planner-service.mjs),
[draft recovery](../src/js/editor-template-draft-recovery-service.mjs),
[portability](../src/js/editor-portability.mjs) and the
[ordering regressions](../tests/editor-library-order.test.mjs). Development-only
sync is outside the supported public scope. Future Event import/restore or
reordering work must preserve or explicitly revisit this product contract.

Templates use localized A–Z comparison through `Intl.Collator` for DE/EN,
with raw identity as a deterministic tie-break. Both sort helpers return
presentation copies; authoritative arrays and revisions remain untouched.

## Local implementation

[Workspace](../src/js/editor-workspace.mjs) owns in-memory tab, lifecycle
disclosure and import disclosure state. Tabs use tablist/tab/tabpanel semantics,
roving focus and ArrowLeft/Right, Home/End navigation; disclosures use native
buttons with expanded/control relationships. Existing identity-based clean
Back, confirmed Save & Back and applicable discard reveal/focus the matching
record without additional authoritative writes. Archive Back also reveals its
Event. Missing/unpersisted targets retain the selected tab and fall back to
the heading. Existing return-after-save confirmation/recovery guards remain.

The shared Recovery presentation reuses existing services/actions and
deliberate read-only JSON disclosure. Notices remain visible even without a
candidate. Regular entry renderers and action semantics are retained.
[Central CSS](../src/css/styles.css) uses existing surfaces, borders, accent,
muted text and focus styles, with narrow-screen stacking and 44px targets.

## Local verification and evidence

Slice 04.1 evidence is recorded in the [accepted verification record](archive/implementation/EDITOR-001_PACKAGE_04_SLICE_04_1.md).
Automated/simulated browser checks and screenshot inspection do not establish
physical iPhone acceptance. Independent implementation acceptance and the Owner's
local commit authorization are recorded in that report; neither establishes
Package 04 staging or physical-device acceptance or release authorization.

## Pagination and current-snapshot navigation — Slice 04.2

Each of Event Templates, Planned, Active in Timer, Suspended and Completed owns
an independent zero-based page in Workspace memory. Page size is fixed at five.
Select, group and apply the existing ordering contract before slicing presentation
copies. Every Library render clamps all five pages to their current collection,
including an empty or currently collapsed group. Creation, import, rename,
deletion, lifecycle changes and refresh use the confirmed snapshot; no page
reconciliation writes to authoritative data. Other pages and disclosure choices
are retained. A fresh Library visit resets all pages to the first, alongside
the existing D1 defaults; temporary Editor navigation does not. Nothing persists
page preferences or replays navigation intent after recovery adoption/reload.

Only multi-page collections show Previous / Next and Page n of total (DE:
Zurück / Weiter, Seite n von total). Controls have collection-specific accessible
names, list/status relationships, disabled boundaries, visible focus and 44px
targets. Paging rerenders only its collection, preserving the shared Recovery
DOM and accepted R-001/R-002 presentation. If the activated control becomes
disabled, focus moves to its page information; otherwise it stays on that action.

Existing record-target returns take precedence over retained context: resolve
identity against the current sorted collection, select the tab, reveal the
current lifecycle, select its page and focus its title. Scroll only when the
title is outside the viewport. Save & Back uses the existing exact persistence
confirmation and successful refresh. Clean Back, discard and archive Back read
a fresh snapshot through the existing serialized operation boundary without
authoritative writes. Read failure retains the Editor draft, recovery copy and
focus; discard confirmation stays synchronous and cleanup follows only after a successful read. Existing
pending/completion/departure guards remain. Missing or never-persisted identities
retain the previous valid context, clamp pages and focus the heading, without
selecting a phantom record.

The authoritative Store still permits at most one Active Event. Its page state
uses the same presentation path; multi-page Active regression fixtures explicitly
bypass persistence as synthetic read-only presentation data. Valid Store fixtures
and screenshots respect that invariant. No Schema/Store or ordering change is made.

Focused results, reproduction commands, screenshots and limitations are in the
[Slice 04.2 verification record](archive/implementation/EDITOR-001_PACKAGE_04_SLICE_04_2.md).
That existing record owns integrated results, accepted synchronization corrections,
retained diagnostic evidence and verification limits. Package 04 implementation
is complete, independently accepted and locally verified. The subsequent v91
staging rollout and Owner manual acceptance, including physical iPhone verification,
are complete within the reported scope. Production release gates remain open;
this does not establish production readiness.
