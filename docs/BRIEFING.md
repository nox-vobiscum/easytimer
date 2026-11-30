# easyTimer — Developer Briefing

> **Current handover — IOS-001 (2026-12-01):** Expedited independent review
> passed for exact PWA v90 inventory
> `49811de31832c6cb1b48264a428cb46dae286fb414af32acbc32cea1a57c77ae`;
> independent boundary/packaging verification is 11/11 PASS. The Owner authorizes
> finalization and staging deployment after fresh operational confirmation.
> Accepted verification is reused, without implementation changes. Staging and
> remote develop remain v88 at `e888a942f874a6168614bf4a66140cb676f555dd`
> at preflight. All 41 live v88 files, 28 reviewed files and exact v90 inventory
> match; no active/queued workflow. Reserved v89 remains exact and is not an
> IOS-001 fix. IOS-001 stays OPEN until actual installed iPhone success.
> The Owner freshly confirms all operational conditions: shutdown including
> iPhone, current FTP backup with hidden state, and profile-backup waiver only
> for this v90 staging rollout (no userdata to preserve). No previous waiver applies.
> **Resumption authorized:** bounded read-only retry passed; all 41 live v88
> files and remote/workflow gates match. Owner freshly confirms the reopened
> iPhone test window is closed. Proceed with exact-candidate staging rollout.
> See the [v90 rollout checkpoint](archive/implementation/IOS-001_V90_STAGING_ROLLOUT.md).
> Legacy refresh, accepted CDP exception and undiagnosed live reload observation
> remain explicit. Actual device acceptance and the mandatory production safeguard
> remain open; production is NO-GO. No automatic v89, main merge or Package 04.

**Mandatory contributor and coding-agent reading:** Use the
[terminology mapping](TERMINOLOGY_MAPPING.md) for public DE/EN copy and its
technical counterparts. Update it alongside any change to product terminology
or the corresponding technical concepts.

> **Terminology and Home follow-up (2026-11-24):** Binding [Event terminology and Home usability checkpoint](EDITOR-001_TERMINOLOGY_AND_HOME_2026-11-24.md): Event / Event Template / Rundown / Phase, Event Timer / Event Editor, symmetric Event/Phase Information versus Notes, full Event Template label, four-mode Home with brief task descriptions and optional information disclosure. Later user-visible wording supersedes older labels; no internal rename, schema or lifecycle changes. Include this in IST/SOLL and scope proposals.

