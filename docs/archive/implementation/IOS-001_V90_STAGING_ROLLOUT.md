# IOS-001 — exact reviewed v90 staging rollout

Date: 2026-12-01. Independent review **PASS**; fresh operational gates **CONFIRMED**.
**Resumed by explicit Owner GO:** repeated preflight PASS; iPhone window closed.
No deployment yet. IOS-001 remains **OPEN until actual iPhone success**.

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
