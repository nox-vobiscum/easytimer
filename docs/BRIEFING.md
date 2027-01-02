# easyTimer — Developer Briefing

> **Current delivery (2027-01-02):** Staging and Production serve PWA v112.
> New: disc view (v110), optional signals, Audience View and "+1 min" in Nano-View (v111), real minutes
> and hour rings on the disc (v112). easyTimer has no established user base yet (Owner, 2027-01-02):
> choose the best default instead of protecting old habits; stored data stays protected.
> See the [release record](RC-002_PRODUCTION_DEPLOYMENT.md#v112-production-release--2027-01-02).

> **Production v94 and Editor Freeze (2026-12-21):** Production v94 was deployed
> and technically verified (50/50 live checks, 43 files). The
> [RC-002 closure](RC-002_PRODUCTION_DEPLOYMENT.md#v94-production-release-closure--2026-12-21) records completed gates, the limits of individual Owner
> Production confirmation, PR-1 retirement and the binding compatibility and
> recovery rules. The Editor Freeze continues with all accepted requirements
> retained. Facilitator Panel → Nano-View → Stopwatch are the subsequent
> priorities, each subject to its own GO. The [backlog freeze record](backlog.md#editor-freeze-and-production-readiness-priority--2026-12-21)
> owns the deferred scope. Earlier dated release and priority checkpoints below
> retain their historical scope.

> **Stopwatch (SW-001):** The MVP (v98) and first lap panel (v99) were staged.
> The corrected lap panel shipped to Production in v100 and is part of v102.
> It opens by default on desktop and shows lap number, lap time and total time.
> Scope, continuity model and the reported cross-browser gap: [SW-001](backlog.md#sw-001--stopwatch-with-time-marks).
> Commit, push, Staging and Production each need their own GO.

> **Facilitator Panel + Nano-View candidate (2026-12-21):** both features are implemented as an
> **PWA v95** (46-file artifact, Staging release authorized 2026-12-22) under a combined Owner GO.
> Headed-browser runs and native Document Picture-in-Picture passed; physical-device Owner acceptance is pending. Status and
> decisions: [Panel](SESSION_EDITOR_EVOLUTION.md#2-facilitator-panel--on-demand-reference-not-a-workspace),
> [NANO-001](backlog.md#nano-001--nano-view--always-on-top-timer-view).

> **Release policy supersession (2026-12-04):** Owner-approved D-001–D-003 and
> subsequent decisions are consolidated in [RC-002](RC-002_PRODUCTION_DEPLOYMENT.md).
> It owns the risk-based process, two release GOs, disposable-by-default Staging
> data, bounded low-risk hotfix override and explicit supersession of blanket v92
> confirmations. Earlier checkpoint wording below is historical where it conflicts.
> The manual Staging trigger, develop-only job guard and required expected-SHA
> validation are accepted, published and registered on main. The
> [v92 rollout checkpoint](RC-002_PRODUCTION_DEPLOYMENT.md#v92-staging-rollout-checkpoint--2026-12-04)
> owns deployed identity, fresh verification, live/cache checks and documentation
> closure. Owner Staging acceptance is CONFIRMED; Slices 05.1/05.2 and
> release-process simplification are closed. Production NO-GO;
> recovery gates remain binding (the Planning-write blocker was retired 2026-12-21).

> **Accepted Library development state (2026-12-04):**
> [Package 05](PACKAGE_05_LIBRARY_UX.md#status-and-authority) owns accepted Slices
> 05.1/05.2, closed findings, exact acceptance commits and verification limits. Cards,
> lifecycle context actions and completed-Event individual JSON export are accepted
> and deployed to Staging v92. Slice 05.3, Package 06, Import/Export implementation and
> deferred visual/copy work remain separately gated. Dated earlier checkpoints
> below preserve their original scopes; their old STOP/pending wording does not
> reopen accepted work. No physical-device acceptance is inferred.

> **Import/Export preflight and plan closure (2026-12-07):**
> [Import/Export Evolution](IMPORT_EXPORT_EVOLUTION.md) owns confirmed Owner
> decisions D-001–D-016, the reviewed capability preflight, subsequent T-001–T-003
> and the approved four-slice plan. Independent Concept Closure/integration
> acceptance (2026-12-06) remains intact; the
> [authority and verification record](IMPORT_EXPORT_EVOLUTION.md#status-and-authority)
> records independent documentation acceptance on 2026-12-07 and its actual
> verification limits, distinguishing prior testing from this closure. The
> separate descriptive package precedes Slice 05.3, then
> Package 06; accepted designs and unrelated priorities remain unchanged. Each
> implementation slice needs its own GO; one integrated Staging rollout after all
> four acceptances requires separate RC-002 authorization. Documentation closure
> is remotely secured at `a081dc49`. The
> [Slice 1 Functional Portability checkpoint](IMPORT_EXPORT_EVOLUTION.md#slice-1--functional-portability-implementation-checkpoint)
> is independently technically accepted and remotely secured at `c694e390`.
> The
> [internal Slice 2 Import Preparation & Naming checkpoint](IMPORT_EXPORT_EVOLUTION.md#slice-2--import-preparation--naming-implementation-checkpoint)
> is independently technically accepted on 2026-12-07; S2-F001 is closed with no
> remaining findings. That record owns current verification,
> limitations and continuity with unresolved Slice 1 browser observations.
> Slice 2 is remotely secured at `8fe23ba4`.
> [Slice 3 Import UX](IMPORT_EXPORT_EVOLUTION.md#slice-3--import-ux-implementation-checkpoint)
> is independently technically accepted, including screenshot-based UX review,
> on 2026-12-07 with no findings. The linked checkpoint owns verification history
> and review limits. Owner visual/interactive and integrated portability
> acceptance remain pending. Slice 3 is remotely secured at `e53f523d`.
> [Slice 4 Export UX & Portability Integration](IMPORT_EXPORT_EVOLUTION.md#slice-4--export-ux--portability-integration-checkpoint)
> is independently technically accepted on 2026-12-08, including screenshot-based
> UX and integrated portability evidence review, with no findings. That checkpoint
> owns verification history and limits. Slice 4 is remotely secured at `4dd03214`.
> The separate corrective v94 Staging GO covers coordinated version preparation,
> complete release verification, publication/deployment and actual recovery of the
> reserved failed v93 live profile. The
> [RC-002 v94 checkpoint](RC-002_PRODUCTION_DEPLOYMENT.md#v94-corrective-staging-rollout--2026-12-08)
> owns current evidence and limits. The
> [final live verification](RC-002_PRODUCTION_DEPLOYMENT.md#final-live-verification--2026-12-08)
> completes original-profile offline usability and remaining live smoke. PWA-F001
> is **CLOSED**; Staging v94 is **technically verified** and, since 2026-12-21,
> **Owner-accepted**. v93 remains historically **NOT accepted**.
> [Final technical release review](RC-002_PRODUCTION_DEPLOYMENT.md#final-technical-release-acceptance--2026-12-09)
> is **ACCEPTED, 2026-12-09**, with zero findings. The Owner's
> [acceptance](RC-002_PRODUCTION_DEPLOYMENT.md#owner-staging-acceptance--2026-12-21)
> of five named areas closes Import/Export Evolution
> ([record](IMPORT_EXPORT_EVOLUTION.md#owner-acceptance-and-package-closure--2026-12-21));
> it is separate from automated verification and infers nothing beyond those areas.
> Production remains NO-GO; no subsequent implementation is authorized.

> **Historical UX-021 v92 preparation (2026-12-03):** accepted implementation
> `fd193da` consolidates Package 04 manual acceptance and the two bounded mobile
> corrections. Coordinated version-only changes, 18 affected checks, eight syntax
> checks and 41-file/43-cache-URL packaging verification pass. The
> [UX-021 preparation record](backlog.md#staging-v92-preparation--2026-12-03)
> owns artifact identity, evidence and the original operational gate. The subsequent
> documentation checkpoint is authorized for publication with `[skip ci]`, including
> the accepted local ancestry, without deployment. Fresh operational confirmations
> were originally required for rollout; the later
> [risk-based release policy](RC-002_PRODUCTION_DEPLOYMENT.md) supersedes that
> blanket gate, without reusing the v91-only waiver. Subsequent physical iPhone
> findings are dispositioned as Owner-accepted
> non-blocking residual UX debt under UX-021; neither issue is fully resolved.
> Production NO-GO; exact v89 and prior evidence are preserved.

> **Package 04 closed for staging v91 (2026-12-03):** Owner manual acceptance
> is **40/40 PASS**, including physical iPhone verification and successful IOS-001
> keyboard/sticky-action verification. “Übersicht” restores Library context/page;
> “Zurück” returns Home, as intended. [Package 04](PACKAGE_04_LIBRARY.md) owns
> acceptance and limitations. Non-blocking Editor focus/auto-zoom findings and
> corrections are tracked under [UX-021](backlog.md#ux-021--mobile-editor-focus-visibility-and-ios-auto-zoom).
> Independent review accepts resource-creation native focus and the local 16px
> textarea/select font floor. Focused verification passes; the Owner authorizes
> the consolidated local commit and staging v92 preparation. Phase focus stays
> unchanged. The Owner's subsequent physical iPhone follow-up accepts the residual
> UX-021 findings as non-blocking debt, including for production release; further
> work is deferred. IOS-001 remains closed. Current deployment prerequisites
> follow [RC-002](RC-002_PRODUCTION_DEPLOYMENT.md); historical publication authority
> remains recorded in the UX-021 preparation record.
> Production remains NO-GO. This supersedes older pending staging/
> device acceptance wording only within the Owner's reported scope; historical
> observations, production safeguards and exact reserved v89 remain binding.

> **Package 04 staging v91 technically verified (2026-12-03):** Owner-accepted
> release `dbd2a454` is pushed to `develop`; workflow 46991806003 succeeded.
> All 41 live files and 43 fresh-profile cache entries match; Home, Library and
> information initialization pass. [Package 04](PACKAGE_04_LIBRARY.md) owns the
> execution record, fresh Owner operational confirmation and v91-only disposable
> browser-data backup waiver. Reserved v89 stays exact; subsequent manual/iPhone
> acceptance is recorded above. Production is NO-GO. Earlier local-only
> and preparation-pending status below is superseded solely for this staging
> rollout. No main merge, further push/deployment or Package 05 work.

> **Current accepted checkpoint — Package 04 (2026-12-02):** Slice 04.2
> independent review is ACCEPTED. All four regular suites and supplementary
> focused checks passed; the implementation verification gate is closed.
> The Owner authorizes the 20-file local checkpoint commit with accepted
> Slice 04.1 parent `d0b1f5c6e882ef594d7f391b53b095492e7fe2c6`
> (`develop`; `origin/develop` stays `8d897af6ec7e258a5317382f4aadb6f5778b2503`).
> [Package 04](PACKAGE_04_LIBRARY.md#pagination-and-current-snapshot-navigation--slice-042)
> owns behavior and the integrated acceptance record, including three accepted
> browser synchronization corrections and retained diagnostics.
> [DEVENV-001](backlog.md#devenv-001--linux-development-verification-and-migration-findings)
> closes only the demonstrated Header URL/duplicate-mount defect and obsolete
> Account test precondition. Unrelated historical findings and safeguards remain.
> Staging rollout/acceptance, physical-device acceptance and production gates
> remain outstanding. No push, merge, deployment, release preparation, version
> bump or Packages 05/06 work. Older stop wording is superseded only for this
> authorized local checkpoint.

> **Current accepted checkpoint — Slice 04.1 (2026-12-01):** Independent
> re-review is ACCEPTED; R-001/R-002 are closed with no blocking findings. The
> Owner authorizes the local checkpoint commit on `develop`, implementation
> baseline `8d897af6ec7e258a5317382f4aadb6f5778b2503`. D1 (visit-local
> tabs), D2 (shared Recovery with mandatory substantial presentation improvement)
> and the verified insertion-order contract are authoritative in
> [Package 04](PACKAGE_04_LIBRARY.md). Local verification is recorded separately
> from subsequent Package 04 staging and physical-device acceptance. This
> supersedes older “stop before Package 04” limits only for Slice 04.1 local
> implementation/verification and the authorized local commit. No push, merge,
> deployment, release preparation or version bump. Slice 04.2 authority is recorded above; Packages 05/06 remain deferred;
> all historical observations, production safeguards and exact reserved v89 remain.

> **Current handover — Package 03 / IOS-001 CLOSED FOR STAGING (2026-12-01):**
> Owner acceptance passed for actual iPhone keyboard interaction/sticky action
> restoration and desktop functional Package 03. Staging remains exact PWA v90
> at `8a45cb3dac350a04134325ac7c8225c84cf447dd`; workflow 46535906517 succeeded.
> Package 08 must preserve existing phase disclosure states when adding a phase;
> entered data currently survives. No fix now. Acceptance does not imply other
> device scenarios were tested. Historical CDP, legacy refresh, v88 reload and
> DEVENV-001/sync observations remain open, as does the mandatory production
> safeguard. Production is NO-GO; reserved v89 remains exact. Stop before Package 04.
> See [Owner acceptance](PACKAGE_03_SAVE_AND_DRAFT_LIFECYCLE.md#owner-staging-acceptance-and-closure--2026-12-01)
> and the [v90 execution record](archive/implementation/IOS-001_V90_STAGING_ROLLOUT.md).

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

**Package 03 checkpoint (closed for staging 2026-12-01):** 03.1 confirmed Save,
03.2 atomic initial PLANNED Event Save/durable drafts and 03.3 global actions/
navigation passed independent review and focused re-reviews. Slice commits
`81bb33d`, `5fb202d`, `1270650` were published without deployment. Accepted v88
release `e888a94` deployed; actual iPhone keyboard testing then blocked acceptance.
The minimal IOS-001 correction passed independent review (exact v90 inventory;
11/11 independent boundary/packaging checks). v90 `8a45cb3` deployed with 41 exact
live files, 43 exact cache entries and fresh Home/worker/Editor/information
initialization PASS. The Owner now accepts the reported iPhone and desktop checks.
The [Package 03 checkpoint](PACKAGE_03_SAVE_AND_DRAFT_LIFECYCLE.md) is authoritative
for closure limits and the deferred Package 08 criterion; the
[rollout record](archive/implementation/IOS-001_V90_STAGING_ROLLOUT.md) retains
operational confirmations, bounded staging-only profile-backup waivers, transport
and harness observations, artifact identity and full execution evidence.
The exact [reserved v89](PACKAGE_03_RECOVERY_V89.md) and accepted evidence remain
preserved outside temporary storage. Prior staging waivers never carry forward.
All historical unresolved observations and complete compatible-reader/operational
recovery requirements remain open; the mandatory planning-write safeguard was retired 2026-12-21. No
production approval, automatic v89 deployment, main merge or Package 04.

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

Inspection, implementation and release remain distinct stages. Permission is
limited to the stated scope. Under [RC-002](RC-002_PRODUCTION_DEPLOYMENT.md), one
Staging GO covers necessary publication and deployment of the accepted candidate;
Production requires its own separate GO after Staging acceptance. Do not insert
routine intermediate confirmation rounds within an authorized release.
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
- Before merging, provide the appropriate regression evidence; release reuse,
  risk-based scope and any explicit low-risk hotfix reduction follow
  [RC-002](RC-002_PRODUCTION_DEPLOYMENT.md). Document failures and execution limits.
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
**Owner confirmation (2026-12-21):** existing Production V1 Rundowns are the Owner's own
dispensable records; no migration or legacy-compatibility feature is required, and legacy
data must never be actively deleted or rewritten (it simply stays unread in `localStorage`).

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
R6 remains a rejected historical experiment. Independent review and browser
acceptance were pending at the v80 integration checkpoint; the later linked
release and acceptance records above own current status.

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
- `src/js/editor-portability.mjs` validates native individual
  Template/Event documents and complete local-data exports. The
  development Library uses `editor-native-import.mjs` for shared individual
  Template/inactive-Event preparation, explicit persistence and reconciliation;
  `editor-execution-import.mjs` supplies accepted Event-copy preparation. Full
  backup restore is unsupported. Local Slice 4 exposes matching individual exports
  for all inactive variants and removes public complete-data export while retaining
  internal serialization. Corrective v94 release/recovery status is owned by
  [RC-002](RC-002_PRODUCTION_DEPLOYMENT.md#v94-corrective-staging-rollout--2026-12-08);
  historical v92 capability statements retain their original scope.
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

The usual lifecycle is analysis → approved implementation → verification → Owner
acceptance → reviewed authorized commit → Staging GO (publication/deployment) →
Staging acceptance → separate Production GO. Publication without deployment remains
possible. [RC-002](RC-002_PRODUCTION_DEPLOYMENT.md) owns release authorization,
proportionate checks, operational precautions and exceptions.

## Testing and quality gates

Use the smallest relevant checks first, then proportionate regressions. Release
verification reuse and risk-based scope follow
[RC-002](RC-002_PRODUCTION_DEPLOYMENT.md#proportionate-verification-and-precautions).
Current commands include:

```powershell
# Node unit/integration tests
node --test tests/*.test.mjs tools/*/*.test.mjs

# Full application/PWA browser regression
node tests/browser-check.mjs
# Only recovery and the timer status in the Home tiles: set EASYTIMER_HOME_TIMERS_ONLY=1

# Warm-profile upgrade: HTTP cache + old shell, mixed-cache recovery and offline reload
node tests/pwa-upgrade-browser.mjs

# Production artifact, offline cold start and negative control
node tests/artifact-offline-browser.mjs

# Development-only synchronization regression
node tools/app-sync/browser-check.mjs

# Facilitator Panel + Nano-View (headed for native Document Picture-in-Picture);
# optional EASYTIMER_SCREENSHOT_DIR must be a new or empty directory per run
EASYTIMER_HEADED=1 node tests/facilitator-nano-browser.mjs

# Disc view in all layouts; optional EASYTIMER_SCREENSHOT_DIR
node tests/disc-view-browser.mjs
# The disc grows for 0.9 s when an hour ring appears or disappears: wait for it before checking radii.

# Pre-staging (headed): accepted v94 artifact from the release commit -> candidate on one profile
# (running Event, saved notes, offline cold start) and Nano View with the Quick Timer;
# optional EASYTIMER_EVIDENCE_DIR must be a new or empty directory per run
node tests/release-transition-browser.mjs

# Packaging safeguards and current deterministic 46-file development artifact (v95 candidate)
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
- Triggers: existing automatic pushes to `develop` for allowlisted paths, plus
  registered manual `workflow_dispatch` with required `expected_sha`, pre-transfer
  workflow/checkout identity validation and an explicit develop-only job guard.
  Registration on default branch `main` is verified; see
  [RC-002](RC-002_PRODUCTION_DEPLOYMENT.md#workflow-and-hosting-changes).
- GitHub Environment: `staging`
- Dedicated `STAGING_FTP_*` secrets and account root

Documentation-only changes to the root README/changelog or `docs/**` do not
deploy staging. The allowlist covers `src/**`, `tools/release/**`, `tests/**`,
`.github/workflows/**`, `.github/actions/**`, root package metadata and
`.gitattributes`. A commit containing both documentation and an allowlisted path
does deploy unless suppressed with the existing `[skip ci]` convention. A
Staging GO must cover any deploy-triggering push; manual dispatch permits later
deployment independently of publication. When a future change introduces another
source, packaging,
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

Copyable terminal blocks for a whole release are in
[RC-002](RC-002_PRODUCTION_DEPLOYMENT.md#owner-terminal-blocks).

Operational detail belongs in
[`RC-001_PRODUCTION_PACKAGING.md`](RC-001_PRODUCTION_PACKAGING.md) and
[`RC-002_PRODUCTION_DEPLOYMENT.md`](RC-002_PRODUCTION_DEPLOYMENT.md).

## Documentation maintenance and navigation

Keep the documentation root small and current:

- [`backlog.md`](backlog.md) — future work and unresolved decisions.
- [`PACKAGE_05_LIBRARY_UX.md`](PACKAGE_05_LIBRARY_UX.md) — authoritative Package 05
  Library design, verified capability boundary and separately gated slice sequence.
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
