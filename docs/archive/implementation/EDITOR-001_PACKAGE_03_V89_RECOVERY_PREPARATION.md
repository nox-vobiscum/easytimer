# EDITOR-001 Package 03 — Reserved v89 recovery preparation

Date: 2026-11-30. **Focused independent re-review passed; technical preparation accepted.**
The Owner accepted the exact reserved v89 artifact and unchanged v88 candidate.
The subsequent [v88 rollout checkpoint](EDITOR-001_PACKAGE_03_V88_STAGING_ROLLOUT.md)
records durable preservation, Owner-confirmed staging prerequisites, successful
v88 transfer and the subsequent live reload verification stop. No v89 deployment
occurred. The preparation
results below retain their original scope; no v89 transfer is authorized.
The Owner accepted the v88 release review and proportionate staging revalidation,
explicitly retaining the aggregate CDP execution exception. This increment closes
only the remaining local compatible recovery-artifact preparation gate. No
functional change, new recovery architecture, commit, push, deployment, server
mutation or Package 04.

## Scope and immutable candidate

Local/remote develop remains `127065061163c764bc3fabc7e6d7ecfe8a52e750`;
remote main remains `81d86305a6ad84230675290c7d0ad35042d48177` (fresh read-only
`git ls-remote`). Initial verification matched **all 21 accepted v88 candidate
file hashes** before documentation updates. The 12 candidate source/test version
files and complete v88 packaged inventory remain byte-identical throughout this
increment. Documentation records acceptance and corrects the production label;
the original reviewed report is preserved in the accepted evidence bundle.

Reserved v89 is generated outside the checkout from the accepted implementation
commit, changing exactly the same 12 version files by the same 26 changed lines
(30 literal version replacements), now 87→89. Eight are application shell/import/worker files; four
are test assertions. All **151 other tracked source/test/tool/workflow files**
match the accepted commit. Package modules, Save, revisions, ownership,
navigation, recovery codec, reconciliation and legacy rollover are unchanged.
The repository application and tests remain the accepted **v88** candidate.

| Artifact | Inventory SHA-256 |
| --- | --- |
| Deployed v87, `742584093a518d29abff146ad9ec5a23428d3393` | `a8e6d977d1de2067243f20fdfda361b87bf5f36c1805122fa6729f469bcfb259` |
| Accepted v88 candidate | `d73c68aa33912d8351f34e03285de6c1e8370b784eaae1ac1719b094f5ec46de` |
| Reserved compatible v89, `easytimer-shell-v89` | `2a84d8a51efdfb6022c52f9768b3627fb9c5b86a14ff0bfb67926690e2a21d50` |

The independently usable recovery archive is
`EDITOR-001-Package-03-reserved-v89.tar.gz`, SHA-256
`16408de58c481a04b8ef486d52106fdbcbd4f8418750c5f4ca5bd7ae59c95556`.
It contains `recovery-v89/inventory.json` and the complete 41-file
`recovery-v89/ftp/src/` upload tree. The [operational runbook](../../PACKAGE_03_RECOVERY_V89.md)
defines exact identity, backup prerequisites, transfer/recovery checks and stop
conditions. It is not deployment authorization.

## Actual packaged cache and recovery verification

Native WSL2 `6.6.87.2-microsoft-standard-WSL2`, `/usr/bin/node` 22.22.1,
npm 9.2.0, `/usr/bin/google-chrome` 158.0.8127.88, normal Chrome sandbox,
`TMPDIR=/tmp`. No dependency installation, environment correction, sync change
or DEVENV-001 correction. Each path uses actual generated upload bytes, an
isolated browser profile and a local HTTP server; no real user data.

| Starting state | Actual fault / transition and result |
| --- | --- |
| Deployed v87 fully active | v89 installs/activates; all v87 cache bytes are replaced by the reserved package. |
| Candidate v88 fully active | v89 replaces v88; no same-worker cache collision. |
| v87 active; v88 installation fails | The actual v88 `addAll` receives 404 for `js/info.js?v=88`; v88 becomes redundant before activation. v87 stays active; v87 and incomplete v88 caches coexist. Complete v89 replaces both. |
| v87 active; v88 installation incomplete | A real v88 precache response is held; registration is demonstrably `installing`, v87 remains active and both cache names exist. The transfer is quiesced by ending that held response with 404, v88 becomes redundant, then complete v89 recovers. |
| v88 activation actually in progress | The unmodified packaged v88 worker is paused through CDP at its real `activate` handler, before cache retirement/claim. Registration is `activating`, and both complete v87/v88 caches match their inventories. The browser is closed while that handler is paused. After restart with v89 served, v89 activation, a fresh online document and a further genuinely offline browser restart all succeed. |

