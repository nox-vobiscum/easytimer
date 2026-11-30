# EDITOR-001 Package 03 — Coordinated v88 staging rollout

Date: 2026-11-30. **v88 deployed; live reload verification stopped — Owner acceptance pending.**

The Owner accepted the unchanged v88 candidate and exact reserved v89 recovery
artifact. Technical release preparation is complete. The Owner authorized a
coordinated v88 staging rollout after all current operational prerequisites.
The Owner subsequently confirmed shutdown and FTP prerequisites and explicitly
waived full profile backups for this one staging rollout because all existing
staging browser data is disposable test data. These confirmations satisfy the
operational gate for the authorized v88 commit/push. Release commit and staging
deployment completed; the live reload probe then timed out. The execution result
below supersedes the pre-deployment wording retained in earlier evidence.
No further publication or browser retry was performed after this live exception.

## Actual execution and stop — 2026-11-30

- Release commit: `e888a942f874a6168614bf4a66140cb676f555dd`,
  `Prepare Package 03 staging release v88`. All 25 committed blobs match the
  precommit SHA-256 set, the parent is accepted `1270650`, and the working tree
  was clean after commit. Normal hooks/signing were not bypassed.
- Normal push to `develop` succeeded. Remote `develop` matches the release SHA;
  remote `main` remains `81d86305a6ad84230675290c7d0ad35042d48177`.