> **Responsive design closure (2026-11-24):** The 24 November UX checkpoint is now conceptually complete, including §§10–14 (three selectable library layouts, adaptive two-column Editor and overlay, phase disclosure truth table, persistent read-only phase context, existing theme identity). Next step is evidence-based IST/SOLL and small implementation proposals, not coding. Preserve scoped approval and priority gates. [Decision record §§10–14](EDITOR-001_UX-002_MOBILE_DESIGN_2026-11-24.md#10-responsive-library-and-session-editor--confirmed-design).

> **Binding collaboration update (2026-11-24):** [23–24 November 2026 mobile UX design checkpoint](EDITOR-001_UX-002_MOBILE_DESIGN_2026-11-24.md) contains the six-point decision-continuity contract. Adopt existing consistent decisions without reopening; treat unimplemented decisions as requirements; retain deferred items; discuss only concrete conflicts with newly approved UX; discuss genuine gaps; research documentation and available prior discussions before asking. Record decisions, rationale, supersessions, deferred items and open points promptly in versioned docs, separately from verified implementation. This is mandatory for future chats and developer assignments. Staging baseline at this checkpoint: PWA v84, `debfc66f7431039f9cf2ecbbc295481fe84f8927`; no production approval for v84.

This is the authoritative onboarding and handover reference for work on
easyTimer. Read it before inspecting or changing the project. The detailed
product decisions remain in
[`EASYTIMER_UX_KONZEPT_v2.md`](EASYTIMER_UX_KONZEPT_v2.md); future work and
unresolved decisions remain in [`backlog.md`](backlog.md).

**Package 03 checkpoint (2026-11-30):** Slice 03.2 passed focused independent
re-review; R-001 is resolved with no new blocking findings and proportionate
revalidation is accepted. Reviewed 03.1 and atomic Save, durable Event drafts,
exact revisions and two-write direct launch remain preserved. The Owner
approved finalization, commit and push of 03.2 to `develop` without deployment
(using `[skip ci]`), then implementation of 03.3. Slice 03.3 passed focused independent
re-review; R-001/R-002 are resolved with no new blocking findings. Finalization,
commit and push without deployment completed at
`127065061163c764bc3fabc7e6d7ecfe8a52e750` using `[skip ci]`;
reviewed-file/committed-blob integrity matched and no Actions run occurred. The production safeguard and
complete compatible-reader rollback remain open.
03.2 closure is committed and pushed at `5fb202d40b28e779e55d5b0d55e61501c49393da`,
with no deployment. Slice 03.3 global actions and sticky presentation are now
accepted after focused re-review of asynchronous retarget and untouched-new-status
findings R-001/R-002. The Owner authorizes subsequent local Package 03 PWA v88
release preparation. The local 41-file v88 artifact and actual packaged
transition/compatible-reader rollback are verified. Versions remain uncommitted
and unstaged at that preparation snapshot. Later authorization and deployment
below supersede the earlier preparation-only stop boundary.
The legacy refresh-interruption observation and two new aggregate CDP handoff
execution exceptions remain explicit; accepted source verification is reused.
See the [release candidate evidence](archive/implementation/EDITOR-001_PACKAGE_03_V88_RELEASE_CANDIDATE.md). The previous v87 situational rollout exception is not carried forward.
Independent v88 release review has passed; proportionate staging revalidation
is accepted with the aggregate CDP execution exception retained. The separate
reserved v89 artifact is prepared locally from the same accepted implementation,
with a distinct cache generation and actual v87/v88/failed-install/interrupted-
activation, fresh-document and offline browser-restart evidence. It leaves the
v88 application/tests/artifact unchanged. Focused independent release re-review
accepted both artifacts; technical preparation is complete. The Owner authorized
coordinated v88 staging rollout only after fresh operational prerequisites.
175 accepted file hashes matched, all 41 live staging files still match deployed
v87, remote refs are unchanged and no workflow is active/queued. The exact v89
archive and accepted evidence are durably preserved outside temporary storage.
The Owner now explicitly confirms all participating staging tabs/app windows are
closed, including iPhone, and current FTP backup prerequisites are fulfilled.
All existing staging browser data is disposable test data; full profile backups
are explicitly waived for this one v88 staging rollout only. This does not waive
real-device acceptance or any production/future-rollout safeguard. Proceed with
the authorized v88 commit/push after the repeated preflight. No automatic v89
deployment, production release, main merge or Package 04. See the
[rollout checkpoint](archive/implementation/EDITOR-001_PACKAGE_03_V88_STAGING_ROLLOUT.md),
[recovery runbook](PACKAGE_03_RECOVERY_V89.md) and
[focused evidence](archive/implementation/EDITOR-001_PACKAGE_03_V89_RECOVERY_PREPARATION.md).
The Owner confirmations and bounded profile-backup exception are recorded in the
rollout checkpoint; no previous situational exception applies. Release commit
`e888a942f874a6168614bf4a66140cb676f555dd` is pushed and staging run
[46527909157](https://github.com/nox-vobiscum/easytimer/actions/runs/46527909157)
succeeded. All 41 live file hashes match the accepted v88 inventory. The live
browser's first fresh-profile initialization/control check passed, but the next
reload predicate timed out before the executing-document/cache checks. Stop:
no retry, fix or v89 deployment. Owner acceptance remains pending; the checkpoint
records the incomplete verification and retained monitoring transport exception.
Installed iPhone Safari verification
remains explicitly open. See the [03.3 evidence](archive/implementation/EDITOR-001_PACKAGE_03_SLICE_03_3.md).
See the [Package 03 checkpoint](PACKAGE_03_SAVE_AND_DRAFT_LIFECYCLE.md#slice-032-implementation-checkpoint--awaiting-independent-review)
and [accepted review evidence](archive/implementation/EDITOR-001_PACKAGE_03_SLICE_03_2.md).

## Collaboration contract and definition of done

The Product Owner decides product behavior, priorities, scope, acceptance and
release approval. The developer—human or automated—must inspect the actual
current repository and deployment state before proposing or implementing a
change. Previous conversation context is neither required nor authoritative.

Work is incremental:

1. Inspect the working tree, current source and relevant documentation.
2. Identify requirements, constraints and unresolved product decisions.
3. Obtain explicit owner approval for the intended scope.
4. Implement the smallest coherent change without unrelated refactoring.
5. Add focused tests and preserve existing regressions and user data.
6. Report actual changes, verification evidence and remaining risks.
7. Obtain owner acceptance where required.
8. Prepare a reviewed, documentation-complete commit.
9. Commit only with explicit authorization.
10. Deploy to staging only with explicit authorization and verify the real run.
11. Publish to production only with separate explicit authorization and verify
    the live application.

Inspection, implementation, commit, staging deployment and production release
are distinct stages. Permission for one never implies permission for the next.
Never silently overwrite, stage, reset, stash or discard existing uncommitted
work. Unexpected state, contradictions and missing decisions must be reported,
not resolved by guessing. The owner may request either a small individual step
or complete copy-ready files and instructions.

### Mandatory documentation definition of done

Documentation is part of implementation. **Every future development commit must
include all relevant backlog, changelog and supporting documentation updates in
the same reviewed commit.** Documentation must not routinely be deferred to a
later cleanup task.

The implementing developer, human or AI, is authorized and required to maintain
existing `docs/backlog.md` entries within the approved feature or bug-fix scope
without requesting separate documentation permission. Update actual status and
commit/release references, remove completed work from active future-work lists
or retain only a concise traceability reference, and preserve every genuinely
open requirement. This maintenance authority does not permit new product
requirements, unrelated reprioritization, silent removal of unresolved work or
implementation-scope expansion. It also does not authorize a commit, push or
deployment. Preserve unrelated concurrent and uncommitted owner edits.

Before every development commit:

- Review affected entries in `docs/backlog.md`. Record implemented, accepted,
  staged and released states accurately; preserve unresolved requirements.
- Update `CHANGELOG.md`. Committed but unreleased user-visible work belongs under
  `Unreleased`; production releases require verified deployment evidence.
- Update this briefing when architecture, product principles, testing, Git,
  deployment or operating rules change.
- Update the root `README.md` when public capabilities or basic setup change.
- Update affected specifications, help, decision and test documentation.
- Check for conflicting status claims, broken links, obsolete implementation
  descriptions and incorrect asset or release versions.

A development commit is incomplete until implementation and tests are verified,
the backlog is current, the changelog is updated, relevant documentation is in
the same reviewed commit, and unrelated owner work is excluded. If required
documentation shares a file with unrelated uncommitted work, stop and request an
explicit integration decision.

A local commit, staging deployment and production release are separate events.
Use `Unreleased` until production is verified. A later release-status update may
be a separately authorized documentation commit; it does not require an
application/PWA version bump by itself.

### Definition of Done — Test Maintenance

Every implementation slice must review and maintain all tests affected by its
changes, including existing regression tests whose assumptions become obsolete
due to intentional changes in behavior, UI, formatting, timing, or interaction.

- Update affected tests within the same implementation slice.
- Preserve meaningful assertions; never weaken tests merely to obtain a passing
  result.
- Execute relevant focused tests and report their actual results.
- Run the complete regression suite before merging; document any unresolved
  failures or execution blockers explicitly.
- Keep test maintenance and relevant documentation updates within the same slice
  and commit.
- Do not declare a slice fully verified while relevant tests remain failing or
  unexecuted without a documented exception.

## Communication and language

- Communicate with the Product Owner in German.
- Coding-agent task prompts are written in English.
- Source code, technical comments and repository documentation are English.
- The application is German and English. UI changes must keep both languages
  semantically consistent.
- Use the terminology mapping for public labels, including Quick Timer,
  Event Timer, Rundown, Event Editor and Timebox.

## Current project state and reconstruction

Historical snapshot: the 2026-11-01 production and staging release was PWA v67 at commit
`72b2d28435ebb6b6e77739c454add57a49eee0f7` (2026-11-01). Production is
[easytimer.at](https://easytimer.at/); staging is
[et.rbsnet.at](https://et.rbsnet.at/). Both deployments were verified after the
UX-011 release. Fresh read-only verification on 2026-11-30 confirms production
HTML and worker still use **v67**, matching main `81d8630`; staging uses **v87**,
matching deployed `7425840`. The v68 label in the earlier Package 03 release
report was erroneous and is corrected by the
[raw-response evidence](archive/implementation/EDITOR-001_PACKAGE_03_V89_RECOVERY_PREPARATION.md#read-only-production-reference-correction).
Treat historical snapshots as orientation, then obtain live state:

```powershell
git status --short
git branch --show-current
git rev-parse HEAD
git fetch --no-tags origin
git rev-parse origin/main
git rev-parse origin/develop
git log --oneline --decorate -20
```

Before each new implementation increment, compare the checked-out branch with
its relevant remote tracking branch after fetching. A fetch alone does not
update the local working tree. If the local branch is behind, synchronize it
with the intended remote branch before implementation, but only when the
working tree is clean and the update is a safe fast-forward.

Do not blindly pull, merge, rebase, reset, stash or overwrite local work. If
there are uncommitted changes, diverging histories, branch ambiguity or
conflicts, report the situation and obtain explicit direction before
integrating changes.

Then compare [`CHANGELOG.md`](../CHANGELOG.md), [`backlog.md`](backlog.md), the
current implementation, recent test evidence and GitHub Actions deployment runs.

- Source code determines implemented behavior.
- Git history determines committed changes.
- Verified deployment evidence determines released changes.
- The backlog records intentions and open decisions, not delivered facts.
- Archived reports are historical evidence, not necessarily current guidance.

Conflicts between these sources require investigation. Every increment's final
report must identify its approved scope, decisions, changed files, test results,
commit and branch, remote/deployment status, uncommitted work, risks and next
recommended action.

## Product and UX principles

- KISS: less navigation, more timer.
- The large clock is the primary visual focus.
- Controls are minimal, contextual and consistent across Quick and Session use.
- Responsive layouts support desktop, mobile, tablet, fullscreen and reduced
  presentation views without sacrificing readable touch targets.
- German/English and Light/Dark/System conventions remain consistent.
- Keyboard operation, visible focus and semantic controls are required.
- In ambiguous or consequential dialogs, explain the concrete effect of each
  choice in plain language, optionally using a short, visually subordinate line
  under a descriptive action label. Distinguish similar verbs (e.g. delete,
  discard, remove, cancel) by their actual outcomes; never make users guess
  whether data, progress or a prepared plan will survive. Keep simple,
  self-explanatory confirmations concise: no compulsory extra descriptions,
  additional steps or repetitive warning text. Ensure DE/EN parity and
  accessible reading/keyboard behavior on desktop and mobile.
- Local-first operation and offline PWA behavior are the default.
- No backend or user account is mandatory; hosting remains free-first.
- One authoritative timer state uses wall-clock deadlines for accurate elapsed
  time.
- Durable recovery and ownership prevent silent cross-tab takeover.
- UX changes must preserve timer, Session and recovery semantics.
- Avoid unnecessary frameworks, dependencies and infrastructure.

The detailed ET-001 decisions and product rationale remain canonical in
[`EASYTIMER_UX_KONZEPT_v2.md`](EASYTIMER_UX_KONZEPT_v2.md); do not duplicate or
silently reinterpret them here.

## Architecture and data model

easyTimer is a static HTML/CSS/JavaScript PWA. There is no production build
framework or application backend.

**File architecture convention:** Prefer existing files and established project
structures. Create new source files only when separation provides a concrete
architectural, maintainability or testability benefit. Keep application styles
in `src/css/styles.css` by default. Separate stylesheets require a demonstrated
technical or maintenance need; introducing a JavaScript component alone does not
justify a new CSS file. Avoid inline styles. This is a project convention, not an
absolute prohibition against new files.

**Binding EDITOR-001 data decision:** The coordinated public cutover is now
implemented locally for review: the native Schema-2 aggregate is the one public
Template/Execution library and the native Workspace is the one public Editor.
The repository may retain V1 source and historical tests, but V1 Planner,
Template Store and JSON modules are no longer reachable from the production
startup graph or package. There is no historical user Rundown data that requires
migration. Do not add V1-to-V2 conversion, compatibility import, a second public
library/Editor or a migration wizard unless the Product Owner explicitly changes
this decision. This implementation is not a deployment authorization.

**Approved native development-data boundary:** A native Execution with an Attempt
must carry the strictly validated `phaseOutcomes` contract described in
`SESSION_EDITOR_EVOLUTION.md`. Incomplete previously started native development
records may be rejected; do not infer history, supply default outcomes, migrate,
repair, delete or overwrite them automatically. A rejected Store never becomes an
empty replacement. Unstarted PLANNED/READY records remain valid without outcomes.
This deliberately incompatible internal contract does not affect released V1 data.

Native COMPLETED executions now retain one immutable start baseline, their final
`currentPlan`, actual phase outcomes, Workshop-Notizen and completion metadata.
The locked Store write path rejects history replacement, reactivation or archive
removal; only reflection updates with the required revisions are permitted.
Reflection uses the existing basic String contract, storage quota and native JSON
size boundary, without a separate character limit. Completion and archive reading
are public through the native lifecycle/Workspace; reflection editing and the
Facilitator Panel remain outside the current public slice.

The App provides `exitNativeExecution()` and
`continueNativeExecutionExit()` entry points for confirmed native exits. They
gate actions/navigation, retain Bridge reconciliation as the only pending-write
authority, recheck local and persisted identity, detach the local Session, await
Active-Lock release and initialize the existing Quick Recovery in a fresh context.
Confirmed persistence followed by failed cleanup is reported separately and may
retry cleanup only. Public lifecycle controls call this same boundary. Legacy V1
Session recovery is never resumed or converted and requires explicit DE/EN
confirmation before discard; candidate discard preserves the current Quick
Recovery and ownership. The App handoff is tested through the browser runner.

The public App also has a presentation-only Home state. It is the default for a
fresh ordinary visit, but never overrides an adopted ACTIVE Runtime, Quick
Recovery, unresolved recovery choice or explicit restored view. Home creates no
Store, Timer state or recovery format. Confirmed ACTIVE exits and confirmed
terminal operations on SUSPENDED executions may return there only after their
authoritative write and required cleanup; uncertain operations retain their
original reconciliation ticket. If a progressed independent Quick Timer is
behind the Workspace, its existing departure confirmation must be accepted
before a terminal SUSPENDED write begins. Rejection is write-free; reconciliation
never repeats the confirmation or mutation. Quick Stop remains a reset within
Quick Timer.

Primary public views are mutually isolated by their existing `hidden`
attributes. In particular, the central Timer container has an explicit hidden
style so its flex layout cannot override browser hiding while Home, the native
Session Picker or the Session Editor is active. Hidden primary views are absent
from layout and keyboard navigation; this is presentation-only and does not add
a router or change the existing view-state, Timer, Runtime or Recovery
orchestration.

Native Template Create, Update and Delete now retain their stable operation plus
complete Store source/target snapshots when readback or a late Store-lock
acknowledgement is uncertain. The Planner service validates caller-held tickets
against the exact original transformation and reconciles by reading only:
target is confirmed, source is absent and every divergent or unreadable state is
unresolved. No retry, merge, identity regeneration or pending registry is used.
The same boundary supplies one validated, copy-isolated full native aggregate to
`editor-workspace.mjs`. The public native UI groups
Templates and Executions by lifecycle and reuses the existing native Template,
PLANNED Execution, launch, import/export and draft contracts. Unsaved edits stay
in caller-owned drafts; ambiguous writes expose only the established read-only
reconciliation paths. The App mounts exactly one instance in the existing
`#planner` root and delegates lifecycle requests to the existing native services;
there is no second public route or Store.

Public integration must keep asynchronous Picker results bound to the navigation
revision that requested them and must not rerender the Workspace when its
language value is unchanged. Activation and Resume retain a Bridge ticket when
a Store-lock request rejects after the writer callback produced the exact source
and target; Recheck is read-only and never retries the mutation. While an ACTIVE
Runtime is owned locally, Workspace records may be installed only with exact
Execution/Attempt/Run identity and monotonic aggregate, Execution and runtime
revisions. Equal Store revisions must be identical, aggregate-only advances must
not rewind the in-memory clock, and conflicting or unreadable reads fail closed.

Workspace Back and host-driven close share one guard: dirty drafts require
explicit confirmation and pending or uncertain mutations remain mounted for
read-only reconciliation. Resource-row structural edits preserve phase
disclosures and keyboard focus. Completely empty resource placeholders are
removed only from an explicit Save snapshot; the caller's editable draft remains
available across failed or uncertain writes. Partially completed and invalid
HTTP(S) resources are identified at their fields before any Store write. These
presentation rules do not change native domain validation, Store records,
Runtime, Recovery, Active Lock or lifecycle semantics. The corresponding
unreleased application shell is PWA v79. PWA v79 fixes BUG-002 at the App-side
installation boundary: only the exact result of the immediately confirmed
authoritative Session action may update a same-binding local Runtime. Ordinary
record installation remains strict, and no failed installation retries a Store
write. The first UX-001 phase-row slice adds
an explicit two-digit position button and select-then-Move popover to the native
Workspace. It reuses the stable-ID draft reposition operation, preserves open
phase details and unsaved draft values, and remains write-free until global
Save. The second slice keeps inline title/duration editing in the compact row,
moves the five existing categories into an accessible icon popover, and makes
the final chevron the sole details disclosure. PWA v80 adds the Product Owner
accepted framework-free dnd-kit interaction behind a dedicated six-dot handle.
It lazy-loads a locally bundled offline asset only for an editable Workspace,
uses the same stable-ID draft reposition operation exactly once per confirmed
drop, and retains the position chooser as its keyboard/precision fallback.
R6 remains a rejected historical experiment; this native integration is
pending independent review and browser acceptance.

- `src/index.html` and `src/js/app.js` coordinate application views, localized
  presentation and protected navigation.
- `src/js/timer.mjs` owns Quick Timer transitions and authoritative deadlines.
- `src/js/session.mjs` creates immutable Session Runs from saved Rundowns and
  handles manual/automatic phase progression and overtime.
- `src/js/editor-workspace.mjs` is the public Schema-2 Workspace presentation and
  reuses the native Planner, launch, import and persistence services. Legacy
  `planner.js`, `planner-v1.mjs` and `portability.mjs` remain repository history
  but are excluded from production startup, precache and packaging.
- `src/js/editor-template-draft-recovery-service.mjs` provides separate Template
  and PLANNED Event draft sessions through `editor-draft-recovery.mjs` and the
  existing local recovery Store. Event source/target tickets are checkpointed
  before their authoritative Store write; restoration and cleanup use exact
  versions/bindings. Runtime recovery and ownership remain separate.
- `src/js/recovery.mjs` validates durable runtime records and coordinates
  tab/context ownership. `sessionStorage` associates a tab with its context;
  durable records remain in `localStorage`.
- `src/js/editor-portability.mjs` validates native single-Template documents and
  passive complete local-data exports. Only single-Template import is public;
  full backup restore and Execution import are unsupported.
- `src/js/header.mjs` and shared CSS provide the application and information-page
  header, language, theme and navigation behavior.
- `src/service-worker.js` precaches the explicit application shell for offline
  cold starts. Asset query versions and the shell version must remain aligned.

Home, Quick Timer, Session Timer, Session Editor, local persistence, recovery,
DATA-001, information pages and offline PWA behavior are production features.
The Google Drive work under `tools/app-sync/` and `tools/sync-*` is isolated,
development-only experimental evidence. Production packaging must not expose or
initialize it. Future live sharing, optional cloud synchronization and other
backlog items are not shipped features.

## Development workflow

Use local feature branches for bounded increments. Inspect `git status` before
any operation and preserve unrelated work. Do not add dependencies, change data
formats, widen OAuth scope or alter infrastructure unless the owner explicitly
approves that scope.

The usual lifecycle is analysis → approved implementation → verification → owner
acceptance → reviewed local commit → approved staging push → staging acceptance →
separately approved production release. Each arrow is a decision gate, never an
automatic permission.

## Testing and quality gates

Use the smallest relevant checks first, then proportionate regressions. Current
commands include:

```powershell
# Node unit/integration tests
node --test tests/*.test.mjs tools/app-sync/*.test.mjs tools/sync-poc/*.test.mjs

# Full application/PWA browser regression
node tests/browser-check.mjs

# Production artifact, offline cold start and negative control
node tests/artifact-offline-browser.mjs

# Development-only synchronization regression
node tools/app-sync/browser-check.mjs

# Packaging safeguards and current deterministic 41-file artifact
node --test tests/packaging.test.mjs
node tools/release/package.mjs

# Whitespace errors before review/commit
git diff --check
git diff --cached --check
```

Run syntax checks for directly changed JavaScript modules. Session, recovery,
ownership and navigation changes require their focused browser scenarios.
Packaging changes require inventory/checksum and real offline tests. Automated
results do not replace owner visual/functional acceptance, real-device checks or
verification of the actual deployed application.

## Git and deployment pipeline

Development uses local feature branches and explicit commit authorization.
Never force-push a release branch or include unrelated working-tree changes.

### Staging

- Branch: `develop`
- URL: [et.rbsnet.at](https://et.rbsnet.at/)
- Workflow: `.github/workflows/deploy.yaml`
- Trigger: automatic only on pushes to `develop` that change an allowlisted
  application, packaging, validation or deployment path
- GitHub Environment: `staging`
- Dedicated `STAGING_FTP_*` secrets and account root

Documentation-only changes to the root README/changelog or `docs/**` do not
deploy staging. The allowlist covers `src/**`, `tools/release/**`, `tests/**`,
`.github/workflows/**`, `.github/actions/**`, root package metadata and
`.gitattributes`. A commit containing both documentation and an allowlisted path
does deploy. When a future change introduces another source, packaging,
validation or deployment dependency, update the workflow allowlist and its
focused test in the same reviewed commit.

### Production

- Branch: `main`
- URL: [easytimer.at](https://easytimer.at/)
- Workflow: `.github/workflows/deploy-production.yaml`
- Trigger: manual `workflow_dispatch` only
- GitHub Environment: `production`
- Dedicated `PRODUCTION_FTP_*` secrets and account root
- Full SHA entered twice, trusted `main` ancestry, repository-owner actor and
  triggering-actor guards

Both pipelines package the explicit production allowlist, verify checksums and
use strict FTPS on port 21. Do not weaken TLS/certificate checks, print secrets,
mix staging/production credentials, reset FTP state or enable destructive
clean-slate behavior. Preserve rollback backups before risky releases. A
successful push is not a successful deployment: inspect the Actions run and
smoke-test the real URL in an isolated profile.

Operational detail belongs in
[`RC-001_PRODUCTION_PACKAGING.md`](RC-001_PRODUCTION_PACKAGING.md) and
[`RC-002_PRODUCTION_DEPLOYMENT.md`](RC-002_PRODUCTION_DEPLOYMENT.md).

## Documentation maintenance and navigation

Keep the documentation root small and current:

- [`backlog.md`](backlog.md) — future work and unresolved decisions.
- [`EDITOR-001_UX-001_DECISIONS_2026-11-16.md`](EDITOR-001_UX-001_DECISIONS_2026-11-16.md) — accepted UX-001 library/editor/notes/resources decisions and remaining integration checks.
- [`EASYTIMER_UX_KONZEPT_v2.md`](EASYTIMER_UX_KONZEPT_v2.md) — detailed binding
  UX/product decisions.
- [`DATA-001_RUNDOWN_PORTABILITY.md`](DATA-001_RUNDOWN_PORTABILITY.md) — current
  JSON portability contract.
- [`DEV-001_TIME_TRAVEL.md`](DEV-001_TIME_TRAVEL.md) — virtual-time test command
  reference.
- [`REL-001A_QUICK_RECOVERY.md`](REL-001A_QUICK_RECOVERY.md) and
  [`REL-001B_SESSION_RECOVERY.md`](REL-001B_SESSION_RECOVERY.md) — recovery
  architecture and limitations.
- [`RC-001_PRODUCTION_PACKAGING.md`](RC-001_PRODUCTION_PACKAGING.md),
  [`RC-002_PRODUCTION_DEPLOYMENT.md`](RC-002_PRODUCTION_DEPLOYMENT.md) and
  [`RC-003_PUBLIC_INFORMATION_PAGES.md`](RC-003_PUBLIC_INFORMATION_PAGES.md) —
  active release and operating references.
- [`../CHANGELOG.md`](../CHANGELOG.md) — verified releases and meaningful changes.

Historical PoCs, investigations, incident analysis and implementation reports
are retained in `archive/investigations/` and `archive/implementation/`. Preserve
their original claims as historical evidence. When moving a document, update
links both to and from it. Do not create another README or a separate index;
this section is the documentation entry point.
