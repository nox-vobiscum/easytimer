# Package 03 — Save and draft lifecycle

## Status and binding decisions

**Current status (2026-12-01): Package 03 and IOS-001 CLOSED FOR STAGING.**
The Owner accepts actual iPhone keyboard interaction/sticky restoration and
functional Package 03 on desktop. Staging remains PWA v90, `8a45cb3`.
See [Owner acceptance and limits](#owner-staging-acceptance-and-closure--2026-12-01).
Earlier slice/release preparation, device-pending and operational stop passages
below are historical checkpoints superseded for staging by this closure. They
do not lose their unresolved observations or production/recovery safeguards.

03.1, 03.2 and 03.3 passed independent review and focused re-reviews; slice
commits `81bb33d`, `5fb202d`, `1270650` preceded accepted v88 release `e888a94`.
The Owner's actual iPhone keyboard blocker prompted independently accepted IOS-001
v90 correction `8a45cb3`, deployed by successful workflow 46535906517. All 41 live
files and 43 fresh-profile cache entries match accepted v90; initialization PASS.
The exact reserved v89 recovery reader remains preserved and unchanged. Detailed
review/rollout history follows; [execution evidence](archive/implementation/IOS-001_V90_STAGING_ROLLOUT.md).
No production release or Package 04 is authorized.

Follow the six-point continuity contract in [BRIEFING](BRIEFING.md) and the
[mobile decisions](EDITOR-001_UX-002_MOBILE_DESIGN_2026-11-24.md#collaboration-contract-binding-for-future-chats-and-developer-assignments).
The approved semantics come from [UX-001 §10](EDITOR-001_UX-001_DECISIONS_2026-11-16.md)
and [UX-002 §7](EDITOR-001_UX-002_MOBILE_DESIGN_2026-11-24.md#7-global-sticky-action-bar--explicit-labels-confirmed).
The [terminology mapping](TERMINOLOGY_MAPPING.md) governs current DE/EN
labels. Discard changes in the Editor operates on draft edits since the
last confirmed Save. Discard Event and Keep Rundown and reset progress are
separate lifecycle commands. This package uses the existing Library.
Later tabs, layouts, overlays, responsive columns and the Facilitator
Panel retain their own gates.

## Pre-Package-03 baseline implementation against the target

| Area | Inspected baseline behavior and code | Approved target |
| --- | --- | --- |
| Save | `editor-workspace.mjs` submits through `save()` and serializes mutations in `runMutation`. Template `completeTemplateWrite` reloads Workspace, cleans recovery and clears the editor. PLANNED `finishWrite` also reloads and clears. | Save stays in the same Editor after exact confirmed persistence. Rebase the draft and recovery to the committed snapshot and preserve focus, phase disclosure and scroll where feasible. |
| Save & Back | The current Save normally lands in the Library, with a read or completion failure capable of leaving the draft visible. There is no explicit destination intent. | Save & Back returns to the correct record in the Library only after confirmed success. Clean Back returns without a write. The later tab design can consume the same record identity. |
| Discard and navigation | Form Cancel clears the editor. For Templates it prompts via `discardCurrentTemplateRecovery` when recovery is persisted or blocked. For Event drafts form Cancel has no dirty confirmation. Workspace header Back calls `close()` and returns to the host origin. `close()` guards dirty non-Template drafts and pending mutations. `beforeUnload` guards dirty or blocked work. | One shared draft-leave decision for Library actions and existing host navigation. For dirty drafts, a focused confirmation protects edits. Canceling it keeps the draft. Accepting it discards only unconfirmed edits and uses the requested existing destination. Pending operations still block leave. |
| Saved status | `dirty()` compares serialized full draft to a baseline from `beginDraft` or recovery. The Save button is disabled for mutation locks only. Success feedback can appear in the Library. | Clean persisted state shows Saved, disables Save, and offers Back with no write. Unsaved persisted edits show Unsaved changes. A failed or uncertain write never shows Saved for the unconfirmed draft. Local disclosures and viewport changes do not affect dirty state. |
| Sticky actions | `renderEditor` appends two form actions. `.native-workspace-save-actions` only adds a margin. Full renders replace the mounted Editor tree. | One global sticky action bar with the three approved dirty actions, a clean Back presentation, localized labels, keyboard and mobile safe-area support, and reachable final fields. |

## Identity, revisions and write outcomes

### Templates

`createNativePlannerService` in `editor-planner-service.mjs` prepares a new
draft in `create` mode with a generated Template ID and expected aggregate
revision. An edit draft has the same entity ID, `update` mode and an expected
Template revision. `editor-template-integration.mjs` writes through the shared
writer; the Store validates both expected revisions on update. Confirmation
returns a library snapshot with the committed aggregate and Template
revisions. The first successful Save must use that snapshot to build the
existing edit draft for the same ID, with the canonical committed plan as
both draft and baseline. A future Save is an update. Never allocate another
ID or reuse the original create command after confirmation.

An uncertain Template write carries exact source, target, draft and operation.
Live Template recovery checkpoints that ticket. Recheck confirms the exact
target, reports absence for the exact source and preserves an unresolved
outcome otherwise. A confirmed commit can be followed by a failed Workspace
read or recovery cleanup. Keep confirmation and its revisions distinct from
presentation and cleanup so Retry never repeats a confirmed Store mutation.
A concurrent update after confirmation must not silently replace the user's
baseline or lend its newer revisions to stale edits. Returning to the Library
can refresh independently; later editing follows the normal conflict path.

### PLANNED Events

`createNativePlannedExecutionService` reads an existing PLANNED Event and
binds its execution ID and aggregate/entity revisions. Save calls
`updatePlannedExecutionPlanInRecord` under the Store writer and returns the
committed record and Event. Recheck validates and reconstructs the complete
source/target transformation before comparing the observed Store. A
confirmed Save must rebase the same Event to those exact new revisions.
If another operation activates or removes it, the existing revision or
lifecycle rejection still applies. ACTIVE, SUSPENDED and COMPLETED use their
existing policies. Package 03 does not open them to PLANNED editing.

Before Slice 03.2, a new ordinary Plan Event draft starts with `executionId: null`, a local
placeholder and a source Template ID. `saveNewExecution` wrote a
PLANNED copy of the saved Template through `planFromTemplate`, binds the
returned ID, then saves the edited plan in a second write. After a confirmed
first write and a failed second write, the source-plan Event already exists.
The Workspace retains the edited content and must never allocate a second
Event on retry. If the first write is uncertain, its observation checks exact
identity, source, initial revisions, notes and original plan. On an exact
match it binds that existing Event while preserving the edited content and
requires an explicit Save for that content. No automatic second write occurs
on Recheck. This is distinct from Start Event's approved two-write direct
launch into READY, which must remain intact.

### Approved initial PLANNED Event Save transaction

The current two-write problem was independently confirmed against the
repository source. Slice 03.2 shall create the independent PLANNED Event
with the edited and validated plan in **one authoritative Store write** on
the first explicit Save. The committed Event must retain source Template
identity and the draft's phase identities and order. Its editable plan is
the submitted plan, and the source Template is unchanged. Use the existing
Store writer, lock boundaries, revision checks, planning validation and
exact reconciliation guarantees. Keep one candidate Event identity bound
to an uncertain operation until it is reconciled. Recheck reads the Store
without creating or updating a record. The existing direct Event launch
continues to confirm its two writes and prepare READY without starting the
countdown. Existing `plan` observation tickets must remain decodable and
reconcilable under their original contract.

### Recovery and failure boundaries

- Workspace checkpoints edits through `editor-template-draft-recovery-service.mjs`
  for Templates. A create draft starts with an immediate checkpoint; edit
  recovery begins in memory and is persisted when checkpointed. Existing
  records are adopted with `recoveryId` and an exact `savedAt` match, then
  checked against the current revisions and baseline. Recovered conflicts
  remain available for explicit inspection or export.
- `editor-draft-recovery.mjs` already validates bindings and ticket shapes
  for `template`, `newExecution` and `execution`, including `plan` and
  `executionSave`. Before Slice 03.2, the live recovery service listed and adopted Template
  records only, and PLANNED drafts and tickets stayed in Workspace memory.
  The Slice 03.2 checkpoint below records the now-wired Event recovery behavior.
  Schema support alone provides no live recovery guarantee.
- After a confirmed Save, replace the baseline with the canonical committed
  content and retire the exact old checkpoint. The next edit must start
  recovery with the new update binding. Use the existing version-checked
  checkpoint operations. Never delete another context's newer checkpoint.
  A cleanup failure needs a distinct recoverable warning; an older
  checkpoint must not revive as a new create or make a confirmed write
  retryable. An exact absent result keeps the original baseline and raw
  draft available for explicit retry. An unresolved result retains the
  ticket and blocks discard and navigation.
- Recovery updates require matching `savedAt` and `sameRecoveryBinding`.
  `assertSameBinding` also requires the embedded baseline and draft to
  agree on binding fields. A transition from Template create to update,
  temporary Event draft to persisted Event, or one committed revision to
  the next requires a new recovery binding. The existing update operation
  cannot repurpose the old record. Retire the exact old checkpoint and
  establish a clean recovery session for the confirmed binding. For legacy
  partial creation with retained uncommitted edits, durably confirm a fresh
  existing-Event recovery record containing both the canonical persisted
  baseline and all raw retained edits **before** retiring the exact old record.
  Failed or uncertain replacement confirmation preserves the old ticket and any
  replacement that may exist. Verify that newer, foreign, or still unresolved
  records survive that process.
- Keep Package 02 planning values, field-level invalid feedback and raw
  invalid input. The save snapshot may trim titles, normalize legacy blank
  timeboxes and filter empty resource rows. Use the canonical committed plan
  after confirmation, while dirty detection must protect visible invalid
  edits before Save. Resource normalization, phase identity and order, and
  timer ownership, revision checks and strict lifecycle invariants remain
  authoritative. Store conflicts must keep the user's draft intact and
  must not silently retry or merge.

| Outcome | Required Editor and recovery behavior |
| --- | --- |
| Save failed and no write was confirmed | Keep the editable draft and prior baseline with their original binding. Report the failure or conflict. Any later write is an explicit user action. |
| Save uncertain | Keep the exact ticket and editable content protected. Recheck reads the Store. Exact target confirmation establishes the new binding; exact source observation permits explicit retry; any other observation stays unresolved. |
| Save confirmed, then recovery cleanup or refresh failed | Treat the committed identity, content and revisions as authoritative. Report cleanup or refresh failure separately. Retrying that step cannot write the Event or Template again. Preserve any recovery records whose safe removal cannot be proved. |

## Accepted technical decisions

1. **First Save of an unchanged new draft.** A copied plan may be ready to
   save before the user edits any field. Track whether an entity has a
   confirmed persisted baseline separately from whether the draft differs
   from its initial values. The new copy must be savable without a cosmetic
   edit and must never show Saved before persistence. The Product Owner
   confirmed that an untouched new draft may be left without dirty-change
   confirmation when no operation is pending. Edited drafts require
   confirmation. The full dirty-state presentation remains in 03.3.
2. **Recovered Save & Back intent.** The approved behavior covers explicit
   actions in the current document. Persisting a navigation instruction
   across reload was explicitly excluded. Keep the intent in memory and
   honor it only after confirmation in the originating Editor. A restored
   pending ticket should offer reconciliation without replaying navigation
   or writing. The read-only recheck and ticket binding stay the same.

## Proposed implementation slices and gates

| Slice | Scope and likely files | Focused regression and acceptance |
| --- | --- | --- |
| 03.1 Confirmed Save and Editor rebase | Workspace and existing planner results; template recovery-service rollover. Make the existing Save stay for Templates and existing PLANNED Events. Establish confirmed baseline, exact revision binding, clean no-write behavior and failure/confirmation boundaries. Cover the existing new-Event result without redesigning its first write until 03.2. | Template create, immediate second Save, update and reopen; same ID, one create and one update. Existing Event update and rebase. Clean repeated Save writes zero. Recheck target/source/third state, confirmed write followed by UI read or cleanup failure, two tabs and stale edits, raw input and focus. Independent review of revision binding and recovery rollover before proceeding. |
| 03.2 Atomic first PLANNED Event Save and durable Event draft recovery | Workspace, planning service/Store transformations, existing recovery codec and service. Depends on reviewed 03.1. Implement the approved one-write creation and wire recovery for new and existing PLANNED drafts and pending operations through existing storage. | First Save commits the final edited plan in one write with no intermediate Event. Verify independent identity/provenance, stable phase identities, untouched source, subsequent update with confirmed revisions, unmodified copied draft, failure before/after acknowledgement, legacy partial observation, reload of editable and pending drafts, conflicting contexts and stale recovery cleanup. Confirm zero writes on Recheck and no change to two-write direct launch or RUNNING/archived records. Independent Store and recovery review. |
| 03.3 Global actions, navigation and sticky presentation | Workspace/app navigation and `styles.css`. Deliver Save & Back, clean Back, discard confirmation, state/status hierarchy and one sticky bar. Reuse confirmation, navigation generation and focus mechanisms. Depends on the earlier state and recovery contracts. | Test dirty and clean transitions, confirmation acceptance/cancellation, closed/reopened views, Library record targeting, host exits and native unload guards, conflicting/pending Save & Back, scroll/disclosures/focus after Save. Cover DE/EN, theme, 320px, landscape, mobile keyboard/safe areas and installed iPhone Safari. Run complete Node and regular browser regressions, package and offline artifact checks before final independent review and Owner acceptance. |

Existing test anchors include `editor-workspace-browser.mjs`,
`public-editor-cutover-browser.mjs`, `editor-navigation-browser.mjs`,
`editor-planning-browser.mjs`, `editor-duration-browser.mjs`, and tracked
planner, Store and draft-recovery Node tests. Update assertions that encode
the old Save destination only where approved behavior changes. Preserve
their write counts, identities, guarded transitions, error and reconciliation
assertions. The results below apply to the authorized 03.1 implementation.

## Slice 03.1 implementation checkpoint — accepted historical baseline

The native Workspace distinguishes a confirmed persisted baseline from
local differences. Create drafts are eligible for a first explicit Save
without cosmetic changes, subject to validation. Confirmed Template and
PLANNED Event Saves stay in the Editor. The next update binding comes from
the exact result of the write or exact-target Recheck, before the separate
Library refresh. Recheck, retrying refresh, and cleanup cannot replay a
confirmed write. Editing after success clears the old Saved feedback.

Template recovery retires the previous session through its exact-version
cleanup, then starts a fresh update-bound session. The first new edit is
checkpointed under that session. A stale create checkpoint that survives
the commit cannot restore a writable create draft. Cleanup errors have
separate feedback and leave any unconfirmed recovery removal available for
review. The Editor restores phase disclosures, focus and scroll where the
same controls survive the render. Existing Cancel and close actions confirm
edited drafts and allow leaving an untouched create draft without a dirty
confirmation. The approved navigation intent is reserved for 03.3.

At the accepted 03.1 checkpoint, the ordinary two-write first PLANNED Event
Save remained in place. An observed partial creation retained the independent
Event ID and edits, and a rejected update kept that state for explicit retry.
Atomic Event Save and durable Event recovery were reserved for 03.2 and are
now covered by the implementation checkpoint below. The production safeguard and
compatible-reader rollback requirement remain open.

Local and remote `develop` matched
`baa32891aa089f65b485c86e034356d06e36d809` before implementation. The regular
Node suite passed 598 tests and the focused Node suite passed 67. The
focused Workspace and unspecified-timebox browser checks passed 8 and 3
checkpoints respectively. The regular aggregate browser suite passed all 33
checkpoints. Packaging and inventory verification passed with
41 files and PWA v87. Offline artifact verification passed all 7 checkpoints.
Syntax and diff checks passed. The review archive contains commands, exit
codes, the Scope check and earlier failed fixture attempts.


## Slice 03.2 implementation checkpoint — awaiting independent review

The verified implementation baseline is local and freshly fetched remote
`develop` at `6447dc297ebbd28b8a84bb324414f6ea74044a7d`, including reviewed
03.1 at `81bb33d`. The initial working tree was clean. Native WSL verification
uses Node 22.22.1, npm 9.2.0 and Google Chrome 158.0.8127.88. Runtime/browser
visibility in the restricted execution context is not evidence of their absence;
verification ran in the native environment with Chrome's normal sandbox.

Ordinary first Save calls `saveNewDraft`, which uses the pure
`createPlannedExecutionFromDraftInRecord` transformation under the existing
Store Writer. Source lookup, aggregate revision, duplicate Event ID and planning
validation are checked before the single authoritative write. The new Event
starts at entity revision 1 and runtime revision 0, retains source Template
provenance and the submitted phase IDs/order, and contains the final canonical
edited plan. There is no intermediate source-plan Event. An unchanged copied
plan can be saved. Direct launch still uses its original two writes into READY;
countdown Start, Runtime, Attempt, Active Lock and archives keep their contracts.

A pending creation uses `{ kind: 'executionCreate', ticket: { draft,
executionId, source, target } }`. The candidate ID is allocated once for that
operation. `reconcileNewSave` validates the whole original transformation and
reads only: exact target confirms, exact source permits explicit retry, and any
other or unreadable Store stays unresolved. Existing `executionSave` and legacy
`plan` tickets retain their original shapes and reconciliation rules. A legacy
observed partial creation binds the same existing Event, rolls recovery to its
confirmed source-plan baseline and preserves edits for an explicit update.

`createNativeEventDraftRecoveryService` shares the existing recovery-service
implementation and codec/Store with the Template service, using separate live
sessions. New drafts checkpoint immediately; existing PLANNED drafts persist on
edit. All raw invalid input, empty resource placeholders, stable phase identities
and original baseline survive reload. Restoration requires exact savedAt,
aggregate/entity revisions, source/baseline binding and PLANNED lifecycle;
conflicts remain inspectable/exportable without writable restoration. Pending
records restore only to guarded read-only reconciliation, without navigation
intent. Pending Event recovery cannot be discarded while unresolved.

For both Event creation and updates, the complete validated source/target ticket
is checkpointed synchronously inside the writer callback **before** the Store
write. A failed or unconfirmed checkpoint aborts the Store mutation; an
interrupted document can recover the ticket and reconcile the exact source.
A known rejected write returns recovery to the prior editable binding. Confirmed
writes rebase from their exact committed snapshot before independent Library
refresh/cleanup. Cleanup retires only the exact owned version and binding, then
starts a fresh clean update session. Newer/foreign/unresolved checkpoints survive;
cleanup or refresh failures cannot make a confirmed mutation retryable.

Authoritative Store and draft-recovery schema versions remain unchanged. The
new pending discriminator is additive; any future rollback reader must support
it as well as all Package 02-compatible planning values and existing tickets.
The separately scoped production safeguard and rollback gates remain open.

The [review evidence](archive/implementation/EDITOR-001_PACKAGE_03_SLICE_03_2.md)
records commands, results, acceptance coverage, actual remote/deployment state,
execution-context exceptions and the independently reproducible review boundary.
Initial independent review accepted the atomic creation implementation and its
automated evidence subject to Major R-001 below. Focused re-review passed: R-001 is resolved with no new blocking findings.
The Owner accepted proportionate revalidation and authorized finalizing this
Slice 03.2 commit and pushing to `develop` without deployment. The commit uses
`[skip ci]` to suppress the push-triggered staging workflow. No version bump,
DEVENV-001 correction or sync change is included. Slice 03.3 is separately
authorized and stops at independent review without a commit.


### R-001 — Major legacy plan-ticket recovery rollover — correction checkpoint

The focused independent review identified a retained-edit loss window: legacy
`plan` Recheck awaited `acceptSavedDraft()` after that helper retired the old
checkpoint and before the retained raw edits were checkpointed under the existing
Event binding. A refresh interruption or replacement failure could lose edits
that had never reached the authoritative Store. Only this correction was
subsequently authorized; the accepted atomic creation and other 03.2 behavior
remain the baseline.

`rolloverLegacyPlan()` now creates a separate existing-Event recovery record
synchronously. It validates the observed Event identity, original persisted
plan at Event revision 1 and the complete retained raw plan. The replacement
contains that canonical baseline, exact observed aggregate/Event revisions,
raw invalid input and resource placeholders, and no pending operation. The
existing recovery Store confirms the full replacement by exact readback before
any attempt to retire the old record. Creation failure, readback mismatch or
uncertainty keeps the old pending session and durable checkpoint intact; any
possibly written replacement remains available for explicit recovery selection.

Once replacement confirmation succeeds, only the full exact old record
(including context, savedAt, baseline, raw edits and ticket) may be retired.
Cleanup failure or uncertainty cannot undo the replacement. Foreign/newer old
records and unrelated or overlapping records are preserved. Rechecking an old
ticket never adopts or overwrites a newer overlapping draft. After an explicit
Save advances the Event, old tickets stay unresolved and older draft alternatives
become conflicts rather than borrowing newer revisions. No automatic Event
creation, update, merge or recovery sweep occurs during reconciliation.

The Workspace releases its legacy pending guard only after the durable transfer,
then refreshes the Library separately. Interrupted/failed refresh leaves a
recoverable existing-Event draft; retrying refresh retains the partial-creation
message and cannot mark the retained edits as Saved or repeat a Store mutation.
The general confirmed-Save and direct-launch paths retain their accepted behavior.

Focused service and native Workspace browser tests cover successful rollover,
interruption before cleanup and during refresh, replacement write/readback
faults, cleanup failure/uncertainty, exact old-record preservation, newer edits
in an overlapping context, ID collision, invalid transfer arguments, restored
old tickets after explicit update, and zero authoritative Store writes during
reconciliation. Updated commands, results and the isolated R-001 delta are in
[the review evidence](archive/implementation/EDITOR-001_PACKAGE_03_SLICE_03_2.md#r-001-correction-and-focused-re-review-evidence).
Status: **accepted after focused independent re-review**. R-001 is resolved;
no new blocking findings remain. Final verification: 60 focused Node tests,
621 full Node tests, 18 Workspace browser checkpoints, 41-file PWA v87 package
and inventory; proportionate revalidation accepted. Reviewed-file integrity was
verified against all 19 evidence hashes before acceptance-only documentation
updates. The committed 03.2 source and tests were byte-identical to the reviewed
snapshots. Commit `5fb202d40b28e779e55d5b0d55e61501c49393da` was pushed to
`develop`; `[skip ci]` prevented automatic staging, and the commit had no Actions
run. The production safeguard and complete compatible-reader
rollback requirements remain open.

## Slice 03.3 implementation checkpoint — awaiting independent review

The Editor has one sticky global action bar. Untouched new drafts show subdued
Not yet saved; dirty drafts show Unsaved changes. Both offer filled Save,
outlined Save & Back and a separate text action Discard changes & Back.
A clean persisted draft shows Saved, disabled Save and
prominent Back to Library; discard is hidden. Untouched new drafts still permit
their first Save and departure without dirty confirmation.

Save retains the accepted confirmed baseline, focus, disclosures and scroll.
Save & Back uses that same Save boundary and returns to the matching Template or
Event Library record only after exact confirmation and successful Workspace
refresh. An in-memory destination survives current-document Recheck/refresh
retry, but is reset on reload/adoption and exact-source absence. A restored
ticket therefore reconciles in the Editor without replaying navigation. Pending,
uncertain and incomplete-refresh states block departure; failures keep the draft.
Cleanup exceptions remain visible after returning to Library and never sweep
foreign/newer records. Retry/Recheck cannot repeat an authoritative write.

Library departure, host close and explicit active-Workspace retarget share one
guard. Edited drafts require the existing localized confirmation; exact recovery
discard must succeed before leaving. Navigation generations reject outdated
async draft loads. Runtime, Store, planner, recovery format/service, ownership,
direct-launch and import/export contracts are unchanged.

The bar uses existing theme surfaces, wrapping DE/EN labels, at least 44px
buttons, safe-area padding and measured visual-viewport/keyboard placement.
It can scroll when vertical space is constrained. Focus reveal for added titles
and keyboard resize uses one visibility correction, preserving the existing
no-extra-scroll regression. Later Library layouts, responsive Editor columns,
overlays, B2 and Package 04 are outside this slice.

Verification and the exact review delta are recorded in the
[03.3 evidence report](archive/implementation/EDITOR-001_PACKAGE_03_SLICE_03_3.md).
Installed iPhone Safari/actual keyboard and safe-area verification is unexecuted
locally and remains an explicit device gate. Production safeguard and complete
compatible-reader rollback requirements remain open. 03.3 passed focused independent re-review; finalization/commit/push without
deployment is authorized at v87 using `[skip ci]`. Subsequent release preparation
is separately authorized and stops before version commit/push or staging.


### Slice 03.3 focused review — R-001/R-002 correction checkpoint

Independent review passed except for R-001 (asynchronous Editor retarget) and
R-002 (untouched new draft status). The Owner authorized only these corrections;
the remainder of reviewed 03.3 remains accepted. Corrections are implemented
locally and **accepted after focused independent re-review**. Both findings are
resolved; no new blocking findings. Finalization/commit/push without deployment
is authorized. No unrelated work is authorized.

R-001: PLANNED Event reads immediately replace the previous Editor controls
with the existing localized loading presentation. Each read advances the open
generation. Only the current active generation may install a draft, change
recovery or focus; cancellation and competing retargets invalidate old results.
Read rejection returns coherently to the Library. Retarget while the initial
Workspace is loading restarts the owner-checked navigation read for the latest
target and retains the original asynchronous presentation/ownership barrier, combining any
additional barrier instead of replacing it.
Obsolete reads cannot install a Workspace or consume a newer target. Read-only
loading remains cancellable; account changes are blocked until the current read
settles or the Workspace closes. Mutation/pending-write departure guards are unchanged.

R-002: the status now distinguishes Not yet saved / Noch nicht gespeichert for
untouched new drafts, Unsaved changes / Ungespeicherte Änderungen for raw edits
that differ from their baseline, and Saved / Gespeichert for clean persisted
drafts. Reverting edits restores the respective untouched/clean status. First
Save eligibility, dirty confirmation and exact confirmed baselines are unchanged.
The existing Saved. feedback copy outside the Editor status remains unchanged.

Focused native browser regressions cover delayed active and Library reads,
read rejection, cancellation, competing Event/Template navigation, initial
presentation/loading retarget and cancellation, out-of-order completions,
current raw edits/focus/exact recovery preservation and zero authoritative Store
writes. DE/EN Template/Event tests cover all three statuses and reverted edits.
Affected existing Save selectors assert the exact status while retaining all
Store/revision/ownership assertions. Results, exceptions and the isolated diff
from the reviewed 03.3 snapshots are in the
[updated evidence](archive/implementation/EDITOR-001_PACKAGE_03_SLICE_03_3.md#focused-r-001r-002-correction-evidence).
Final verification: 621 native Node tests, 47 complete browser PASS checkpoints
(including 22 Workspace checkpoints), 7 packaged offline checkpoints, 41-file
PWA v87 package/inventory, exact reviewed/final hashes and both complete and
isolated reconstruction checks. Proportionate revalidation is accepted.
All 18 final reviewed hashes matched before acceptance-only documentation updates;
source/tests remain byte-identical to the accepted evidence. The intermittent
legacy recovery refresh-interruption observation remains explicitly unresolved;
final passing repetition is not evidence of a root-cause correction.
Installed iPhone Safari, production safeguard and complete compatible-reader
rollback requirements remain open.


## Package 03 staging release candidate — v88/v89 accepted; operational rollout gates

Slice 03.3 acceptance and integrity closure is committed/pushed at
`127065061163c764bc3fabc7e6d7ecfe8a52e750`, PWA v87, without deployment.
The v88 candidate changes only coordinated shell/cache asset references and
matching test versions. All 41 packaged files/inventory verify, and the actual
packaged v87→v88 transition, stopped-server offline recovery, compatible-reader
rollback and roll-forward pass ten checkpoints with exact persisted bytes.
The accepted implementation's 621 Node/47 browser evidence is reused; 10 affected
Node, 7 v88 offline, 3 Runtime and 6 navigation checkpoints pass. Two aggregate
v88 runs abort at the documented CDP document handoff after 23 passing
checkpoints; no complete new v88 aggregate pass is claimed. This execution
exception is explicitly retained and accepted by the Owner for staging. Independent
release review passed. The Owner subsequently authorized a coordinated v88 staging
rollout conditional on the operational gates below. It is now committed/pushed
and deployed at `e888a94`; the live reload stop is recorded in the rollout checkpoint.

The intermittent legacy recovery refresh-interruption observation remains open,
with no Store/recovery-service correction or evidenced root-cause resolution.
Deployed v87 preserves but rejects `executionCreate`; it is not a complete
Package 03 rollback target. The separately prepared accepted-reader v87 artifact
supports all Package 02 values, Package 03 draft/ticket kinds, strict Runtime and
archive validation. Its actual cache rollback and cold offline recovery pass;
the same-worker negative control retains the old deployed-v87 cache before v88
activation. The prepared v87 rollback is therefore conditional on verified v88
cache retirement; a generic partial-transfer rollback needs a distinct reviewed
cache generation. The separately prepared reserved v89 now supplies this local
artifact, accepted after focused independent re-review, with the exact Package 03 reader and
coordinated `easytimer-shell-v89` generation. Actual deployed v87→v89, active
v88→v89, missing/in-flight v88 precache failures and an interrupted actual v88
activation pass 23 focused checkpoints in total, including fresh-document
initialization, exact cache bytes and real offline browser-process restarts.
Store and all draft/pending/foreign/newer bytes remain unchanged with zero
reconciliation writes. The accepted v88 application/tests/artifact are unchanged.
See the [reserved artifact identity and operational recovery runbook](PACKAGE_03_RECOVERY_V89.md)
and [focused review evidence](archive/implementation/EDITOR-001_PACKAGE_03_V89_RECOVERY_PREPARATION.md).
Operational rollback approval and verified current server/data backups remain
gated. Version labels alone
do not identify reader compatibility or an open document's executing code.

Before a staging-triggering push obtain fresh Owner approval and confirmation
that participating old tabs/app windows are closed and pending/live operations
resolved. **The prior v87 unavailable-iPhone exception is not carried forward.**
Real iPhone/Safari v88 transition, keyboard and safe-area acceptance remain open.
The mandatory production safeguard still requires separate analysis, implementation
and review; production is NO-GO. Release commit/push and staging deployment
completed; all 41 live files match. The browser reload probe stopped before
post-reload/cache verification, so Owner acceptance is pending. The Owner's fresh
shutdown/FTP confirmations and this rollout's disposable-test-data profile-backup
waiver satisfy the operational gate; the rollout checkpoint records their limits.
The exact v89 archive and accepted evidence are durably preserved outside temporary
storage, as recorded in the rollout checkpoint. No automatic v89 deployment,
production release or Package 04. Exact artifacts, hashes, commands, exceptions,
rollback boundaries and independent reconstruction are in the
[v88 release evidence](archive/implementation/EDITOR-001_PACKAGE_03_V88_RELEASE_CANDIDATE.md).


## Historical IOS-001 preparation — local v90 correction awaiting expedited review

The Owner's actual iPhone acceptance test of deployed v88 found extreme continuous
flicker/overlap when opening the Editor keyboard. This blocks staging acceptance
and supersedes any implication that simulated Chromium keyboard geometry is
sufficient device acceptance. The Owner authorized only a minimal correction,
focused evidence and coordinated v90 preparation; stop before commit/push/deploy.

The v88 path writes keyboard-sized Editor padding, sticky offset and visible-height
limits, measures the action bar/field, and requests scrolling on viewport events.
VisualViewport scroll/resize and action-bar ResizeObserver can schedule it again;
added-phase focus also invokes it and registers another resize correction. A
controlled clamped-field/layout-feedback model against the unchanged packaged v88
produces 14 scroll requests during twelve sampled frames. This establishes a
self-reinforcing code path, not reproduction of the Owner's exact WebKit trace or
proof that no additional iOS factor exists.

The minimal correction removes those geometry writes, measurements, scroll
requests, action-bar ResizeObserver and VisualViewport scroll listener. One
coalesced presentation update on focus/blur or viewport/window resize compares
browser viewport heights and toggles only the action-bar flow state. With a
focused input/textarea/select and a reduced visual viewport, actions use normal
document flow with no internal height limit; a restored viewport returns sticky
positioning even if the input retains focus. Stable small-viewport CSS replaces
the dynamically written height limit. Safe-area padding and accessibility zoom
remain intact. Added-phase title focus stays synchronous in the user gesture,
using native browser scrolling with no timeout or deferred scroll correction.
This is the Owner-authorized IOS-001 exception to the usual sticky presentation.

Save eligibility, confirmation semantics, atomic creation, two-write direct launch,
raw drafts/tickets, exact revisions, cleanup/rollover, ownership and navigation
logic are unchanged. Existing source boundaries and regressions are retained;
obsolete tests requiring JS viewport scroll compensation now assert native focus
and stable presentation. Actual packaged v88→v90 transition/reader/offline probes
preserve all Store/draft bytes and make zero reconciliation writes.

Local validation: 622 tracked Node tests; 48 aggregate browser checkpoints; the
final focused keyboard feedback test passes on exact packaged v90 and fails on
unchanged packaged v88; 7 packaged offline checkpoints; 4 actual v88→v90 cache,
fresh-document, complete-reader and cold-offline checkpoints. PWA v90 uses
`easytimer-shell-v90` and coordinated shell/info/header/CSS/App references.
Reserved v89 remains exactly accepted, with the old keyboard presentation; it is
not an IOS-001 recovery fix and must not be automatically deployed.

Stop for expedited independent review. Actual installed iPhone Safari keyboard
opening/typing/dismissal, safe areas, orientation and DE/EN acceptance remain
mandatory after separately authorized staging deployment. The prior v88-only
shutdown/profile-backup exception is not reusable. Keep the aggregate CDP
exception, intermittent legacy recovery refresh observation, undiagnosed live
reload probe, fresh cohort/backups and mandatory production safeguard explicit.
No production release, main merge or Package 04. Exact commands, limitations,
identity and isolated review diff: [focused evidence](archive/implementation/IOS-001_V90_EDITOR_KEYBOARD.md).


### IOS-001 expedited review acceptance — 2026-12-01

Independent review passed: application/test patch independently applied to the
accepted v88 baseline; reconstructed v90 inventory SHA-256
`49811de31832c6cb1b48264a428cb46dae286fb414af32acbc32cea1a57c77ae`
matches exactly; 11/11 independent boundary/packaging tests PASS. The Owner
authorizes exact-candidate commit/push and staging deployment after fresh
operational confirmation, reusing accepted verification without implementation
changes or redundant full regression. This supersedes the earlier preparation-only
stop boundary. See the [v90 execution checkpoint](archive/implementation/IOS-001_V90_STAGING_ROLLOUT.md).
IOS-001 remains OPEN until actual iPhone success. Reserved v89 remains exact;
all retained observations and production safeguards remain open. No automatic
rollback, production release, main merge or Package 04.


### Historical IOS-001 v90 staging execution — before Owner iPhone acceptance

Fresh operational confirmation, including closure of the reopened iPhone window,
and bounded read-only retry passed. Release `8a45cb3dac350a04134325ac7c8225c84cf447dd`
is pushed to develop; staging workflow 46535906517 succeeded. All 41 live files
and 43 fresh-profile browser cache entries match the accepted v90 inventory.
Home/worker control, native Editor Library and information initialization PASS.
Original transport/harness observations are recorded without application changes
or deployment retry. Exact v89 and main remain unchanged; accepted tests reused.
Stop for actual iPhone acceptance. IOS-001, historical observations and mandatory
production safeguard remain open. See the [execution evidence](archive/implementation/IOS-001_V90_STAGING_ROLLOUT.md#completed-staging-execution--actual-evidence).


## Owner staging acceptance and closure — 2026-12-01

The Owner confirms actual iPhone keyboard interaction and restoration of the
sticky action bar PASS, and desktop functional Package 03 acceptance PASS.
Package 03 and IOS-001 are **closed for staging** on PWA v90, release
`8a45cb3dac350a04134325ac7c8225c84cf447dd`, staging workflow
[46535906517](https://github.com/nox-vobiscum/easytimer/actions/runs/46535906517).
This records the Owner's reported checks only. It does not claim separate
orientation, safe-area, DE/EN, accessibility zoom, offline/device-restart,
interruption, or every iPhone/Safari/installed-PWA scenario was tested.

Non-blocking Owner observation: adding a phase collapses previously expanded
phase details while retaining all entered data. Defer the correction to
**Package 08**: adding a phase must preserve every existing phase's expanded or
collapsed disclosure state and all entered data. No fix is included now.

Historical unresolved observations remain open: the accepted aggregate CDP
handoff exception, intermittent legacy recovery refresh observation, undiagnosed
v88 live reload probe, and development-only DEVENV-001/sync startup observation.
The staging acceptance does not establish root-cause fixes for them. The mandatory
incompatible-planning-write production safeguard remains OPEN; production is
NO-GO. Complete compatible-reader requirements and separate operational recovery
approval remain binding. Reserved v89 remains exact, retains the old keyboard
presentation, and must never deploy automatically. No production release, main
merge, version bump, deployment or Package 04 is authorized by this closure.

Documentation-only closure is authorized with `[skip ci]`, no application changes
or redundant regressions. [Package 08 criterion](backlog.md#package-08--preserve-existing-phase-disclosure-states-acceptance-criterion)
and [binding phase disclosure decision](EDITOR-001_UX-002_MOBILE_DESIGN_2026-11-24.md#package-08-acceptance-criterion--adding-a-phase).
