# EDITOR-001 Package 03 — PWA v88 staging release candidate

Date: 2026-11-30. Status: **independent release review passed; historical preparation evidence**.
The later release `e888a94` is deployed on staging with all 41 live file hashes
matching. A fresh-profile live reload probe stopped before post-reload/cache
checks; Owner acceptance remains pending. See the rollout checkpoint below.
Slice 03.3 is accepted, committed and pushed without deployment. PWA v88 changes
are uncommitted and unstaged. Subsequent independent focused release re-review
accepted both v88 and reserved v89. The Owner conditionally authorized v88 staging
rollout after fresh backup/cohort gates; the
[rollout checkpoint](EDITOR-001_PACKAGE_03_V88_STAGING_ROLLOUT.md) is authoritative
for this later stage. Production and Package 04 remain unauthorized.

The original verification and rollback-boundary sections below record the v88
review snapshot. The final follow-up records accepted release review and the
subsequent separately prepared v89 recovery artifact; it supersedes the earlier
missing-artifact gate without changing the v88 package.

## Accepted implementation and remote integrity

The Owner passed focused independent re-review: R-001/R-002 are resolved, no new
blocking findings, proportionate revalidation accepted. All 18 final review
hashes matched before acceptance-only documentation updates. The index matched
all 18 closure hashes, and the final committed blobs matched those hashes;
source/tests stayed byte-identical to the accepted snapshots. The checkout was
clean at the implementation commit before preparing v88.

