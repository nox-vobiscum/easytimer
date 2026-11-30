# IOS-001 — exact reviewed v90 staging rollout

Date: 2026-12-01. Independent review **PASS**; fresh operational gates **CONFIRMED**.
**Package 03 and IOS-001 CLOSED FOR STAGING after Owner acceptance (2026-12-01).**
Earlier pending-device and stop instructions below are historical execution records;
unresolved observations and production safeguards remain open.

## Authority and immutable candidate

The Owner authorizes finalization, commit/push to develop and staging deployment
of the exact reviewed candidate after fresh operational confirmation. Reuse
accepted evidence; no redundant full regression or implementation changes.
Independent application/test patch reconstruction on accepted v88 matches the
v90 inventory exactly; independent boundary/packaging tests: **11/11 PASS**.

| Item | SHA-256 |
| --- | --- |
| v90 inventory, 41 files | `49811de31832c6cb1b48264a428cb46dae286fb414af32acbc32cea1a57c77ae` |
| Accepted v90 candidate archive | `7e5d27253bb3377e89269fea06cd2b3de29c2ade201baca65c06911774a5a874` |
| Immutable v90 review evidence | `29bc893fdb6fe5acbcd3e1f4eb4135639406e76d3ece3893016bb2e9687c137d` |
| Reserved v89 archive | `16408de58c481a04b8ef486d52106fdbcbd4f8418750c5f4ca5bd7ae59c95556` |

Private durable local directory: `.local-release/package-03/`, outside upload
and ignored by Git. Original v90 review material is in `ios-001-v90/`; new
execution evidence is in `ios-001-v90-rollout/`. Do not overwrite the accepted
review bundle, regenerate v89 or deploy it automatically. v89 retains the old
keyboard presentation and is not an IOS-001 fix. Its
[runbook](../../PACKAGE_03_RECOVERY_V89.md) remains authoritative.

## Fresh preflight and operational gate

- Branch develop; local HEAD and remote develop:
  `e888a942f874a6168614bf4a66140cb676f555dd` (accepted deployed v88).
- Remote main unchanged: `81d86305a6ad84230675290c7d0ad35042d48177`.
- All 28 review-file hashes match before acceptance-only documentation edits.
  All 41 source/package bytes match the exact accepted v90 inventory.
- All 41 live staging files match accepted v88. Latest staging workflow succeeded
  for v88; all five non-completed workflow status queries are empty.
- Exact reserved v89 archive checksum verified; accepted source/tests untouched.

The Owner states **no existing userdata to be preserved** and freshly confirms
“alle bedingungen erfüllt” in response to the explicit operational gate:

- Every participating staging tab/app window, including iPhone, is closed.
- Current FTP backup prerequisites, including hidden deployment state, are fulfilled.
- Browser-profile backups are waived **for this v90 staging rollout only**.

This is fresh Owner attestation, not reuse of the v88-only exception or agent
inspection of private backups. HTTP copies are not a complete server or hidden
`.ftp-deploy-sync-state.json` backup. No unprovided backup identity is claimed.
The bounded staging-only waiver does not waive actual-device acceptance, any
production safeguard, or backup requirements for future rollouts.

## Authorized execution and stopping conditions

Once current operational gates are satisfied, review the complete scoped index,
verify reviewed source/test and candidate hashes again, commit with normal
hooks/signing and push develop once. Monitor the exact commit's serialized
[staging workflow](../../../.github/workflows/deploy.yaml). Stop on unexpected
state, missing prerequisite or failure; no automatic retry or v89 deployment.
Verify all 41 live bytes, coordinated asset references and `easytimer-shell-v90`,
then fresh-document initialization/worker/cache checks with an isolated disposable
profile. Record actual results separately from device acceptance.

Stop for Owner acceptance of installed iPhone: repeated keyboard opening, typing,
added-phase focus, dismissal restoring sticky actions, native scrolling, safe
areas, orientation, DE/EN and no flicker/overlap. Desktop/Chromium success does
not establish actual iPhone correctness.

## Accepted evidence reused and open boundaries

[Focused correction evidence](IOS-001_V90_EDITOR_KEYBOARD.md): 622 tracked Node
checks, 48 aggregate browser checkpoints, exact packaged feedback positive/v88
negative control, 7 offline checkpoints and 4 actual v88-to-v90 transition,
reader/reconciliation and cold-offline checkpoints. Store/draft bytes remain
unchanged with zero reconciliation writes. No source changes or redundant suite
runs accompany rollout finalization.

