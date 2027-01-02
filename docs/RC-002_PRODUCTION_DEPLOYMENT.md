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

**Current Production baseline:** [v112 production release](#v112-production-release--2027-01-02).

## v112 Production release — 2027-01-02

- PR #26 merged `dc71421` into `develop` as `1ad27c96fee55e18acb7d44181c1b5d41b2fd37c`.
- Production merge `2f4f90171a8bcfeb65486f307964a150a6878aee` (PR #27) has the same tree. The live service worker reported `easytimer-shell-v112` on the same day, and the Product Owner accepted the result, including Nano-View. The run logs were not read for this record.
- Before the release, all 772 local Node tests passed, as did the Chromium checks for disc, Audience View and signals, Nano-View, the full application regression, offline use and PWA upgrade. `editor-portability-browser` ends with a browser close timeout, as noted for v111.
- Open: Firefox, Safari, a real iPhone and a real projector.
- Rollback target, subject to separate Owner authorization: v111 at `439bee789ef5b9ba155205fc40cc4b2fc16a329d`.

## v111 Production release — 2026-12-31

- PR #24 merged `dc25a12` into `develop` as `e35eaa8433f368c49af8da1b57de778cfc634039`, which was deployed to Staging and accepted by the Product Owner.
- Production merge `439bee789ef5b9ba155205fc40cc4b2fc16a329d` (PR #25) has the same tree. The Product Owner confirmed it live. The run logs and the live service worker were not read for this record.
- Before the release, all 767 local Node tests passed, as did the Chromium checks for signals, Audience View, disc, Nano-View, offline use and PWA upgrade. `editor-portability-browser` ends with a browser close timeout, as it does without this change. The `release-transition` and `release-upgrade` suites were not run.
- Open: sound and frame in daily use, a real projector, Firefox, Safari and iPhone.
- Rollback target, subject to separate Owner authorization: v110 at `6fef9310ce945b959ffe3e5fe821fe363d434625`.

## v110 Production release — 2026-12-30

- PR #22 merged the disc view into `develop` as `10802b2aa7279a22ca7b5a358170f49e8012af80`, accepted by the Product Owner on Staging.
- Production merge `6fef9310ce945b959ffe3e5fe821fe363d434625` (PR #23) has the same tree. A Product Owner screenshot of Production from 2026-12-31 shows the disc view, also in Nano-View. The run logs were not read for this record.
- Rollback target, subject to separate Owner authorization: v109 at `bdd5903e945d7d8e0d26d8743acc2467da9f25b4`.

## v109 Production release — 2026-12-30

- PR #20 merged `b551d0b` into `develop` as `4c926536d604266dc92b17890acbe1d22c8a2319`. [Staging run #52638577439](https://github.com/nox-vobiscum/easytimer/actions/runs/52638577439) deployed that commit and passed.
- Production merge `bdd5903e945d7d8e0d26d8743acc2467da9f25b4` (PR #21) has the same tree as the Staging commit. [Production run #52639002145](https://github.com/nox-vobiscum/easytimer/actions/runs/52639002145) passed.
- Production served the `easytimer-shell-v109` cache name in the service worker when read from outside. The Product Owner tested early phase changes on Staging and in Production with the same imported automatic Rundown. No automated browser check ran against the live sites.
- Before the release, all 674 local Node tests passed, as did the affected Chromium checks. The time-travel scenario `auto-ready` times out, as it does without this change. `editor-portability-browser`, `release-upgrade-browser` and `artifact-offline-browser` were not run; Safari and iPhone were not reported as tested.
- **Rollback limit:** v108 and older reject a stored Event in which an automatic phase was ended early. The data stays unchanged but is unreadable until v109 or later runs again. Prefer a forward fix. Rollback target, subject to separate Owner authorization: v108 at `a5b6e2de7672262987c100a6f7f5729d1c398ec1`.

## v108 Production release — 2026-12-29

- `develop` was fast-forwarded to `1b4444dc644e6539779e4391ce1f945b62e0dc66` without a pull request. [Staging run #52610623311](https://github.com/nox-vobiscum/easytimer/actions/runs/52610623311) deployed that commit and passed.
- Production merge `a5b6e2de7672262987c100a6f7f5729d1c398ec1` (PR #17) has the same tree as the Staging commit. [Production run #52613173618](https://github.com/nox-vobiscum/easytimer/actions/runs/52613173618) passed.
- Both hosts served the `easytimer-shell-v108` cache name in the service worker when read from outside. The Product Owner ran the release and confirmed v108 live. No automated browser check ran against the live sites.
- Before the release, all 667 local Node tests passed. Of the Chromium checks run locally, only `editor-portability-browser` did not finish cleanly: it ends with a timeout after all its checks pass, as it does on v107. Safari, Firefox and iPhone were not tested.
- Rollback target, subject to separate Owner authorization: v107 at `fec49b3649175950c59519cbce8c9c94317bc330`.

## v107 Production release — 2026-12-29

- Staging merge `6556eed7a297867e57fa5d306973903b2b7165fd` passed [Staging run #52520700499](https://github.com/nox-vobiscum/easytimer/actions/runs/52520700499). The Product Owner accepted v107 on Staging.
- Production merge `fec49b3649175950c59519cbce8c9c94317bc330` has the same tree as the Staging merge. [Production run #52522386951](https://github.com/nox-vobiscum/easytimer/actions/runs/52522386951) packaged and deployed that exact main SHA.
- The release script saw the `easytimer-shell-v107` cache name in the live service worker on both hosts. The Product Owner confirmed v107 live on Production: Home announced two Quick Timers in other tabs. No automated browser check ran against the live sites.
- Before the release, all 667 local Node tests passed, and so did the Chromium suite except `checkLibraryPresentation`, which was skipped because it also fails locally on the previous version. Two independent reviews covered the removal rule and tab ownership; their blocking findings were fixed.
- Accepted limit: a tab still running v106 with a pause over 72 hours old is not protected from other tabs that never saw it open. Safari, Firefox and iPhone were not tested before the release.
- Rollback target, subject to separate Owner authorization: v106 at `cd546556130972d0046586c288f130999718a252`.

## v106 Production release — 2026-12-29

- Staging merge `5d2c75424c2d0d76db0b7b7bda9b7f77a5ebc43f` (PR #9) passed [Staging run #52486112932](https://github.com/nox-vobiscum/easytimer/actions/runs/52486112932).
- Production merge `cd546556130972d0046586c288f130999718a252` (PR #10) has the same tree as the Staging merge. [Production run #52486537574](https://github.com/nox-vobiscum/easytimer/actions/runs/52486537574) packaged and deployed that exact main SHA.
- Live checks on both hosts confirmed an active `easytimer-shell-v106` worker, matching JavaScript and CSS, and the mode icons on Home, in the menu and on Open Event Editor at 1366 and 390 px in Chromium. Real iPhone acceptance remains with the Owner.
- All 737 local Node tests and the unmodified Chromium suite passed. The brand assets, favicon and installed-app icons were unchanged.
- Rollback target, subject to separate Owner authorization: v105 at `acdeea6c3dea6107b5324044002e13d8e560eea6`.

## v105 Production release — 2026-12-28

- Production commit `acdeea6c3dea6107b5324044002e13d8e560eea6` (PR #6) shipped via the manual production workflow. [Staging run #52399782617](https://github.com/nox-vobiscum/easytimer/actions/runs/52399782617) passed for the v105 merge (PR #5).
- The release script saw the v105 cache name in the live service worker. The Product Owner confirmed the release live and checked it on an iPhone.
- The previous Production release was v104 at `0022ec8` ([run #52385552553](https://github.com/nox-vobiscum/easytimer/actions/runs/52385552553)).
- Test limit: the library presentation geometry check in `tests/browser-check.mjs` fails with and without these changes and was skipped locally; the other checks passed.

**Historical preparation baseline, 2026-12-04:** the reviewed documentation and
minimal Staging workflow, including release-process F-001 expected-SHA validation,
were prepared locally against both branches. Before the accepted rollout GO:
local `develop` `3479aa32b6245caedc5101fba7792a814d2a59d2`, remote `develop`
`2072be54a184f192847d7dad236481db82c6a3bf`, remote `main`
`81d86305a6ad84230675290c7d0ad35042d48177`; Staging v91, prepared v92,
Production v67. Independent focused re-review is **ACCEPTED**, release-process
**F-001 closed**. One Owner GO covers acceptance commits, publication, Staging
delivery and documentation closure. **Production remains NO-GO**, including the then-unresolved (retired 2026-12-21)
[incompatible Planning-write safeguard](archive/implementation/EDITOR-001_PACKAGE_03_V88_RELEASE_CANDIDATE.md#rollback-boundaries-and-remaining-release-gates).

## v102 Production release — 2026-12-25

- Production commit `ada16571f4b3d06909e7b6e8565db7c43dd40e92` shipped via [workflow #51688299582](https://github.com/nox-vobiscum/easytimer/actions/runs/51688299582). The [Staging run #51687734310](https://github.com/nox-vobiscum/easytimer/actions/runs/51687734310) passed for `ca80eef`.
- The live service workers on Staging and Production match the v102 service worker on `main`. A desktop Chromium check confirmed that the production menu opens and that the final information link is present.
- The previous Production release was v101 at `379d6b9` ([run #51680620401](https://github.com/nox-vobiscum/easytimer/actions/runs/51680620401)). The Stopwatch lap-panel corrections first shipped in v100 at `0c44aa5` ([run #51596942478](https://github.com/nox-vobiscum/easytimer/actions/runs/51596942478)).

## v94 Production release closure — 2026-12-21

**Production v94 was deployed and technically verified.** The Owner authorizes
documentation closure. The deployed release is
`2bf9ad7cfbdae89091684d2a2d08f9dd6e38bc8f`. The later documentation commit
records this release separately from the deployed SHA.

- **PR-7 closed.** The approved `main` release integrates `develop` at
  `b6a880fbf6d9508da5488ce2175e0157006d21ef` with an identical tree. The
  Production inventory is byte-identical to the accepted v94 inventory below.
  The separate Production GO was exercised in the manual deployment; the
  workflow validated the selected SHA and its trusted-main ancestry.
- **PR-6 closed for v94.** [Production run 50821606113](https://github.com/nox-vobiscum/easytimer/actions/runs/50821606113)
  and job `156845336330` completed successfully. Node `20.20.2`, packaging
  safeguards (2/2), the allowlisted package build and inventory verification
  passed before the Production FTPS sync completed. Node 20 packaging and
  verification remain mandatory and fail closed for future runs.
- **Technical post-promotion verification closed.** At
  `2026-12-21T14:26:51.801Z`, the Owner-executed live verifier at
  `https://easytimer.at` returned **50/50 PASS**, `complete=true`. All 43
  inventory files matched, and the verifier confirmed the v94 root document,
  `easytimer-shell-v94` in the served worker, manifest parsing and all four
  information pages.
- **Individual Owner Production scenarios lack confirmation in this record.**
  The reserved checks cover the upgrade/relaunch of an installed v67 PWA and
  an existing Firefox profile, offline cold start, a running v67 Quick Timer
  offered for recovery, and legacy Rundown visibility in the Library. The
  earlier browser drill and the Owner's ten Staging checks retain their
  recorded scope. PR-10/PR-11 remain tracked observations without a new
  Production reproduction result.

The versioned evidence includes the Owner's original
[live verification JSON](evidence/production-v94/live-verification.json), the
[43-file inventory](evidence/production-v94/inventory-v94.json) (SHA-256
`1cba7de48775cfb619f84ea5378b439be117bf5a12e4b0a4c17baf579d4b585f`),
[GitHub job and step results](evidence/production-v94/workflow-jobs.json), and
[selected deployment log lines](evidence/production-v94/deployment-log-excerpt.txt)
showing the approved SHA, packaging and FTPS completion.

PR-1 remains retired and PR-2 moot. The [compatible reader rule](#planning-write-safeguard-reassessment-pr-1)
and [roll-forward-first recovery rules](#compatible-recovery-strategy) remain
binding. The [Editor Freeze and deferred requirements](backlog.md#editor-freeze-and-production-readiness-priority--2026-12-21)
continue. The next priorities are Facilitator Panel → Nano-View → Stopwatch,
each with its own scoped GO.

## v94 corrective Staging rollout — 2026-12-08

**Owner GO:** coordinated corrective Staging v94 on accepted correction
`5f7a57b98958970eae258f6ef2f74e7d70249761`, including actual recovery of the
reserved failed live v93 profile. All four Import/Export slice acceptances and
D-001–D-016 / T-001–T-003 remain unchanged. No additional functional change,
Production release, subsequent package or Import/Export package closure.

**Current technical verdict:** PWA-F001 is **CLOSED** and Staging v94 is
**technically verified** after the [final live verification](#final-live-verification--2026-12-08).
Independent [final technical release review](#final-technical-release-acceptance--2026-12-09)
is **ACCEPTED, 2026-12-09**, with zero findings. **Owner Staging acceptance is
CONFIRMED (2026-12-21)**; see [Owner Staging acceptance](#owner-staging-acceptance--2026-12-21).
Historical v93 remains NOT accepted. Earlier failed observations below retain their
original evidence and causes; their dated “pending” wording is historical.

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

### Owner Staging acceptance — 2026-12-21

The Owner explicitly confirms **successful acceptance of deployed Staging v94**
(`fe9a82505947e683f67df090e6b1ec2a6ce5c698`, run 48046897823) for: Import preview
and return to the Library; Export, filenames and explanatory copy; compatibility
with the Owner's existing personal sample files; actual cross-device continuation
of a suspended Event; and unchanged state of the original Event on the source
device. This is Owner-reported manual acceptance, separate from the automated,
live and independent technical verification above, which it neither repeats nor
extends. No device, browser, Firefox, installed-PWA or other scenario beyond those
five areas is inferred. No deployment, version change or test run belongs to this
record. The [Import/Export record](IMPORT_EXPORT_EVOLUTION.md#owner-acceptance-and-package-closure--2026-12-21)
owns the package closure. Historical v93 stays NOT accepted; Production v67 stays
**NO-GO**.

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

## Owner terminal blocks

The agent's sandbox can push but cannot reach the GitHub API, so the Product Owner runs pull
requests, merges and workflow starts with `gh`. The agent pushes the branch, fills in the variables
at the top and hands over both blocks. Each block stops at the first error and can be run again.
They were first used for v112 and replace neither the GO for each step nor the checks above.

**Staging:** opens and merges the pull request to `develop`, then watches the run of that commit.

```bash
(
set -euo pipefail
R=nox-vobiscum/easytimer
BRANCH=feature/example        # pushed feature branch
SHA=0000000000000000000000000000000000000000   # its tested commit
TITLE="What changes (PWA vNNN)"
BODY="One or two sentences."
PR=$(gh pr list -R $R --head $BRANCH --base develop --state all --json number --jq '.[0].number // empty')
if [ -z "$PR" ]; then
  gh pr create -R $R --base develop --head $BRANCH --title "Show real minutes on the disc, with a ring per further hour (PWA v112)" --body "One turn of the disc is 60 minutes, every further hour is a ring, and a thin ring counts down the time beyond three hours. Includes the v110 and v111 release records.

🤖 Generated with [Claude Code](https://claude.com/claude-code)"
  PR=$(gh pr list -R $R --head $BRANCH --base develop --state open --json number --jq '.[0].number')
fi
[ "$(gh pr view $PR -R $R --json state --jq .state)" = MERGED ] || gh pr merge $PR -R $R --merge --match-head-commit $SHA
STG=$(gh pr view $PR -R $R --json mergeCommit --jq .mergeCommit.oid)
RUN=
for i in $(seq 30); do
  RUN=$(gh run list -R $R -w deploy.yaml --commit $STG --json databaseId --jq '.[0].databaseId // empty')
  [ -n "$RUN" ] && break; sleep 4
done
[ -n "$RUN" ] || { echo "STOP: no Staging run found"; exit 1; }
gh run watch $RUN -R $R --exit-status
echo "STAGING DONE: $STG  https://et.rbsnet.at/"
)
```

**Production, after Staging acceptance:** promotes exactly the accepted Staging commit. It stops if
the Staging run did not succeed, `develop` has moved on, or the tree of `main` differs.

```bash
(
set -euo pipefail
R=nox-vobiscum/easytimer
BRANCH=feature/example        # same branch as for Staging
TITLE="Release PWA vNNN"
STG=$(gh pr list -R $R --head $BRANCH --base develop --state merged --json mergeCommit --jq '.[0].mergeCommit.oid // empty')
[ -n "$STG" ] || { echo "STOP: release to Staging first"; exit 1; }
OK=$(gh run list -R $R -w deploy.yaml --commit $STG --json conclusion --jq '.[0].conclusion // empty')
[ "$OK" = success ] || { echo "STOP: the Staging run did not succeed"; exit 1; }
if [ "$(gh api repos/$R/compare/main...$STG --jq .ahead_by)" != 0 ]; then
  PR=$(gh pr list -R $R --head develop --base main --state open --json number --jq '.[0].number // empty')
  if [ -z "$PR" ]; then
    gh pr create -R $R --base main --head develop --title "Release PWA v112" --body "Disc with real minutes and hour rings, accepted on Staging.

🤖 Generated with [Claude Code](https://claude.com/claude-code)"
    PR=$(gh pr list -R $R --head develop --base main --state open --json number --jq '.[0].number')
  fi
  gh pr merge $PR -R $R --merge --match-head-commit $STG
  REL=$(gh pr view $PR -R $R --json mergeCommit --jq .mergeCommit.oid)
else
  REL=$(gh api repos/$R/commits/main --jq .sha)
fi
A=$(gh api repos/$R/git/commits/$STG --jq .tree.sha)
B=$(gh api repos/$R/git/commits/$REL --jq .tree.sha)
[ "$A" = "$B" ] || { echo "STOP: main differs from the Staging state"; exit 1; }
gh workflow run deploy-production.yaml -R $R --ref main -f release_sha=$REL -f confirm_release_sha=$REL
RUN=
for i in $(seq 30); do
  RUN=$(gh run list -R $R -w deploy-production.yaml --commit $REL --event workflow_dispatch --json databaseId --jq '.[0].databaseId // empty')
  [ -n "$RUN" ] && break; sleep 4
done
[ -n "$RUN" ] || { echo "STOP: no Production run found"; exit 1; }
gh run watch $RUN -R $R --exit-status
echo "PRODUCTION DONE: $REL  https://easytimer.at/"
)
```

## Production Readiness preflight — 2026-12-21

**Status:** read-only preflight plus focused verification. It authorizes no implementation,
commit, version change, deployment, merge or Production GO. The Owner's decisions below and the
[Editor Freeze](backlog.md#editor-freeze-and-production-readiness-priority--2026-12-21) apply.

**Baseline.** `develop` = `origin/develop` = `d6b0c94f11fb6816460352e95e0bc51de6dba7b8` (fetched
2026-12-21); `origin/main` = `f430c78` (Production v67 product tree identical to release commit
`72b2d28`; one workflow-only commit not on `develop`). Node suite at HEAD **711/711 PASS** (v22.22.1).
Deployment state is taken from the dated records above, not re-verified live (`easytimer.at` is
outside the verification host's network allowlist).

### Owner decisions — 2026-12-21

- Existing Production V1 Rundowns are the Owner's own dispensable records. **No V1 migration or
  legacy-compatibility feature**; legacy data is never actively deleted or rewritten
  ([BRIEFING](BRIEFING.md#architecture-and-data-model) owns the data decision).
- Focused personal **Firefox** and **installed iPhone PWA** acceptance was required; the Owner granted it on
  Staging v94 later the same day ([below](#owner-acceptance-of-staging-v94--firefox-and-installed-iphone-pwa-2026-12-21)).
- **PR-1 is retired (Owner decision, 2026-12-21).** The Owner explicitly approved retiring the
  incompatible planning-write safeguard as a mandatory Production blocker. No safeguard is implemented;
  PR-2 is moot. The historical evidence and rationale below stay as the record; the compatible-reader
  requirement and release-specific compatibility analysis stay binding (standing rule below).

### Planning-write safeguard reassessment (PR-1)

Executed: every historical native reader's real `validateEditorStoreRecord` against the three
incompatible forms (zero phases, unspecified timebox, blank title) in Template and PLANNED plans.

| Reader | Three forms accepted? | Where it ever ran |
| --- | --- | --- |
| Production v67 | No native reader at all: no file of `origin/main` `src/` or `tools/` references `easyTimerEditor`; the Store key is never read or written | Production |
| v86 (`ebb0039`) and 02.3a | **Rejects** all three (`phasesRequired`, `duration`, `phaseTitle`) | Staging only |
| v87, v88, v90, v91, v94 | Accept all three; executable, Attempt and archive validation stay strict | Staging only |

v67 is the current and highest deployed Production generation: its highest cache generation on `main`
is v67, and the Production workflow deploys only SHAs that are ancestors of `main`. No incompatible
native reader was deployed to Production (repository record; the live host was not re-fetched). The
tested compatible reader is part of the accepted v94 bytes that Production would receive at the next
promotion.

- **Concrete Production upgrade or recovery risk:** none identified. At the first promotion no
  deployed reader can reject the forms; every admissible recovery artifact (v87 or later, including
  v94) accepts them, and v67 is excluded as a recovery target for native data (below).
- **Historical Staging-only incompatibility:** v86/02.3a. Real, reproduced, and not a Production cohort.
- **Hypothetical future schema changes:** undefined; no speculative protection is proposed.

**Decision: PR-1 retired as an implementation blocker (Owner, 2026-12-21; accepted, not merely waived).**
It is replaced by a **standing release rule** backed by existing tests: no Production build or
recovery artifact may drop the zero-phase, unspecified-timebox and blank-title readers
([domain](../tests/editor-domain.test.mjs), [Store](../tests/editor-storage.test.mjs),
[import](../tests/editor-native-import.test.mjs), [draft recovery](../tests/editor-draft-recovery.test.mjs)),
and any future data-contract or planning-shape change must come with its own release-specific
compatibility analysis. **Superseded fallback scope (historical record from the first checkpoint; moot after the retirement, never authorized).**
Paths that can introduce incompatible planning, all through the single `editorWriter`
([app.js](../src/js/app.js); `createEditorStore` is used only by that writer and no other source or tool writes
`easyTimerEditor.v1`): Template create/update ([template-integration](../src/js/editor-template-integration.mjs)),
first and later PLANNED Event Save ([planner-service](../src/js/editor-planner-service.mjs)), Template and inactive-Event
import ([template-import](../src/js/editor-template-import.mjs), [native-import](../src/js/editor-native-import.mjs); PLANNED
copies only, other lifecycles are strict). Direct launch requires an eligible plan; “Plan Event” copies a plan already in
the Store; Prepared-information, Workshop-note, delete and Runtime Bridge writes cannot create a new form. Design: a pure
predicate in `editor-storage.mjs` (`target` has any form and `current` has none); `createEditorStoreWriter` accepts
`ownsActiveRuntime` and, after the transform and before `save`, inside the existing lock, rejects with the definitive
`planningDeferredActiveRuntime` when `current.activeRuntime !== null`, ownership is not proven and the predicate holds;
`app.js` creates `editorActiveLock` first and passes `() => editorActiveLock.held` (never `locks.query()`);
planner-service and template-import map a non-uncertain `deferred` outcome; `editor-workspace.mjs` adds DE/EN copy stating
the concrete effect. By source reading Event Save's pre-write checkpoint is resolved by the existing `resolveEventAbsent`
path and Template Save checkpoints only on an uncertain write; both need test proof. Tests: writer matrix (no active, own,
foreign; each form and path; removal and compatible edits allowed; Runtime actions allowed on an already incompatible Store;
exact bytes, revision and lock release; both activation/planning interleavings), predicate, service outcome and draft
retention, Workspace checkpoint clearing, a two-context browser scenario. Acceptance: zero writes and unchanged bytes on
rejection, draft editable, owner Pause/Resume unaffected, no `uncertain` state, full regression, packaging and warm-upgrade
gates. Excluded: owner-version detection, reader-first release, forced refresh, new persistence. Residual: an old or offline
client without an active record can still meet incompatible content; an ownerless active record defers incomplete planning
until adoption. It would have protected no identified Production cohort, which is why it was retired.

### Production upgrade verification — v67 → candidate

**Executed (isolated, Node 22.22.1):** v67 artifact rebuilt with `main`'s own packager (24 files,
inventory SHA-256 `a805e149…5788`, `--verify` and its packaging tests pass on `main`'s tree); candidate
artifact built twice, byte-identical, inventory `1cba7de48775cfb619f84ea5378b439be117bf5a12e4b0a4c17baf579d4b585f`,
equal to the recorded v94 release inventory, and its `ftp/` tree equals the deployed `fe9a825`. The
package diff of tools/tests since v67 adds no Node API. Static comparison of the two workers: every
shell URL that exists in both generations and changed bytes is a document (network-first); all changed
modules use new `?v=` URLs, `recovery.mjs` differs only by the added `discard` and shares unchanged
`recovery.mjs` storage/lock names with v67, and the candidate never touches `easyTimerTemplates` or
`easyTimerRuntime.v1.*` except through that shared recovery path.

**Independent-review corrections to the temporary harness (not product changes).** Failed or incomplete
verification now exits non-zero (0 = complete and all checks pass, 1 = a check failed, 2 = incomplete or
harness error); the synthetic-generation preparation awaits every file operation; the checks read the
persisted Runtime record with its real fields and require the same timer (same run, attempt and absolute
deadline) with a strictly progressing countdown, at baseline, after the synthetic next generation, after
recovery to the accepted bytes and offline, instead of testing record existence; each run uses an isolated,
disposable browser profile with stale-lock cleanup, bounded shutdown and SIGKILL fallback, removed on exit.
Harness defects and product defects are reported separately; any browser-run failure is classified before it
is called a defect.

**Browser execution — actual results (2026-12-21).** In the Claude Code sandbox Chrome cannot start
(`socket() failed: Operation not permitted`, AF_UNIX denied; harness exit code 2, no profile left behind; no
workaround used). The Owner then ran the harness locally with real Chrome (**run 1**): 9 checks, **6 PASS, 3 FAIL,
`complete=false`** (evidence preserved unchanged in the review package, `evidence/run1-owner/`).

| Step | Observation | Class |
| --- | --- | --- |
| S1 | Real v67 installs; exactly one cache `easytimer-shell-v67`, 24 responses byte-identical to the v67 artifact; no exceptions | PASS (product) |
| S2 | v67 itself lists both legacy Rundowns | PASS (product) |
| S3 | Quick Timer stayed `READY`, `durationMs 0` | **Harness defect**: Start was pressed without choosing a duration (v67 presets apply only in `READY`; Start with no duration is a no-op) |
| S4 | V1 Session runs (60 → 59 s), durable record `RUNNING` with absolute deadline | PASS (product) |
| S5 | Open v67 tab not running; three distinct legacy records present | **Harness defect** (same cause as S3); record count was fine |
| S6 | v67 → v94 transition leaves exactly `easytimer-shell-v94`, 45 responses byte-identical; plain navigation served the v94 document (`app.js?v=94`) | PASS (product) |
| S6 | Timeout waiting for “candidate Home” | **Harness defect**: with unresolved legacy recovery records the candidate correctly starts in Quick mode with the recovery panel, not Home (`app.js`: `unresolvedRecovery`); the first candidate navigation reported `mode=quick`, no exceptions |

No product defect was observed in run 1. The harness was corrected (harness only: choose a duration before
Start; accept Home *or* Quick-with-recovery as a valid start). Run 1 is kept as history.

**Run 2 (Owner, local Chrome, corrected harness, 2026-12-21): 35 checks, 35 PASS, 0 FAIL, `complete=true`,
exit 0.** The complete `evidence.json`, `legacy-before.json`, the four screenshots and the console output are
preserved in the review package (`evidence/run2-owner/`; the Owner's original output directory is kept
unmodified in `review-packages/run2-owner-evidence.*`). Verified by reading the file: 35 checks (S1 2, S2 1, S3 1,
S4 1, S5 1, S6 3, S7 8, S8 1, S9 4, S10 3, S11 2, S12 2, S11b 6), none failed, both completion steps (S11b,
S12) present. Verified product behavior, with the exact v94 candidate artifact and the real v67 build:

- **Upgrade (S1–S7):** real v67 installs one cache of 24 byte-identical responses; v94 replaces it with exactly
  `easytimer-shell-v94` (45 responses byte-identical) and a plain navigation serves the v94 document under
  heuristic HTTP caching; legacy Rundowns, language/theme and both closed-context records stay byte-identical;
  no native Store is created by merely starting v94; the open v67 tab keeps running with its deadline; the
  candidate offers the three v67 records and **refuses to take over the live v67 owner**; the restored Quick
  Timer is the same timer (same absolute deadline; the harness tolerates ±3 s between the displayed remaining
  time and deadline − now, and the **observed** difference was 1 s: 883 s shown, 882 s expected); the V1 Session is
  never resumed or converted (explicit legacy dialog, Keep retains it).
- **Native coexistence, offline, restart (S8–S9):** native Store and Library coexist with legacy keys; offline
  reload and a full browser restart with the server stopped start v94 from the cache with all data intact.
- **Rollback boundary (S10):** v67 with native data leaves the Store byte-identical and cannot read it;
  roll-forward to v94 restores access and the native Library lists the Template.
- **Recovery drill (S11, S11b):** with a synthetic next generation (cache name and `?v=` only, used solely
  here) redeploying the accepted v94 bytes restores exactly the v94 cache; a native Event started through the
  real Runtime Bridge keeps the **same Run, Attempt and absolute deadline, status RUNNING and a progressing
  countdown** at v94 baseline, synthetic v95, recovered v94 and recovered v94 offline.

**Verified scope and limits.** Chrome desktop on one profile, a local Apache-like static host, the real v67
bytes (rebuilt with `main`'s packager) and the exact v94 artifact. Not covered: the real Production host and
its HTTP headers, Firefox or Safari upgrade paths, other v67 histories, a partially transferred deployment, and
a recovery from any build other than the accepted v94 bytes. Screenshot note: three of the four screenshots
(`s7-candidate-home-after-upgrade`, `s7-recovery-choices`, `s9-offline-cold-start`) are byte-identical; they show
the recovery panel and are not independent visual evidence. This is a harness screenshot limitation (every check
reads the DOM and storage, not the images) and affects no verdict.

**Not executed — other environment limits:**
- **Node 20 execution** (no binary reachable: `nodejs.org` and the npm registry are blocked). Static
  result: the Production workflow pins Node 20 and runs the packaging safeguards and `--verify` before any
  FTP step, so a Node-20 failure aborts before transfer. The tools and tests added since v67 use no
  Node-22-only API. This remains a **mandatory fail-closed release gate (PR-6)**, never waived.
- **Live Production bytes** (host blocked): the 24 v67 files were last verified live at the v94 rollout.

### Compatible recovery strategy

Roll-forward first. The accepted v94 artifact (inventory `1cba7de4…`, includes the PWA-F001
`cache: 'reload'` precache correction and the three-form reader) is a suitable compatible recovery
artifact **only if all hold**: the data was written by v94 or a reader-compatible build and no newer
data contract is in use; the failed generation has a *different* cache name (a redeploy of v94 over a
failed v94 is the same worker and changes nothing); the transfer completed (a partial transfer before
activation needs a separately reviewed distinct cache generation, per the v88 negative control);
clients return online to fetch fresh documents; and browser data is never cleared nor a backup imported
as a restore. **Never v67** once native data exists: it ignores the native Store (data preserved but
inaccessible) and has no native Library or Runtime. Before any native data exists a first-promotion
failure may fall back to v67, which then still shows the retained legacy data. Reserved v89 stays
unauthorized and pre-dates Packages 04/05 and Import/Export. No new recovery architecture, forced
reload or destructive cleanup. The practical drill (S11/S11b) **passed in run 2** within the scope stated
above; earlier v87–v89 drills remain generation-specific history.

### Consolidated gate register

| ID | Finding | Class |
| --- | --- | --- |
| PR-1 | Planning-write safeguard: no applicable Production scenario (above) | **RETIRED — Owner decision 2026-12-21** (no longer a blocker; standing release rule applies) |
| PR-2 | Safeguard verification matrix | **Moot** (PR-1 retired; superseded fallback kept as history only) |
| PR-3 | Recovery artifact and policy | **CLOSED within the verified scope** — practical drill passed in run 2 (S11, S11b); v94 under the stated conditions, roll-forward first; never v67 once native data exists |
| PR-4 | Real v67 → candidate browser upgrade, legacy retention, heuristic-cache document freshness, open v67 tab, offline, restart | **CLOSED within the verified scope** — run 2: 35/35 PASS (S1–S12, S11b); run 1 failures were harness defects. Live Production artifact checks passed; individual browser scenarios remain unconfirmed |
| PR-5 | V1 Rundowns in Production | **Resolved by Owner decision** (dispensable; no migration; no deletion) |
| PR-6 | Node 20 packaging | **CLOSED for v94** — Node 20 packaging and inventory verification passed before FTPS in run 50821606113; mandatory for future releases |
| PR-7 | `develop` → `main` integration with byte-identical package, ancestry, separate Production GO | **CLOSED for v94** — trusted-main integration, identical package and separate Production GO |
| PR-8 | Installed iPhone PWA acceptance | **CLOSED — Owner acceptance of Staging v94, 2026-12-21** (all agreed iPhone checks PASS; scope below) |
| PR-9 | Firefox acceptance incl. BUG-002 | **CLOSED — Owner acceptance of Staging v94, 2026-12-21** (all agreed Firefox checks PASS; scope below) |
| PR-10, PR-11 | Intermittent legacy-recovery refresh interruption; undiagnosed v88 reload probe | Tracked observations; PR-4 drill passed in scope; no new Production reproduction confirmed |
| PR-12–14 | Non-deterministic Slice 1 observations, remaining DEVENV-001, UX-021/Package 08/polish | Non-blocking deferred debt |
| PR-15–17 | Compatible reader in source (now also matrix-verified), single write choke point, SW/PWA-F001/Import-Export/isolation evidence | Already resolved with sufficient evidence |

### Owner acceptance of Staging v94 — Firefox and installed iPhone PWA (2026-12-21)

The Owner executed the agreed acceptance on Staging v94 (`https://et.rbsnet.at/`) and reports **all ten
Owner-approved device checks PASS: five on Firefox and five on the installed iPhone PWA**. The individual
scenarios behind those ten checks are held in the Owner's acceptance record and are **not itemized or
reconstructed here**; the longer proposed checklist below was the earlier proposal and **no scenario beyond the
ten approved checks is claimed as tested**. This closes PR-8 and PR-9 **for those ten checks and for the exact
v94 bytes only**: it is not an acceptance of any other build, of Production hosting or of the reserved
post-promotion Production checks. Two non-blocking Owner findings
were recorded and deferred: [UX-021 addendum](backlog.md#ux-021--mobile-editor-focus-visibility-and-ios-auto-zoom)
(Chrome on iPhone does not focus the new phase's title field) and the final-visual-polish note in the
[Editor Freeze deferred list](backlog.md#editor-freeze-and-production-readiness-priority--2026-12-21)
(event-level information versus phases).

### Proposed Owner acceptance checklist (Staging v94, `https://et.rbsnet.at/`) — earlier proposal, not the confirmed record

This is the earlier, more extensive proposal (six Firefox and six iPhone items). The confirmed record is the
ten Owner-approved checks above; do not read this list as a statement of what was executed.
Production would receive these exact bytes, so Staging v94 acceptance is candidate-byte acceptance.
Use a dedicated profile. Report PASS/FAIL per line, device, OS and browser version; anything unexpected
(banner “Timer recovery … can no longer be changed safely”, blank screen, lost Event) is FAIL.

**Firefox (desktop):** (1) Home loads in DE and EN. (2) Quick Timer: start, pause, reload, it resumes.
(3) Open or create an Event Template with at least two phases, plan and start the Event, press
**Next Phase**, Pause, Resume: no recovery-lockout banner (BUG-002). (4) Reload and also close and reopen
the tab during a running Event: Recovery offers the same Event and resumes it. (5) File → Work Offline,
reload: the app starts; Library lists your Events. (6) Import and export one file once.

**Installed iPhone PWA:** (1) Safari → Add to Home Screen; open from the icon. (2) Quick Timer and an
Event with Next Phase, Pause, Resume. (3) Background the app 30 s and return: time is correct. (4) Start an
Event, swipe the app away, reopen: Recovery restores it. (5) Airplane mode, force-quit, reopen from the
icon: it starts and the Library is available. (6) Keyboard in the Editor (already accepted on v90) only if
visibly changed.

**Reserved for the final candidate (after promotion, minutes on Production):** open the installed
v67 PWA and a Firefox profile that has used easytimer.at online, wait for the update, relaunch once:
new Home, offline cold start works, a running v67 Quick Timer is offered for recovery, legacy Rundowns are
not listed (expected, not deleted).

### Remaining genuine blockers and smallest scope

Historical pre-promotion checklist. See the [v94 Production closure](#v94-production-release-closure--2026-12-21) for completed gates and individual Owner scenario status.

No product implementation is required; PR-1 is retired, PR-2 moot, PR-3/PR-4 closed within the verified scope and
PR-8/PR-9 closed by the Owner's Staging v94 acceptance. The Production candidate is the **accepted v94 bytes
without a version change** — see the identity record below. Each remaining gate is individually identifiable; they
apply at different times, in this order:

1. **Pre-release (before the release run):**
   - **PR-7** `develop` → `main` integration with a byte-identical package and trusted-`main` ancestry.
   - **The separate Production GO**, which nothing above implies.
2. **Release run (inside the Production workflow, before any FTP transfer):**
   - **PR-6** Node 20 packaging and `--verify` as a mandatory, fail-closed step (not executable in the
     verification environment; never waived).
3. **Post-promotion (on the real Production host, after deployment):**
   - The reserved Production checks listed above.

Non-blocking deferred debt: PR-10–14 as listed, UX-021 including the iPhone Chrome phase-title focus finding,
and the final visual polish finding. The Editor Freeze and every deferred requirement are unchanged.

**Candidate identity (verified 2026-12-21).** Commit `d6b0c94f11fb6816460352e95e0bc51de6dba7b8` (`develop` =
`origin/develop` at the last successful fetch; a later fetch was blocked by the network allowlist). `src/` tree
`c9e98c449db13cc683830646568bec4b7d59981f` is identical to the deployed Staging release commit `fe9a825`, and
`git diff fe9a825 HEAD` touches only documentation. A fresh `package.mjs` build from `HEAD` passes `--verify`,
has inventory SHA-256 `1cba7de48775cfb619f84ea5378b439be117bf5a12e4b0a4c17baf579d4b585f` (43 files, cache
`easytimer-shell-v94`) and is byte-identical to the artifact used in run 2. No version change.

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

**Staging hosting checkpoint (2026-12-22).** `et.rbsnet.at` moved to the
separate **EasyTimer Staging** All-Inkl account. The FTPS root is `/` and the
DocumentRoot is `/src/`. All 46 v95 package paths were verified. The
`staging` environment credentials were updated to target the new account.
[Run #107](https://github.com/nox-vobiscum/easytimer/actions/runs/51044691550)
failed with an FTPS data-socket reset on the initial sync. The Owner then
seeded the previously absent `/.ftp-deploy-sync-state.json` with a zero-byte
file. [Run #108](https://github.com/nox-vobiscum/easytimer/actions/runs/51046456915)
succeeded at `a21e16bd4950516bbd9da70ca7a675187e40df3e`; the sync file in the
new account was verified at 10,637 bytes. HTTPS, the v95 home page and selected
runtime files passed. The bootstrap is an observed workaround.

The Owner confirmed removal of the obsolete nested `/noxvobiscum/` tree
**inside the new Staging account** and reported pruning old subdomains.
`et.rbsnet.at` returned HTTP 200 after cleanup. Final removal of the old
`et-ftp-deployment worker`, the legacy Staging tree at
`/noxvobiscum/wordpress/projects/et/` in the main account, and the
`et.noxvobiscum.at` redirect was not independently verified.

Production remains on account root `/easytimer/`, DocumentRoot
`/easytimer/src/`. Uploading `ftp/` to account-relative `/` preserves
`src/`. Dedicated Environment secrets must select the correct nonoverlapping
roots. Required Reviewers remain intentionally disabled for Production; no
independent second-person approval is claimed.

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