- Staging run [46527909157](https://github.com/nox-vobiscum/easytimer/actions/runs/46527909157)
  started at 22:31:15Z and completed successfully at 22:31:49Z. The single staging
  job and all steps, including packaging safeguards, artifact verification and
  FTPS sync, report success. No dispatch, rerun or second deployment occurred.
- One read-only GitHub list-API polling request timed out. A separate GitHub
  connector jobs read and the fixed-run API response independently confirmed the
  successful job/run. The transport exception is retained; no publication was
  retried in response.
- All **41 live files** are HTTP 200 and byte-identical to the accepted v88
  artifact. The reconstructed live inventory exactly matches inventory SHA-256
  `d73c68aa33912d8351f34e03285de6c1e8370b784eaae1ac1719b094f5ec46de`.
  This covers every HTML document, coordinated App/info/header/CSS reference and
  the exact worker source naming `easytimer-shell-v88`.
- In a fresh isolated native Chrome profile, the live HTTPS page initialized
  Home and obtained activated worker control at **22:34:22Z**. After a reload,
  the combined new-document/Home-ready/controller predicate timed out. The probe
  stopped with zero recorded Runtime exceptions and no recorded failed network
  requests; those zero counts do not prove reload completion.
- **The post-reload executing-document check and all 43 live cache URL/body-hash
  comparisons were not reached.** Live Editor/Library and information-page smoke
  steps were also not reached. No complete live browser verification or Owner
  acceptance is claimed. The probe did not capture the post-reload DOM/cache
  state before cleaning up its isolated disposable profile, so the cause remains
  undetermined; a harness timing assumption and an application issue are not
  distinguished by this result. Owner profiles were never opened or modified.
- Stop followed the unexpected live probe result. No app fix, additional browser
  run, commit/push, deployment retry, automatic v89 recovery, production action,
  merge to main or Package 04 followed it. Current status documentation is local
  and uncommitted for review. Obtain a focused decision before further work;
  staging Owner acceptance remains pending.

The original accepted cache-transition/offline evidence remains valid for its
local packaged scenarios. It does not replace this incomplete live verification.
The reserved v89 archive remains unchanged and is not deployed.

## Integrity and live baseline

The initial working tree contained the expected 24 accepted release/preparation
files, with no staged entries. Local and remote `develop` are
`127065061163c764bc3fabc7e6d7ecfe8a52e750`; remote `main` remains
`81d86305a6ad84230675290c7d0ad35042d48177`.
Before acceptance-only documentation updates, **175 accepted file hashes matched**:
12 coordinated v88 application/test version files, 12 documentation files and
151 protected application/test/tool/workflow files. The documentation updates
record acceptance and conditional rollout authorization only.

Fresh read-only HTTPS verification at **2026-11-30T22:16:13Z** downloaded all
41 allowlisted staging files using cache-bypass request headers. Every response
was HTTP 200 and byte-identical to deployed v87 at
`742584093a518d29abff146ad9ec5a23428d3393`. The latest staging run is still
[45645403009](https://github.com/nox-vobiscum/easytimer/actions/runs/45645403009),
completed successfully for that commit. No queued/running workflow was found.
Recheck remote refs, live baseline and workflow activity immediately before the
staging-triggering push; stop if any state has changed unexpectedly.

| Package | Inventory SHA-256 | Verification |
| --- | --- | --- |
| Deployed v87 | `a8e6d977d1de2067243f20fdfda361b87bf5f36c1805122fa6729f469bcfb259` | 41 live file hashes match; preserved package verifies |
| Accepted v88 | `d73c68aa33912d8351f34e03285de6c1e8370b784eaae1ac1719b094f5ec46de` | Current checkout repackages to the exact accepted inventory and all 41 file bytes |
| Reserved v89 | `2a84d8a51efdfb6022c52f9768b3627fb9c5b86a14ff0bfb67926690e2a21d50` | Exact reserved archive copied, hashed, extracted and verified with the existing packager |

## Durable local reservation

The exact archive is now preserved outside temporary storage at
`.local-release/package-03/EDITOR-001-Package-03-reserved-v89.tar.gz`, relative to
the repository root (`/home/noxvo/dev/easytimer`). Its SHA-256 remains
`16408de58c481a04b8ef486d52106fdbcbd4f8418750c5f4ca5bd7ae59c95556`.
The copy was read back and checked before extraction/verification. Adjacent
checksum files, all three package trees and the original accepted evidence
bundles are retained in the same private local directory:

| Evidence bundle | SHA-256 |
| --- | --- |
| `EDITOR-001-Package-03-v88-release-evidence.tar.gz` | `ee75f37150ac3c7c3ce8619c23bd277b9f21050172bc649f4814da98ce28cf5d` |
| `EDITOR-001-Package-03-v89-recovery-evidence.tar.gz` | `0077353f00010028506eefa4fb6ab7116c923d4018d972b9e9ee4178baffb14f` |

`.local-release/.gitignore` locally excludes the entire reservation/evidence
area. It is outside the packager's upload tree and must not enter the release
commit or FTP upload. Local persistence does not constitute a current server,
FTP-state, Owner-profile or off-machine backup. Never regenerate or silently
substitute the reserved v89 bytes. Its
[runbook](../../PACKAGE_03_RECOVERY_V89.md) remains authoritative; deploying it
requires a separate explicit Owner decision and is never automatic.

## Owner operational confirmations — recorded 2026-11-30

The Owner explicitly confirmed:

- All participating staging tabs and app windows are closed, including iPhone.
- All existing staging browser data is disposable test data. Full browser-profile
  backups are explicitly waived **for this rollout only**.
- Current FTP backup prerequisites are fulfilled.

The FTP gate is satisfied by the Owner's explicit attestation, not an agent
inspection of private backups. No private backup location, credentials or
unprovided checksum/timestamp is invented here. The prior requested gates below
remain the general operating requirements; item 2 has this narrowly bounded
exception for **Package 03 v88 staging only**. The exception does not authorize
site-data clearing, weaken reader/reconciliation behavior, waive real-device
acceptance or carry forward to production, another rollout or v89 recovery.
All production safeguards remain unchanged. The previous unavailable-iPhone
exception is not reused; iPhone shutdown is freshly confirmed.

The original gate definitions are retained for traceability:

1. **Server and deployment state:** Owner verification of a current download of
   the actual isolated staging account/application and its
   `.ftp-deploy-sync-state.json` (or verified configured equivalent), preserving
   relative paths outside the webroot. Record target/root, timestamp, protected
   backup location/reference and checksum verification; do not record credentials
   or private data in this public repository. Verify the staging-only account
   maps to `/noxvobiscum/wordpress/projects/et/` with DocumentRoot `src/`, has no
   production overlap, and no competing manual/automated transfer is active.
   The 41 public HTTP responses above are useful readback evidence, **not** a
   backup of hidden deployment state or the complete account.
2. **Per-origin/profile data:** Owner confirmation of protected, consistent
   backups for every participating browser/profile/device, including installed
   iPhone Safari. Preserve the authoritative `easyTimerEditor.v1`, every raw
   `easyTimerEditorDraftRecovery.v1.*` value (including pending, foreign, newer
   and malformed records) and legacy timer recovery. Consistent profile copies
   require all profile windows closed. Application Store export is additional
   evidence, not a complete recovery-record/browser-state restore. Record cohort,
   timestamp and protected backup reference; an empty cohort/profile must be
   explicitly confirmed rather than assumed.
3. **Shutdown and safe work state:** Fresh explicit Owner confirmation that all
   participating old tabs and installed app windows on every device/profile,
   including iPhone and offline devices, are closed and workshops/pending
   operations safely resolved or suspended/preserved. Stop for a decision if
   safe closure is uncertain; no uncertain Save retry, ownership takeover,
   replacement Event or recovery discard. The previous unavailable-iPhone v87
   exception does not apply. Unknown/unreachable old windows are not readiness.

No local FTP credentials or Owner profile access is assumed. The now-satisfied
confirmation request followed the Owner's rollout instruction and the accepted
[backup/cohort runbook](../../PACKAGE_03_RECOVERY_V89.md#prerequisites-before-any-transfer).

## Conditional rollout and acceptance boundary

With the confirmations and bounded exception above recorded, recheck all
integrity/remote/live gates, review the complete index and commit the v88 release plus authoritative
acceptance documentation to `develop`. Preserve normal hooks/signing. Push once
without `[skip ci]` and monitor the exact commit's serialized staging workflow.
Stop on unexpected state or failure; do not retry publication or deploy v89
automatically. The unchanged
[workflow](../../../.github/workflows/deploy.yaml) packages/verifies the allowlist
and uploads only `ftp/` through strict FTPS to the dedicated staging account.

After successful deployment, read back and compare every live package file with
the accepted v88 inventory; verify coordinated HTML/App/info asset references,
`easytimer-shell-v88`, fresh-document initialization and worker control. Record
the commit, workflow URL, hashes and actual results. Stop for **Owner acceptance
of staging v88**, including the retained real-device requirements. No production
deployment, merge to `main` or Package 04 is authorized.

## Reused verification and retained exceptions

The accepted [v88 evidence](EDITOR-001_PACKAGE_03_V88_RELEASE_CANDIDATE.md) and
[v89 evidence](EDITOR-001_PACKAGE_03_V89_RECOVERY_PREPARATION.md) remain unchanged
in their original bundles. They cover actual packaged cache transitions,
failed/incomplete v88 activation, fresh documents, cold offline recovery, exact
cache/Store/draft bytes and compatible-reader/reconciliation boundaries.
No functional files changed, so full implementation suites were not repeated.
The operational GO recheck matched all 176 current expected file hashes and the
reserved archive. Ten focused native WSL packaging/Workspace-boundary tests pass;
all 41 live v87 files and expected remote refs match again, and all five
non-completed Actions status queries return zero runs. Current packaging and
whitespace checks are repeated before the release commit.

The accepted aggregate CDP handoff execution exception remains explicit; no new
complete v88 aggregate browser pass is claimed. The intermittent legacy recovery
refresh observation remains unresolved; successful repetitions do not prove a
root-cause fix. Installed iPhone/Safari transition, keyboard/safe-area and offline
acceptance remain open. The mandatory incompatible-planning-write **production
safeguard remains open; production is NO-GO**.

The original preflight evidence remains immutable in
`.local-release/package-03/staging-rollout/`; this execution's confirmation,
repeated preflight, tests and subsequent deployment/readback evidence are in
`.local-release/package-03/rollout-execution/`. The original evidence includes initial
accepted hashes, package verification/logs, raw 41-file HTTP responses with
headers/timestamps, remote refs, workflow responses, acceptance-only correction
diff and final integrity manifest. No secrets or Owner data belong in this area.


## IOS-001 acceptance blocker and separate v90 preparation

The Owner's actual iPhone test found continuous rapid flicker/overlap when the
Editor keyboard opens. v88 staging acceptance is blocked. The Owner authorized
local minimal correction and coordinated candidate v90 only, stopped at expedited
independent review before commit/push/deployment. The accepted v88 package and
exact reserved v89 archive remain preserved; v89 contains the old presentation
and is not an IOS-001 fix. The undiagnosed live reload result above, legacy refresh
observation, aggregate CDP exception and production safeguards remain explicit.
The v88-only Owner shutdown/backup waiver does not carry to v90. See the
[correction and candidate evidence](IOS-001_V90_EDITOR_KEYBOARD.md).
