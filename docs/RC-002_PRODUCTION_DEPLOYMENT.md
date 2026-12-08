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

**Publication / live delivery:** pending the normal release commit and its unique
Staging push run. The preceding evidence is local candidate verification; actual
deployed SHA, runner artifact and live/cache/smoke results will be recorded here.

**Acceptance remains pending:** Owner interactive UX (including temporary
follow-up Import placement and contextual Export presentation), own sample-file
compatibility, actual physical-device portability and Import/Export Evolution
package closure. Earlier unresolved browser observations and all implementation
verification limits remain in the
[authoritative implementation record](IMPORT_EXPORT_EVOLUTION.md#slice-4-verification-and-limits).
No Firefox, physical-device, actual cross-device or Owner-sample acceptance is
inferred from automated browser/controlled-clock tests. STOP after verified Staging
and documentation closure; Production v67 remains **NO-GO**, including the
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
