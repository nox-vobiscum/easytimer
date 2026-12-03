# EDITOR-001 — Slice 04.2 verification and acceptance

**Current staging closure (2026-12-03):** Owner manual staging v91 acceptance is
40/40 PASS, including physical iPhone and IOS-001 verification. The
[manual acceptance record](#owner-manual-staging-acceptance--2026-12-03) supersedes
earlier staging/device-pending passages within its reported scope. Non-blocking
mobile follow-ups remain separate. The subsequent bounded resource-focus/font
corrections are independently accepted under
[UX-021](../../backlog.md#ux-021--mobile-editor-focus-visibility-and-ios-auto-zoom);
the Owner authorizes their local commit and staging v92 preparation. Subsequent
physical iPhone findings and explicit Owner acceptance of non-blocking residual
debt are recorded there; neither issue is fully resolved. Package 04 remains
ACCEPTED and IOS-001 closed. These findings are not production release blockers.
Subsequent documentation publication is authorized with `[skip ci]` and accepted
local ancestry, without deployment; fresh operational rollout confirmation is
still required. Production NO-GO.
Consolidated acceptance/corrections are committed locally as `fd193da`; subsequent
[v92 preparation](../../backlog.md#staging-v92-preparation--2026-12-03) owns the
version-only checks, local artifact identity and outstanding operational gate.

**Updated:** 2026-12-02 · **Stage:** independently accepted, locally verified
Package 04 checkpoint. Slice 04.2 independent review is ACCEPTED, with no blocking
findings. The Owner accepts all four regular suites and supplementary focused
checks, closes the implementation verification gate and authorizes the local
20-file checkpoint commit. No push, merge, deployment, release preparation or
version bump is authorized. Staging rollout/acceptance and physical-device
acceptance remain outstanding; production is NO-GO.
The behavior contract remains DRY in
[Package 04](../../PACKAGE_04_LIBRARY.md#pagination-and-current-snapshot-navigation--slice-042).
Slice 04.1 acceptance and R-001/R-002 closure remain in the
[accepted review record](EDITOR-001_PACKAGE_04_SLICE_04_1.md).
The original 2026-12-01 implementation and focused verification below are
retained; [integrated acceptance](#integrated-verification-and-independent-acceptance--2026-12-02)
records subsequent corrections, results and the final authorized inventory.

## Preflight

- Actual checkout: `develop`, accepted Slice 04.1 HEAD
  `d0b1f5c6e882ef594d7f391b53b095492e7fe2c6`; its inventory is the 19 accepted
  source/test/documentation files. Local `origin/develop` remains
  `8d897af6ec7e258a5317382f4aadb6f5778b2503`. No fetch or history change.
- Empty index and clean tracked working tree; only existing untracked local
  review evidence. All 79 pre-existing evidence files were fingerprinted before
  implementation and verified byte-identical afterward.
- No applicable `AGENTS.md` found. Read the briefing, canonical Package 04,
  accepted Slice 04.1 record and relevant binding terminology, UX, Package 01–03,
  evolution, backlog, source and regression boundaries.
- Inspected actual visit-local state, localized sorting, insertion-order contract,
  row renderers, mutation refresh, focus, Editor/archive return and Recovery.
  No conflicting product decision or unexpected checkout state was found.
- The Store permits at most one Active Event. Multi-page Active coverage is
  explicitly synthetic, read-only presentation-service coverage; valid fixtures,
  actual locked mutations and screenshots retain the Store invariant.

## Implementation and boundaries

The Workspace adds five independent in-memory pages, fixed at five entries.
Pagination follows existing selection/grouping/sorting and slices copies.
Every Library render clamps all five states against the current snapshot,
without resetting unrelated pages or deliberate disclosures. Paging replaces
only its collection body, retaining the shared Recovery DOM and R-001/R-002
presentation. Existing regular row renderers/actions remain unchanged.

Returns resolve record identity in the current sorted collection and lifecycle,
select its tab/page, reveal the group and focus its title. Visible targets cause
no scroll request; offscreen targets use nearest scrolling. Missing/unpersisted
targets keep valid context with heading focus, including independent
Template/Event identities that happen to share an ID value.

Clean Back, discard and archive Back now perform a serialized fresh read so
external confirmed changes cannot leave a target on a stale page. Dirty
confirmation stays synchronous; exact Recovery cleanup follows the successful
read. On failure, the draft/recovery bytes remain, with the established Editor
focus fallback. Archive read failures show feedback, retain the archive and
focus its heading for retry. This feedback is a directly necessary integration
adjustment for the new archive-return read, not a Recovery presentation change.
Save & Back retains its exact-confirmation/successful-refresh boundary. No
additional authoritative writes, persisted preferences or recovery navigation
intent are introduced.

## Verification

Environment: Linux, Node `v22.22.1`, native `/usr/bin/google-chrome`, disposable
localhost servers/profiles and controlled in-memory records. Browser execution
required permission outside the listener-restricted sandbox. No real user data
or reserved recovery artifact was used. Existing assertions were retained.

| Check | Final result | Evidence |
| --- | --- | --- |
| Focused Node pagination, ordering, Workspace, recovery, planner and import | 118 passed, 0 failed/skipped | [node-focused.log](../../../.local-evidence/slice-04-2/node-focused.log) |
| Library, pagination, all accepted Recovery states/actions and R-001/R-002 | PASS, exit 0 | [library.log](../../../.local-evidence/slice-04-2/library.log) |
| Workspace, real reloads, exact pending confirmations, legacy recovery, dirty/departure guards and sticky actions | PASS, exit 0 | [workspace.log](../../../.local-evidence/slice-04-2/workspace.log) |
| Navigation/read barriers, cancellation, stale/out-of-order results | PASS, exit 0 | [navigation.log](../../../.local-evidence/slice-04-2/navigation.log) |
| Zero-phase planning versus strict Start | PASS, exit 0 | [planning.log](../../../.local-evidence/slice-04-2/planning.log) |
| Unspecified/invalid timeboxes and explicit persistence | PASS, exit 0 | [duration.log](../../../.local-evidence/slice-04-2/duration.log) |
| IOS-001 viewport feedback and keyboard/sticky restoration | PASS, exit 0; zero JS scroll in the feedback probe | [keyboard.log](../../../.local-evidence/slice-04-2/keyboard.log) |
| Changed JavaScript syntax, whitespace and local documentation links | PASS | `node --check`, `git diff --check`, local link validation |
| Prior review evidence | All 79 files byte-identical | SHA-256 comparison with preflight inventory |

Focused pagination coverage includes 0/1/5/6/10/11 entries, exact sorted page
membership, deterministic identity ties, all five independent states, disabled
boundaries, retained tab/group/language/theme/Editor context and fresh-visit
reset. Mutation tests cover deletion of the last entry on page three, import,
new Template/Event creation, rename across pages and a real locked lifecycle
transition with independent clamping. Save & Back, clean Back, dirty discard,
archive return, external rename/deletion, missing-target fallback, unpersisted
identity collision and failed-return reads assert identities, focus, exact
authoritative write counts and unchanged data where appropriate.

Keyboard checks use native Enter/Space/Tab, disabled-boundary focus, visible
focus and scoped ARIA names/list/status relationships. DE/EN Light/Dark/System
geometry checks run at 320/1280 CSS px; existing Library checks also cover 768px,
and the Workspace regression covers portrait/landscape. Visible interactive
targets are at least 44px, with no horizontal overflow. Existing System-theme
checks exercise emulated light/dark OS preference.

Recovery checks retain ordinary/pending/conflicting/corrupt, failed/partial
reads, retries, diagnostic/export/discard and uncertain cleanup boundaries.
Pagination/tab actions preserve the same shared Recovery DOM node and exact
markup, open secondary options, closed JSON and exact Store/recovery bytes.

### Test maintenance and interim failures

Existing browser helpers assumed synchronous clean/discard Back and that every
Library record was rendered simultaneously. Helpers now await settled returns
(including canceled/blocked outcomes) and use public tab/disclosure/page controls
to reach the requested record. The source boundary test now checks the same
departure guards plus fresh-read-before-cleanup, serialized navigation and no
authoritative writes. No accepted safety assertion was removed or relaxed.

Interim logs are retained in the evidence directory. They include obsolete
synchronous/source expectations, a test-helper scope error, new-test focus/ARIA
expectation corrections and the rejected async-confirmation intermediate
implementation. The final implementation keeps native confirmation synchronous
and verifies the existing name-field focus fallback. One interim run raced a
synthetic fixture remount with an outstanding legacy Recovery refresh; later
and final runs passed that same interruption/reload assertion unchanged. This
does not close historical harness or product observations. Final logs above are
passing; no failing relevant test is waived.

Reproduce the focused checks from the repository root:

```bash
node --experimental-test-isolation=none --test --test-reporter=tap \
  tests/editor-library-pagination.test.mjs tests/editor-library-order.test.mjs \
  tests/editor-workspace-boundary.test.mjs \
  tests/editor-template-draft-recovery-service.test.mjs \
  tests/editor-draft-recovery.test.mjs tests/editor-planner-service.test.mjs \
  tests/editor-template-import.test.mjs
EASYTIMER_BROWSER=/usr/bin/google-chrome EASYTIMER_LIBRARY_ONLY=1 \
  EASYTIMER_SCREENSHOT_DIR=.local-evidence/slice-04-2 node tests/browser-check.mjs
```

Other focused browser selectors (each with `EASYTIMER_BROWSER` as above):
`EASYTIMER_NATIVE_WORKSPACE_ONLY`, `EASYTIMER_EDITOR_NAVIGATION_ONLY`,
`EASYTIMER_ZERO_PHASE_PLANNING_ONLY`, `EASYTIMER_UNSPECIFIED_DURATION_ONLY`,
`EASYTIMER_EDITOR_KEYBOARD_ONLY`, each set to `1` for `node tests/browser-check.mjs`.
At the original review checkpoint, the complete historical suite was not rerun;
these were the proportionate affected regressions. The subsequent integrated
results are recorded below, separately from that original evidence.

## Visual evidence and limits

The directory contains 55 PNGs: 17 pagination captures plus the existing Library
and accepted Recovery scenario captures rerun into the new Slice 04.2 directory.
Captures use production Workspace/CSS/services and controlled records, not
mockups. Full-page PNG width excludes the scrollbar; test viewports are
320/1280 CSS px. Screenshots were inspected for readable controls, hierarchy,
theme fit and narrow-screen wrapping.

| State | Evidence |
| --- | --- |
| Templates, EN / Dark / 320px, page 2 of 3 | [Screenshot](../../../.local-evidence/slice-04-2/library-pagination-templates-en-dark-320.png) |
| Templates, DE / Light / 1280px | [Screenshot](../../../.local-evidence/slice-04-2/library-pagination-templates-de-light-1280.png) |
| Independent Event pages, DE / Light / 320px | [Screenshot](../../../.local-evidence/slice-04-2/library-pagination-events-de-light-320.png) |
| Independent Event pages, DE / Light / 1280px | [Screenshot](../../../.local-evidence/slice-04-2/library-pagination-events-de-light-1280.png) |
| Shared Recovery above paginated Events, EN / System / 1280px | [Screenshot](../../../.local-evidence/slice-04-2/library-pagination-recovery-en-system-1280.png) |

Event captures show Planned page 2/3, Suspended page 3/3 and Completed page 2/3,
with one valid Active Event. Regular cards and their existing narrow secondary
action wrapping remain Package 05 work. No physical iPhone/Safari, screen-reader
or other-browser acceptance was performed; simulated Chromium checks do not
establish it or full accessibility conformance.

No remaining implementation deviation or blocking local finding is known.
Historical CDP, legacy refresh, v88 reload and unrelated DEVENV-001/sync observations,
mandatory production safeguards, complete compatible-reader requirements and
the exact reserved v89 recovery artifact remain binding and unchanged. No
staging exception or waiver carries forward. Package 04 staging and physical
device acceptance remain outstanding; production is still NO-GO.

## Changed-file inventory and final checkpoint

The original independently reviewed slice contained fifteen source/test/
documentation files:

- Product code: [Workspace](../../../src/js/editor-workspace.mjs),
  [central CSS](../../../src/css/styles.css).
- New tests: [pagination unit coverage](../../../tests/editor-library-pagination.test.mjs),
  [pagination browser coverage](../../../tests/editor-library-pagination-browser.mjs).
- Maintained tests: [Library browser checks](../../../tests/editor-library-browser.mjs),
  [Workspace browser checks](../../../tests/editor-workspace-browser.mjs),
  [Workspace boundary checks](../../../tests/editor-workspace-boundary.test.mjs).
- Documentation: [Package 04](../../PACKAGE_04_LIBRARY.md),
  [briefing](../../BRIEFING.md), [backlog](../../backlog.md),
  [terminology](../../TERMINOLOGY_MAPPING.md),
  [evolution](../../SESSION_EDITOR_EVOLUTION.md),
  [README](../../../README.md), [changelog](../../../CHANGELOG.md), this record.
- New local evidence only: [slice-04-2](../../../.local-evidence/slice-04-2/).
  Previous evidence is untouched. No Schema, Store, timer, lifecycle, recovery
  service/format, IOS-001, dependency or version/release file changed.

At that original review checkpoint, HEAD and local remote-tracking ref remained
as in preflight, with an empty index. Its retained `git status --short` was:

```text
 M CHANGELOG.md
 M README.md
 M docs/BRIEFING.md
 M docs/PACKAGE_04_LIBRARY.md
 M docs/SESSION_EDITOR_EVOLUTION.md
 M docs/TERMINOLOGY_MAPPING.md
 M docs/backlog.md
 M src/css/styles.css
 M src/js/editor-workspace.mjs
 M tests/editor-library-browser.mjs
 M tests/editor-workspace-boundary.test.mjs
 M tests/editor-workspace-browser.mjs
?? .local-evidence/
?? docs/archive/implementation/EDITOR-001_PACKAGE_04_SLICE_04_2.md
?? tests/editor-library-pagination-browser.mjs
?? tests/editor-library-pagination.test.mjs
```

That checkpoint stopped for local implementation review without a commit,
push or deployment. The subsequent Owner authorization is recorded below.

## Integrated verification and independent acceptance — 2026-12-02

Slice 04.2 independent review passed without blocking findings or implementation
corrections. Each subsequent bounded correction below passed focused independent
review. The Owner now accepts the complete verification evidence and authorizes
the local checkpoint commit with parent
`d0b1f5c6e882ef594d7f391b53b095492e7fe2c6` on `develop`.
`origin/develop` remains `8d897af6ec7e258a5317382f4aadb6f5778b2503`;
no remote reference update is authorized. Package 04 implementation is complete
and locally verified. This closes the implementation verification gate only.

### Accepted test and development corrections

- [Application browser runner](../../../tests/browser-check.mjs): replace the
  affected reload plus fixed 500ms delay with existing `reloadReady()`, which
  establishes a fresh initialized document independently of expected language
  or theme. Exact DE/EN and theme persistence assertions remain unchanged.
- [Pagination browser tests](../../../tests/editor-library-pagination-browser.mjs):
  strengthen existing `shown()` with the independently enabled Library tab
  boundary and await it after deletion's stored-count wait. Page, sorted identity,
  focus, counts, writes, disclosure and Recovery assertions remain unchanged;
  import, lifecycle and Save waits are unchanged.
- [Artifact-offline runner](../../../tests/artifact-offline-browser.mjs): await
  the existing independent Library readiness predicate after offline opening
  and after Save & Back before Start Event. Selectors and semantic assertions,
  including the cold-start missing-cache negative control, remain unchanged.
- [Development entry](../../../tools/app-sync/entry.mjs) and
  [gate tests](../../../tools/app-sync/gate.test.mjs): align Header with the
  canonical App URL v90 and guard resolved browser URL parity including query.
  The old-v59 disposable negative control fails the exact parity assertion.
- [Account browser test](../../../tools/app-sync/account-browser.mjs): after
  Library Back, enter Quick Timer through visible Home Quick and await independent
  Timer readiness including the visible fullscreen control. All original
  assertions and native Fullscreen checks remain. The Home presentation exclusion
  remains the application contract. DEVENV-001 closure is limited to this
  precondition and Header duplicate mounting; [backlog](../../backlog.md#devenv-001--linux-development-verification-and-migration-findings)
  owns unrelated open findings.

### Integrated results

| Verification | Accepted result | Complete raw evidence |
| --- | --- | --- |
| Complete Node, all six established directories, isolation disabled and TAP reporter | 633/633 PASS, no failed/skipped tests | [node-all.log](../../../.local-evidence/package-04-integrated-corrected/node-all.log) |
| Complete application browser, including pagination and Package 01–03 / IOS-001 boundaries | PASS, exit 0 | [browser-all.log](../../../.local-evidence/package-04-pagination-sync/browser-all.log) |
| Complete artifact-offline browser | PASS, exit 0; actually unavailable HTTP server and cold-start negative control retained | [complete.log](../../../.local-evidence/package-04-final-verification/artifact-offline/complete.log) |
| Complete App-sync browser | PASS, exit 0; 14 application, 28 conflict and 4 diagnostic experiments, plus Account/panel assertions | [app-sync-browser.log](../../../.local-evidence/devenv-001-account-precondition-correction/app-sync-browser.log) |
| Focused URL parity, existing gate tests and development-entry initialization | 7/7 gate tests PASS; initialized Home PASS; old URL negative control effective | [gate.log](../../../.local-evidence/devenv-001-correction/gate.log), [startup results](../../../.local-evidence/devenv-001-correction/startup-results.json), [parity results](../../../.local-evidence/devenv-001-correction/parity-results.json) |
| Focused complete Account/presentation helper | PASS; two actual native Fullscreen requests resolved, with native enter/exit events and header assertions | [focused-account.log](../../../.local-evidence/devenv-001-account-precondition-correction/focused-account.log), [results](../../../.local-evidence/devenv-001-account-precondition-correction/focused-account-results.json) |

The complete Node command was:

```bash
node --experimental-test-isolation=none --test --test-reporter=tap \
  tests/*.test.mjs tools/app-sync/*.test.mjs tools/sync-core/*.test.mjs \
  tools/sync-integration/*.test.mjs tools/sync-kiss-model/*.test.mjs \
  tools/sync-poc/*.test.mjs
```

Browser commands were `node tests/browser-check.mjs`,
`node tests/artifact-offline-browser.mjs` and
`node tools/app-sync/browser-check.mjs`, each with
`EASYTIMER_BROWSER=/usr/bin/google-chrome` and its distinct evidence output.
Node was v22.22.1; listener permissions matched the supported local environment.
The 633-test run precedes the new gate guard: the final verification basis is
633/633 complete Node plus 7/7 focused gate tests, not an unexecuted enlarged
complete Node run. Accepted unaffected suites were not rerun after bounded fixes
or during documentation/commit preparation; input-byte integrity preserves their
applicability.

Supplementary accepted checks cover natural and deliberately delayed language/
theme reload, final-page deletion with held successful refresh, failed-refresh
negative control, exact sorted identities/one write and unrelated state retention,
adjacent mutation/return paths, packaged offline opening/return and failed reads.
Readiness remains false while operations are held; semantic assertions still
reject incorrect preferences or stale pages. Evidence remains in
[reload synchronization](../../../.local-evidence/package-04-browser-sync/),
[pagination synchronization](../../../.local-evidence/package-04-pagination-sync/),
[artifact synchronization](../../../.local-evidence/package-04-artifact-sync/)
and the [resolved findings](../../../.local-evidence/package-04-findings/).

### Retained findings, integrity and limits

Original failures and interim diagnostic logs remain byte-identical. The initial
Node command omitted directories and established options; one explicitly
authorized corrected procedure passed. Its original failures do not establish
a product defect or demonstrated root cause. Controlled probes demonstrated
the three browser synchronization weaknesses; the exact triggers of the
original timing failures remain unproven. No packaging, service-worker/cache or
offline product regression was established.

The failed-return probe selected an empty feedback node hidden by CSS. Its
disposable tooling now selects actual visible feedback independently of expected
text; failed read, retained draft/Store/recovery bytes and zero return writes
passed. No versioned test or product change was needed. Fullscreen diagnosis
demonstrated Home's correct exclusion and the obsolete Account precondition.
Valid Quick Timer focused checks observed actual native Fullscreen success,
without simulation or fallback substitution. A separate accepted preceding probe
observed actual API rejection and correct reversible fallback. Intentional blocked
profile-image negative controls were correctly classified from retained raw logs
after a disposable postprocessing error; no semantic assertion was weakened.

Precommit integrity checks matched the original review archive and the separately
accepted corrections, with exactly 17 modified tracked files and three new files,
an empty index and unchanged baseline/remote references. Only documentation
acceptance updates followed. Accepted application/test inputs, available prior
evidence and external artifacts remain byte-identical. Local evidence and all
temporary artifacts are excluded from the commit. The previously reported
optional `.local-evidence/package-04-findings.zip` is still absent (recorded
SHA-256 `44a278582ef41998a4e08528243887c2a4b1380633a6b44f0d8f1c0804a0d69a`);
the raw findings directory and available evidence are retained. It was not
recreated or treated as new evidence loss at this checkpoint.

Verification uses headless Chromium/CDP, real IndexedDB and mocked Google HTTP.
It does not establish new real-Google-account, cross-device, physical iPhone/
Safari, screen-reader or other-browser acceptance. Existing simulated DE/EN,
Light/Dark/System, 320px, keyboard and sticky-action evidence remains applicable.
Staging rollout, staging acceptance and physical-device acceptance are explicitly
outstanding. Historical CDP, legacy refresh, v88 reload and unrelated DEVENV/sync
findings remain open. Mandatory production safeguards, complete compatible-reader
and operational recovery requirements and the exact reserved v89 artifact remain
binding. No previous staging waiver carries forward; no production readiness is
claimed.

### Authorized local checkpoint inventory

Commit exactly the original fifteen files listed above, including this existing
report, plus the five subsequently accepted files:
[application browser runner](../../../tests/browser-check.mjs),
[artifact-offline runner](../../../tests/artifact-offline-browser.mjs),
[development entry](../../../tools/app-sync/entry.mjs),
[gate tests](../../../tools/app-sync/gate.test.mjs) and
[Account browser test](../../../tools/app-sync/account-browser.mjs).
The three new files are this report and the two pagination tests. Documentation-
only acceptance updates are Owner-authorized; application/test contents remain
the accepted inputs. The checkpoint permits no push, staging/production
deployment, release preparation, version bump or Package 05 work.

## Staging delivery preparation — 2026-12-02

The Owner accepts local checkpoint `7b1c47bdfa5ba6f31dc08020d6e2b3fbacd65240`
and now authorizes established staging versioning, local release commit, push to
`develop` and technical deployment verification. This supersedes the earlier
local-only stop condition for this staging delivery. Production remains NO-GO;
no main merge or Package 05 work.

Fresh preflight confirms `develop`, accepted HEAD, empty index and clean governed
tree. Actual remote `develop` is `8d897af6ec7e258a5317382f4aadb6f5778b2503`;
remote `main` remains `81d86305a6ad84230675290c7d0ad35042d48177`.
Remote workflows match the established staging push allowlist and manual-only
production trigger. All five non-completed workflow status queries are empty;
latest staging run 46535906517 succeeded for v90 `8a45cb3`. All 41 live HTTP
bodies match the accepted v90 artifact. This is readback evidence, not a complete
server/hidden FTP-state backup.

The new generation is v91; exact reserved v89 and its checksum remain unchanged.
Thirteen source/test/development-entry files change only coordinated version
references/cache generation and corresponding version assertions. Reversing those
exact substitutions yields byte-identical accepted implementation and tests,
including all three synchronization corrections and bounded DEVENV-001 fixes.
No application behavior or deployment-workflow change is included.

The candidate contains 41 allowlisted files and 43 exact precache URLs; packaging
and artifact verification pass. Inventory SHA-256:
`e90ea24107bacb16f4b902c37761065211eafbe2aacdfd562e281aae6a5f8739`.
All 18 version-affected packaging, Workspace shell and App-sync gate tests pass
without failures/skips. Accepted complete suites were not rerun. Distinct
[staging evidence](../../../.local-evidence/package-04-staging-v91/) retains
preflight fingerprints, version-only diff, inventory, live readback and the
[focused raw log](../../../.local-evidence/package-04-staging-v91/version-focused-node.log).
Existing implementation/verification evidence, external artifacts and all prior
local release material are preserved unchanged.

**Operational gate pending:** Before push/transfer, obtain fresh Owner
confirmation of the isolated staging account/root, current server and hidden
FTP-deploy-state backup, closed participating tabs/app windows including iPhone,
and preserved relevant browser/Recovery data. The v90 profile-backup exception
was limited to that rollout and is not reused. See [RC-002](../../RC-002_PRODUCTION_DEPLOYMENT.md)
and the historical [v90 operational gate](IOS-001_V90_STAGING_ROLLOUT.md#fresh-preflight-and-operational-gate).
No release commit, push or server transfer has occurred at this preparation
checkpoint. Manual staging acceptance, physical-device acceptance and all
production/compatible-reader safeguards remain outstanding after technical delivery.

## Staging v91 execution — 2026-12-03

This execution supersedes the preparation-pending operational gate above. The
Owner accepts prepared release commit `dbd2a454fd30013a3167d2697cf4300541f3c601`
(parent `7b1c47bdfa5ba6f31dc08020d6e2b3fbacd65240`) and explicitly authorizes
push to `develop` and staging deployment.

**Fresh Owner operational confirmation:**

- All participating staging tabs and application windows, including iPhone, are closed.
- Current server backup, including the hidden FTP deployment state file, is available.
- The isolated staging FTP account and DocumentRoot remain unchanged:
  account root `/noxvobiscum/wordpress/projects/et/`, DocumentRoot
  `/noxvobiscum/wordpress/projects/et/src/`; artifact `ftp/` uploads to account-relative `/`.
- Browser and Recovery data are exclusively disposable test data. Browser-data
  backup is explicitly waived **for this v91 staging rollout only**.

This records the Owner attestation, without inspecting private backups or secrets.
HTTP readback is not a complete server/hidden deployment-state backup. The waiver
does not carry forward or waive device acceptance, production safeguards or
compatible-reader/operational recovery requirements. No previous waiver is reused.

**Actual rollout and technical verification:**

- Fresh preflight confirmed exact release HEAD/parent, `develop`, empty index,
  clean tracked tree and all 226 tracked files equal to committed blobs. All
  prepared upload bytes match HEAD. Remote `develop` was `8d897af6`; `main` was
  `81d86305a6ad84230675290c7d0ad35042d48177`. Both remote workflow files match
  local bytes; all five non-completed workflow status queries returned zero runs.
- One non-force push delivered exactly the accepted release. No new commit,
  amendment, implementation change or further version bump was made.
- [Workflow 46991806003](https://github.com/nox-vobiscum/easytimer/actions/runs/46991806003)
  succeeded for exact release SHA and `develop` push. Packaging, both existing
  packaging safeguard tests, artifact verification and staging-only strict FTPS
  transfer succeeded. Serialization and no-clean-slate safeguards are unchanged.
- All **41 live HTTPS file bodies** match the accepted v91 artifact by byte count
  and SHA-256. Inventory SHA-256 remains
  `e90ea24107bacb16f4b902c37761065211eafbe2aacdfd562e281aae6a5f8739`.
- Fresh disposable native Chrome 158.0.8127.88 with Node 22.22.1: Home initializes,
  the activated worker controls the document, coordinated CSS/App/Header resources
  use v91, and all **43 exact cache URLs/body hashes** match. Native Library and
  information-page initialization pass. Zero Runtime exceptions and zero failed
  resource requests were observed. No Owner browser profile was accessed.
- Remote `develop` equals the release; `main` is unchanged. Accepted application
  and tests, prepared artifact, previous evidence and exact reserved v89 remain
  unchanged. v89 archive SHA-256 remains
  `16408de58c481a04b8ef486d52106fdbcbd4f8418750c5f4ca5bd7ae59c95556`;
  it was not regenerated or deployed.

Distinct [execution evidence](../../../.local-evidence/package-04-staging-v91-rollout/)
retains Owner confirmation, preflight fingerprints, remote workflow/branch reads,
push result, workflow polls/jobs/raw masked log, all live HTTP bodies, browser/cache
results and final integrity checks. The original
[preparation evidence](../../../.local-evidence/package-04-staging-v91/) is intact.
Its unexecuted smoke harness contained stale `v=90` resource expectations; a new
disposable copy corrects only those expectations to v91 and its artifact path.
The original is preserved, with no application/versioned-test change or semantic
assertion weakening. No redundant complete-suite runs were performed.

These are automated headless browser checks, not physical iPhone acceptance or
verification of every existing-profile upgrade/keyboard scenario. The historical
v88 second-reload observation was not repeated or resolved. Unrelated historical
findings, mandatory production safeguards and release gates remain open.

**Stop for manual staging acceptance:** Package 04 is technically available on
staging v91; manual staging and physical-device acceptance remain outstanding.
Production is NO-GO. No main merge, production deployment, v89 recovery transfer
or Package 05 work. Deployment-status documentation is locally updated and
uncommitted after the accepted release push, following the established rollout
checkpoint procedure; no extra commit or deployment is implied.

## Owner manual staging acceptance — 2026-12-03

The Owner reports **40/40 manual staging v91 checks PASS**, including **physical
iPhone verification** and successful verification of the accepted **IOS-001
keyboard/sticky-action solution**. Package 04 is **accepted and closed for
staging** on release `dbd2a454fd30013a3167d2697cf4300541f3c601`, workflow
[46991806003](https://github.com/nox-vobiscum/easytimer/actions/runs/46991806003).
The subsequent backlog-only commits `55e8b61` and `9ae29c8` do not change the
deployed artifact. This records the Owner's real-device report, separately from
the automated Chromium execution above; no additional unreported device, browser,
OS version, orientation, accessibility-zoom or offline scenario is inferred.

**Navigation clarification:** “Übersicht” correctly restores the Library context
and page; “Zurück” returns to Home. This is intended behavior, not a defect.

The Owner also reports two **non-blocking** mobile UX findings: a newly added
phase/resource input can remain outside the visible viewport until the first
character; information-field editing can leave iOS zoomed.
[UX-021](../../backlog.md#ux-021--mobile-editor-focus-visibility-and-ios-auto-zoom)
owns the source findings, measured font sizes, demonstrated scroll suppression,
accepted localized corrections, unresolved phase/iOS-specific causes and focused
verification. At manual acceptance no correction was implemented; the phase-focus portion is
deferred pending evidence rather than a speculative workaround. These findings
do not reopen IOS-001's accepted feedback-loop correction or Package 04 acceptance.

Investigation preflight: `develop`, HEAD `9ae29c81858c930fdedf10b94532e61fa6a62780`,
empty index; the six pre-existing deployment-status document changes and untracked
evidence were present and preserved. The isolated local native Chrome probe uses
disposable drafts/profile, with no Owner data or live staging mutation. It is not
an iOS keyboard emulator and establishes no full reproduction of the reported
iPhone sequence. No accepted complete suite was rerun. Compact
[evidence](../../../.local-evidence/package-04-mobile-findings-2026-12-03/) retains
the report, fingerprints, probe/log, computed fonts and source comparisons.

The manual-acceptance step authorized documentation and focused investigation
only. Subsequent independent review accepts the two bounded UX-021 corrections
and their focused verification; the Owner now authorizes their consolidated local
commit and staging v92 preparation. The UX-021 backlog record owns correction
details and retained evidence. Fresh operational confirmation remains required
before deployment of that prepared release. Subsequent Owner physical iPhone findings
are dispositioned as accepted residual UX debt in the canonical UX-021 record;
neither issue is fully resolved and further work is deferred. They do not block
production release, whose overall authorization remains separate. Production remains
**NO-GO**. All unrelated historical unresolved observations, mandatory production
safeguards, complete compatible-reader requirements and separate operational
recovery gates remain binding. The exact reserved v89 artifact and prior evidence
remain unchanged; no recovery transfer, main merge or Package 05 work is authorized.
