# EDITOR-001 Package 03 Slice 03.3 — independent review evidence

Date: 2026-11-30. Status: **accepted after focused independent re-review**.
R-001/R-002 are resolved; no new blocking findings. The Owner accepted
proportionate revalidation and authorized finalization, commit and push to develop
at PWA v87 without deployment (`[skip ci]`). The sections below retain the
historical review stages and exact evidence; their earlier stop instructions
are superseded by this acceptance. Release v88 preparation is separately
authorized and stops before version commit/push and staging deployment.

The authorized scope is the [Package 03 checkpoint](../../PACKAGE_03_SAVE_AND_DRAFT_LIFECYCLE.md#slice-033-implementation-checkpoint--awaiting-independent-review),
[UX-001 §10](../../EDITOR-001_UX-001_DECISIONS_2026-11-16.md#10-global-editor-save--navigation)
and superseding [UX-002 §7](../../EDITOR-001_UX-002_MOBILE_DESIGN_2026-11-24.md#7-global-sticky-action-bar--explicit-labels-confirmed).
The [working contract/DoD](../../BRIEFING.md) and
[DEVENV-001 findings](../../backlog.md#devenv-001--linux-development-verification-and-migration-findings)
apply. No separate product decision was introduced.

## Baseline, 03.2 closure and actual environment

| Boundary | Verified evidence |
| --- | --- |
| Branch / 03.3 baseline | develop, `5fb202d40b28e779e55d5b0d55e61501c49393da` |
| 03.2 acceptance | Focused independent re-review passed; R-001 resolved with no new blockers; proportionate revalidation accepted. |
| Reviewed-file integrity | All 19 review hashes matched before seven acceptance-only documentation edits; committed source/tests matched reviewed snapshots. Staged/index and final committed blobs matched the closure hashes. |
| 03.2 commit/push | `Finalize Slice 03.2 atomic Event Save and recovery [skip ci]`; remote develop equals baseline; checkout was clean after push. |
| Remote main | `81d86305a6ad84230675290c7d0ad35042d48177`, unchanged |
| Deployment | No Actions run for the 03.2 commit; `[skip ci]` suppressed automatic staging. No deployment was performed. |
| Hosting readback | Staging HTTP 200, CSS/App v87; production HTTP 200, CSS/App v67. Read-only shell identity verification. |
| Native WSL2 | Linux x86_64, kernel `6.6.87.2-microsoft-standard-WSL2` |
| Node / npm | `/usr/bin/node` 22.22.1; `/usr/bin/npm` 9.2.0 |
| Chrome | `/usr/bin/google-chrome`, 158.0.8127.88, normal sandbox; short `/tmp` profile base |
| Artifact | 41 files, PWA v87; no version, allowlist, manifest or worker change |

Native commands use the existing verified environment. No installation, PATH
change, security-control change, DEVENV-001 correction or sync correction was
made. Native tool execution was needed for the WSL browser/process environment.

## Implementation and review anchors

| Requirement | Evidence |
| --- | --- |
| Dirty/new vs clean actions | `syncSaveButton` updates status, button hierarchy, disabled Save and hidden clean discard. Untouched new drafts retain first-Save eligibility and write-free unconfirmed departure. |
| Save and Save & Back | `save(destination)` invokes the same validated Save. `completeTemplateWrite` awaits successful refresh before `showLibrary`; matching kind/ID targets final focus after the mutation's final render. |
| Confirmed binding | Planner, Store and recovery source are byte-identical to 03.2. Existing accepted canonical baseline and exact revision rebase remain the authority. |
| Memory-only intent | `saveDestination` is reset by draft creation/clear/adoption and exact-source absence. Real App reload tests initiate Save & Back, restore both Event create/update tickets and confirm targets in the Editor with zero Recheck writes. No durable navigation field is added. |
| Pending/failure behavior | In-flight, uncertain and incomplete-refresh states block Save, navigation, discard and host retarget. Validation/rejected writes stay editable. Target Recheck navigates only in the originating document; source permits explicit retry, third state stays locked. |
| Cleanup/refresh | Confirmed-write refresh retry performs zero Store writes. Failed exact cleanup leaves the old record and reports it after Library return. A newer same-context checkpoint and a foreign record survive Save & Back. |
| Shared leave guard | `canLeaveDraft` protects Library departure, host close and explicit active-Workspace retarget. Rejected confirmation retains raw fields and exact checkpoint. Accepted departure discards only the caller's exact recovery record. |
| Navigation | Active retarget advances the existing open generation; App reports rejected open. Existing navigation/ownership/Runtime regressions remain active. |
| Save presentation | Existing disclosure, focus and scroll assertions retained. New-title reveal and action-bar layout share a visibility calculation; exact obsolete pixel deltas are replaced by direction, exact correction counts and actual visibility assertions. |
| Sticky/mobile | One action group, DE/EN full labels, existing theme surface, 44px controls, wrapping at words, safe-area padding, measured viewport/keyboard inset, constrained bar scroll and keyboard-dependent document scroll space. |

Changed application files: [Workspace](../../../src/js/editor-workspace.mjs),
[App](../../../src/js/app.js), [styles](../../../src/css/styles.css).
Tests: [Workspace browser](../../../tests/editor-workspace-browser.mjs),
[boundary](../../../tests/editor-workspace-boundary.test.mjs),
[planning browser](../../../tests/editor-planning-browser.mjs),
[duration browser](../../../tests/editor-duration-browser.mjs),
[offline artifact browser](../../../tests/artifact-offline-browser.mjs).
Existing Cancel selectors become explicit dirty discard or clean Back; write,
identity, raw-field, conflict, reconciliation and ownership assertions remain.
All supporting docs, backlog, terminology, README and changelog are updated.

## Original reviewed verification

Final command results and complete logs are bundled with the exact baseline
patch, final snapshots/SHA256 hashes, verified artifact and screenshots.

- Full tracked Node suite: 621 passed, zero failures/skips.
- Focused Workspace browser: passed, including all six R-001 rollover paths,
  real App reload, global actions, exact Library focus and DE/EN/theme/keyboard.
- Regular complete browser suite: exit 0, 45 PASS checkpoints; Workspace,
  Runtime/ownership, navigation, planning, mobile/PWA and Quick regressions pass.
- Packaging and inventory verification: exit 0, 41 files, PWA v87.
- Packaged offline artifact: exit 0, 7 PASS checkpoints, including true offline
  cold start and missing-cache negative control.
- Syntax checks for all changed JS and staged/unstaged whitespace checks: exit 0.

Run from the repository root in native WSL with the documented executables:

```bash
mapfile -t test_files < <(git ls-files '*test.mjs')
node --test "${test_files[@]}"
EASYTIMER_BROWSER=/usr/bin/google-chrome TMPDIR=/tmp \
  EASYTIMER_NATIVE_WORKSPACE_ONLY=1 node tests/browser-check.mjs
EASYTIMER_BROWSER=/usr/bin/google-chrome TMPDIR=/tmp node tests/browser-check.mjs
node tools/release/package.mjs --output /tmp/p033-review-artifact-new
node tools/release/package.mjs --verify /tmp/p033-review-artifact-new
EASYTIMER_BROWSER=/usr/bin/google-chrome TMPDIR=/tmp \
  node tests/artifact-offline-browser.mjs
git diff --check
git diff --cached --check
```

Use a new empty output directory. Optional `EASYTIMER_SCREENSHOT_DIR` points to
an existing task-owned directory. The eight action-bar images show the disposable
Workspace fixture at 320×640 and 568×320, DE/EN, Light/Dark; System is checked
programmatically. Fixture-only Quick controls can appear beside it; the full
App view-isolation regression remains separate and active. Screenshots establish
Chromium layout, not actual iPhone behavior.

## Exceptions, scope and remaining gates

Development failures and corrective evidence are retained, including obsolete
Cancel/form/Retry selectors, the duplicate-focus correction, keyboard-end scroll
space and narrow-label wrapping. One earlier legacy refresh-interruption fixture
run could not find its recovery row; unchanged repetition and the final focused
run passed the same scenario. No Store/recovery-service change was used to address
that observation. Complete logs distinguish intermediate failures from final
verification.

The initial offline run also encountered obsolete Cancel selectors. Both dirty
discard and clean Back selectors were maintained in the same slice; the complete
offline suite then passed without changing its cache, lifecycle or Store assertions.

## Review bundle and reproduction

Local bundle: `/tmp/vscode-agent-codex-sandbox-LhgXMs/EDITOR-001-03.3-review-evidence.tar.gz`.
It contains the complete `final.patch` from the exact 03.2 commit, all 17 final
changed-file snapshots and SHA256 hashes, command/result manifest, complete
logs including intermediate failures, eight responsive screenshots, the 41-file
verified production artifact, final remote/hosting state and 03.2 integrity/closure
evidence. `reproduce.py` applies the patch to a disposable local clone of the
baseline and compares every final file hash. It neither modifies the repository
nor commits. Run it with the bundle directory and repository path; then run the
documented tests from the disposable reconstruction. `check-scope.py` verifies
the narrow file allowlist, unchanged protected native modules and versions,
empty staging area and changed-JS syntax. The final reconstructed files and scope
checks passed. The separate bundle SHA256 is supplied with the delivery.

Installed iPhone Safari, actual software keyboard and hardware safe areas were
**not tested locally**. This remains the explicit device/Owner acceptance gate;
Chrome emulation and a simulated visual viewport do not close it. Production
safeguard and the **complete compatible-reader rollback** requirements stay open.
The development-entry/sync defect remains outside scope. No Library redesign,
overlay, responsive two-column Editor, B2, Package 04, Runtime/Store/schema change,
03.3 commit/push, deployment or version bump is included.

Independent review should inspect the confirmation/refresh navigation boundary,
memory-only intent, exact cleanup/foreign-record preservation, shared host guard,
final record focus and constrained-viewport reachability. Stop at this gate.


## Focused R-001/R-002 correction evidence

Independent review passed the original slice except for the two Owner findings.
Only R-001/R-002 corrections are implemented; they **await focused re-review**.
All 17 original review hashes matched before edits. The additional affected
[main browser runner](../../../tests/browser-check.mjs) was unchanged in the
reviewed slice and is snapshotted from the exact 03.2 HEAD blob. The previous
review bundle remains unchanged as historical evidence.

### R-001 — asynchronous Editor retarget boundary

[Workspace](../../../src/js/editor-workspace.mjs) now renders the existing
localized loading presentation immediately after clearing an Editor for a
PLANNED read. Each `beginExecution` advances the generation. Only the current
active read may install its result, begin recovery or focus; obsolete success,
close and competing navigation cannot affect a newer raw draft. A rejected read
returns to the Library with feedback. Initial-loading retarget restarts the
existing owner-checked Workspace navigation read with the latest target and
retains the original `afterPresentation` barrier. Additional presentation barriers
are combined with it; an already fulfilled later barrier cannot bypass the
original pending barrier. Old continuations cannot
consume that target or install their Workspace. Host cancellation remains
available during read-only loading. Account changes are blocked during the
initial or draft read and released by completion/close. Pending mutation and
Save ownership/leave guards remain unchanged.

Focused browser evidence covers an existing Template retargeted to a delayed
Event, localized rerender during loading, host close/cancellation, a newer
Template with raw edits and rejected competing navigation, two out-of-order
Event results with retained current edits, Library Edit rejection, initial
presentation barrier and delayed Workspace retarget, initial cancellation,
initial Template/Archive targets, exact current focus/recovery preservation and
zero authoritative Store writes. The fixture uses the same serial navigation
read barrier as the App. Delayed result gates start after each Writer read has
released its lock, isolating completion order from the separate lockBusy path.
Actual App navigation and ownership regressions remain in the full suite.

### R-002 — untouched new status

The exact subdued status is Not yet saved / Noch nicht gespeichert for an
untouched new draft, Unsaved changes / Ungespeicherte Änderungen for raw changes,
and Saved / Gespeichert for a clean persisted draft. Status uses `dirty()` and
persistence eligibility separately. Save/Save & Back remain available before the
first Save; dirty confirmation still depends on edits alone. DE/EN tests exercise
new and persisted Templates/Events, edits and reversion, disabled/enabled Save,
and write-free departure. Existing confirmed-Save, atomic creation, exact revision,
reconciliation and cleanup assertions remain active. Existing Save assertions
now inspect the exact status element. The original non-status Saved. feedback
copy remains unchanged.

### Proportionate revalidation and development observations

Final results are in the correction manifest and complete logs:

- Native full Node suite: 621 pass, zero failures/skips (`node-reviewed-final.log`).
- Focused Workspace browser: 22 PASS checkpoints (`browser-focused-eighth.log`),
  including both corrections, all six legacy rollover paths and real App reload.
- Complete native browser: exit 0, 47 PASS checkpoints (`browser-reviewed-final.log`),
  including the complete 22-checkpoint Workspace coverage on the final combined
  presentation-barrier source/test state and existing App/Runtime/ownership/navigation.
- Packaged offline: exit 0, 7 PASS checkpoints (`offline-reviewed-final.log`),
  including actual cold start and missing-cache negative control.
- Final package/inventory: 41 files, PWA v87; unchanged versions/allowlist/worker.
- Scope, whitespace, changed-JS syntax, reviewed/final hashes and reconstruction
  checks are independently reproducible from the correction bundle.

Development logs are retained, not presented as passing verification. A restricted
Node run reported only file-level process totals and two sync-tool process errors;
the documented native run passed all 621 tests. The initial browser run exposed
old Saved. selectors, including a later offline-first-start regex; these now
assert the exact accepted Saved status. Several runs
counted an extra scroll in the synthetic title/viewport probe. An unchanged
reconstructed reviewed control passed, as did later corrected runs. The probe
now places the action bar in that same synthetic coordinate system, keeping the
exact correction-count and visibility assertions; real sticky-bar geometry is
still tested separately with the new DE/EN copy. Production layout code/CSS is
unchanged from review. Two runs also encountered the previously reported legacy
refresh-interruption recovery-row timing observation. No Store/recovery-service
change was made; the final focused run passed that unchanged scenario. A diagnostic
run additionally exposed an immediate post-Edit test race; the helper now waits
for the explicitly asynchronous Editor mount. New-test development failures
included a literal gate name and racing Writer reads; corrected gates control
read completion after lock release. These are test corrections, not Store retry
or ownership changes. One complete run passed Workspace and then hit a CDP
"Inspected target navigated or closed" error at the disposable-document boundary.
The final full run passed all 47 checkpoints. No unresolved failing check remains.

### Isolated correction bundle and focused review boundary

Bundle: `/tmp/vscode-agent-codex-sandbox-LhgXMs/EDITOR-001-03.3-focused-corrections.tar.gz`.
`correction-only.patch` applies only the R-001/R-002 changes to the snapshotted
reviewed slice. `final.patch` reconstructs the complete uncommitted slice from
`5fb202d40b28e779e55d5b0d55e61501c49393da`. Reviewed/final snapshots and SHA256
maps, command/results, complete logs, final package and read-only remote state
are included. `reproduce.py` builds both complete and correction-only disposable
reconstructions and verifies every final hash without committing or changing
this checkout. `check-scope.py` also verifies that all source, workflows and tools
outside the reviewed slice/correction remain byte-identical and staging is empty.

The correction changes only Workspace source, affected browser assertions/helpers,
the Package 03 checkpoint, briefing, scoped backlog/changelog, terminology and
this report. The accepted App/CSS, Store/Runtime/planner/recovery services, direct
launch, revision/schema/format and navigation ownership reader are unchanged.
Remote develop/main remain at the reported 03.2 closure/main hashes. No commit,
push, deployment, version bump, DEVENV-001/sync correction, 03.3 scope expansion
or Package 04 is included. Installed iPhone Safari/keyboard/safe-area verification,
production safeguard and complete compatible-reader rollback remain open.
Stop at focused re-review of R-001/R-002.


## Acceptance and reviewed-file integrity — 2026-11-30

Focused independent re-review passed R-001/R-002 with no new blockers. All 18
accepted final SHA256 hashes matched before acceptance-only documentation edits.
Source/tests remain exactly as reviewed; the accepted 621 Node, 47 complete
browser and 7 offline checkpoints are reused without claiming a new test run.
Local/remote develop were `5fb202d40b28e779e55d5b0d55e61501c49393da`; main
remains `81d86305a6ad84230675290c7d0ad35042d48177`. Read-only hosting confirmed
staging v87 / production v67, and the last staging Actions run remains 45645403009.
The implementation commit uses `[skip ci]` to prevent automatic staging.
Committed blob integrity and push identity are recorded in the subsequent
Package 03 release evidence.

The intermittent legacy refresh-interruption recovery-row observation remains
open: no root-cause correction or resolution is evidenced by final passing runs.
Actual installed iPhone, mandatory production safeguard and complete compatible
reader rollback gates remain open. The v87 situational rollout exception is not
reused for the next staging release.


## Commit/push closure and subsequent release gate

Finalized at `127065061163c764bc3fabc7e6d7ecfe8a52e750`, pushed normally to
develop without deployment. All 18 committed blobs match closure hashes; source/
tests match accepted review hashes. Checkout was clean at v87; `[skip ci]`
suppressed staging, and remote SHA/absence of Actions run were verified.
PWA v88 is now a separate uncommitted release candidate. The
[release evidence](EDITOR-001_PACKAGE_03_V88_RELEASE_CANDIDATE.md) records artifact
transition/compatibility/rollback, open legacy refresh observation and aggregate
CDP execution exceptions. Device/production/operational rollback gates remain open.