Retain the accepted historical aggregate CDP handoff exception, intermittent
legacy recovery refresh observation, and undiagnosed earlier live v88 reload
probe. Passing local v90 checks do not establish their root-cause resolution.
DEVENV-001/sync corrections remain outside scope. Real-device acceptance and the
mandatory incompatible-planning-write production safeguard remain open;
**production is NO-GO**. No production deployment, automatic rollback, main merge
or Package 04.

## Execution stop — fresh pre-push HTTPS timeout

After the Owner freshly confirmed all operational conditions, the repeated
read-only baseline probe aborted with `urllib.error.URLError: <urlopen error
timed out>` during HTTPS connection establishment to staging. It did not
complete the 41-file live comparison or subsequent remote/workflow recheck.
The earlier successful preflight above remains historical evidence, not proof
of current state. This transport timeout does not establish an application
outage. No automatic retry, commit, push or deployment occurred. The exact
reviewed candidate and reserved v89 remain untouched. Local evidence:
`ios-001-v90-rollout/preflight-stop.json`. Resume requires resolving the live
verification blocker and repeating the preflight; operational readiness must
still be current at the eventual push.

## Authorized resumption — repeated preflight PASS

The Owner explicitly authorized up to three read-only attempts, distinguishing
transport failures from artifact mismatches, and confirmed operational gates
remain valid. The reopened iPhone window is freshly confirmed closed
(“ja, geschlossen”). The repeated preflight now passes: all 41 live v88 files,
remote develop/main and quiescent workflow state match. Exact candidate/source
and test hashes, reserved v89 and newly packaged inventory remain unchanged.
The earlier transport stop remains historical evidence; it was not an artifact
mismatch or a proven application outage. No implementation changes, repeated
implementation review or redundant regression run. Proceed with the authorized
commit/push, staging workflow and live verification. Actual iPhone acceptance
and all production safeguards remain open.

## Completed staging execution — actual evidence

- Release commit `8a45cb3dac350a04134325ac7c8225c84cf447dd` pushed to develop. All 29
  committed blobs matched precommit hashes; clean tree at push. Reviewed source
  and tests are byte-identical to independent acceptance.
- [Staging workflow 46535906517](https://github.com/nox-vobiscum/easytimer/actions/runs/46535906517)
  succeeded, including packaging safeguards, exact artifact verification and
  staging-only FTPS transfer.
- All **41 live HTTP file bodies** match accepted v90 inventory SHA-256
  `49811de31832c6cb1b48264a428cb46dae286fb414af32acbc32cea1a57c77ae`.
  Remote develop matches the release commit; main remains unchanged.
- Fresh isolated native Chrome profile: Home initialization, activated controlling
  `easytimer-shell-v90`, coordinated CSS/App/header resources, **43 exact cache
  URL/body hashes**, native Editor Library and information page initialization
  all PASS. No browser Runtime exceptions. This verifies deployed bytes and
  initialization, not actual iPhone keyboard behavior.
- The first postdeployment Python urllib inventory read hit connection timeouts.
  A bounded curl readback (10s connect / 20s total, at most three attempts per
  file, concurrency two) completed all 41 files without artifact mismatch.
  The initial supplementary information-page probe had a harness-only selector
  error: the menu button is outside `header`. The corrected local selector passed;
  no application change or deployment retry was made. Both original observations
  are preserved in local evidence. The earlier v88 reload predicate was not
  repeated; direct fresh-profile initialization/cache audit does not resolve it.
- Reserved v89 checksum is still exact; no v89 or production deployment, main
  merge, rollback or Package 04. Accepted implementation evidence was reused.

Execution evidence: `ios-001-v90-rollout/` contains owner acceptance, bounded
preflight attempts, indexed/committed hashes and patch, workflow polls/jobs,
41 raw HTTP bodies/headers and live inventory, browser/cache results, verification
harnesses and `execution-summary.json`. The original v90 review bundle is intact.
The deployment-status documentation is locally updated and uncommitted after
the release push, ready to accompany Owner device acceptance. No extra release
commit or deployment is implied.

**At the deployment checkpoint, pending Owner iPhone acceptance:** reopen staging/installed PWA
on v90; repeatedly open the Editor keyboard, type, add phases, dismiss it, scroll
and rotate in DE/EN. Verify focused inputs remain editable, no flicker/overlap,
and sticky actions return on dismissal. IOS-001 remains OPEN until success.
All historical observations and mandatory production safeguards remain open.


## Owner acceptance — staging closure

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

The previously local deployment-status documentation is consolidated into the
Owner-authorized documentation-only closure commit with `[skip ci]`. The original
v90 review and staging-execution evidence archives remain immutable. No fresh
regression or application change is required for this closure.