The first four paths pass **18 checkpoints** in `recovery-transition.mjs`;
the activation-interruption path passes **5 checkpoints** in
`activation-interruption.mjs`. Results include real worker state changes, HTTP
request/fault traces, every cache URL/hash and final persisted bytes. The latter
probe uses only a debugger breakpoint and process interruption: neither the
packaged v88 worker bytes nor application semantics are patched. An incomplete
install and an interrupted actual activation are separately evidenced.

For every recovery path:

- The exact **43 cache URLs**, query strings and root/recovery/session aliases
  equal the packaged worker's shell list. Every cached response SHA-256 equals
  its corresponding artifact file, including aliases. The worker is read from
  the exact packaged bytes served by the traced server; it is not itself a
  precache entry. Final Cache Storage contains only `easytimer-shell-v89`.
- In the four uninterrupted-document paths, worker takeover leaves the original
  executing v87/v88 document and its reader unchanged. Deployed v87 still rejects
  `executionCreate`; cache replacement is never claimed to upgrade that page.
- A separately opened fresh v89 document initializes the same paused ACTIVE
  Event / Attempt / Run from the canonical fixture. Complete readers and
  read-only reconciliation run using actual browser imports/native Web Locks.
- The HTTP cache is cleared and disabled, the browser process is closed, the
  HTTP server is stopped and a direct fetch demonstrably fails. Restarting the
  browser with the same profile then cold-opens a fresh v89 document offline,
  verifies every cache byte, paused Runtime and all readers again.
- The authoritative Store and **all nine** raw recovery-key values, including
  the malformed record, remain byte-identical. Instrumented Storage mutation
  checks report zero Store/draft writes/removals/clear operations during app
  initialization, transitions and reconciliation. No browser Runtime exceptions.

The fixture combines zero-phase/null-timebox/blank-title plans, Templates,
PLANNED Events, paused ACTIVE Runtime, SUSPENDED checkpoint and COMPLETED history.
Raw new/existing Event and Template drafts retain invalid time text, empty
resource placeholders, whitespace, phase IDs, baselines and exact revisions.
Eight valid recovery records include `executionCreate`, `executionSave`,
`templateSave`, legacy `plan` and a newer overlapping foreign-context record;
a ninth malformed value stays inspectable. Source/target/different/unreadable
creation and update reconciliation preserve absent/confirmed/unresolved outcomes,
existing Event binding and canonical baseline, with zero authoritative writes
or new ID allocation. Stale cleanup preserves the newer foreign record.
Accepted legacy rollover fault/uncertain-readback/cleanup regressions are reused;
this increment adds no reconciliation behavior.

## Proportionate revalidation and retained observations

| Verification | Result |
| --- | --- |
| Native Linux version-affected packaging/boundary tests | 10 pass, 0 fail/skip. |
| Actual v89 packaged offline suite | 7 PASS, exit 0, including missing-cache negative control. Its generated inventory equals the reserved v89 inventory. |
| Packaged native reader matrix | Deployed v87 negative control, accepted v88 and reserved v89 all pass expected boundaries. |
| Four real recovery transitions | 18 PASS, exit 0; exact cache/Store/draft bytes and real offline browser restart per path. |
| Actual activation interruption | 5 PASS, exit 0; worker state/breakpoint, both cache inventories, v89 online and offline fresh initialization. |
| Independent reconstruction | All three 41-file inventories regenerate identically from local Git objects; exact version-only patch and protected/candidate hashes pass. |
| Accepted implementation evidence | Reuse accepted 621 Node / 47 browser / 7 offline checks and v88 affected/focused verification because implementation is unchanged. |
| Syntax, whitespace, scope and index | Pass; no new staged files or Git/server mutation. |

**Aggregate CDP execution exception remains accepted and open for staging.**
Both v88 aggregate runs passed 23 checkpoints before the documented disposable
Workspace/Quick recovery CDP `Inspected target navigated or closed` abort. No new
complete aggregate pass is claimed or required by this proportionate increment.

**The intermittent legacy recovery refresh-interruption observation remains
open.** Later unchanged passing runs and this package exercise do not establish
its root cause or a fix; no recovery service or Store correction was made.

