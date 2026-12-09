# RC-002 — Risk-based Staging and Production release policy

## Authority and current release checkpoint

Owner decisions D-001, D-002 and D-003 approve this permanent policy: **one
explicit GO deploys an accepted development state to Staging; one separate GO
promotes an accepted Staging state to Production.** A release GO covers the
necessary publication and deployment steps within its stated scope. Publication
alone never authorizes deployment. Unexpected state or consequential risk stops
the affected operation for an exception-based decision, not a routine new GO.

This policy explicitly supersedes blanket fresh operational confirmations in the
[v92 preparation record](backlog.md#staging-v92-preparation--2026-12-03) and earlier
routine-release instructions here and in RC-001. Historical attestations and
version-specific exceptions remain evidence of their original releases; they are
not current routine prerequisites. Actual candidate-specific risks, data-safety
contracts, unresolved product blockers and separately authorized recovery
operations remain binding. The exact [reserved v89 recovery runbook](PACKAGE_03_RECOVERY_V89.md)
is not an automatically authorized rollback path.

**Historical preparation baseline, 2026-12-04:** the reviewed documentation and
minimal Staging workflow, including release-process F-001 expected-SHA validation,
were prepared locally against both branches. Before the accepted rollout GO:
local `develop` `3479aa32b6245caedc5101fba7792a814d2a59d2`, remote `develop`
`2072be54a184f192847d7dad236481db82c6a3bf`, remote `main`
`81d86305a6ad84230675290c7d0ad35042d48177`; Staging v91, prepared v92,
Production v67. Independent focused re-review is **ACCEPTED**, release-process
**F-001 closed**. One Owner GO covers acceptance commits, publication, Staging
delivery and documentation closure. **Production remains NO-GO**, including the unresolved
[incompatible Planning-write safeguard](archive/implementation/EDITOR-001_PACKAGE_03_V88_RELEASE_CANDIDATE.md#rollback-boundaries-and-remaining-release-gates).

## v94 corrective Staging rollout — 2026-12-08

**Owner GO:** coordinated corrective Staging v94 on accepted correction
`5f7a57b98958970eae258f6ef2f74e7d70249761`, including actual recovery of the
reserved failed live v93 profile. All four Import/Export slice acceptances and
D-001–D-016 / T-001–T-003 remain unchanged. No additional functional change,
Production release, subsequent package or Import/Export package closure.

**Current technical verdict:** PWA-F001 is **CLOSED** and Staging v94 is
**technically verified** after the [final live verification](#final-live-verification--2026-12-08).
Independent [final technical release review](#final-technical-release-acceptance--2026-12-09)
is **ACCEPTED, 2026-12-09**, with zero findings.
Owner acceptance remains pending; historical v93 remains NOT accepted. Earlier
failed observations below retain their original evidence and causes.

**Preflight and risk:** clean `develop` matches the accepted baseline and remote;
main remains `f430c78a2e1e762d01178b8b31894643ab97f0b7`. No deployment is active.
All 308 reserved profile files match the accepted manifest
`ea3b59bfbdc4cbf23df6e6d9cc27552821267210e3c4cdaf24a25241fd11ae27`;
a separate byte-preserving snapshot is retained before opening the original.
Both original evidence archives retain their accepted SHA-256 and all 186 / 37
internal checksums. Direct HTTP verifies all 43 deployed v93 files / 88 URLs and
all 24 unchanged Production v67 files. Environments and branch restrictions are
unchanged. This update changes the worker generation and precache request policy
relative to deployed v93; mandatory warm-profile, full regression, exact-cache,
data-preservation and actual failed-live-profile recovery gates apply. No manual
cache repair, data clearing, ownership takeover or rollback is authorized.

**Candidate scope:** exactly thirteen source/test/development-entry files receive
coordinated v93→v94 references, plus directly affected release documentation.
Reverse substitution restores every accepted non-documentation byte. The accepted
reload-Request correction is retained; no Store, schema, timer, Import/Export,
Recovery, packaging or workflow behavior changes. The generated artifact has
43 files and inventory SHA-256
`1cba7de48775cfb619f84ea5378b439be117bf5a12e4b0a4c17baf579d4b585f`.

**Fresh v94 candidate verification (Node v22.22.1 / Chromium 158.0.8127.88):
PASS.** Complete Node/domain/Store/runtime/portability/synchronization tests
**711/711**; full artifact application/PWA Chromium **70 PASS checkpoints / zero
SKIP**; permanent warm-profile gate PASS. Its original-handler negative control
reproduces seven stale responses and the exact missing-export startup error;
normal warm upgrade and mixed-generation recovery each have **45/45 correct
responses**, including actual stopped-server offline reload and byte-identical
native data. The seven integrated public native export/import round trips across
two independent Chromium profiles pass, including both suspended variants,
overtime/between-phase READY, waiting-time exclusion, clock guards and unrelated
record/archive/active-runtime preservation. Generated-artifact offline positive
and missing-cache negative controls pass, including all five public imports and
DE/EN clock feedback. Development-only mocked-sync checks pass (14 core checks
plus UI/account/conflict coverage, real IndexedDB, no real Google access).
Packaging/dependency/version safeguards pass; separately generated upgrade,
offline and portability inventories are byte-identical to the release inventory.
All thirteen reverse-substitution checks, syntax and whitespace pass. No assertion
is weakened and no additional functional change is introduced. Earlier failed
attempts and unresolved non-deterministic browser observations retain their
[original limits](IMPORT_EXPORT_EVOLUTION.md#slice-1-verification-and-limits);
this fresh pass does not resolve them. No Firefox, physical-device, actual
cross-device or Owner-sample verification; unfinished-import Recovery remains
memory-only.

**Publication / live HTTP: PASS.** Release `fe9a82505947e683f67df090e6b1ec2a6ce5c698`,
parent `5f7a57b98958970eae258f6ef2f74e7d70249761`, publishes exactly 22 files:
thirteen coordinated source/test/development-entry versions and nine existing
release/status documents. The single normal
[Staging push run 48046897823](https://github.com/nox-vobiscum/easytimer/actions/runs/48046897823)
succeeded at that SHA; actual runner/local inventories match byte-for-byte.
All 43 live v94 files / 88 HTTP URLs match the artifact. All 24 Production v67
files remain unchanged. No manual dispatch, duplicate deployment, product merge
to main or Production execution. One read-only GitHub log request timed out;
its retry succeeded without repeating deployment.

**Historical first live observation: recovery unverified — PWA-F001 remains OPEN.**
The original reserved profile, not a substitute, was reopened after its 308-file
integrity check and separate snapshot. A brief offline inspection retained all
45 original mixed-v93 response hashes (ten known mismatches) and exact native
Store bytes. Its cached v92 HTML starts the old graph offline; the first scratch
harness incorrectly expected the historical online missing-export failure here
and stopped before requesting any update. That attempt and the corrected
before-state observation are retained; no repository regression was changed.

The subsequent ordinary online registration update appeared to pass asynchronous
v94-only cache-name and activated-registration predicates. The focused diagnosis
below later confirmed premature completion of those predicates. The next
actual snapshot instead contains `easytimer-shell-v93` with all 45 original
responses, plus an **empty** `easytimer-shell-v94` cache. The mandatory single-
generation/exact-byte gate fails. A constant worker script URL and `activated`
state do not establish which source generation is active; successful v94 worker
activation, app initialization and offline recovery are **not confirmed**.
No cause is assigned from this snapshot. Native Store bytes remain identical,
SHA-256 `25f9bdd52e410367c02c2f798fdf52518343c087bedd59ac1e1596c3ce00b83f`.
No missing-export exception occurred during this offline-old-document snapshot;
that is not evidence of v94 startup or resolution of the original online defect.

STOP was applied at this failed gate: no further recovery attempt, cache clearing,
hard reload, worker unregister, HTTP-cache disabling, storage repair, rollback,
version or product change. The original profile and byte-verified before/after
snapshots are retained. The planned v94 ordinary app reload, preserved-record
usability/offline reload and fresh-profile DE/EN/mobile/public-portability live
smoke were **not reached**. No additional persisted live v92 profile was available
in the prior release evidence locations; local previous-generation simulation is
not an actual live v92 upgrade. The completed local gates and direct HTTP/runner
checks above remain valid but do not replace complete live recovery verification.

### Focused live-verification harness diagnosis — 2026-12-08

**Authority / preserved evidence:** Owner authorizes harness diagnosis and one
controlled continuation against the already deployed v94, without product change,
publication or deployment. The preceding 155-checksum blocker archive remains
unchanged. Before opening the original profile, all **312** files match its
post-STOP manifest; the separate post-STOP snapshot also matches all 312 files,
and the pre-recovery snapshot retains all **308** original file hashes. Neither
snapshot substitutes for the original profile.

**Confirmed harness defect:** installed Playwright **1.65.1**, Node **22.22.1**,
Chromium **158.0.8127.88**, disposable reproduction before opening the reserved
profile: synchronous false times out after **1008 ms**; asynchronous false returns
false after **11 ms** without waiting; explicit awaited evaluation and bounded
polling correctly expires after **1017 ms / 19 polls**. This independently
confirms the locally relevant behavior described in
[Playwright issue 29132](https://github.com/microsoft/playwright/issues/29132).
Both asynchronous recovery waits and the corresponding unexecuted live-smoke wait
are replaced only in scratch scripts by awaited evaluation and condition-based
bounded polling. The fixed one-second delay is removed. No dependency upgrade,
product correction or acceptance criterion change.

**Actual original-profile continuation — verified portion:** starting state is
v93 with 45 original mixed responses plus the existing empty v94 cache, with
unchanged native Store. Ordinary registration update is observed through distinct
CDP worker identities and page lifecycle events: new v94 worker **installing →
installed/waiting → activating → activated**, old v93 worker **redundant**, and
controller change. Runtime `CACHE_NAME` identifies v93 then v94, supplementing
the constant script URL. Installation begins at **15:08:37.913 UTC**; activation
completes at **15:08:40.025 UTC**. Awaited cache/settled-worker polling completes
after eleven observations. Ordinary activation removes v93. Activated, online
and final timeout snapshots each contain **only v94, all 45 exact expected keys
and all 45 artifact SHA-256 matches**. No cache deletion, unregister, hard reload,
HTTP-cache disabling or storage repair is used. Ordinary online v94 reload reaches
Home with `app.js?v=94`; the preserved `foreign-template` / `Z Retrospektive`
record is visible in the Library and its Info interaction works. No missing-export
or other page exception and no HTTP ≥400 response is observed.

**Remaining harness limit — offline UI unverified:** the ordinary offline reload
returns and requests the application resources successfully, but the unchanged
Home-only readiness assertion times out after 30 seconds. The harness had just
opened the Library, which the app intentionally remembers as `editor` in tab
session storage. A separate disposable **local artifact** reproduction confirms
that a working offline Library restores this state while the Home predicate is
false. This explains a concrete defect in the predicate's coverage; the original
profile timeout snapshot did not capture its DOM/view or offline Library usability,
so neither complete offline UI recovery nor a product failure is established.
The final snapshot still has all 45 correct v94 responses and unchanged native
Store bytes. Expected offline navigation network fallback failures are retained
in the log. All four actual snapshots preserve Store SHA-256
`25f9bdd52e410367c02c2f798fdf52518343c087bedd59ac1e1596c3ce00b83f`.

Only the one authorized original-profile continuation ran. It is not reopened
after the timeout; all **323** resulting profile files are hashed and separately
snapshotted byte-for-byte. Both earlier snapshots and all earlier failure evidence
remain intact. The prepared remaining live smoke is **not run**, because the
mandatory original-profile offline UI criterion is still unverified. Local
disposable diagnosis does not substitute for it or establish live v92 upgrade,
physical-device, actual cross-device, Firefox or Owner-sample acceptance.

**Historical diagnosis verdict / boundary, before final verification:** actual v94 installation, activation, exact cache coherence,
online initialization and native-data preservation pass. Complete live recovery
and remaining live smoke are **incomplete**; PWA-F001 remains **OPEN**, Staging v94
is **NOT fully technically verified** and **NOT accepted**. Historical v93 remains
NOT accepted. The preserved empty-cache observation does not establish a product
defect. No speculative product correction is proposed. All five pending Markdown
files and the earlier blocker archive are preserved in the diagnosis evidence;
status updates remain local, with no commit/push or deployment. The compact new
archive is `easytimer-v94-live-harness-diagnosis-evidence.tar.gz` in the established
2026-12-08 persistent evidence directory. Owner interactive UX, own sample
compatibility, actual physical-device portability acceptance and package closure
remain pending. Production v67 remains **NO-GO**, including the incompatible
Planning-write safeguard. No subsequent package work.

### Final live verification — 2026-12-08

**Authority / preflight:** independent review accepts the preceding diagnosis and
completed online recovery evidence, including 104 outer and 943 nested profile
checksums. This Owner GO completes only original-profile offline UI and remaining
live smoke against deployed v94; installation/update/recovery is **not repeated**.
Local/remote develop remains `fe9a82505947e683f67df090e6b1ec2a6ce5c698`, main
`f430c78a2e1e762d01178b8b31894643ab97f0b7`. Exactly five existing pending Markdown
files and empty index are preserved. The complete remaining scratch sequence is
audited against App navigation, session-view/active-runtime restoration and the
successful import/portability browser tests. Local disposable-artifact rehearsals
pass before the original profile is opened. Awaited cache polling, actual rendered
Home/session readiness, completed import revision/feedback, settled rejection and
popover/focus completion replace premature scratch assumptions; no product change
or weakened acceptance criterion.

**Additional preserved harness failure and minimal correction:** all **323**
original profile files and the preserved post-continuation snapshot match the
accepted manifest before reopening. The first offline-only attempt again times
out at a Home/Library-only predicate. This time its DOM and screenshot establish
an initialized **Quick Timer Recovery chooser** with a saved, not-started synthetic
timer; main is no longer busy, but both Home and Library are hidden. The App's
existing unresolved-recovery guard intentionally suppresses automatic view
restoration. Native Store bytes and all 45 exact v94 cache responses remain intact;
there are no page exceptions. A separate disposable local reproduction creates
the same chooser with remembered `editor`, proves the old predicate false, and
opens the Library without dismissing, selecting or deleting recovery data. The
minimal scratch correction recognizes that initialized chooser, then still
requires actual Library and Info usability. This is a demonstrated harness-only
coverage defect, not a product repair or relaxed offline criterion. The failed
attempt, script, DOM, screenshot, cache and resulting 323-file manifest are retained.

**Actual original-profile offline result: PASS.** After verifying that attempt's
complete profile manifest, the original is reopened offline under the explicitly
authorized affected-check repeat. Ordinary offline navigation and reload succeed;
the Library is opened through its regular menu without making a Recovery decision.
The preserved `foreign-template` / `Z Retrospektive` is visible; Info opens,
Escape closes it and restores focus. Captured DOM/view, screenshot, worker state,
network/page diagnostics and three integrity snapshots establish exclusive
`easytimer-shell-v94`, all **45 exact expected keys and artifact response hashes**,
activated v94 runtime `CACHE_NAME`, `app.js?v=94` initialization and unchanged
native Store SHA-256
`25f9bdd52e410367c02c2f798fdf52518343c087bedd59ac1e1596c3ce00b83f`.
No page/missing-export errors or HTTP error responses occur. Ordinary HTTP caching
stays enabled; no update request, cache clearing, unregister, hard reload, storage
reset or manual repair. Existing synthetic Quick Recovery choices remain untouched.
All earlier profile snapshots/evidence are retained; the final profile manifest is
recorded without repackaging the previously verified snapshots.

**Remaining deployed live smoke: PASS.** Two isolated disposable profiles use
actual initialized live v94, each with a coherent 45-response cache, followed by
ordinary offline reload. EN/light/1440px covers all five supported variants;
DE/dark/320px additionally covers Planned Event. A synthetic paused active Event
is demonstrably restored before Library navigation. Actual native chooser
selection, isolated compact preview, explicit confirmation, completed persistence,
correct tab/identity-focused Library and actual JSON downloads pass. All six
exports exactly match the imported objects, with fresh identities, unchanged
prior records/active runtime and the expected aggregate revision increment.
Suspended export explanations are visible; export menus close and return focus.
ACTIVE import/export is excluded; complete-data import is rejected without a
write, public complete-data export is absent, and internal strict complete-data
serialization/parse remains available. No application/module/page or HTTP error is
observed. Eight screenshots retain representative previews and Library states.
These are live-origin browser-automation/offline checks, not Owner interaction,
physical-device or actual cross-device acceptance.

**Final verdict / evidence:** mandatory outstanding checks pass; **PWA-F001 CLOSED**,
**Staging v94 technically verified** at the unchanged release SHA/run above.
Historical v93 remains deployed-but-NOT-accepted. The original async-wait and
Home-only failures, the additional Recovery-view predicate failure, earlier release
attempts and unresolved Slice 1 observations retain their actual causes/limits.
No earlier successful release suite is repeated. Read-only final branch and
workflow-history checks show no publication/deployment: Staging remains run
48046897823 (105 runs total), Production run 41323065346 (nine total). Initial
read-only workflow queries used the wrong extension (404); one corrected request
timed out and its retry succeeded. No deployment action was requested.

Compact final evidence is
`easytimer-v94-final-live-verification-evidence.tar.gz` in the
2026-12-09 persistent review directory (live checks on 2026-12-08, evidence closure
after midnight Europe/Vienna). It contains scratch before/after changes,
local rehearsals, the retained failure, actual original-profile offline/live smoke
results, resource/data hashes, screenshots and complete/incremental five-document
diffs. It references the unchanged accepted rollout/diagnosis archives by SHA-256
instead of duplicating their release suites or profile archives. The subsequent
[final technical release acceptance](#final-technical-release-acceptance--2026-12-09)
is recorded below. Owner interactive UX (including temporary Import
follow-up placement and final contextual Export), own sample compatibility,
actual physical-device portability acceptance and Import/Export Evolution package
closure remain pending. Production v67 remains **NO-GO**. No product/version
change, commit, push, deployment, rollback, subsequent implementation or Playbook
change in this step.

### Final technical release acceptance — 2026-12-09

**Independent final technical release review: ACCEPTED.** 0 Blocking, 0 Major,
0 Minor findings; no corrective implementation required. PWA-F001 is **CLOSED**
and deployed Staging v94 is **technically verified**. Live verification remains
dated **2026-12-08**; evidence packaging and this independent acceptance are dated
**2026-12-09**. This acceptance does not replace pending Owner acceptance.

Accepted evidence:
`/home/noxvo/review-evidence/easytimer/2026-12-09/easytimer-v94-final-live-verification-evidence.tar.gz`,
SHA-256 `d50cfe7d2debb35a2ce55ed41930bffe7e7a178a7f1eeef2670ba3d679b8d4c7`.
Independent review verified all **87 internal checksums**, five final documentation
hashes, four actual cache/Store snapshots, resource hashes against the v94
inventory, six actual JSON downloads and their source documents, relevant scratch
harness corrections and final verification logs. Independent browser re-execution
was **not performed**. The preceding verification history, actual failed attempts,
confirmed harness defects, technical decisions and limitations remain unchanged.

Before acceptance-only wording updates, the complete pending five-document diff
and all five file hashes match the accepted evidence byte-for-byte. All **232 other
tracked files** remain unchanged against the expected parent
`fe9a82505947e683f67df090e6b1ec2a6ce5c698`. The Owner authorizes only the exact
five-Markdown-file acceptance closure, commit and normal publication to `develop`
with `[skip ci]`, followed by remote identity, clean tree/empty index, unchanged
main and zero-Actions/deployment verification. No browser profile is reopened,
successful release suite rerun or redundant review archive created.

The deployed release remains `fe9a82505947e683f67df090e6b1ec2a6ce5c698`,
[Staging run 48046897823](https://github.com/nox-vobiscum/easytimer/actions/runs/48046897823);
the subsequent documentation-only HEAD is not a new deployment. Historical v93
remains NOT accepted. Owner interactive UX, own sample compatibility, actual
physical-device portability acceptance and Import/Export Evolution package closure
remain pending. Production v67 remains **NO-GO**, including the incompatible
Planning-write safeguard. No product, test, workflow, packaging or version change,
deployment, rollback, subsequent package, Playbook change or cross-repository audit.
STOP after the confirmed remote documentation checkpoint.

## v93 integrated Import/Export Staging rollout — 2026-12-08

**Owner GO:** integrated Staging rollout of all four independently technically
accepted slices at `4dd03214b72a8bfbfeb07367a62c1a5e58766add`, plus coordinated
v92→v93 version/cache references and directly affected release documentation.
No functional refinement, schema change, Production release or package closure.

**Preflight:** clean `develop` and remote identity at the accepted baseline;
remote main remains `f430c78a2e1e762d01178b8b31894643ab97f0b7`. No queued/running
deployment, no previous v93 source/deployment found. The deployed v92 artifact
matches all 41 files/84 HTTP URLs; all 24 Production v67 files match the preserved
baseline. Existing isolated Environments, branch policies, strict FTPS, credentials,
permissions, locking and both workflows remain unchanged. Use exactly one normal
`develop` push trigger for this release, without `[skip ci]`; no duplicate dispatch.

**Cumulative risk assessment:** v92→candidate adds the accepted independent
inactive-Event insertion/shared transaction, naming, public Import/Export and two
packaged import modules. Existing Store schema, timer/clock/ownership contracts,
archive protections and Recovery boundaries are retained. Imports are explicit,
revision-bound additions; deployment introduces no automatic migration or data
rewrite. This persistence/public/offline scope requires the complete release
checks below, rather than presentation-only evidence reuse. The unchanged native
record remains readable by v92; v92 source/artifact are preserved for diagnosis,
not an authorized rollback or actual server/profile backup. No meaningful user
Event is deleted or designated disposable, and no data clearing, hidden-state
reset, hosting/credential change or blanket Owner reconfirmation is used.
No low-risk override. Candidate preparation changes only coordinated version
references in eight public source files, the development-only Sync Header import
and four existing test files. Reverse replacement reproduces all accepted bytes
exactly; behavioral assertions, packaging and workflows remain unchanged.

**Fresh v93 candidate verification (2026-12-08): PASS.** Complete Node/domain/
Store/runtime/portability and synchronization regressions **711/711**; complete
Chromium application/PWA suite against the generated artifact **PASS**; seven
actual public native export/import round trips across two independent Chromium
profiles **PASS**, including repeated collisions/independent IDs, full historical
content, archive/source/active-destination protection, both suspended variants,
overtime/between-phase READY, transfer/wait exclusion and clock rejection.
Generated-artifact offline cold start with HTTP cache disabled/server stopped,
all five public imports, DE/EN clock feedback and missing-cache negative control
**PASS**. Development-only mocked-sync browser/IndexedDB checks **PASS** (14 core
checks plus UI/account/conflict regressions; no real Google access). Node v22.22.1,
Chromium 158.0.8127.88. Packaging safeguards pass; deterministic **43-file v93**
inventory SHA-256 `8b35bda2ed0201e3b9639d0032e64f7757117404430da213a1864346a45a85fa`. Independently generated offline/portability
inventories match the release inventory byte-for-byte; all precached dependencies
and version references validate. No assertions were weakened.

Initial attempts are retained: an incomplete version preparation failed packaging
on a stale Header query; three Node checks then exposed existing version literals
and the development Sync Header import, and another complete browser attempt
reached a remaining literal worker-version expectation. Only v92→v93 tokens were
aligned in those files. The first Chromium attempt also reproduced the already
open non-deterministic Library focus TypeError; the complete final repeat passed
without changing that behavior or claiming its resolution. No consequential
product regression or functional release-scope change was found.

**Publication / live delivery:** release `77b7a8dc0b609fff9e34eb62301ce569159f4076`,
parent `4dd03214b72a8bfbfeb07367a62c1a5e58766add`, is published on `develop`.
The unique [Staging push run 48022897247](https://github.com/nox-vobiscum/easytimer/actions/runs/48022897247)
succeeded at that exact SHA; runner and local 43-file inventories match. All 43
live files / 88 direct HTTP resource checks match the v93 artifact. Remote main
remains `f430c78a2e1e762d01178b8b31894643ab97f0b7`; all 24 Production v67
files and the Production workflow history remain unchanged. No Production run.

**Historical v93 checkpoint: deployed but NOT accepted — PWA-F001 OPEN then.** Existing-v92-profile
startup fails: 10 of 45 new-generation CacheStorage responses are exact v92 bytes,
although direct HTTP responses match v93. The old cached Template-import module
lacks `createNativeImportOperations`; module linking fails before initialization.
Ordinary reload/relaunch did not recover. The synthetic native record remained
byte-identical. Fresh-profile Home starts, but the remaining planned live smoke
and portability checks stopped at this blocker; local release gates above do not
prove successful live upgrade. All four slices retain their independent technical
acceptance. The failed live profile is preserved for the separately authorized
corrective rollout recovery check; no storage clearing or unregistering is allowed.
Original diagnostics and all 186 internal checksums are retained in the verified
`easytimer-v93-staging-rollout-blocker-evidence.tar.gz` archive.

### PWA-F001 correction preparation — 2026-12-08

**Independent technical correction acceptance: ACCEPTED (2026-12-08).** Zero
Blocking, Major or Minor findings. The accepted
`easytimer-pwa-f001-correction-review.tar.gz` preserves all 37 internal checksums,
six delivered file hashes, complete correction diff, before/after evidence,
per-resource cache comparisons, both artifact inventories and regression logs.
Independent review verified these records, including the minimal one-line worker
change; independent browser re-execution and actual live-profile recovery were
not performed. Acceptance covers controlled causal reproduction and the technical
correction only. PWA-F001 remains an open live release blocker; deployed v93 is
**NOT accepted**. All four Import/Export slice acceptances remain unchanged.

**Confirmed cause:** a controlled Chromium upgrade with ordinary HTTP caching
left enabled reproduces reuse of old, HTTP-fresh responses by the original
`cache.addAll(APP_SHELL)`. The new cache contains the old provider bytes without
an origin request for that URL; new consumers produce the same missing-export
startup failure. The coherent previous fixture derives from the packaged app,
with an older API name and versioned entry URLs. Long-lived HTTP headers on the
provider and no-store headers on its previous consumers make the cache condition
deterministic. This is controlled causal evidence, not a replay of the preserved
live profile or a claim that the fixture has exactly the live cache's 10 mismatches.

**Minimal correction, technically accepted:** precache explicit Requests with
`cache: 'reload'`. Only the install fetch policy changes; shell URLs, activation,
offline navigation, application storage and Import/Export semantics remain intact.
No Store, timer, ownership or Recovery contract changes. Repository PWA version
stayed v93 at this correction checkpoint; different bytes must not be deployed
into the existing v93 generation. The later v94 rollout, intervening harness
limits and final verification are recorded above.
A coordinated v94 corrective release requires separate authorization; technical
correction acceptance does not authorize deployment.

**Permanent gate:** `node tests/pwa-upgrade-browser.mjs` packages the actual source
and retains each disposable profile across installation, update and offline reload.
It checks every cache key and SHA-256 response against the expected artifact,
application startup, native Template/planned-Event visibility and byte-identical
native Store preservation. The original handler negative control reproduces the
mixed cache and failed startup; both normal previous-generation update and recovery
from that mixed generation pass with the correction. Test-only cache names model
successive generations; candidate application resource bytes are unmodified.
No hard reload, HTTP-cache disabling/clearing, SW unregistering or app-data reset
is used. The existing offline gate's separate disabled-HTTP-cache negative control
is retained without changing its assertions.

**Correction verification (Node v22.22.1 / Chromium 158.0.8127.88): PASS.**
The final gate fails against an exact temporary copy of the original committed
source (expected nonzero exit on stale recovery bytes), and passes against the
corrected source. Its original-handler negative control has 7/45 stale entries
and the exact missing-export error; normal update and mixed-cache recovery each
have 45/45 correct entries, online and after actual server shutdown. Native Store
bytes and visible Template/planned Event survive both paths. Complete Node
regressions **711/711**, full artifact Chromium **70 PASS checkpoints / zero SKIP**,
43-file packaging/checksum safeguards, existing artifact offline positive/negative
checks and seven public native portability round trips all pass. Existing product,
Store, Timer, Recovery and test files are byte-identical except the single worker
install line; the new regression is outside the production package.

Initial test-development evidence is retained: sandbox-local server attempts fail
with `listen EPERM` and pass on the host. An early harness check mistook the static
Home button for initialized UI; it now uses the established non-busy main/Home
readiness condition. No application assertion was weakened or product workaround
introduced. Earlier browser observations remain open.

**Acceptance / release boundary:** the Owner authorizes acceptance closure and a
six-file `develop` commit/push with `[skip ci]` only. The reviewed worker and new
regression test remain byte-identical; only the four reviewed Markdown files
receive acceptance wording. The permanent warm-profile upgrade gate remains
applicable to corrective and future releases. No version change, deployment or
package closure. A separately authorized coordinated v94 rollout must verify
actual recovery of the preserved failed v93 profile in addition to the applicable
release gates. The diagnostic profile remains unopened and untouched during this
closure; the prior unchanged 308-file hash evidence is retained. Actual live
recovery, Firefox, physical-device, actual cross-device and Owner sample checks
remain unverified. Earlier unresolved browser observations and the successful v93
local verification/deployment history above remain evidence; none is silently
resolved or relabelled as Owner acceptance.

**Acceptance remains pending:** Owner interactive UX (including temporary
follow-up Import placement and contextual Export presentation), own sample-file
compatibility, actual physical-device portability and Import/Export Evolution
package closure. Earlier unresolved browser observations and all implementation
verification limits remain in the
[authoritative implementation record](IMPORT_EXPORT_EVOLUTION.md#slice-4-verification-and-limits).
No Firefox, physical-device, actual cross-device or Owner-sample acceptance is
inferred from automated browser/controlled-clock tests. The original rollout stopped
at PWA-F001; technical acceptance closure stops after the remote checkpoint.
Production v67
remains **NO-GO**, including the
unresolved incompatible Planning-write safeguard. No subsequent package work.

## v92 Staging rollout checkpoint — 2026-12-04

- **Published/deployed source:** `a36afe02bd488ea098ed32b342b12690c03ed30c` on
  `develop`. All eleven release-process files matched the accepted refinement
  archive before commit. Publication preserved the accepted Package 05 ancestry
  through normal fast-forwards and used `[skip ci]` to prevent automatic deployment.
- **Registered main exception:** `f430c78a2e1e762d01178b8b31894643ab97f0b7`,
  parent `81d86305a6ad84230675290c7d0ad35042d48177`, changes exclusively
  `.github/workflows/deploy.yaml`. Both branch definitions are identical; main's
  application tree and Production workflow are byte-identical to their baseline.
  The successful manual run confirms default-branch dispatch registration.
- **Staging run:** [47313412254](https://github.com/nox-vobiscum/easytimer/actions/runs/47313412254),
  `workflow_dispatch`, `develop`, **SUCCESS**, exact deployed SHA above.
  `expected_sha`, event/workflow SHA and checkout SHA matched before packaging/FTP.
  No unintended automatic run or Production dispatch was performed.
- **Fresh release verification at that exact commit:** **589/589 Node tests**,
  full application browser regression (**68 PASS checkpoints, no SKIP lines**),
  packaged offline cold start with missing-cache negative control, and mocked-sync
  regression pass. Packaging tests include deterministic inventory, corruption,
  dependency and version negatives. GitHub runner and local artifact inventories
  are identical: **41 files**, PWA **v92**, inventory SHA-256
  `211bd03535d0647cf30df097a656b715c26a188f9f3470b90be28dc97a32cd78`.
- **Live verification:** all 41 files and versioned cache URLs match the artifact
  (**84 HTTP checks**); all **43 actual CacheStorage entries** match in a fresh
  Chromium 158 profile. Live-origin offline Home reload and Library/Info/context
  menu/completed-JSON smoke checks pass at EN/Light/1440px and DE/Dark/320px,
  without authoritative Store writes or JavaScript exceptions. Earlier accepted
  Firefox 159/pointer/zoom evidence is reused for unchanged product bytes; it was
  not rerun here. No physical-device or browser-UI-zoom acceptance is inferred.
- **Isolation and risk:** live Staging is v92; all **24 Production v67 files**
  match before and after deployment. No Production workflow change, product merge
  into main, secret/account remapping, intentional data deletion or recovery
  operation. The cumulative v91-to-v92 candidate changes accepted presentation,
  existing capability exposure and coordinated version references, with no new
  Schema/Store/Runtime/ownership/Recovery/timer contracts. Routine risk-based
  precautions apply; no blanket confirmations or hotfix override were used.
- **Evidence:** verified persistent archives are under
  `/home/noxvo/review-evidence/easytimer/2026-12-04/`: the original release-process
  review and refinement archives retain their accepted hashes; the completed
  rollout evidence is `easytimer-v92-staging-rollout.tar.gz`. This is a local
  evidence location, not a second normative release record.

**Documentation closure:** documentation-only checkpoint
`e0bb387b38f5bf35d04f627ffe9738b67ea174a6` reconciled
README, BRIEFING, backlog, SESSION_EDITOR_EVOLUTION, Package 05, CHANGELOG and
RC-001/RC-002. It advanced `develop` beyond the deployed source above with no
application/version changes and no additional deployment. Historical evidence
and deferred decisions are preserved.

**Final Owner acceptance (2026-12-04): CONFIRMED.** The deployed Library
presentation and Context Actions are accepted; Slices 05.1/05.2 and the
release-process simplification are closed. This documentation-only acceptance
update adds no regression runs, device-verification claims, version change or
deployment. The recorded verification limits remain unchanged. STOP after its
authorized publication; Production remains NO-GO and further product work
requires separate authorization.

## Permanent technical safeguards

- Identify the approved source SHA, target, PWA/cache version and deterministic
  artifact inventory. Branch membership and version labels alone do not prove
  acceptance. Compare actual refs and queued/running deployments before release;
  do not force-push, rewrite accepted history or overlap transfers.
- Preserve separate GitHub Environments, branch restrictions (`staging`:
  `develop`; `production`: `main`), dedicated `STAGING_FTP_*` / `PRODUCTION_FTP_*`
  secrets and isolated accounts. No repository-secret fallback or shared FTP
  deployment state. Keep repository permissions read-only and credentials out
  of source, inputs and evidence.
- Preserve strict FTPS on port 21, certificate validation, the separate
  `easytimer-staging` / `easytimer-production` concurrency groups and
  `cancel-in-progress: false`. Never enable clean-slate deletion or reset FTP
  state. Normal synchronization may replace/remove previously managed files;
  this policy authorizes no cleanup or intentional test-data deletion.
- Build only the [existing allowlisted package](RC-001_PRODUCTION_PACKAGING.md),
  run packaging safeguards and verify exact inventory/hashes, dependency closure
  and version/cache consistency before every transfer. Upload only its `ftp/`
  tree; keep inventory and source identity outside the webroot. Development-only
  Google/sync tools remain excluded. No new release dependency is required.
- Verify the actual workflow result and source SHA, live file hashes, PWA/cache
  consistency and representative HTTP/application smoke checks. A successful
  push or workflow alone is insufficient. Report physical-device and Owner
  acceptance separately from automation.
- On failed/uncertain deployment or unsafe recovery, stop and preserve evidence.
  No automatic retry, data clearing, Store rewrite, ownership takeover or rollback
  is authorized. Older application files may be incompatible with newer data.

## Proportionate verification and precautions

The agent assesses the candidate against the currently deployed application and
records only consequential risks or exceptions. Routine presentation changes can
reuse verification for unchanged code. Persistence/schema, Recovery, ownership,
Runtime, service-worker/update compatibility, packaging or infrastructure changes
require the affected stronger checks and a supported recovery approach.

Run relevant focused checks and proportionate established regressions once per
candidate. Reuse exact-source/artifact evidence with its actual scope and date;
repeat affected checks when relevant source, tests, configuration or execution
environment changes. Before a normal cumulative release, close gaps with the
established Node, browser, packaged-offline and mocked-sync suites listed in
[BRIEFING](BRIEFING.md#testing-and-quality-gates). Full suites are not currently
executed by either deployment workflow; do not describe them as CI gates or old
logs as newly executed tests. Packaging verification and live checks remain
mandatory even when broader product-test evidence is reusable.

**Staging data is disposable by default unless explicitly designated otherwise.**
This is not permission to delete it. Routine deployments do not require repeated
Owner attestations of full server/FTP-state or browser-profile backups, or closure
of every tab, installed app and offline device. Preserve the known deployed
artifact/source for diagnosis; an artifact or Git checkout does not constitute
an actual server/hidden-state backup. When candidate-specific risk requires real
restoration capability, preserve current deployed files and hidden FTP state;
when meaningful browser/Recovery data is at risk, preserve exact per-origin data
and unresolved tickets using supported procedures. An application export is not
a complete profile/Recovery backup or supported full restore path. Coordinate
client closure when old/new document, Runtime or data compatibility requires it.
Do not silently treat an active meaningful Event as disposable test data.

The agent checks accessible refs, workflow/environment configuration, artifacts,
public TLS/HTTP and caches itself. Effective secret/account permissions, private
hosting mappings and private browser data cannot be proven from GitHub metadata
or public HTTP alone. Verify those at initial setup and relevant changes; request
only the specific unavailable fact when required by the risk assessment. Do not
repeat an unchanged-mapping Owner confirmation at every routine release.

Production requires a proportionate, compatible recovery plan and protection of
meaningful data; Staging's disposable-data default never applies there. Do not
infer that historical reports of no Production users describe today's data.

**Low-risk hotfix override:** the Owner may explicitly reduce release-specific
verification or operational precautions for a demonstrably low-risk change.
Record scope, rationale and omitted checks concisely in the existing release
record. No dedicated override tooling or extra approval ceremony. Environment
isolation, release identity, artifact integrity, version/cache consistency,
explicit Production authorization and unresolved product blockers cannot be
waived through this override.

## Routine and elevated-risk Staging

1. Bind the Staging GO to the accepted candidate. Check refs, clean scoped source,
   acceptance and version availability; assess the cumulative deployed-to-candidate
   change and complete/reuse the appropriate verification above. Elevated-risk
   releases add the specific data, backup, client and recovery measures needed.
2. Publish independently of deployment when desired, using the established
   `[skip ci]` convention for an allowlisted push that must not deploy. Preserve
   the existing automatic `develop` push path: a push that can deploy must itself
   be covered by the Staging GO. Documentation-only paths remain excluded; mixed
   or cumulative pushes can include deploy-triggering paths.
3. For deliberate manual deployment, dispatch `deploy.yaml` with ref `develop`
   after default-branch registration and supply required `expected_sha`: the full
   lowercase 40-character candidate SHA from the existing Staging GO. The agent
   supplies it; no additional Owner confirmation or input round is required.
   Recheck the remote ref before dispatch. After checkout, the manual-only identity
   step validates the input and requires both `github.sha` and checkout `HEAD` to
   equal it before packaging or FTP. Missing/malformed input or either mismatch
   fails the job closed; a moving branch cannot silently substitute another
   candidate. The develop-only job guard and all push filters remain in force.
   Automatic push deployment skips this manual-only step and needs no input.
   `[skip ci]` suppresses push/PR runs, not manual dispatch. No dummy commit is needed.
4. Verify the run and live artifact/cache/smoke results; record SHA, inventory,
   version, workflow link and deviations in the existing release record. Await
   Owner Staging acceptance before a Production promotion.

## Production promotion after Staging acceptance

1. Obtain the separate Production GO for the accepted Staging state after all
   unresolved Production gates are closed. Publish/integrate the approved source
   into trusted `main` history through the normal authorized workflow.
2. Compare the candidate package with the accepted Staging inventory: identical
   deployed product bytes are required. If merge resolution or other changes alter
   the package, obtain new verification and Staging acceptance before promotion.
   Rebuilding identical bytes does not require repeating every product regression.
3. Use the unchanged `deploy-production.yaml` on `main`. The same approved full
   lowercase 40-character SHA goes into both required inputs. Repository-owner
   actor and triggering-actor guards, commit type, confirmation equality and
   trusted `origin/main` ancestry remain enforced. The repeated input is one
   technical operation under the same GO, not another Owner confirmation round.
4. Verify packaging and the live deployment as above. The existing workflow does
   not automatically prove Staging acceptance or inventory equality; the release
   operator must perform and record that check. No automatic Production trigger
   is added by publishing, merging or registering Staging dispatch.

## Workflow and hosting changes

The minimal Staging patch adds `workflow_dispatch` with required string input
`expected_sha`, a job guard `github.ref == 'refs/heads/develop'`, and manual-only
expected/workflow/checkout SHA validation immediately after checkout. Preserve the
existing push branches/path filters, Environment restriction, permissions,
credentials, packaging steps and serialized deployment settings. The push branch
filter alone does not restrict manual events. Supply the input through `env`,
never interpolate it into shell code or use it to bypass the develop ref guard.

GitHub requires the dispatch-enabled workflow on the default branch (`main`)
before manual dispatch is registered. Registration on `develop` alone is
insufficient. The Owner-approved exception permits **only
`.github/workflows/deploy.yaml` on `main`**, using an isolated workflow-only change;
no product merge, application/version change, Production workflow change or
change of default branch. Prepare/review both branch variants before commits and
publication covered by the release GO. Publishing this patch on `main` matches neither
the Staging push filter nor any Production push event. A manual Staging dispatch
on `main` is rejected by the new job guard and the Staging Environment policy.

Local review verifies YAML, unchanged controls, event/ref cases and execution of
the actual Bash identity check with matching, malformed and mismatched SHAs. Those
checks alone do not prove GitHub registration or end-to-end Actions/FTP behavior.
The rollout checkpoint above records the actual registered `develop` run, exact
SHA and live checks. Do not dispatch Production or deploy merely to test setup.
Revalidate affected environment/account boundaries when changing infrastructure.

Recorded target mapping: the Staging account root is
`/noxvobiscum/wordpress/projects/et/`, DocumentRoot
`/noxvobiscum/wordpress/projects/et/src/`; Production account root `/easytimer/`,
DocumentRoot `/easytimer/src/`. Uploading `ftp/` to account-relative `/` preserves
`src/`; `/` alone does not prove isolation. Dedicated Environment secrets must
select the correct nonoverlapping roots. Required Reviewers remain intentionally
disabled for Production; no independent second-person approval is claimed.

References: [manual dispatch registration](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow),
[skip instructions](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/skip-workflow-runs),
[deployment environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments).

## Versioning, v92 release and historical continuity

Remote source publication does not consume a PWA version or authorize deployment.
A new deployed product generation requires consistent asset/cache versions;
identical promoted bytes keep their version. Documentation/workflow-only changes
need no PWA bump. Never reuse an already deployed version for different product
bytes. The unused prepared v92 was reused after checking deployment history and
live state for conflicts, then rebuilt from the final cumulative accepted source.
The earlier UX-021 preparation artifact predates Slices 05.1/05.2 and is not their
release artifact. The rollout checkpoint records newly completed cumulative
verification separately from prior visual-only evidence. No hotfix override.

**Required v92 rollout documentation closure completed:** the eight named records
are reconciled against actual publication/registration, deployed source,
artifact/version, workflow result, newly executed versus reused checks, remaining
limits and confirmed Owner Staging acceptance. The checkpoint above owns release
evidence; linked records retain their subject-specific authority and history.

Original pipeline-migration warnings, old inventory/version counts and repeated
blanket confirmation/backup instructions are superseded operating guidance.
Their historical evidence remains in Git history, RC-001 and the linked rollout
records. Package 03/IOS-001 closed for Staging v90 `8a45cb3` with Owner iPhone and
desktop acceptance, 41 live files and 43 cache entries verified; this does not
establish other device scenarios or resolve all historical observations. See
[Package 03 acceptance](PACKAGE_03_SAVE_AND_DRAFT_LIFECYCLE.md#owner-staging-acceptance-and-closure--2026-12-01),
[v88 rollout](archive/implementation/EDITOR-001_PACKAGE_03_V88_STAGING_ROLLOUT.md),
[v90 rollout](archive/implementation/IOS-001_V90_STAGING_ROLLOUT.md) and
[Package 04/v91 acceptance](PACKAGE_04_LIBRARY.md). Their bounded backup waivers
remain historical, not the basis for this permanent policy. Reserved v89 remains
exact and undeployed; compatible-reader recovery and unresolved Production gates
are not closed or waived by this process change.
