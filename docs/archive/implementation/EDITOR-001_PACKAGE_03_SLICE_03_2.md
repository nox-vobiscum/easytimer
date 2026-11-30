# EDITOR-001 — Package 03 Slice 03.2 review evidence

Date: 2026-11-30. Status: initial independent review accepted atomic creation
and supplied automated evidence subject to **Major R-001**. Its correction
passed focused independent re-review: **R-001 resolved, no new blocking findings,
proportionate revalidation accepted**. The Owner authorized finalization, commit
and push of 03.2 without deployment, followed by separate 03.3 implementation
that must stop at independent review. Historical results below retain their
original pre-commit context.

The binding scope and decision history remain in the
[Package 03 checkpoint](../../PACKAGE_03_SAVE_AND_DRAFT_LIFECYCLE.md).
The working contract is [BRIEFING](../../BRIEFING.md); native Linux commands
and the unrelated development-entry exception come from
[DEVENV-001](../../backlog.md#devenv-001--linux-development-verification-and-migration-findings).

## Original implementation state and execution environment

| Item | Observed state |
| --- | --- |
| Initial checkout | `develop`, clean working tree and staging area |
| Local HEAD, initial fetched remote and final remote develop | `6447dc297ebbd28b8a84bb324414f6ea74044a7d` |
| Reviewed 03.1 ancestor | `81bb33d2c39c9df214b0e9beae69aa28a730c21c` |
| Remote main | `81d86305a6ad84230675290c7d0ad35042d48177` |
| OS / kernel | Native Linux x86_64, WSL2, `6.6.87.2-microsoft-standard-WSL2` |
| Node | `/usr/bin/node`, 22.22.1 |
| npm | `/usr/bin/npm` resolves to `/usr/share/nodejs/npm/bin/npm-cli.js`, 9.2.0 |
| Chrome | `/usr/bin/google-chrome`, native `/opt/google/chrome/chrome`, 158.0.8127.88 |
| Staging HTTP | `https://et.rbsnet.at/`, 200, CSS/App v87 |
| Production HTTP | `https://easytimer.at/`, 200, CSS/App v67 |
| Last staging workflow | [45645403009](https://github.com/nox-vobiscum/easytimer/actions/runs/45645403009), success, `742584093a518d29abff146ad9ec5a23428d3393` |
| Final application version | PWA v87; no shell, CSS, worker or manifest version change |

`git fetch --no-tags origin` completed before implementation. Final
`git ls-remote origin refs/heads/develop refs/heads/main` confirmed the same remote
heads. HTTPS reads and the GitHub workflow lookup were read-only. They establish
shell/deployment identity, not new Owner or device acceptance.

The restricted execution context could not resolve GitHub or see Chrome.
Native execution verified both successfully. The first restricted Node run
reported file-level results (32/37 passing) without usable nested test detail;
subsequent native runs supplied the full TAP results below. A separate nested
Node `spawnSync git` scope check returned EPERM in the restricted context; the
shell-based scope/syntax check passed without changing security settings.
Native browser runs used a short `/tmp` profile base and Chrome's normal sandbox.
No browser/runtime installation, upgrade, PATH change or DEVENV-001 correction
was made.

## Implementation and acceptance evidence

| Acceptance boundary | Implemented behavior and independently repeatable evidence |
| --- | --- |
| Atomic first Save | `saveNewDraft` uses `createPlannedExecutionFromDraftInRecord` under the existing writer. Tests observe the unchanged source before the only write, then the final edited canonical plan at aggregate +1 / Event revision 1. No intermediate Event or second plan update. |
| Independent identity / provenance | New Event ID and Template source reference; source Template unchanged; phase IDs/order and Event Information retained. Existing notes start empty, Attempt null and runtime revision 0. |
| Unchanged copied draft | First Save remains eligible without an edit. Real App test saves a copied plan in one revision, then clean repeated Save adds none. Empty agenda, unnamed phases and unspecified timeboxes retain Package 02 planning semantics. |
| Subsequent updates / 03.1 | Confirmed Save stays in the same Editor and rolls to exact committed aggregate/entity revisions. Second Save updates the same ID. Stale edits fail without borrowing later revisions. Existing Template Create/Update, canonical rebase, raw input, focus/disclosure and clean Save tests remain. |
| Failure before Store write | Invalid input, stale revision, missing Template, duplicate ID and failed ticket preparation leave Store bytes unchanged. Browser recovery-readback fault aborts the write and a restored ticket reconciles the exact source as absent. |
| Failure after Store write | Store readback and late lock acknowledgement retain exact `{ draft, executionId, source, target }` creation tickets or existing update tickets. Target/source/third/unreadable/forged-ticket service tests confirm exact outcomes with zero Recheck writes. |
| Durable editable drafts | New Event checkpoints immediately; existing PLANNED draft persists on edit. Real document reload and localStorage restore name, invalid duration text, information, phase IDs and original baseline. Resource placeholders/invalid links remain raw until explicit Save. |
| Durable pending operations | Creation and update tickets checkpoint synchronously before the authoritative write. Real App fault injection, real document reload and Restore recover both kinds; editing remains disabled until read-only Recheck confirms. No navigation intent is replayed. |
| Exact source / conflicting state | Restored exact source retains raw draft and prior baseline and requires explicit Save. A divergent Store remains unresolved with editing/leave blocked. Recovery baseline, revision and lifecycle conflicts remain inspectable/exportable without writable adoption. |
| Legacy partial creation | Existing `plan` codec shape stays valid. Restored legacy observation binds the already-created source-plan Event, preserves edited content under a fresh recovery binding and requires explicit update. Recheck writes zero and allocates no replacement Event. |
| Competing contexts / cleanup | Service tests reject stale savedAt and foreign same-version bindings and preserve newer checkpoints. Confirmed cleanup/refresh failures retain the exact new baseline and cannot replay persistence. The next edit uses a fresh recovery ID; old unresolved/foreign/newer records survive. |
| Runtime / archive guarantees | Tests compare unrelated PLANNED/ACTIVE/SUSPENDED/COMPLETED records and active runtime byte-for-byte. RUNNING Attempt/Run/clock invariants, ownership, archive immutability, navigation, direct launch and recovery regressions all pass. Direct launch implementation is unchanged and retains two writes into READY. |
| Compatibility / scope | Aggregate schema 1, domain schema 2 and recovery schema 1 remain. `executionCreate` is an additive pending discriminator; existing `plan` and `executionSave` shapes remain. No migration, repair, V1 conversion, second Store or pending registry. Version/Runtime/lock/launch/sync files have no diff. |

The six source files are
[Store](../../../src/js/editor-storage.mjs),
[Planner service](../../../src/js/editor-planner-service.mjs),
[Recovery codec](../../../src/js/editor-draft-recovery.mjs),
[Shared draft recovery service](../../../src/js/editor-template-draft-recovery-service.mjs),
[Workspace](../../../src/js/editor-workspace.mjs) and
[App injection](../../../src/js/app.js).

Focused tests extend the existing
[Planner tests](../../../tests/editor-planner-service.test.mjs),
[Recovery service tests](../../../tests/editor-template-draft-recovery-service.test.mjs),
[Workspace browser tests](../../../tests/editor-workspace-browser.mjs),
[zero-phase browser regression](../../../tests/editor-planning-browser.mjs) and
[boundary checks](../../../tests/editor-workspace-boundary.test.mjs).
Documentation updates are included in the briefing, package checkpoint, backlog,
changelog, README, architecture reference and terminology mapping.

## Original pre-R-001 commands and actual results

Run from the repository root in native WSL with the verified native executables.
The full tracked Node suite has 37 files; the 11 new tests are in existing files.

```bash
mapfile -t test_files < <(git ls-files '*test.mjs')
node --test "${test_files[@]}"
# Exit 0: 609 tests, 609 pass, 0 fail/cancelled/skipped/todo.

node --test tests/editor-planner-service.test.mjs \
  tests/editor-template-draft-recovery-service.test.mjs \
  tests/editor-draft-recovery.test.mjs tests/editor-storage.test.mjs \
  tests/editor-launch-service.test.mjs tests/editor-workspace-boundary.test.mjs
# Earlier focused native run: exit 0, 179 tests; final full suite includes
# the two subsequent RUNNING/foreign-binding tests as well.

EASYTIMER_BROWSER=/usr/bin/google-chrome TMPDIR=/tmp node tests/browser-check.mjs
# Final exit 0: all 38 PASS checkpoints.

EASYTIMER_BROWSER=/usr/bin/google-chrome TMPDIR=/tmp \
  EASYTIMER_ZERO_PHASE_PLANNING_ONLY=1 node tests/browser-check.mjs
# Exit 0: all 4 focused checkpoints.

EASYTIMER_BROWSER=/usr/bin/google-chrome TMPDIR=/tmp \
  node tests/artifact-offline-browser.mjs
# Exit 0: all 7 checkpoints, including actual offline cold start and negative control.

node tools/release/package.mjs --output NEW_EMPTY_ARTIFACT_DIRECTORY
node tools/release/package.mjs --verify SAME_ARTIFACT_DIRECTORY
# Both exit 0: 41 files, PWA v87, inventory and checksum verification pass.

# Each changed JavaScript module and browser/test file:
node --check FILE
# All exit 0.
git diff --check
git diff --cached --check
# Both exit 0. Staging area remains empty.
```

The review bundle contains the exact final patch, this report, source/test hashes,
command/status manifest, complete TAP/browser logs, inventory and the verified
local artifact. Its `check-scope.sh` verifies the allowed files, unchanged HEAD,
empty staging area, JavaScript syntax and whitespace. To reproduce the patch,
start from the exact baseline and apply it in a disposable checkout; no commit
or deployment is needed.

Earlier failed attempts are retained as evidence:

- `browser-workspace-final.log`: added dirty-Event Cancel reached its expected
  confirmation; the fixture initially omitted handling it. The test now explicitly
  handles the existing confirmation. The passing full browser run covers it.
- `browser-full-first.log`: zero-phase regression still expected a source-plan
  intermediate Event. It now asserts the final edited plan, one write and clean
  zero-write Save after Recheck. The focused and final full runs pass.
- `browser-full-navigation-attempt.log`: CDP target navigated/closed before test
  checkpoints. The unchanged retry completed all 38 checkpoints. No harness or
  unrelated environment fix was folded into this slice.

## Independent review boundary

Review the Store transformation and new reconciliation ticket validation first,
then raw-draft binding, pre-write checkpoint protection, pending adoption and
exact cleanup/rollover. Compare the patch with the acceptance matrix and raw
logs. The first independent review accepted atomic creation and automated
evidence subject to R-001; the implementing agent does not claim acceptance
of the correction. The working tree is intentionally uncommitted and unstaged
on `develop`.

Owner acceptance, real iPhone verification, Slice 03.3 and the separately scoped
production safeguard/compatible-reader rollback remain open. A rollback reader
must understand the additive pending discriminator and all accepted planning
values. The documented DEVENV-001 development-entry/sync defect remains outside
scope; its isolated browser harness was not rerun or corrected. The original automated results above remain historical pre-correction evidence.
Focused independent re-review subsequently resolved R-001 and accepted the
correction and proportionate revalidation below.


## R-001 correction and focused re-review evidence

The reviewer identified potential loss of retained edits while rolling a legacy
`plan` ticket to the existing Event binding: `acceptSavedDraft()` retired the
original durable checkpoint, began a clean memory-only session and awaited
Workspace refresh before retained edits reached a replacement checkpoint.
The owner authorized **R-001 only**. The accepted atomic creation implementation
and all other accepted behavior were preserved.

The Event recovery service now exposes a narrow synchronous
`rolloverLegacyPlan(baseline, draft)` operation. Its candidate is a fresh
existing-Event record, with the confirmed ID and revisions, canonical persisted
source-plan baseline, all retained raw edits and no pending ticket. It validates
the exact retained plan and original expected persisted plan. The recovery Store
must confirm the entire candidate through its existing exact readback before the
service installs the new session or attempts old-record removal. Write failure,
readback mismatch or readback uncertainty keeps the old pending session and
checkpoint; no uncertain replacement is deleted. Confirmed replacement permits
retiring only the full exact original record, including raw edits and pending
ticket. Cleanup failures and foreign/newer changes preserve the replacement and
any record that cannot safely be retired.

Overlapping records stay separate and available for explicit selection. Recheck
never writes the authoritative Store, generates an Event, silently adopts newer
edits, repurposes a recovery record or sweeps overlaps. An older ticket observes
only its original revision-1 Event; after explicit Save advances that Event it
stays unresolved. Older replacement drafts become read-only conflicts against
later committed revisions. Only an explicit Save writes the same existing Event.

The Workspace clears pending state only after replacement confirmation, then
refreshes separately. Failed/interrupted refresh cannot lose retained edits.
Legacy cleanup/refresh messages in DE/EN distinguish the confirmed Event from
its still-unsaved retained edits. Retry refresh never reports those edits Saved
and never writes. General confirmed-Save and two-write direct-launch behavior
remain unchanged.

### Exact correction scope

Only the shared recovery service, Workspace, their existing service/browser test
files, and the changelog, briefing, Package 03 checkpoint, architecture reference,
backlog and this report differ from the captured pre-R-001 workspace. The snapshot
and hash comparison preserve every other previously accepted Slice 03.2 file
byte-for-byte. No Runtime, lock, Store transformation, planner, codec, App startup,
launch, version, sync or DEVENV-001 correction was added.

Current local and read-only remote verification again found `develop` at
`6447dc297ebbd28b8a84bb324414f6ea74044a7d`; remote main remains
`81d86305a6ad84230675290c7d0ad35042d48177`. Native WSL versions remain Node
22.22.1, npm 9.2.0 and Google Chrome 158.0.8127.88. The starting working tree
contained the accepted uncommitted 03.2 implementation; it was snapshotted before
correction rather than reset or staged. Deployment observations above are from
the original implementation verification; R-001 performed no deployment.

### Final verification

| Command / boundary | Actual result and log |
| --- | --- |
| Focused Node recovery + codec + Workspace boundaries | Exit 0, **60/60 tests**, `node-focused-complete.log` |
| Complete tracked Node suite | Exit 0, **621/621 tests**, `node-full-complete.log` |
| Native focused Workspace browser, including real App document reload | Exit 0, **18 PASS checkpoints**, `browser-workspace-complete.log` |
| Production package and verified inventory | Both exit 0, **41 files, PWA v87**, `package.log`, `inventory.log` |
| Narrow correction scope, unchanged baseline/branch, empty staging, syntax and whitespace | Exit 0, `scope-and-syntax.log` |
| Full patch and R-001-only patch reproduction/hash comparison in disposable directories | Exit 0, `patch-reproduction.log` |

```bash
node --test tests/editor-template-draft-recovery-service.test.mjs \
  tests/editor-draft-recovery.test.mjs tests/editor-workspace-boundary.test.mjs

mapfile -t test_files < <(git ls-files '*test.mjs')
node --test "${test_files[@]}"

EASYTIMER_BROWSER=/usr/bin/google-chrome TMPDIR=/tmp \
  EASYTIMER_NATIVE_WORKSPACE_ONLY=1 node tests/browser-check.mjs

node tools/release/package.mjs --output NEW_EMPTY_ARTIFACT_DIRECTORY
node tools/release/package.mjs --verify SAME_ARTIFACT_DIRECTORY

node --check CHANGED_JAVASCRIPT_FILE
git diff --check
git diff --cached --check
```

The 12 new service regressions cover durable ordering and fresh-context adoption;
write failure, readback throw/mismatch, interruption after confirmation before
cleanup, removal failure/uncertainty, foreign/newer and same-version changed old
records, unrelated checkpoints, replacement ID collision, invalid binding or
retained data, and newer edits in an overlapping context. The browser covers six
legacy scenarios (write failure, uncertain readback, cleanup failure, refresh
interruption, refresh failure/retry, success), comparing full canonical baseline,
raw draft, Event ID, authoritative Store bytes and exact write count. All six
reconcile with **zero authoritative Store writes**. Reload restores raw invalid
input; the subsequent explicit Save updates revision 1 to 2 exactly once without
adding an Event. Cleanup-failure leftovers cannot overwrite that updated Event;
uncertain overlapping replacements survive unchanged and become conflicts.

Proportionate revalidation reran the complete Node suite because the recovery
service is shared, plus the focused Workspace browser that covers both Template
and Event paths, real App reload, accepted 03.1 behavior and the new fault cases.
Packaging verifies the changed source payload and unchanged graph/version. The
accepted original 38-checkpoint full browser and 7-checkpoint offline runs were
not repeated: no Runtime, startup graph, worker, manifest, launch or navigation
contract changed. Their results remain explicitly historical above.

The first focused Node attempt (`node-focused.log`, exit 1, 58/59) used an invalid
new same-version-change fixture: draft content changed without the matching
legacy retained ticket. The fixture now preserves the existing codec invariant;
no assertion or production validation was weakened. Subsequent focused/full
runs pass; all intermediate logs and exit statuses are retained in the manifest.

### Review bundle and reproduction

The original pre-correction bundle is preserved unchanged:
`/tmp/vscode-agent-codex-sandbox-LhgXMs/EDITOR-001-03.2-review-evidence.tar.gz`,
SHA256 `6a1db37718170bb5218bd05db1041105d4cbc2151b98f984478af62fc4a26235`.

The updated bundle is
`/tmp/vscode-agent-codex-sandbox-LhgXMs/EDITOR-001-03.2-R-001-review-evidence.tar.gz`.
Its directory is `p032-r001-evidence`. It contains the original workspace snapshot
and hashes, isolated `r001-only.patch`, complete `final.patch` from the exact
baseline, final file snapshots/hashes, report, full command/status manifest,
complete logs and verified local artifact. `check-r001-scope.sh` checks the narrow
delta and delegates the existing 03.2 scope/syntax checks. Reproduction checks
apply the complete patch to the baseline and the correction patch to the saved
pre-R-001 files, then compare every final changed file by SHA256. No repository
commit or deployment is required.

Focused independent re-review should inspect replacement readback before exact
old-record removal, preservation on uncertain confirmation and cleanup,
overlapping records after newer edits, and zero-write legacy reconciliation.
**R-001 correction accepted after focused independent re-review.** No new
blocking findings remain. Source/tests were compared to every reviewed hash
before acceptance-only documentation edits. Finalization and commit/push of
03.2 are authorized; the commit carries `[skip ci]` to prevent the staging
workflow from deploying. Production safeguard and the complete compatible-reader
rollback remain open. Slice 03.3 is separately authorized, uncommitted and gated
on its own independent review; no deployment or version bump is authorized.

## Finalization and remote verification — 2026-11-30

Owner authorization was executed: commit
`5fb202d40b28e779e55d5b0d55e61501c49393da` on `develop`, subject
`Finalize Slice 03.2 atomic Event Save and recovery [skip ci]`, was pushed.
All 19 accepted review hashes matched before seven acceptance-only documentation
updates. Source/tests remained byte-identical; the staged/index and committed
blobs matched the final hashes. The checkout was clean immediately after push.
Remote develop matched the commit and remote main remained
`81d86305a6ad84230675290c7d0ad35042d48177`. GitHub Actions returned no run for
this commit; `[skip ci]` prevented the source/test push from deploying to staging.
The closure evidence is retained with the subsequent
[03.3 review evidence](EDITOR-001_PACKAGE_03_SLICE_03_3.md). Later uncommitted
03.3 changes are a separate delta from this accepted commit. No deployment,
version bump, production safeguard closure or rollback acceptance occurred.
