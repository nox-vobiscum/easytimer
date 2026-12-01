# Package 04 — Library structure and presentation

## Status and scope

**2026-12-01: Slice 04.1 accepted; local checkpoint commit authorized.**
Implementation baseline: clean `develop` at
`8d897af6ec7e258a5317382f4aadb6f5778b2503`, matching then-fetched
`origin/develop`. Following local implementation and verification, the Owner
reports independent re-review ACCEPTED and explicitly authorizes the local
checkpoint commit. No push, merge, staging deployment, release preparation or
version bump is authorized or performed. This scoped authorization supersedes earlier
“stop before Package 04” handover limits for Slice 04.1 only.

Approved design, local implementation, automated verification and Owner
acceptance are distinct. Independent review accepts the architecture, ordering,
functional Library structure and regression evidence. Focused independent
re-review accepts both Recovery corrections: R-001/R-002 are closed, with no
remaining blocking findings. This is implementation acceptance; subsequent
Package 04 staging and physical-device acceptance remain separate and outstanding.
Staging remains the accepted Package 03 / IOS-001
v90 baseline. The [Package 03 closure](PACKAGE_03_SAVE_AND_DRAFT_LIFECYCLE.md),
[Package 02 safeguards](PACKAGE_02_PLANNING_AND_START.md), historical unresolved
observations, mandatory production safeguard, complete compatible-reader
requirements and [exact reserved v89 artifact](PACKAGE_03_RECOVERY_V89.md)
remain binding. No previous staging waiver carries forward.

Pagination and page-aware target resolution belong to Slice 04.2. Regular
card redesign, general context menus and three layouts belong to Package 05;
protected example and persistent Hide/Show belong to Package 06. No new
lifecycle actions, editing permissions, Editor/phase redesign, Schema, Store,
timer, ownership, synchronization or recovery architecture change is included.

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

Evidence is recorded in the [Slice 04.1 verification record](archive/implementation/EDITOR-001_PACKAGE_04_SLICE_04_1.md).
Automated/simulated browser checks and screenshot inspection do not establish
physical iPhone acceptance. Independent implementation acceptance and the Owner's
local commit authorization are recorded in that report; neither establishes
Package 04 staging or physical-device acceptance or release authorization.