The first new standalone probe attempt stopped when its post-process-stop
assertion saw Home rather than the expected paused Session. The final probe uses
orderly `Browser.close` and explicitly checks persisted bytes and completed
paused initialization on restart; all five paths then pass. The original failed
log remains in evidence, not counted as a pass. No application fix or causal
resolution of the separate legacy observation is claimed. A sandbox-only Node
attempt reported file-level totals; the reported 10-test result is the subsequent
native run with individual subtest results.

## Read-only production reference correction

Fresh HTTPS GETs with cache-bypass request headers confirmed **production v67**,
not v68. Both HTML App/CSS queries and `service-worker.js` cache generation say
v67. The fetched production HTML, worker, App and info bytes also match the
corresponding files at remote main `81d86305a6ad84230675290c7d0ad35042d48177`.
The previous v88 report's v68 label was erroneous; its documentation sentence is
corrected with this evidence. No production deployment/version change occurred.

| Production response | SHA-256 |
| --- | --- |
| `/` | `64f9f03d093d4dcbc9b08b7dd4924c0a0b36d9a1ca332b192d154bf057c91796` |
| `/service-worker.js` | `4bc883ebfd3da4c932021cbdd69d8e06df0094e370668efdd18eb3ca3d083135` |
| `/js/app.js` | `bb3f1c2fc1ebaa420ebbea0cce3733a0195efd156a084336f95e2a8334c42b1f` |
| `/js/info.js` | `923837cdc2cc9fc06e15ec025de60d09328cb46a84010470802b55dc4d42c70b` |

Staging HTML/worker/App/info remain deployed v87 and match those deployed-package
inventory entries. The accepted earlier full 41-file live readback is reused;
this increment repeats four files, not a second full live inventory claim.
`read-only-http.json` retains headers, timestamps and hashes; `read-only-live/`
contains the raw response bytes.
Git remote refs and these public HTTPS reads are the only remote operations.

## Remaining gates and independent reproduction

The distinct-generation recovery artifact passed focused independent re-review.
The Owner authorized a coordinated v88 staging rollout subject to fresh operational
gates. The rollout checkpoint subsequently records the Owner's shutdown/FTP
confirmations and profile-backup waiver solely for this disposable-test-data v88
staging rollout. Those confirmations do not waive future v89 recovery prerequisites.
Operational recovery approval and real-device installed iPhone/Safari acceptance
remain open. The mandatory incompatible-planning-write production safeguard still
requires separate approved analysis, implementation and review; production is
NO-GO. Do not reuse the previous v87 situational shutdown exception. No version
commit/push or transfer has occurred. The later rollout authorization permits
v88 commit/push only after its operational gates; no v89 transfer or Package 04.

Evidence directory: `/tmp/vscode-agent-codex-sandbox-LhgXMs/p03-v89-recovery`.
Full focused bundle: `EDITOR-001-Package-03-v89-recovery-evidence.tar.gz` in its
parent. It contains all three packaged artifacts, isolated v89 source, the
12-file version-only patch, before/after hashes, exact accepted v88 evidence
bundle (SHA-256 `ee75f37150ac3c7c3ce8619c23bd277b9f21050172bc649f4814da98ce28cf5d`),
commands/results including failed development logs, fixtures/probes, read-only
live responses, docs-only correction diff and final integrity manifest.

`reproduce.py EVIDENCE_DIR LOCAL_REPO` reads the named Git objects and builds
three disposable snapshots/packages. It verifies all exact inventories,
protected file hashes and accepted v88 source/tests without modifying the repo.
Run probes from the extracted evidence directory; run Node/offline tests from
its isolated `recovery-v89-source/`. Use a fresh package output path.

```bash
python3 /absolute/evidence/reproduce.py /absolute/evidence /absolute/local/repo
node --test tests/packaging.test.mjs tests/editor-workspace-boundary.test.mjs
node tools/release/package.mjs --output /tmp/new-v89-package
node tools/release/package.mjs --verify /tmp/new-v89-package
EASYTIMER_BROWSER=/usr/bin/google-chrome TMPDIR=/tmp node tests/artifact-offline-browser.mjs
node /absolute/evidence/native-compatibility.mjs
EASYTIMER_BROWSER=/usr/bin/google-chrome TMPDIR=/tmp node /absolute/evidence/recovery-transition.mjs
EASYTIMER_BROWSER=/usr/bin/google-chrome TMPDIR=/tmp node /absolute/evidence/activation-interruption.mjs
git diff --check
```