Commit: `127065061163c764bc3fabc7e6d7ecfe8a52e750`,
`Finalize Slice 03.3 Editor actions and navigation [skip ci]`.
Normal push succeeded; freshly queried remote develop equals that full SHA.
Remote main remains `81d86305a6ad84230675290c7d0ad35042d48177`.
No Actions run exists for the implementation commit; `[skip ci]` suppressed the
push-triggered staging workflow. Last staging run remains
[45645403009](https://github.com/nox-vobiscum/easytimer/actions/runs/45645403009),
deploying `742584093a518d29abff146ad9ec5a23428d3393`. Current read-only HTTPS
checks confirmed staging v87 and production v67. The earlier v68 label was a
documentation error; fresh read-only HTML/worker/App/info verification confirms
v67, as recorded in the [v89 preparation evidence](EDITOR-001_PACKAGE_03_V89_RECOVERY_PREPARATION.md). **All 41 live staging files
matched the reconstructed deployed-v87 inventory exactly in this readback.**
No remote modification, workflow dispatch, server cleanup or configuration change
was performed. Git signing/hook behavior was not bypassed.

The [03.3 review report](EDITOR-001_PACKAGE_03_SLICE_03_3.md) retains accepted
verification and historical intermediate failures. The [working contract](../../BRIEFING.md),
[Package 03 checkpoint](../../PACKAGE_03_SAVE_AND_DRAFT_LIFECYCLE.md),
[packaging procedure](../../RC-001_PRODUCTION_PACKAGING.md),
[deployment procedure](../../RC-002_PRODUCTION_DEPLOYMENT.md) and
[Package 02 rollout/rollback contract](../../PACKAGE_02_PLANNING_AND_START.md#release-verification-and-rollback)
apply. No rollout exception is inherited from v87.

## Coordinated version preparation and artifacts

Eight application files change only v87→v88 shell/cache/query references:
index and four information pages, App/header import, information/header import
and service worker. Four affected test files change only matching version
expectations. No manifest, allowlist, workflow, Store, recovery codec/service,
Runtime, lock, schema or storage-key change is included. All **98 other tracked
source/tool/workflow files** match the accepted implementation commit. The
isolated version patch contains exactly 12 files and 26 substitutions.

Artifacts are generated outside the repository with the established deterministic
packager. Every artifact contains 41 files; exact inventory/dependencies/hashes
verify. The v88 artifact is from the exact uncommitted candidate snapshot;
future commit/deployment authorization must bind the reviewed files to an exact
commit and regenerate/compare this inventory before transfer.

| Artifact | Source and role | inventory.json SHA-256 |
| --- | --- | --- |
| deployed-v87 | `742584093a518d29abff146ad9ec5a23428d3393`; actual staging baseline and incompatible-ticket negative control | `a8e6d977d1de2067243f20fdfda361b87bf5f36c1805122fa6729f469bcfb259` |
| compatible-v87 | `127065061163c764bc3fabc7e6d7ecfe8a52e750`; complete accepted Package 03 reader, prepared local rollback artifact | `e0fbcb3fa5a56560339ee42033f8454a275de7b9e6d7066f2aec533a8d748ca7` |
| candidate-v88 | implementation commit plus isolated version substitutions | `d73c68aa33912d8351f34e03285de6c1e8370b784eaae1ac1719b094f5ec46de` |

The two v87 artifacts have different application bytes and reader capabilities.
A version label alone cannot establish compatibility. The rollback artifact is
not the server backup and has not been deployed.

## Actual packaged transition and compatibility evidence

The standalone probe serves **only** the three actual package upload webroots,
using one loopback origin and disposable native Chrome profile. It never accesses
owner storage. Ordinary HTTP cache is disabled. Service-worker cache entries are
read and SHA-256 compared with each artifact: 40 inventory files excluding the
worker, plus root/recovery/session aliases, **43 precache URLs**. This is a real
worker install/activation, not mocked cache names or CDP offline emulation.

Ten transition checkpoints passed, exit 0:

1. Deployed v87 fully initializes, is controlled and has its exact packaged cache.
2. Before v88 activation, replacing deployed v87 with the compatible-v87 package
   leaves the worker/cache unchanged: the two v87 worker scripts are identical.
   Exact cache hashes remain those of deployed v87, and the old reader rejects
   `executionCreate`. This negative control preserves every persisted byte.
3. The v88 worker claims a deliberately open v87 document, removes the v87 cache
   and installs all exact v88 cache bytes. Document time origin and App v87 URL
   remain unchanged: claiming does not reload executing code.
4. That old document's already imported reader still rejects `executionCreate`,
   retaining the Store, all recovery records and malformed foreign bytes.
5. Close the old document and open a fresh v88 document. The existing paused
   Event automatically recovers; exact Event/Attempt/Run and Store revisions
   remain unchanged. The packaged reader supports the new ticket.
6. Stop the actual server, independently confirm it is unreachable, clear HTTP
   cache and reload. The v88 cold document and all reader checks pass offline.
7. Serve the accepted compatible-v87 rollback package and update the real worker.
   v88 cache is removed; all rollback cache hashes match the accepted artifact.
8. Close the old document and open the compatible rollback document. Complete
   planning, draft and ticket readers and the same paused Runtime recover.
9. Stop the server again. Compatible rollback cold recovery passes offline with
   exact Store/recovery bytes and no writes.
10. Roll forward to v88, again verify cache hashes and a fresh document, retaining
   exact persisted bytes. No browser Runtime exceptions occurred.

The same reader matrix passed on all three packaged native module sets and in
real browser imports/native Web Locks. Synthetic Store data includes zero-phase
and null-timebox plans, a timed blank title, templates, PLANNED Events, paused
ACTIVE Runtime, SUSPENDED checkpoint and COMPLETED history. Strict executable
and active/archive start-snapshot validation remain enforced. Raw new Event,
existing Event and Template drafts preserve invalid time text, empty resource
placeholders, phase IDs, whitespace, canonical baseline and exact revisions.
Eight recovery records include `executionCreate`, `executionSave`, `templateSave`,
legacy `plan`, raw drafts and a newer overlapping foreign-context draft; a ninth
malformed record remains byte-faithful and inspectable as an error.

`executionCreate` and `executionSave` reconciliation separately tests exact source
(absent), exact target (confirmed), a different valid Store (unresolved) and an
unreadable Store (unresolved). All tests prove **zero authoritative Store writes**,
no new candidate-ID allocation, exact confirmed identity/revisions and no retry.
Recovery listing/adoption preserves all bytes; stale cleanup cannot retire the
newer foreign record. Current application initialization and offline Runtime
recovery also produce zero Store/recovery mutations in the transition probe.
Legacy rollover fault/cleanup regressions are reused from accepted 03.2/03.3
verification, rather than claiming the new probe retests their full UI fault matrix.

## Proportionate verification and explicit exceptions

Native WSL2 kernel `6.6.87.2-microsoft-standard-WSL2`, Node `/usr/bin/node`
22.22.1, npm 9.2.0 and `/usr/bin/google-chrome` 158.0.8127.88, normal browser
sandbox and `TMPDIR=/tmp`. Native execution was used for the process/network
checks; no install, PATH, DEVENV-001 or sync correction was made.

| Evidence | Result / reuse boundary |
| --- | --- |
| Accepted implementation | Reuse 621 Node, 47 complete browser (22 Workspace), 7 offline checkpoints; unchanged implementation hashes proven. |
| Version-affected packaging/boundary Node tests | 10 pass, 0 fail/skip. Deterministic packaging, dependency closure, tamper/mismatch and version assertions. |
| v88 packaged offline suite | 7 PASS, exit 0; real stopped-server cold start, information pages, Editor Save, Quick/Session and missing-cache negative control. |
| v88 focused Runtime/ownership browser | 3 PASS, exit 0. |
| v88 focused navigation browser | 6 PASS, exit 0. |
| Packaged native compatibility matrix | All three artifacts pass; expected old-reader rejection is a negative control. |
| Real packaged transition/offline/rollback | 10 PASS, exit 0; full cached byte comparison, persisted byte invariance and native lock reconciliation. |
| Two aggregate v88 browser attempts | Each passed 23 checkpoints including the complete 22-checkpoint Workspace, then aborted at the disposable-document/Quick-recovery handoff with CDP `Inspected target navigated or closed`. Neither is claimed as a complete passing v88 run. |
| Syntax, diff, scope, artifact and reconstruction checks | Pass; release index remains empty. |

The complete accepted 47-checkpoint implementation run remains valid for unchanged
behavior. The two new aggregate failures are retained as an **open test-harness
execution exception**; no application or unrelated harness correction is included.
Focused affected checks, exact version-only comparison and package transition
supply the proportionate release revalidation. Independent review must assess
this exception; a complete new v88 aggregate pass is not claimed.

**The intermittent legacy recovery refresh-interruption observation remains
open.** Earlier runs sometimes could not find the recovery row after an artificial
reload; later unchanged focused/full runs passed. No Store/recovery-service fix
or root-cause resolution has been demonstrated. Passing packaged Workspace
repetitions do not close this observation. Keep site data and pending records;
no recovery sweep or destructive cleanup is introduced.

Probe-development logs also retain expression-syntax corrections, the actual
43-alias expectation and an initial Home-only readiness assertion corrected to
accept the established automatic paused-Event recovery. A wrongly named focused
environment flag launched another aggregate attempt, which was interrupted;
its partial log is not counted as verification. These changes affect standalone
evidence only. No failed development attempt is presented as a successful run.

## Rollback boundaries and remaining release gates

- A rollback must preserve **all** Package 02 planning values and recovery
  contracts **and** Package 03 Event recovery, `executionCreate`/`executionSave`
  and safe legacy rollover. The prepared accepted implementation artifact meets
  the local reader tests. Deployed v87 supports Package 02 Store values but
  rejects `executionCreate` and has no native Event draft recovery service;
  it is **not** a complete Package 03 rollback target. v86/02.3a are also unsuitable.
- Cache v87 rollback was tested after v88 activation had retired the old cache;
  all restored cache bytes match the **compatible** artifact. The same-worker
  negative control proves this v87 artifact is **not a generic rollback during
  a failed/partial transfer before v88 activation**. A deployment rollback plan
  for that state needs a separately reviewed compatible build with a distinct
  coordinated cache generation and its own update/offline evidence. This path
  has not been prepared/authorized here and remains an explicit rollback gate.
  The current local success is conditional on verified v88 activation/cache
  retirement. Do not substitute
  the deployed-v87 package based on its label, reuse a stale v87 cache, or assume
  a worker claim changes an open document. Rollback/forward requires controlled
  closure and fresh online documents, followed by offline validation. Never clear
  site data or use backup import as an unimplemented full restore.
- Before any candidate push that triggers staging: obtain **fresh explicit Owner
  staging approval and cohort-readiness confirmation**, including old tabs and
  installed app windows sharing each origin/profile. Resolve pending operations
  with Recheck, finish/safely suspend workshops, close old documents, reopen
  online and verify document and worker, then cold offline startup. The v87
  unavailable-iPhone shutdown exception was situational and **does not apply**.
- Verify a current server-file/deployment-state backup and the exact compatible
  rollback artifact before transfer. The local reader/rollback exercise does not
  authorize server restoration or satisfy an actual remote rollback drill.
  Operational complete-reader rollback approval therefore remains open.
- **Real-device installed iPhone/Safari acceptance remains open**, including
  v87→v88 update/offline cold start, actual keyboard and safe areas. Desktop
  Chromium and simulated viewport evidence do not close it or prior Package 02
  iPhone verification.
- The **mandatory incompatible-planning-write production safeguard remains open**:
  separately approved analysis, implementation and review must protect older or
  unknown active Runtime owners at the authoritative Store boundary. No such
  safeguard is implemented here; Package 02's reproduced older-owner failure is
  not claimed resolved. Production remains NO-GO. No new situational rollout
  exception, production dispatch or Package 04 work is included.

Stop for independent release review. No release-version commit/push or staging
transfer has occurred.

## Independent reproduction

Evidence directory:
`/tmp/vscode-agent-codex-sandbox-LhgXMs/p03-v88-release`.
Bundle: `EDITOR-001-Package-03-v88-release-evidence.tar.gz` in its parent.
The bundle includes closure/review hashes, commit/push/read-only live state,
accepted correction evidence, isolated version patch, complete candidate patch,
final file snapshots/hashes, all three verified artifacts and source snapshots,
full commands/logs (including exceptions), fixtures and standalone reader/cache
probes. Inventory hashes above identify the exact artifacts.

`reproduce.py` accepts the evidence directory and local repository path. It
builds a disposable checkout from the accepted implementation commit, applies
only the complete candidate patch, verifies all final and protected hashes,
checks version-only application/test changes and regenerates the exact v88
inventory. It never stages, commits, pushes or deploys. Run documented commands
below from that disposable reconstruction; the standalone probes run from the
extracted evidence directory and use only its packaged artifacts.

```bash
node --test tests/packaging.test.mjs tests/editor-workspace-boundary.test.mjs
node tools/release/package.mjs --output /tmp/new-v88-release-artifact
node tools/release/package.mjs --verify /tmp/new-v88-release-artifact
EASYTIMER_BROWSER=/usr/bin/google-chrome TMPDIR=/tmp node tests/artifact-offline-browser.mjs
EASYTIMER_WEB_ROOT=/absolute/path/to/candidate-v88-artifact/ftp/src \
  EASYTIMER_BROWSER=/usr/bin/google-chrome TMPDIR=/tmp \
  EASYTIMER_EDITOR_RUNTIME_ONLY=1 node tests/browser-check.mjs
EASYTIMER_WEB_ROOT=/absolute/path/to/candidate-v88-artifact/ftp/src \
  EASYTIMER_BROWSER=/usr/bin/google-chrome TMPDIR=/tmp \
  EASYTIMER_EDITOR_NAVIGATION_ONLY=1 node tests/browser-check.mjs
node /absolute/path/to/evidence/native-compatibility.mjs
EASYTIMER_BROWSER=/usr/bin/google-chrome TMPDIR=/tmp \
  node /absolute/path/to/evidence/cache-transition.mjs
git diff --check
```

The regular complete browser command is `node tests/browser-check.mjs` with the
same browser and packaged webroot settings; its accepted implementation results
are reused, and its two v88 execution exceptions are explicitly retained above.
Use a fresh output directory for packaging. No user accounts, OAuth or remote
mutation are required for local reproduction.

## Subsequent release review and local recovery preparation

The Owner passed independent release review and accepted proportionate staging
revalidation with the aggregate CDP execution exception explicitly retained.
The candidate application/tests and 41-file artifact remain unchanged. The
separate [reserved v89 preparation](EDITOR-001_PACKAGE_03_V89_RECOVERY_PREPARATION.md)
now supplies the distinct-generation recovery artifact previously missing for
failed/partial v88 transfer and activation. This additive local preparation is
accepted after focused independent re-review; the earlier missing-artifact wording
above records the original review boundary. The rollout checkpoint records fresh
Owner shutdown/FTP confirmations and a profile-backup waiver strictly for this
single disposable-test-data v88 staging rollout. iPhone acceptance, operational
v89 recovery approval and all production safeguards remain gated. The original
accepted evidence bundle preserves this report's reviewed bytes. Only acceptance
status, the erroneous production label and this follow-up have changed here.
