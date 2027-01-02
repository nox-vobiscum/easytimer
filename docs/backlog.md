# easyTimer — Future Backlog

> **Production v94 and Editor Freeze (2026-12-21):** The Production deployment
> and technical verification are complete. [RC-002](RC-002_PRODUCTION_DEPLOYMENT.md#v94-production-release-closure--2026-12-21) records closure,
> evidence and the scope of individual Owner checks. The [Editor Freeze](#editor-freeze-and-production-readiness-priority--2026-12-21)
> continues with accepted requirements retained. Subsequent priorities are
> Facilitator Panel → Nano-View → Stopwatch, each subject to its own GO.
> Earlier dated release statuses below are historical.

> **Release process accepted and Staging v92 deployed (2026-12-04):** Owner decisions D-001–D-003 and
> subsequent refinements are consolidated in [RC-002](RC-002_PRODUCTION_DEPLOYMENT.md),
> the single authority for release GOs, risk-based precautions, disposable Staging
> data, low-risk hotfix overrides and the explicit v92-gate supersession. The
> manual Staging trigger/develop guard and required expected-SHA validation are
> accepted and registered through the isolated main workflow exception. The
> [rollout checkpoint](RC-002_PRODUCTION_DEPLOYMENT.md#v92-staging-rollout-checkpoint--2026-12-04)
> owns deployed source, verification and documentation closure. Owner Staging
> acceptance is CONFIRMED; Slices 05.1/05.2 and release-process simplification
> are closed. Production v67 remains NO-GO.

> **Package 05 accepted development checkpoint (2026-12-04):**
> [Package 05](PACKAGE_05_LIBRARY_UX.md#status-and-authority) owns accepted
> Slices 05.1/05.2, closed findings, commit identity and verification limits.
> Slices 05.1/05.2 are deployed to Staging v92; Slice 05.3 and all deferred
> intentions retain their separate gates. No further product work is authorized.

> **Package 04 manual staging acceptance (2026-12-03):** Owner reports **40/40
> PASS**, including physical iPhone and IOS-001 keyboard/sticky-action verification.
> Package 04 is closed for staging v91. “Übersicht” restores Library context/page;
> “Zurück” returns Home, as intended. [Package 04](PACKAGE_04_LIBRARY.md) owns
> acceptance and limitations; [UX-021](#ux-021--mobile-editor-focus-visibility-and-ios-auto-zoom)
> records the two non-blocking mobile follow-ups and independently accepted local
> resource-focus/font corrections once. The consolidated local commit is `fd193da`;
> [historical v92 preparation](#staging-v92-preparation--2026-12-03) is preserved;
> current delivery and release precautions follow [RC-002](RC-002_PRODUCTION_DEPLOYMENT.md).
> Physical iPhone
> findings and Owner acceptance of residual non-blocking UX debt are recorded
> under UX-021; neither issue is fully resolved. This supersedes older
> staging/device-pending wording within the reported scope. Production NO-GO;
> historical observations, production safeguards and reserved v89 are preserved.

> **Package 04 staging v91 technically verified (2026-12-03):** Owner-accepted
> release `dbd2a454` is pushed to `develop`; workflow 46991806003 succeeded.
> All 41 live files and 43 fresh-profile cache entries match the accepted artifact;
> Home, Library and information initialization pass. [Package 04](PACKAGE_04_LIBRARY.md)
> owns the execution record, fresh operational confirmation and v91-only backup
> waiver. This supersedes older local-only/preparation status for this rollout.
> Subsequent Owner manual/iPhone acceptance is recorded above; production gates remain open;
> exact v89 and unrelated backlog are preserved. Production NO-GO; no Package 05
> work, main merge or further push/deployment.

> **Package 04 accepted local checkpoint (2026-12-02):** Slice 04.2 independent
> review is ACCEPTED. All four regular suites and supplementary checks passed;
> the implementation verification gate is closed and the Owner authorizes the
> 20-file local commit on accepted Slice 04.1 parent `d0b1f5c`.
> [Package 04](PACKAGE_04_LIBRARY.md) owns the contract and integrated acceptance
> record. Three browser synchronization corrections and the bounded
> [DEVENV-001 corrections](#devenv-001--linux-development-verification-and-migration-findings)
> are accepted. Staging rollout/acceptance, physical-device and production gates
> remain outstanding. No push/deployment/version bump; Packages 05/06 and all
> unrelated backlog and safeguards retain their existing gates.

> **Slice 04.1 accepted local checkpoint (2026-12-01):** Library tabs, welcoming
> empty states, lifecycle disclosures, localized A–Z / verified reverse-insertion
> Event order, identity-based returns and mandatory shared Recovery presentation
> improvement are locally implemented. [Package 04](PACKAGE_04_LIBRARY.md) owns
> D1/D2, the ordering contract, scoped authorization and verification evidence.
> Independent re-review is ACCEPTED; R-001/R-002 are closed with no blocking
> findings. The Owner authorizes the local checkpoint commit. Package 04 staging
> and physical-device acceptance remain outstanding; no push or deployment.
> Pagination/target paging (04.2) is now locally implemented as recorded above; regular cards/menus/layouts (05), protected
> example/Hide/Show (06), Editor/phase work and all unrelated backlog remain
> deferred. Older Package 04 stop wording below is historical for this local scope.

> **Terminology and Home follow-up:** Package 01 passed independent review and automated browser regression. The Product Owner accepted Package 01 and reported a positive iPhone 15 Safari DE/Dark initial Home fit. Package 01 was accepted on Staging PWA v86. Production release remains unauthorized. See the [handover](PACKAGE_01_HANDOVER.md), [terminology checkpoint](EDITOR-001_TERMINOLOGY_AND_HOME_2026-11-24.md) and [terminology mapping](TERMINOLOGY_MAPPING.md). B2, Facilitator Panel, NANO-001 and Stopwatch scheduling remain in place.

> **Package 02 planning and Start:** Independent review and desktop Owner acceptance are complete on Staging v87. Pending iPhone verification does not block Package 03. The incompatible-planning-write safeguard was a mandatory production release blocker; **retired by Owner decision on 2026-12-21** (see [retirement record](PACKAGE_02_PLANNING_AND_START.md#retirement-of-the-planning-write-safeguard--2026-12-21)). Rollback builds must retain the complete Package 02-compatible planning and recovery reader. See the [Package 02 checkpoint](PACKAGE_02_PLANNING_AND_START.md).

> **Deferred Home polish:** Reduce claim-line size contrast, tighten line spacing
> and balance vertical spacing while preserving readable text, touch targets
> and the observed initial no-scroll fit. Optional unprioritized Easter egg:
> randomized humorous claim suffixes, without controls, notifications or
> animation. No implementation is approved.

> **Responsive design closure (2026-11-24):** B2 design option is now explicitly accepted and elaborated in 24 November §§10–14: three selectable library views, responsive asymmetric Editor and information overlay, global expand/collapse phase actions with disabled-state truth table, persistent read-only phase context and unchanged theme identity. Concept complete; B2 scheduling/Facilitator Panel and NANO-001 priority remain unchanged unless separately approved. IST/SOLL and scoped implementation planning next. [Decision record §§10–14](EDITOR-001_UX-002_MOBILE_DESIGN_2026-11-24.md#10-responsive-library-and-session-editor--confirmed-design).

> **Library design follow-up (2026-11-24):** The 24 November checkpoint §2a resolves the example/empty-state presentation: welcoming entry even with the protected example, hidden example removable from view but restorable, and existing all-hidden state preserved. Compact card C and state-specific actions/menu confirmed; no new implementation approval. [Decision record §2a](EDITOR-001_UX-002_MOBILE_DESIGN_2026-11-24.md#2a-populated-library--subsequent-confirmed-decisions-2026-11-24).

> **EDITOR-001 design checkpoint (2026-11-24):** [23–24 November 2026 mobile UX design checkpoint](EDITOR-001_UX-002_MOBILE_DESIGN_2026-11-24.md) records confirmed mobile UX, remaining design work and decision-continuity rules; not implementation approval. **Deferred: category-based color coding** consistently across Session Editor, Facilitator Panel and Audience View, supplementing icons, Light/Dark/System and non-color recognition; no palette or implementation approved. Owner reconfirmed prior deferred decision; original conversation citation not recovered. Keep this item for later, outside current UX polish. Historical editor status text is not evidence of current deployment; staging v84 at `debfc66f7431039f9cf2ecbbc295481fe84f8927`.

**Status:** Living idea backlog · **Prepared:** 2026-10-23  
**Repository path:** `docs/backlog.md`

**Repository:** https://github.com/nox-vobiscum/easytimer

## Purpose and scope

Capture deferred product ideas and small quality-of-life improvements without losing them between implementation increments. This file is a **parking lot and prioritization aid**, not an implementation plan or authorization to begin work.

**Read alongside, not instead of:**
- [`EASYTIMER_UX_KONZEPT_v2.md`](EASYTIMER_UX_KONZEPT_v2.md) — canonical product direction and the **56 accepted ET-001 decisions**, including detailed future Session/Ad-hoc behavior.
- [`BRIEFING.md`](BRIEFING.md) — technical constraints, current architecture, and approval workflow.
- [`../README.md`](../README.md) — actually delivered features and release/acceptance status.
- [`../CHANGELOG.md`](../CHANGELOG.md) — verified production releases and their implementation commits.

**Guardrails:** Keep easyTimer lightweight, fast, and usable with its existing static hosting and free-first approach. Prefer no backend, database, framework, or paid service unless a separately approved architecture review demonstrates a clear need. Reuse **one authoritative timer state**. Do not turn the planner into a full workshop-management suite. German and English UI; repository documentation and code in English. Every feature requires a separate scope review and explicit approval, including Git commits, pushes, merges, and deployments.

**Priority terms:** `Candidate` = reasonable upcoming increment, not scheduled; `Later` = valuable but dependent on more important work; `Someday` = deliberately low priority; `Spike` = investigate feasibility before committing to an implementation. These are relative labels, not delivery promises.

## Ideas at a glance

Delivered work is recorded in the [changelog](../CHANGELOG.md) and the linked active or archived implementation records. In particular, INFO-001 and the v60 baseline, UX-018 in v61, UX-011 in v62, and PLAN-001 in v63 are verified production releases. Earlier delivered Session Editor, Session Timer, recovery, navigation and subtraction increments are ancestors of the verified v60 production release. They are not future backlog items.

| ID | Idea | Priority | Main dependency / note |
| --- | --- | --- | --- |
| PLAN-001 | Insert a new phase directly at a chosen position | Released in PWA v63 | Compact Session Planner finalized |
| PLAN-002 | Friendlier planned-total formatting | Released in PWA v65 | Presentation-only refinement |
| PLAN-003 | Optional target total duration for Rundowns | Later / Future idea | Planning aid only; no automatic duration allocation |
| EDITOR-001 | Session Editor Evolution & Facilitator Panel | High / Near-term — public Schema-2 cutover released in v94; Package 01 accepted by the Product Owner; Editor/Library enhancements frozen 2026-12-21 | Facilitator Panel **implemented in PWA v95 (Staging release authorized 2026-12-22)** under the combined Panel + Nano GO; headed-browser verification passed, physical-device Owner acceptance pending ([status](SESSION_EDITOR_EVOLUTION.md#2-facilitator-panel--on-demand-reference-not-a-workspace)) |
| NANO-001 | Nano-View – Always-on-Top Timer View | Implemented together with the Facilitator Panel in candidate v95 by explicit combined Owner GO (2026-12-21); before SW-001 | Document Picture-in-Picture view of the authoritative timer; native DPiP verified in headed Chrome; Owner acceptance pending ([status](#nano-001--nano-view--always-on-top-timer-view)) |
| EDITOR-002 | Restore unsaved Workshop-Notizen after reload/crash | Someday / Spike — „für lange Winternächte“ | Explicitly deferred; at most a tiny feasibility spike if a safe, simple approach appears |
| SYNC-001 | Optional Google Drive template sync | Immutable snapshot PoC validated; production NO-GO | DATA-001; isolated SYNC-002C real Drive acceptance; iOS/PWA and production gates open |
| SYNC-002C | Isolated storage/snapshot/Drive integration | Isolated integration PoC validated with real Google Drive | [Owner acceptance and open gates](archive/investigations/SYNC-002C_ISOLATED_INTEGRATION.md); no production integration |
| SYNC-003A | Optional Drive integration in the application | Local application integration implemented and owner-validated with real Google Drive. Production NO-GO. | [Owner acceptance and release blockers](archive/implementation/SYNC-003A_LOCAL_APPLICATION.md); normal/private Firefox, no physical second-device or iOS acceptance |
| SYNC-003B | Minimal explicit conflict resolution | Functionally accepted in local development with real Google Drive. Production NO-GO. | [Implementation and manual acceptance](archive/implementation/SYNC-003B_CONFLICT_RESOLUTION.md); exactly two heads, explicit A / B / Keep Both |
| SYNC-099 | Optional Snapshot Cleanup | Deferred — Someday / Maybe / Very Low | No implementation planned; validated replacement/recovery/offline safety required |
| UX-019 | Subtle Start/Resume and Stop Button Accents | Released in PWA v64 | Owner-accepted semantic Start/Resume and Stop accents |
| UX-015 | Timer View Typography & Information Hierarchy | Session hierarchy released in PWA v66; remaining work open | Quick Timer typography and compact-landscape menu remain open |
| UI-DNA-001 | Shared Visual & Verbal Identity | Later / Design Review — EasyTimer harmonization unscheduled | Concept after NoxPoll MVP-001 acceptance; EasyTimer after EDITOR-001 release and NoxPoll validation; NANO-001 priority retained |
| BUG-001 | Fullscreen-safe Workshop Stop confirmation | Released in PWA v67 | Document-modal confirmation replaces the browser-native prompt |
| BUG-002 | Session next-phase transition unexpectedly enters recovery lockout | Fix implemented in unreleased PWA v79; Firefox acceptance open | Exact confirmed-action installation fixes the false local conflict without weakening Store/runtime safeguards |
| UX-017 | Recovery Candidate Management | Future UX refinement | Explicit management of obsolete runtime candidates; protect meaningful Runs and active ownership |
| UX-020 | Startup & Timer Recovery UX | Deferred — design and implementation | Functional recovery eligibility and UX; exclude unstarted Quick Timers safely; no Package 04 acceptance blocker |
| UX-021 | Mobile Editor focus visibility and iOS auto-zoom | Owner-accepted non-blocking residual UX debt after physical iPhone follow-up; bounded corrections retained | Neither issue fully resolved; further work deferred; not a production release blocker; rollout follows RC-002 |
| SW-001 | Stopwatch with Time Marks | MVP implemented; PWA v98 release candidate (local commit 2026-12-23), not published or deployed | Elapsed time with laps; time marks with names, rankings, export and sync remain out of scope |
| ST-004 | Hybrid countdown and unlimited Session phases | Later / Future idea | Evaluate alongside or after SW-001; one authoritative Session timer |
| ST-003 | Live Session editing and workshop statistics | Later | ST-002 runtime, stable phase IDs |
| ADHOC-002 | Minimal Ad-hoc Timer Overlay | After EDITOR-001 including the Facilitator Panel | Ephemeral independent overlay; separate scope and explicit approval required |
| QT-002 | Optional manual Quick Timer duration entry | Later | Subtraction and contextual controls are delivered; preserve current one-timer simplicity |
| REL-001 | Remaining runtime recovery hardening | Later | REL-001A/B are deployed; real-device and four-hour-policy UX remain open |
| SIGNAL-001 | Configurable visual/audio signals | Released in v111 (2026-12-31); fine-tuning after Owner tests | Meaningful runtime events |
| PRES-001 | Moderator View + Audience View on one device | Audience View released in v111 (2026-12-31); test with a real projector open | One authoritative timer; two synchronized windows |
| REMOTE-001 | Cross-device timer control/display | Someday / Spike | Separate architecture and security review |
| LIVE-001 | Shared Live Timer & Remote Control | Low / Someday-Maybe | After current UX, sync productization and production-release priorities; related to REMOTE-001, separate from Drive backup/sync |
| VIS-001 | Alternative Timer Visualizations | Disc view done (v110); hour rings released in v112 (2027-01-02); hourglass: Someday / Maybe | Alternate views of the existing timer |
| FOOTER-001 | Current year in the footer | Open, small | All five pages show a fixed "© 2026"; NoxPoll already sets the year automatically |
| CUSTOM-001 | Optional presentation customization | Someday | Stable core UI and audience-display requirements |
| I18N-001 | On-demand translation of saved Rundowns | Later / Future idea | Explicit user action to translate a copy of title, phases, prepared notes and other authored content; no automatic mutation on UI language changes |
| AI-001 | Image-to-Rundown conversion | Someday (low priority) | DATA-001 portability; separate design/feasibility review |
| DEVENV-001 | Linux development verification and migration findings | Bounded Header URL and Account test corrections accepted; other follow-up unscheduled | [Scoped closure and remaining environment/documentation debt](#devenv-001--linux-development-verification-and-migration-findings); EDITOR-001 priorities unchanged |

## Session Planner improvements

### PLAN-001 — Insert a phase at a specific position

**Idea:** Insert a **new** phase immediately before or after a selected existing phase, rather than always appending the new phase at the end. This does not concern moving an existing phase: existing phases can already be repositioned through the implemented move controls and position selector.

**Desired outcome:** A facilitator can build or adjust a long workshop rundown with minimal unnecessary reordering. Keep stable phase IDs, draft-only changes until Save, accessible controls, and the existing validation/storage rules. The exact UI is undecided; reuse the compact phase interface rather than adding permanent visual clutter.

**Status:** Released to staging and production in PWA v63 at commit `00eb4a462b02961b7caac8c73fdffaea0ca9db04`; verified production workflow run `41069275190`.

### PLAN-002 — Human-readable workshop total

**Idea:** Consider `1 h 50 min` / an appropriate localized form instead of `01:50:00` for *planned total* in the editor or template library.

**Guardrails:** Cosmetic only; never alter minute inputs, duration semantics, calculations, or stored integer seconds. Handle very long workshops (including 100+ hours) and DE/EN cleanly. Only planned totals use `h` and `min`; live countdowns retain their clock-style representation.

**Status:** Released to staging and production in PWA v65 at commit `56e02b5bc989359b3e1e15f817ec1b3886a7667b`; verified production workflow run [`41302013099`](https://github.com/nox-vobiscum/easytimer/actions/runs/41302013099).

### PLAN-003 — Optional target total duration for Rundowns

**Priority:** Later. **Status:** Future idea only; not part of the current
EDITOR-001 scope and no implementation is authorized.

Allow a facilitator to define an optional **available time** or **target total
duration** for a Rundown and compare it with the sum of all already specified
phase durations. Show the remaining or exceeded amount and recalculate it
immediately when phase durations change or phases are added or removed. A
restrained progress indicator may be explored, but Rundowns without a target
total must remain fully usable.

Missing phase durations must remain visibly distinct from the time already
planned. Never automatically adjust, distribute or infer phase durations. For
example, an eight-hour target with six hours and thirty minutes planned and
three phases still lacking timeboxes would show one hour and thirty minutes
remaining to allocate while still identifying those incomplete phases.

Before any implementation, review the data model, presentation of an exceeded
target and interaction with deliberately unlimited phases.

### EDITOR-001 — Session Editor Evolution & Facilitator Panel

**Package 03 and IOS-001 — CLOSED FOR STAGING (2026-12-01):** Owner confirms
actual iPhone keyboard interaction/sticky action restoration PASS and desktop
functional Package 03 acceptance PASS on deployed v90 `8a45cb3`. All 41 live
files and 43 cache entries match; staging workflow 46535906517 succeeded.
No broader device/variant/scenario testing is inferred. Historical CDP handoff,
legacy refresh, v88 reload and DEVENV-001/sync observations remain unresolved;
compatible-reader/operational recovery requirements remain; the planning-write
safeguard was retired on 2026-12-21. Exact reserved v89 is unchanged. No production or Package 04.
See [acceptance and limits](PACKAGE_03_SAVE_AND_DRAFT_LIFECYCLE.md#owner-staging-acceptance-and-closure--2026-12-01)
and [execution evidence](archive/implementation/IOS-001_V90_STAGING_ROLLOUT.md).

#### Package 05 — approved design and scoped implementation sequence

**Slice 05.2 acceptance checkpoint (2026-12-04):** independent technical re-review
ACCEPTED; Owner visual acceptance CONFIRMED; F-007–F-010 closed. Local acceptance
commit `3479aa32b6245caedc5101fba7792a814d2a59d2` follows verification of all twelve
files against the accepted final evidence. The [Package 05 record](PACKAGE_05_LIBRARY_UX.md#status-and-authority)
owns acceptance and the distinction between newly executed browser checks and
prior Node/offline/mock-sync evidence. Its
[deferred Owner intentions](PACKAGE_05_LIBRARY_UX.md#deferred-owner-intentions-after-slice-052-acceptance)
record the context-sensitive Library introduction (DE/EN; no wording decision)
and final cross-surface visual pass after structural UX evolution (no implementation
GO). The originally deferred Import/Export discussion is now complete; the
separate [confirmed concept](IMPORT_EXPORT_EVOLUTION.md) owns the portability
decisions and sample direction, without implementation authorization. No push,
version change, deployment, Import/Export redesign or 05.3/Package 06 implementation.

**Slice 05.1 acceptance checkpoint (2026-12-03):** independent technical re-review
ACCEPTED and Owner visual acceptance CONFIRMED; F-001–F-006, including F-003a,
are closed. The [Package 05 record](PACKAGE_05_LIBRARY_UX.md#status-and-authority)
owns acceptance, evidence and actual verification limits; no physical-device
acceptance is claimed. Implementation and documentation closure are committed
locally at `60aed03cd0224033a6bc69308d5da3971838d74d`. That checkpoint did not
authorize later slices; no push, version change or
deployment was authorized at that checkpoint. The later
[Import/Export concept](IMPORT_EXPORT_EVOLUTION.md) records the completed
discussion and subsequent reviewed preflight/approved plan, separately from any
implementation GO.

[Package 05](PACKAGE_05_LIBRARY_UX.md) owns the Card/Info design, final action
matrix, three layouts, precise supersessions and slices 05.1–05.3. The accepted
preflight permits only completed-Event individual JSON export as an additional
capability; no implementation GO is implied. Deferred Library capabilities and
future creation/update-date information remain discoverable through that scope
record under this existing EDITOR-001 ownership, with Event-to-Template creation
under [E](#e-create-personal-template-from-any-execution--explicit-copy-not-mutation)
and runtime editing under [ST-003](#st-003--editing-and-statistics-during-a-session).
No duplicate backlog tickets are introduced. The deferred category-color concept
also includes the Library alongside Event Editor, Facilitator Panel and Audience
View; no palette or implementation is approved. Package 06 retains protected
example and persistent Hide/Show; unrelated scheduling stays unchanged.

#### Import/Export Evolution — approved plan, separate implementation package

Owner decisions D-001–D-016 are confirmed in the authoritative
[Import/Export record](IMPORT_EXPORT_EVOLUTION.md). It owns target behavior,
supersessions, deferred extensions and Staging sample intentions. Independent
Concept Closure and documentation integration
are accepted on 2026-12-06; the
[authority record](IMPORT_EXPORT_EVOLUTION.md#status-and-authority)
owns verification limits. On 2026-12-07 the Owner confirms the reviewed capability
preflight, T-001–T-003 and
[four-slice implementation plan](IMPORT_EXPORT_EVOLUTION.md#approved-implementation-plan-and-priority).
The descriptive independent package precedes Slice 05.3, then Package 06, to
complete the functional Library foundation first. This explicitly supersedes
undecided sequencing; accepted designs and unrelated priorities remain unchanged.
Each slice needs its own implementation GO; one integrated Staging rollout after
all four acceptances needs separate RC-002 authorization. Independent documentation
acceptance is confirmed on 2026-12-07; the linked authority owns actual review
limits. Documentation closure is remotely secured at `a081dc49`.
[Slice 1 Functional Portability](IMPORT_EXPORT_EVOLUTION.md#slice-1--functional-portability-implementation-checkpoint)
is independently technically accepted and remotely secured at `c694e390`.
The separately authorized
[Slice 2 Import Preparation & Naming checkpoint](IMPORT_EXPORT_EVOLUTION.md#slice-2--import-preparation--naming-implementation-checkpoint)
is independently technically accepted on 2026-12-07; S2-F001 is closed with no
remaining findings. The linked record
owns actual verification, remaining limitations and unresolved earlier browser
observations. Slice 2 is remotely secured at `8fe23ba4`.
[Slice 3 Import UX](IMPORT_EXPORT_EVOLUTION.md#slice-3--import-ux-implementation-checkpoint)
is independently technically accepted, including screenshot-based UX review,
on 2026-12-07 with no findings. That checkpoint owns verification history and
review limits. Owner visual/interactive and integrated portability acceptance
remain pending. Slice 3 is remotely secured at `e53f523d`.
[Slice 4 Export UX & Portability Integration](IMPORT_EXPORT_EVOLUTION.md#slice-4--export-ux--portability-integration-checkpoint)
is independently technically accepted on 2026-12-08, including screenshot-based UX
and integrated portability evidence review, with no findings. That checkpoint
owns implementation, verification history and limits. Slice 4 is remotely secured
at `4dd03214`. The separate corrective v94 Staging GO covers coordinated version
preparation, complete release verification, publication/deployment and actual
recovery of the reserved failed v93 live profile. The
[RC-002 v94 checkpoint](RC-002_PRODUCTION_DEPLOYMENT.md#v94-corrective-staging-rollout--2026-12-08)
owns evidence and limits. The
[final live verification](RC-002_PRODUCTION_DEPLOYMENT.md#final-live-verification--2026-12-08)
completes original-profile offline usability and remaining live smoke: PWA-F001 is
**CLOSED**, Staging v94 **technically verified**, Owner acceptance pending.
[Final technical release review](RC-002_PRODUCTION_DEPLOYMENT.md#final-technical-release-acceptance--2026-12-09)
is **ACCEPTED, 2026-12-09**, with zero findings.
v93 remains historically **NOT accepted**. **Owner acceptance of Staging v94
is CONFIRMED and Import/Export Evolution is CLOSED (2026-12-21)**; see the
[acceptance and closure record](IMPORT_EXPORT_EVOLUTION.md#owner-acceptance-and-package-closure--2026-12-21)
for the five accepted areas and what is not inferred. No subsequent implementation
or Production deployment is authorized. Accepted Packages 01–04 and Slices
05.1/05.2 remain closed.

#### Editor Freeze and Production Readiness priority — 2026-12-21

**Confirmed Owner decision.** Further Editor and Library enhancements are
**deferred**. Every accepted requirement stays in this backlog; nothing is removed
or rejected, and no item is scheduled until the Owner lifts the freeze:

- Slice 05.3 and Package 06 ([Package 05](PACKAGE_05_LIBRARY_UX.md) owns their designs).
- Responsive Editor enhancements (B2, three Library layouts, adaptive two-column
  Editor; [design record §§10–14](EDITOR-001_UX-002_MOBILE_DESIGN_2026-11-24.md#10-responsive-library-and-session-editor--confirmed-design)).
- Phase-detail and information-overlay refinements, including the
  [Package 08 criterion](#package-08--preserve-existing-phase-disclosure-states-acceptance-criterion).
- Final visual polish (deferred Home polish, final cross-surface pass, Import placement).
  Owner finding on Staging v94 (2026-12-21, non-blocking): improve the visual distinction
  between event-level information and the phases. A slight indentation of the phases is an
  optional idea only, not a prescribed design; any change needs its own design review.
- Non-blocking mobile UX debt ([UX-021](#ux-021--mobile-editor-focus-visibility-and-ios-auto-zoom)).

This supersedes earlier implementation priorities for those items, not their
accepted concepts, and replaces the order “Import/Export → Slice 05.3 → Package 06”.
**Excluded from the freeze:** functional defects, data-integrity safeguards and
production blockers.

**Production Readiness for v94 is technically closed.** The
[RC-002 closure](RC-002_PRODUCTION_DEPLOYMENT.md#v94-production-release-closure--2026-12-21) records the completed gates, PR-1 retirement and the
scope of individual Owner post-promotion confirmation. The subsequent order is
Facilitator Panel (EDITOR-001) → [NANO-001](#nano-001--nano-view--always-on-top-timer-view)
→ [SW-001](#sw-001--stopwatch-with-time-marks). Each needs its own scoped GO.

#### Facilitator Panel — deferred visual and content polish (Owner, 2026-12-22)

**Status:** Accepted backlog requirements; non-blocking for v95. No implementation
or change to the accepted v95 product bytes is authorized by these entries.

- **Markdown read view:** Render Markdown in prepared Event/phase information
  and saved Event/Phase Notes, including headings, emphasis, lists and paragraphs.
  Keep editing and persisted/imported/exported text unchanged; prefer a small,
  safe rendering solution, with no executable HTML or rich-text editing framework.
- **Flap-style desktop Panel:** Make the Panel feel like a distinct flap extending
  in from the right edge rather than a full-height sidebar. Prefer rounded upper
  and lower left corners, a small top/bottom inset, a flush right edge and
  restrained shadow. Treat the collapsed tab and expanded Panel as a visual
  unit. Preserve the existing responsive timer reflow, close/width controls,
  accessibility and mobile full-viewport behavior; do not introduce a new
  presentation mode. Exact geometry remains for visual review.

Owner feedback on v95 Staging: Nano-View and Facilitator Panel received positive
personal feedback; the Owner explicitly authorized v95 for Production on
2026-12-22. No additional device-specific acceptance or completed deployment
is inferred. Schedule the polish separately; the Editor Freeze stays in force.

#### Package 08 — preserve existing phase disclosure states (acceptance criterion)

Owner observation on accepted staging v90: adding a phase collapses previously
expanded phase details; **all entered data is retained**. This is non-blocking
for Package 03. **Package 08 acceptance requires that adding a phase preserve
all existing phases' disclosure states:** expanded details stay expanded and
collapsed details stay collapsed, with every entered value retained. Verify mixed
existing states when adding a phase, preserving established new-phase focus and
disclosure behavior. This records a deferred requirement, not a current fix or
Package 08 implementation authorization. See the [binding UX decision](EDITOR-001_UX-002_MOBILE_DESIGN_2026-11-24.md#package-08-acceptance-criterion--adding-a-phase).

The slice and v88/v89 entries below retain historical checkpoints. Earlier
pending-device/acceptance statements are superseded by v90 staging acceptance
above; unresolved technical observations and production/recovery gates are not.

**Package 03 / Slice 03.2 (2026-11-30):** Accepted after focused independent
re-review: R-001 resolved, no new blocking findings, proportionate revalidation
accepted. Finalized and pushed to `develop` at
`5fb202d40b28e779e55d5b0d55e61501c49393da` without deployment (`[skip ci]`). First ordinary PLANNED Event Save
commits the edited plan in one write. New/existing PLANNED drafts and exact
pending Save/legacy observation tickets recover through the existing local
Store. Legacy partial-creation reconciliation confirms the complete replacement
recovery record before exact old-checkpoint retirement; failed/uncertain
replacement confirmation preserves the old ticket and any overlap. Reviewed 03.1,
two-write direct launch, Runtime and compatibility contracts are preserved.
[Implementation checkpoint](PACKAGE_03_SAVE_AND_DRAFT_LIFECYCLE.md#slice-032-implementation-checkpoint--awaiting-independent-review)
and [review evidence](archive/implementation/EDITOR-001_PACKAGE_03_SLICE_03_2.md).
Slice 03.3 passed focused re-review and is authorized for commit/push without
deployment; subsequent v88 preparation stops before version commit/push and staging. Production safeguard, complete compatible-reader
rollback, iPhone Package 02 verification and all deferred work retain their gates;
DEVENV-001/sync corrections are outside this slice.

**Package 03 / Slice 03.3 (accepted, unreleased):** One sticky
global action bar now exposes Save, Save & Back, clean Back to Library and
explicit discard under the shared draft/host departure guard. Confirmed Save and
refresh target the matching Library identity. Recheck/refresh retry do not write;
reload/adoption drops navigation intent. Foreign/newer recovery records survive
exact cleanup. DE/EN, themes, 320px/landscape and simulated keyboard verification
are in the [review evidence](archive/implementation/EDITOR-001_PACKAGE_03_SLICE_03_3.md).
Independent review accepted the slice except for R-001/R-002. Their focused
correction unmounts obsolete controls during delayed reads, retains initial
presentation/generation guards and distinguishes untouched new, dirty and clean
persisted DE/EN status. Focused re-review passed: both findings are resolved,
no new blocking findings. Finalized/pushed at v87 using `[skip ci]`,
`127065061163c764bc3fabc7e6d7ecfe8a52e750`, without deployment.
Installed iPhone Safari/actual keyboard and safe-area verification remains open.
The later v88 staging deployment is recorded below; Owner acceptance is pending
following an incomplete live reload verification. Package 04 and production remain unauthorized;
production safeguard and operational compatible-reader recovery retain their gates.

**Package 03 / v88 staging rollout (deployed; verification stop, acceptance pending):** 41-file
candidate is verified with actual packaged cache transition, true offline
recovery and accepted compatible-reader rollback/roll-forward. Release commit
`e888a942f874a6168614bf4a66140cb676f555dd` is pushed to develop;
staging run [46527909157](https://github.com/nox-vobiscum/easytimer/actions/runs/46527909157)
succeeded and all 41 live package files match. Initial Home/worker control passed
in a fresh profile; the following reload predicate timed out before live cache
checks. No retry/fix/recovery deployment; cause and Owner acceptance remain open.
The Owner previously authorized coordinated v88
staging rollout. The Owner now confirms shutdown including iPhone and fulfilled
FTP backup prerequisites; full profile backups are explicitly waived for this
single disposable-test-data v88 staging rollout only. No production/future-rollout
safeguard or real-device acceptance is waived; see the [rollout checkpoint](archive/implementation/EDITOR-001_PACKAGE_03_V88_STAGING_ROLLOUT.md).
Deployed v87 rejects `executionCreate` and is not a complete rollback target.
The previous situational exception is not reused.
Real iPhone, production safeguard and operational rollback requirements remain
open. The intermittent legacy recovery refresh observation and aggregate CDP
execution exceptions are retained. See the
[release checkpoint](archive/implementation/EDITOR-001_PACKAGE_03_V88_RELEASE_CANDIDATE.md).

**Package 03 / reserved v89 recovery (focused re-review accepted, reserved):**
The Owner accepted v88 release review and proportionate staging revalidation,
retaining the aggregate CDP execution exception. A separate compatible v89
artifact from accepted `1270650` now supplies the distinct cache generation
needed before/after failed or incomplete v88 activation. Deployed v87, active
v88, missing/in-flight install and actual interrupted-activation paths pass
23 focused checkpoints with fresh online/offline browser restarts, exact cache
bytes and unchanged Store/drafts. Accepted v88 source/tests/artifact remain
unchanged. [Artifact identity, backup prerequisites and operational runbook](PACKAGE_03_RECOVERY_V89.md);
[focused evidence](archive/implementation/EDITOR-001_PACKAGE_03_V89_RECOVERY_PREPARATION.md).
The exact archive and accepted evidence are durably preserved locally outside
temporary storage. The current v88 staging gate is satisfied by the Owner's
shutdown/FTP confirmations and bounded profile-backup waiver above. Operational v89 recovery
approval, iPhone and production safeguard stay open;
legacy refresh and aggregate CDP observations are retained. Production read-only
HTML/worker verification confirms v67; the earlier release-report v68 label was
erroneous. No functional change, recovery architecture or Package 04.

**Priority:** High / Near-term — strategic product direction. **Status:** The
coordinated public Schema-2 cutover is implemented on staging. Package 01's
automated browser gate is accepted following independent review. The Product
Owner accepted Package 01. Production release remains unauthorized. One native
Workspace is the public Editor; one native aggregate supplies Templates and
PLANNED, ACTIVE, SUSPENDED and COMPLETED Executions to the Workspace and Picker.
Direct launch, activation, ownership-safe entry, checkpoint-preserving resume,
Suspend, Retain Plan/reset, discard, completion and a minimal read-only archive
reuse the existing Store Writer, Runtime Bridge, Active Lock and Timer/Session
engine. The Facilitator Panel remains open and requires separate approval.
Targeted integration review corrections now scope delayed Picker reads to their
originating navigation, make unchanged-language Workspace updates non-rendering,
retain late Activation/Resume lock failures for read-only reconciliation, and
enforce monotonic active Runtime installation without clock rewind.

The focused native Editor interaction correction is implemented for review:
Library Back and post-Cancel Back share the guarded close path, dirty and pending
states retain their existing protection, resource-row edits preserve disclosure
and focus, and explicit Save treats only completely empty resource rows as
unused placeholders. Partial or invalid HTTP(S) links remain visible with DE/EN
field errors and cannot write. Failed or uncertain operations retain the
original editable draft and reconciliation ticket. This advances the unreleased
shell to PWA v75 without changing Runtime, Recovery, ownership or lifecycle
semantics. Real-browser acceptance remains open.

UX-002 view isolation is implemented for renewed review. The existing Home,
Picker, Workspace and Timer orchestration is unchanged; a scoped Timer hidden
style now guarantees that only the selected primary view participates in layout
or keyboard navigation. Computed-visibility regressions cover Home, Quick Timer,
Session Picker, Session Editor and ACTIVE Session across repeated and responsive
navigation. The unreleased shell advances to PWA v76. This is a corrective
presentation boundary, not the pending Editor redesign.

The minimal public Home scaffold is implemented locally on top of this cutover.
It provides DE/EN entry points for Quick Timer, Session Timer and Session Editor,
with an explicitly unavailable Stopwatch placeholder. Recovery and ACTIVE
Runtime adoption remain prior states; only confirmed lifecycle completion
returns Home. Visual/text refinement and Stopwatch implementation remain
separate future work. Terminal SUSPENDED actions confirm departure before their
write when a progressed independent Quick Timer is behind the Workspace, so a
rejected Home transition preserves both states. The Landing Page checkpoint was
PWA v74; the focused Editor interaction fixes advance the unreleased public shell
to PWA v75.

V1 Planner, Template Store and JSON sources remain only as repository history and
focused legacy evidence; they are no longer reachable from public startup,
precache or the deterministic production package. There is no V1 migration,
compatibility import, dual library or second public Editor. Production
dependency/precache references were aligned at the v73 cutover checkpoint, then
for the v74 Landing Page shell and the v75 Editor interaction-fix shell, and are
now aligned for the v76 view-isolation shell.

The native Editor Workspace is implemented and covered
by a direct browser harness. One native snapshot presents Templates and all
Execution lifecycle groups. Template CRUD, complete rundown/phase editing,
independent PLANNED creation/editing and single-Template JSON portability reuse
the authoritative native services. Explicit Save is the only persistence path;
Cancel is write-free, conflicts retain drafts, and uncertain acknowledgements
offer read-only reconciliation without retry or merge. ACTIVE entries open the
owned Timer, SUSPENDED entries expose explicit resume and lifecycle choices, and
COMPLETED entries open a minimal read-only archive. The public App supplies only
host orchestration and installs confirmed complete Store records; the Workspace
does not create another Timer or lifecycle architecture. The Facilitator Panel
remains open work.

**Historical increment record:** The paragraphs below preserve the narrower
boundaries of the reviewed native foundation slices in the order they were
implemented. Statements there that a public cutover or lifecycle control was
still pending describe that earlier checkpoint and are superseded by the current
0AV-T status above. Their data, revision and uncertainty guarantees remain
binding.

Internal native Template Create, Update and Delete now preserve the exact
validated operation and complete Store source/target snapshots after an
uncertain readback or late lock acknowledgement. Planner reconciliation validates
caller-held tickets and reads only: target is confirmed, source is absent and a
different or unreadable aggregate remains unresolved. It never retries, merges,
rebases or allocates another Create identity; create/update drafts remain
available. A minimal `loadWorkspace()` read returns one validated, copy-isolated
native aggregate containing both Templates and Executions with lifecycle and
revision metadata. This adds no cache, lifecycle controller, V1 access, public
Library/Picker/Editor integration or PWA change.

Internal App-side native exits now guard identity, actions and navigation through
confirmed persistence or read-only Bridge reconciliation, local detachment,
awaited ownership release and ordinary Quick Recovery initialization. Cleanup
failure after persistence is distinct and never retries the lifecycle write.
Unrelated recovery records remain intact. Direct App browser tests cover the
handoff; public lifecycle controls, unified Library/Picker, Editor and Facilitator
Panel integration remain pending. Native Session re-entry does not fall back to
the V1 Library. Existing public V1 workflows remain unchanged.

Native Template draft editing is prepared internally through pure copy-isolated
operations on existing Planner Service drafts. Name, transition mode, categories,
prepared information, phase titles/durations/notes/resources and stable-ID phase
insertion/removal/reordering are covered. Revision bases are retained and only
explicit Planner Service Save validates/persists data. The internal Workspace
now consumes these operations; public Editor integration and cutover remain open.

Internal PLANNED Execution plan editing now reuses the same native draft
operations with an explicit Execution mapping. A locked save updates only the
existing selected Execution's current plan; aggregate/Execution revisions advance
once while runtime revision, source, workshop notes and unrelated ACTIVE state
remain unchanged. Full drafts survive rejected saves; uncertain acknowledgements
use caller-held source/target tickets and read-only reconciliation without retry.
This is unreleased internal functionality. Existing Template editing remains
separate; public Editor, Library and Panel integration are not implemented by
this slice.

Internal ACTIVE/SUSPENDED prepared-information correction now updates only the
selected Execution's rundown information and phase notes/resources through the
existing locked Store writer. Stable phase IDs and exact aggregate, Execution,
runtime, lifecycle, Attempt and Run preconditions protect ACTIVE Runtime/Clock,
SUSPENDED checkpoints and newer Timer transitions. Aggregate and Execution
revisions advance once; runtime revision, source Template, plan structure/timing,
first-START snapshot, phase outcomes, Workshop-Notizen and unrelated records stay
unchanged. Failed saves retain the full information draft. Uncertain writes use
validated source/target tickets and read-only reconciliation without retry,
merge or rebase. Strict aggregate conflicts during concurrent Timer persistence
are an intentional correctness-first limitation for later UI integration. This
is internal only: general ACTIVE/SUSPENDED plan editing and the public
Editor/Facilitator Panel remain pending; Workshop-Notizen use the separate
explicit persistence contract below.

Internal ACTIVE/SUSPENDED Workshop-Notizen persistence now loads and explicitly
saves the complete existing `{ rundown, phases }` snapshot through the locked
Store writer. Sparse phase entries retain stable IDs; removing an entry clears
that phase note, while an empty rundown note remains valid. Exact aggregate,
Execution/runtime, lifecycle, Attempt and Run preconditions reject concurrent
Timer, plan/information, lifecycle and note changes. Aggregate and Execution
revisions advance once; runtime state, checkpoints, current plan/prepared
information, first-START baseline, outcomes, Templates and unrelated Executions
remain unchanged. Failed drafts survive, and uncertain writes reconcile full
source/target snapshots read-only without retry. Existing Suspend and Completion
still accept complete caller snapshots; their revision checks prevent an older
staged snapshot from overwriting a newer independent note save. This internal
contract is separate from COMPLETED reflection and does not implement the public
Facilitator Panel, autosave or crash-draft recovery.

An internal native phase field group now consumes those operations for phase
title, minute duration and category, with expandable category details, DE/EN,
keyboard/focus handling and host-supplied validation feedback. Browser tests use
real native drafts and services. The public V1 Planner does not load this group.
The internal Workspace now supplies name/transition and Rundown metadata fields,
prepared Notes/Resources and phase structural controls. Public integration
remains open.

Develop the Session Editor into an approachable workshop-preparation workspace with rundown/phase notes, labeled resource links and optional visually marked phase types. During a run, expose prepared information through an unobtrusive, intentionally opened, primarily read-only Facilitator Panel; optionally capture small run-specific notes and explicitly transfer selected notes to the saved Rundown. Preserve the existing timer, active-run snapshots, JSON portability and simplicity. No initial file uploads, own backend/accounts, confidentiality model or Miro integration. Cross-device live timer synchronization remains a separate higher-priority concern than private or role-specific notes. See the [concept and open design questions](SESSION_EDITOR_EVOLUTION.md).

**Binding data decision:** No historical user Rundowns require migration.
EDITOR-001 creates templates and independent executions directly in the native
Schema-2 Editor Store aggregate. V1-to-V2 conversion, historical compatibility
import, automatic or dual-library migration and a migration wizard are neither
required nor open backlog work, and they are not dependencies for the new
Session Editor. Existing V1 implementation code may remain temporarily for
regression safety; preserve released timer, editor and recovery behavior until
separately approved replacement. The internal Schema-2 portability contract can
strictly serialize and parse complete Template/Execution backups and individual
Template or Execution snapshots without persistence or activation. Public
import/export UI and restore policy remain separate new-model requirements, not
historical migration tasks. COMPLETED archival persistence is now internal only.

Deleting a reusable native Template does not cascade into its independent
Executions: PLANNED, ACTIVE, SUSPENDED and COMPLETED records retain their
plans, progress and historical source Template ID, and an ACTIVE runtime remains
untouched. A future operation may create a new independent Execution from an
existing Execution with a fresh identity and independent progress; that cloning
capability is not implemented and requires a separate approved slice.

Internal COMPLETED persistence now archives a deliberately ended, previously
started ACTIVE or SUSPENDED execution with its original baseline, final plan,
phase outcomes, full caller-supplied Workshop-Notizen and separate workshop
overtime. The Store atomically removes only its matching runtime/checkpoint and
protects already archived history at write time. Only the single reflection and
its permitted revisions may change; whole-archive deletion is not implemented.
COMPLETED records round-trip passively in backups and individual exports.
Removed and conducted remain independent historical facts. Public completion
dialogs, archive/reflection views, local detachment, ownership release and
navigation remain pending; no public cutover or automatic completion is included.

Internal actual phase outcomes are now recorded for started native executions,
using stable phase IDs, conducted status, active milliseconds and phase overtime.
Existing engine values preserve early manual transitions, skipped READY phases,
automatic catch-up, pauses and suspended checkpoints; final workshop overtime is
separate. Store validation, passive portability and read-only adoption preserve
the contract, with full-record uncertain-write reconciliation. Retain/discard
removes the selected outcome history. Incomplete started native development
records are deliberately rejected without migration, inferred history, repair or
overwrite; unstarted native records and released V1 data are unaffected. This is
unreleased internal functionality supporting archival, not public UI integration.

Internal persistent non-archiving exits now support ACTIVE and SUSPENDED READY
and STARTED executions. Retain-plan returns the same execution to PLANNED with
its latest complete planning content and clears Attempt, checkpoint and all
Workshop-Notizen. Discard removes only the selected execution. Both use existing
Store/Bridge revision and binding checks; matching ACTIVE runtime is removed in
the same record write, while unrelated active runtime remains unchanged.
Uncertain outcomes retain read-only source/target reconciliation without retries.
Neither exit releases ownership or detaches the local timer. Public confirmation,
detachment, ownership release and navigation remain unimplemented; actual phase
results and COMPLETED archival use the separate internal contracts above. These exits
do not implement PLANNED library deletion or change the NO-MIGRATION decision.

An unreleased internal native Template import service now separates strict JSON
preview from explicit persistence. A single Template document becomes an
independent Template with a fresh ID and revision 1, retaining phase IDs and all
planning fields. Confirmation checks the reviewed aggregate revision under the
existing Store writer lock and preserves all existing Templates, Executions and
ACTIVE runtime. Conflicts never rebase or overwrite. Uncertain acknowledgement
retains full source/target snapshots and the stable candidate for read-only
reconciliation, without retry or a second ID. This does not integrate public
import UI. Execution import and full-backup restore remain unsupported pending
explicit identity, replacement and ownership policies; passive portability is
unchanged. No historical migration is introduced.

Native backups include all currently supported Templates and independent
Executions, including suspended checkpoints and a matching saved runtime for an
ACTIVE Execution. Individual exports use the same passive snapshot rule. Export
documents do not grant timer ownership, and parsing never restores, activates or
writes anything. COMPLETED records now preserve their immutable history and
single reflection through the same passive format; persistent Execution import
and backup restore remain unsupported.

The internal Planner service prepares copy-isolated create/edit drafts containing
all native planning fields, captures aggregate and Template revisions for
conflict-safe writes, delegates persistence to the existing locked Template
integration, and returns refreshed confirmed library snapshots. Validation,
conflict, missing-record, storage and lock failures remain structured and retain
the caller's unsaved draft. This is an unreleased UI-neutral contract only; the
public Editor, visible library and Session Picker still use their existing paths.

The internal launch service separates three operations: creating an independent
PLANNED Execution from a selected Template, activating an explicitly selected
PLANNED Execution into READY through the existing ownership-protected Runtime
Bridge, and the later explicit timer START that alone creates an Attempt and
begins counting. If activation fails after confirmed planning, the PLANNED
Execution is retained without rollback or duplication. Ambiguous planning writes
must be observed explicitly by their stable Execution ID; ambiguous activation
writes remain pending in the existing Runtime Bridge until explicitly reconciled.
No public Session Picker or Direct Launch path uses this service yet.


### EDITOR-001 / UX-001 — Product Owner decision consolidation (2026-11-17)

**Status: accepted UX/product decisions only; not implemented by this documentation commit, not production acceptance, and not permission to implement or deploy.** This section consolidates the reproducible decisions from the focused November 16–17 Product Owner review **against** existing native Schema-2 work, released V1 Planner behavior, [the earlier UX-001 decision register](EDITOR-001_UX-001_DECISIONS_2026-11-16.md), [the original EDITOR-001 concept](SESSION_EDITOR_EVOLUTION.md), and deferred items above. For the specific interactions explicitly changed here, **this later accepted wording supersedes contradictory UX wording** in those older records. All unmentioned prior decisions remain binding. Do **not** re-interview the Product Owner about settled questions. Capture implementation verification and any real incompatibility separately, without making up a new architecture.

#### A. Actual existing foundation versus requested UX

- **Existing, verified on this feature branch:** `src/js/editor-template-draft.mjs` exports `repositionNativeDraftPhase(draft, phaseId, position)`, moving a stable-ID phase to an arbitrary valid numeric position in a copy-isolated draft. The first UX-001 implementation slice gives every native phase an accessible two-digit position button and explicit select-then-Move popover, and routes it plus **Nach vorne / Nach hinten** through the same disclosure-, focus- and scroll-preserving draft path. The second slice keeps title and duration directly editable in collapsed and expanded rows, moves the five existing categories into a localized icon popover, and makes the final chevron the sole details disclosure. All remain draft-only until global Save. Functional drag-and-drop and the remaining Editor redesign are still pending.
- **Existing in released production V1 (owner screenshot, not the current native Workspace):** an accessible-intent repositioning popover with **Nach oben / Nach unten**, a **Position** select showing **number plus phase title**, an explicit **Verschieben** action and a close action; and an optional insertion-position selector when adding a phase. `PLAN-001` (insert a **new** phase at a chosen position) and `PLAN-002` (readable planned total) are **already released**. Do not redesign or accidentally remove these capabilities. Adapt the established behavior in the **one** native Editor where feasible, instead of recreating a competing V1 Planner or separate position algorithm. The native draft operation can be reused but the existing V1 popover is **not** proof that the final native UI is already implemented.
- **Already defined in Schema-2:** template/execution separation, lifecycle and ownership, stable phase IDs, category values, prepared rundown/phase information, independent Workshop-Notizen and `source.kind = builtin` support for execution provenance. That last provenance value is **not evidence** of a fully implemented built-in Template catalog, system-template update mechanism, visibility flag, direct execution-to-template creation flow or on-demand translation. Inspect exact existing services before choosing minimal additive boundaries.
- **Retain:** strict runtime ownership/lock, conflict and uncertain-write reconciliation, one Store, one Runtime Bridge, one timer engine, independent completed history, no V1 compatibility migration. Avoid structural saves or active-clock mutation simply to change presentation. All new persistent metadata/storage changes need contract and test review; never evade schema validators by writing ad-hoc fields.
- **Already decided, unchanged from earlier UX-001 register:** library tabs and lifecycle groups, 5-card pagination and sort, template-start versus plan-execution semantics, global Save/discard, validation of incomplete drafts versus run eligibility, overlay/read-only previews, named HTTP(S) resource links, locally vendored OverType candidate, 8–10-line fixed notes editing frame and associated focus/confirmation rules. The separate Facilitator Panel remains mandatory EDITOR-001 work, **not** part of this compact-row redesign.

#### B. Compact phase-list row — newer decision replaces collapsed-row-only-read and whole-row-click UX

- All existing and newly created phase rows are compact **and directly editable without opening their detail section**. Reading order/primary layout: **six-dot drag handle → computed two-digit phase position button → inline phase-title input → inline minutes input → directly clickable phase-category icon → detail expand/collapse chevron**.
- **Title and planned minutes are the primary frequent edits**, directly editable even when details are collapsed; never show a second duplicate title or duration field inside the expanded panel. Inline editing must not implicitly expand/collapse the row, reorder it, commit the global Store or change the active timer.
- **Position number is a separate, explicitly interactive button**, labeled accessibly e.g. “Phase 03 – Position ändern”; opens the familiar position popover from the collapsed **or** expanded row. The target select displays **position number + current phase title**. Preselect the current position; keep **Verschieben** disabled until a different valid target is chosen; **Abbrechen** dismisses without changes. **Verschieben** updates only the current draft and does **not** trigger another “are you sure?” confirmation, global Save or execution-side timer transition. This is the accepted explicit select-then-apply pattern; *never* immediately move the row merely by changing the select. Replace V1's ambiguous popover “Schließen” cancel copy with **Abbrechen**; use localized DE/EN copy. Position chooser is not an inline freely typed number.
- **Category icon** sits between minutes and the final detail chevron in normal wide layout. Tapping/clicking the icon **itself**, with no extra category chevron, opens a small accessible category selection popover/menu with the five existing categories/icons: `uncategorized`, `presentation`, `discussion`, `breakout`, `break`. Selecting updates that field in the same draft; no need to expand the details. Its icon visually reflects the current category.
- **Final chevron only** controls the phase's additional details (prepared notes/links, supplemental actions); it is independent of other controls. **The whole collapsed row is no longer a disclosure target.** Keep independently expandable multiple phases and the already agreed 3–4-line prepared-note and max-three-link read previews. Do not make the phase category a duplicate edit field in details unless required by a genuine accessibility fallback.
- **Six-dot drag handle:** additional familiar reorder method, not replacement for the position popover. Drag by handle only, not by selecting inputs or by normal vertical page scrolling. Goal **mouse, touch and keyboard-accessible alternative**: touch reordering is desired, not guaranteed without feasibility. On drop, update the **draft immediately** without separate confirmation; only global Rundown Save persists. Preserve unsaved values and expanded/collapsed state of moved **and other** phases, plus focus/scroll as feasible. The existing position button remains the always-available, accessible fallback. **Pareto gate:** small feasibility/real-device test first; avoid a heavyweight dependency, second drag engine, fragile mobile touch gestures or a new reorder architecture; if disproportionate, report the fallback and obtain scope decision instead of silently building complexity.
- **Responsive:** On desktop keep the compact one-row arrangement; on mobile allow responsive wrapping/repositioning of controls (including category icon), smaller but legible typography and screen-reader-only labels where necessary. Do **not** reduce interactive targets below the existing 44×44px goal. **No horizontal scrolling** in easyTimer layouts except for an independently justified exceptional case. Do not force every control into a single unreadable narrow row. On expanded phase, keep only information and secondary controls, not redundant primary editors.
- **Future Editor fine-tuning after Slice 2 (accepted, not part of the completed slice):** place the desktop disclosure chevron directly to the right of the category icon instead of below the position number; visually align the category and position popovers; and refine the 320px phase-row composition more deliberately and compactly. Preserve all existing behavior, accessibility, keyboard support and 44×44px touch targets while doing so.
  - **Additional owner observation (2026-11-19, Firefox private mode):** The current `uncategorized` phase-category icon resembles a prohibition/locked symbol and can misleadingly imply that the phase row is disabled or blocked. In future UX polish, replace it with a neutral, unmistakably non-restrictive `no category assigned` representation, consistently in the compact phase row and category popover. Keep its category semantics, accessibility label, existing selection behavior and DE/EN unchanged; evaluate a suitable existing icon rather than changing category storage or introducing new dependencies. This is a visual-only follow-up, **not** part of BUG-002 or its ongoing Firefox verification.
- **Mobile phase-duration keyboard (PO iPhone observation, 2026-11-19; future Editor UX polish):** The minutes field currently opens the full text keyboard in Safari on iPhone. Prefer the numeric keyboard, for example with `inputmode="numeric"` on the existing input, while retaining all current value validation, draft/Save semantics, accessibility and desktop behavior. Verify on actual iPhone Safari. This is an accepted future UX request, not part of the ongoing isolated R6 drag-and-drop spike. No implementation authorized by this documentation change.
- **Phase categories describe facilitation interaction/setting, not the specific method or semantic topic**: presentation = one/few presenters, discussion = participants exchanging insights, breakout/group work = participants working together or in smaller groups, break = break, uncategorized = no assignment. This interpretation guides icons and the built-in retrospective, but does not add method-dependent timer logic or change allowed data values.
- Retain the original **add-phase at end** default with expanded new phase and title focus, and the released `PLAN-001` explicit chosen insertion position; do not conflate *inserting* a new phase with *repositioning* an existing one.

#### B1. Drag-and-drop touch UX – R6 real-iPhone rejection and standard-pattern research (2026-11-19)

**Status: Functional feasibility demonstrated; UX NOT accepted for Editor integration. Research / Pareto redesign required before further implementation.** This records explicit Product Owner feedback from real iPhone Safari testing of the isolated staging spike at `/spikes/editor-phase-drag-v1/` (R1–R6). Do **not** mark drag-and-drop as production-ready merely because pointer, draft reorder, auto-scroll and state-preservation tests pass. Do not treat this documentation as permission to implement R7, modify the native Editor, overwrite the staging spike or deploy.

**What worked on real iPhone:** The dedicated six-dot handle initiates drag; phases can move several positions; normal scrolling outside the handle, edge auto-scroll, stable draft IDs, unsaved inputs/notes and expanded details functionally survive. The original numeric position chooser remains the required keyboard/precision fallback. Technical feasibility is established, not tactile/visual quality.

**Owner's explicit rejection of current R6 UX (desktop and iPhone screenshots):**
- The dragged item appears as a small detached *position number + title* caption instead of a recognizable, lifted phase row/card that follows the finger; preview appears awkward and partly clipped beyond the left screen edge in the iPhone capture.
- The list largely stays visually fixed apart from a blue destination line/highlight. Neighboring items do not create an obvious gap or naturally shift out of the way, so the interaction feels improvised rather than native/mobile-familiar.
- **Critical on iPhone:** Safari visibly selects background text during a drag, producing its normal blue selection handles and a large translucent selection region spanning multiple rows. This is unacceptable and visually competes with the moving preview. Screenshot documents the symptom; the exact underlying CSS/event-handling cause remains to be proven, not guessed.
- Overall verdict: **“nicht ausreichend zufriedenstellend”, “selbstg'strickt”**; do not call the R6 visual interaction accepted. Avoid minor cosmetics as a substitute for resolving the interaction model.

**Concrete Product Owner UX reference (iPhone screenshots, 2026-11-19):** [dnd kit – Sortable concept](https://dndkit.com/concepts/sortable/), demonstrated at `dndkit.com`. The owner explicitly likes the **drag interaction**, *not* the demo's graphics/styling. In the reference, a recognizable **full-width sortable card** appears lifted with a shadow and follows the finger, while other cards visibly **move aside/reflow** to open space, rather than showing only a small text chip and fixed blue target line. This is now the **behavioral benchmark** to compare against in the R7 research and real-iPhone acceptance. Verify that moving/canceling the drag does not select background text, that rows settle naturally, and that Safari edge scrolling remains usable. Two owner-provided screenshots are visual references, **not proof of an implementation choice** or complete cross-browser test. **Do not interpret this as authorization to install dnd-kit**: the regular easyTimer editor uses vanilla JS without React, so compare interaction principles and the bundle/architecture costs before considering any dependency. Do not imitate the visual theme/colors of the demo.

**Research summary – common established reorder patterns (technical / visual / perceived haptics):**
1. **Visual lift and movement:** A recognizable representation of the *whole list item* (or a faithful, non-interactive compact card at approximately the row's perceived width) lifts clearly from its source and tracks the pointer with a stable finger offset; it must remain within usable viewport bounds, including Safari browser bars. Prefer a visible in-list placeholder/gap and neighboring rows shifting/animating toward their next positions. The dragged item should appear to belong to the list, not as an unrelated label. Show a clear target, then a quick settle/snap on drop or snap-back on cancel. Provide reduced-motion treatment; don't force decorative effects.
2. **Input/scroll conflict control:** Initiate only at the dedicated 44×44 handle; preserve normal scrolling and editable text elsewhere. Check CSS `touch-action: none` **only on the handle**, Safari's `-webkit-user-select: none` alongside standard `user-select: none`, and, if confirmed necessary, temporarily scoped selection/callout suppression during an active drag with complete restore on drop/cancel. Investigate `selectstart`, focus, pointer capture and `pointercancel` paths; avoid disabling selection or normal input editing across the entire Editor permanently. A text-selection regression is a **hard stop**. Do not use a blind global `preventDefault`/gesture override without real-device proof.
3. **Movement semantics and performance:** Existing Pointer Events + stable-ID `repositionNativeDraftPhase()` remain the baseline; any visual lift, placeholder or neighbor animation must not create a second reorder algorithm, repeatedly commit drafts or duplicate editable controls. Reorder once on valid drop; animate via compositor-friendly transforms where feasible, avoiding unstable live DOM state or forced heavy reflows. Test long lists, variable row heights/open details, edge auto-scroll, orientation and Safari viewport changes.
4. **Perceived touch/haptics:** Immediate visual pickup, close finger-to-item tracking, predictable resistance/gap, visible landing and fast settle matter more than copying precise native pixels. Don't assume web-based vibration/haptic APIs can deliver native iOS feedback; not a requirement. Reassess threshold versus accidental drags/scrolling on real devices, but do not mandate Long Press merely to imitate native behavior.
5. **Keyboard/accessibility:** Preserve the position-number popover (select-then-Move) for keyboard, screen readers and precision; dedicated handle must have a meaningful Enter/Space action and visible focus; successful reorder announced without unnecessary verbosity. Preserve IDs, prepared data, disclosure, scroll and focus, draft-only Save boundary, ownership/Runtime/Recovery integrity.
6. **Technical options to compare rather than decide prematurely:** (A) smallest improvement to current Pointer Events spike with a full-width lifted preview + placeholder/animated neighboring rows + Safari selection fix; (B) reuse a battle-tested sortable interaction pattern/library only if A proves disproportionately complex, with explicit license, size, offline/CSP, accessibility and Store/draft boundary review; (C) retain the already-working direct-position chooser alone if neither yields convincing real-device UX. Native HTML drag-and-drop alone must not be assumed to provide reliable iPhone list sorting. The codebase's free/offline, no-new-dependency preference remains binding.

**Authoritative external references for the later comparison (guidance, not implementation mandate):** [Apple Human Interface Guidelines – Drag and Drop](https://developer.apple.com/design/human-interface-guidelines/drag-and-drop); [Chrome Modern Web Guidance – Rearrange Items with Drag and Drop](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/drag-and-drop); [Chrome Modern Web Guidance – Build a Draggable Element](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/drag); [MDN – CSS user-select / Safari prefix](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/user-select); [MDN – touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action); [SortableJS options as an optional comparison](https://github.com/SortableJS/Sortable).

**Required next gate (not authorized yet):** Present a short evidence-based IST → options A/B/C → complexity/risk → recommendation, including a small desktop/mobile *structural* wireframe for a lifted row and placeholder. Only after separate GO consider a small R7 touch-UX experiment on the isolated spike, independent review, controlled staging update and **real iPhone Safari re-acceptance**. Success requires: no native text-selection handles or blue selection during a drag; recognizable moving card within viewport; clear in-list space and unambiguous drop; reliable cancel/edge-scroll; unchanged editability and keyboard fallback; no heavy framework or second reorder engine. Failing these, postpone/omit the handle and use the position chooser. Do not fold R7 into normal Editor UX polishing without that gate.

**Subsequent R7 decision (2026-11-20):** The corrected framework-free
`@dnd-kit/dom@0.5.3` spike passed Product Owner acceptance on desktop and real
iPhone Safari. Its full-card feedback, neighboring-row displacement, drop and
touch behavior supersede R6 as the accepted interaction. R6 remains a rejected
historical UX experiment. Native Schema-2 Editor integration is implemented on
the feature branch with the existing stable-ID draft operation as its sole
domain reorder boundary. Independent review and separate browser acceptance
were pending at that integration checkpoint; this is historical evidence, not
current deployment status or additional acceptance.

#### B2. Editor responsive layout and desktop real-estate review (PO decision 2026-11-20)

**Status: Accepted near-term concept/review priority, NOT implementation approval. Scheduling: after the current UX-001/dnd-kit feature block AND after the Facilitator Panel, as a finishing follow-up within EDITOR-001 before its final closure.** This must not delay the active drag-and-drop integration or interrupt the Facilitator Panel. Preserve the accepted `NANO-001` priority as the next **separate feature** after EDITOR-001 is completed/accepted/released; do not silently displace or forget it.

**Product Owner observation / external UX inspiration:** Real SessionRun screenshots (workshop rundown **Editor** and **Live Timer**, 2026-11-20) show adaptive use of wide desktop space: a prominent central working area, navigation and context in separate regions, and layouts that arrange, wrap or stack components according to the space available. Treat these screenshots as **interaction and space-utilization references only**, not as approval to copy SessionRun's visual language, navigation, timer behavior, participant sharing or other product scope. Distinguish editor needs from timer/presentation views: the normal easyTimer timer already uses its display area expansively; the Editor presently feels too compressed on desktop.

**Verified current technical baseline at decision time:** `src/css/styles.css` limits `.planner` to `max-width:900px` and the nested `.native-editor-workspace` to `max-width:58rem`. The outer cap effectively constrains the native Editor to roughly 900px even on wide screens, while the compact phase row accommodates drag handle, position, editable title, minutes, category and details controls. This is a concrete reason to critically evaluate the global width cap rather than merely micro-optimizing compact controls.

**Later concept-review scope (no code yet):**
- Compare actual desktop, intermediate/tablet and narrow/mobile layouts, including 320px, portrait/landscape, keyboard and touch. Examine available space, readability, editing flow, navigation, metadata, phase cards, open details and scrolling in real browser windows.
- Investigate **adaptive composition**, e.g., a generous agenda column alongside a contextual/session-metadata region on sufficiently wide screens, stacking or rearranging these on narrower viewports. This is a design option, **not an agreed two-/three-column architecture**.
- Distinguish useful constraints on **text line length / individual panels** from an unnecessary **max-width on the entire working surface**. Avoid using maximum available width merely to stretch text fields across unreadably long lines.
- Review CSS Grid, existing container queries and content-driven breakpoints instead of forcing a single compressed row on every viewport. Preserve visible hierarchy and 44×44px interactive targets, prevent horizontal scrolling and avoid duplicative editing controls.
- Consider how draggable variable-height cards and neighboring shifts work in each responsive arrangement. Preserve draft-only reorder and focus/scroll/expanded-detail semantics.
- Keep existing DE/EN, accessibility, light/dark themes, static/offline PWA, storage/runtime invariants and current Editor product behavior. Do not build a new Timer, Facilitator Panel or navigation architecture as part of responsive polish.
- Deliver a concise **IST audit, 2–3 low-fidelity structural layout alternatives (desktop/tablet/mobile), pros/cons, and an implementable minimal-slice recommendation** for a separate PO decision. No pixel-perfect design, refactor or external UI framework is authorized by this entry.

**Outcome sought:** On wide desktop screens, the Editor uses available space comfortably and intentionally; as the viewport narrows, content reorganizes naturally rather than becoming unnecessarily cramped. Product Owner explicitly requested this review **soon**, but **after** the active feature block and Facilitator Panel.

#### C. One protected, maintainable Retromat-inspired example Template

- Ship **exactly one** initial built-in example, not a template gallery, standalone example tab, separate tutorial workspace or forced onboarding. In normal **Meine Vorlagen** cards, mark it discreetly **Beispiel / Example** as metadata/badge, **not** a name prefix, extra category or sorting hack. System example is **read-only as an original**: no direct modification, overwrite or actual permanent user deletion. User can start or plan a **new independent execution** from it using the already agreed template actions, then explicitly create a new personal Template from that execution. No redundant “copy built-in template” shortcut required solely for this.
- The original protected built-in example **may be hidden**, like any user entry, and restored; it remains accessible as a local/offline fallback. A future app maintenance release may replace/update the **built-in example content** without touching independently created personal Templates, planned/current/suspended/completed Executions or archived history. Maintain the built-in's hidden preference across updates. No mandatory user-facing example version history, migration wizard or upgrade prompt.
- **Built-in example title**: German UI **Retrospektive**, English UI **Retrospective**; no “60 min”, revision number or “Example” in the stored/displayed title (separate badge). **Rundown category:** `workshop`. **Default total:** **60 minutes**, pragmatically adjustable. Five phase titles stay in **English in both locales**:

  | Order / phase title | Minutes | Phase category | Prepared note: purpose only |
  | --- | ---: | --- | --- |
  | 01 Set the Stage | 5 | `breakout` / Gruppenarbeit | Arrive, focus, and open participation |
  | 02 Gather Data | 15 | `breakout` / Gruppenarbeit | Collect experiences, observations and events |
  | 03 Generate Insights | 15 | `discussion` / Diskussion | Spot patterns and understand underlying causes |
  | 04 Decide What to Do | 20 | `discussion` / Diskussion | Select and agree on concrete improvements |
  | 05 Close | 5 | `breakout` / Gruppenarbeit | Summarize, reflect and close the retrospective |

- Notes above describe **intent, not prescribed exercises**: no specific facilitation activities, script, methodological instructions or copied Retromat method descriptions. Make the notes **ultra-short**, localized DE/EN, adjusted to sound natural (the English mini-descriptions above are semantic guidance, not text requiring verbatim reproduction). Include **one illustrative named HTTP(S) resource link** to `https://retromat.org/` in the **Rundown-wide prepared information/resources area**, not a link for every phase, and make the attribution/inspiration clear without implying Retromat endorsement. Respect content and branding rights.
- **Localized protected example display, Pareto-only:** prepare bundled German and English title/short-note variants; phase names remain English initially. When UI language changes frequently, the **protected example itself** should show the currently selected locale *if* this can be implemented as a small local display-and-copy mapping without a new generalized multilingual Schema-2 data model. Creating a new execution chooses the current language's prepared text **once**; all subsequently user-owned Templates/Executions and their edited contents **never auto-translate** when UI language changes. If localization of the protected example demands disproportional schema/storage change, report a simpler fixed-language fallback before coding.
- Translation **by explicit user action** for arbitrary personal Templates or planned Executions is **deferred to `I18N-001`**; do not implement it as a side effect of the protected example.

#### D. Universal library visibility (workspace organization, not lifecycle/archive)

- **Every Template and every Execution** may be deliberately **hidden or shown at any time**, regardless of execution state (PLANNED, ACTIVE incl. READY/running/paused, SUSPENDED, COMPLETED). Built-in example uses the same view-level hide/show behavior, while its protected content remains immutable. **Hide is not Delete, Archive, Completion, Stop, Suspend or Restore**. Never change live timer state, execution ownership, persisted plan, completion history or lifecycle when hiding.
- **All newly created entries always start visible**, regardless of their origin (new from scratch, copied from a visible/hidden Template, execution-derived Template, built-in example). **Never inherit** the source entry's hidden flag.
- Per-card accessible action **Ausblenden / Einblenden**, preferably in the existing overflow menu. The user's individual choice **persists immediately**, separate from the global Rundown draft Save. Use safe existing storage/conflict protections; a failed or uncertain persistence must not falsely claim success, silently change unrelated data or drop current active status. Do not introduce a new timer write or second library.
- A separate, accessible **Ausgeblendete anzeigen** view toggle exists **per tab** (Templates and Executions). **Default OFF whenever the editor/library is freshly opened.** Switching it on temporarily mixes hidden entries into their normal sort/status-group order, with a subtle **Ausgeblendet** distinction and individual restore actions; it does **not** permanently unhide them. When OFF, hidden entries do not count toward the displayed **5-card pagination**. Do not invent an archive/tab/folder/gallery for hidden items. Counts and page validity must update after hide/show; per-execution lifecycle groups and their existing collapsible behavior remain intact.
- **Empty-state behavior is deliberately very minimal:** with **zero total records** in a tab, a subdued line such as “Noch keine Vorlagen vorhanden” and the existing **Neue Vorlage** action (analogous execution-specific action if appropriate). With records present but **zero visible**, a subdued count e.g. **“10 von 10 Vorlagen ausgeblendet”** and **“Alle 10 Vorlagen anzeigen”** button that **turns on the same existing temporary visibility toggle**. No placeholder cards, illustrations, new onboarding, tutorials or extra navigation. When only some entries are hidden, the normal toggle may show the hidden count unobtrusively.
- Visibility persistence implementation location is **not predetermined** by UX: inspect current Schema-2 exact-field validators, template/execution Store operations, browser-local settings and future sync before choosing an additive, safe metadata boundary. Avoid casually modifying strict records or active-run persistence just to satisfy a workspace filter. This is **new scope**, not an implemented preexisting `hidden` property.

#### E. Create personal Template from any Execution — explicit copy, not mutation

- At **every lifecycle status** (PLANNED, ACTIVE READY/running/paused, SUSPENDED, COMPLETED), offer **Als Vorlage speichern** for an independent Execution. This is *not* a conversion that consumes, resets or changes the Execution. Make a **new independent Template** from a **consistent snapshot of its current planned Rundown content**: title, phase titles and positions, categories, planned durations, prepared rundown/phase notes and labeled resources. Do **not** copy live clock/progress, Attempt/Run/checkpoints, actual results, overtime, lifecycle, execution-specific **Workshop-Notizen**, or completed-reflection text. Purposefully transferring selected run notes into prepared content is a **different, already planned manual workflow**, not automatic template export.
- Open a **small explicit confirmation/name dialog** with the Execution's title prefilled as an editable **suggestion**, *without automatically selecting all text*; provide **Vorlage erstellen** to perform the authoritative create. The origin Execution stays as is. **Duplicate names are permitted** for Templates **and** Executions: no duplicate warning, forced suffix or name-based identity; IDs disambiguate. A new Template starts **visible**, even when originating Execution is hidden.
- **Active execution is not automatically forbidden.** Feasibility/safety gate: inspect existing `ACTIVE` ownership locks, bridge and Store snapshots; creation must be a safe copy with no timer interruption and no mutation to runtime or active content. If the existing guards cannot support a consistent snapshot at reasonable cost, report the real blocker and seek a scoped fallback; **never bypass locks or invent a second persistence path**.
- The current native Workspace/Planner service **does not implement a public “Execution → Template” create action** merely because it supports copying Template drafts or records. Do not declare it delivered. Make it a separately reviewed implementation slice with associated services/tests.

#### F. Agreed behavior that should not be grilled again; remaining evidence work

- Phase relocation (button, existing up/down or future drag) keeps the moved phase's **current expanded state and all local edit buffers**, all other phases' expanded/edit state, and best-effort focus and scroll. Only position and computed number change. On direct-position selection the **Verschieben** action is the only commit to the draft.
- Keep prepared information versus **execution-only Workshop-Notizen** separate, and obey the preexisting Facilitator Panel rule set. Workshop-Notizen are **never automatically copied into reusable Templates**.
- Do not reopen settled styling, note-editor height, overlay/apply/cancel/dismissal, prepared-information preview, empty phase, library sorting, or template-vs-run rules. Open practical checks instead: real desktop/mobile width and iOS/Firefox tests, 44px touch/keyboard focus, drag feasibility, real CSP/security/offline vendoring, reliable Store metadata/snapshots, conflicts and safe runtime validation. Existing test/source evidence outranks wishful implementation-complete claims.
- **Known authorized direct-GitHub documentation updates on this feature branch are not unexpected drift:** `5ab01e78`, `1b80f634`, `ed941516`, `1ecbeefa` (earlier UX decisions), `7c32830a` (`I18N-001` backlog) and the commit that adds this consolidation. On a local clone, preflight with `fetch`, compare the real remote HEAD, preserve untracked OverType spike and any review ZIP, and **safe fast-forward only where possible**. Do not halt merely because these known authorized docs are ahead locally; do stop for actual unexpected commits/conflicts/dirty tracked files. No `reset --hard`, destructive cleanup, forced push, overwrite or unapproved merge. Sol's next task must explicitly be told about the authorized documentation delta.
- **Before any implementation:** inspect current `docs/BRIEFING.md`, `SESSION_EDITOR_EVOLUTION.md`, the 2026-11-16 decision register, this backlog, existing native Workspace/Planner/Store/Runtime files and test gates. Deliver a small **IST → gap → Pareto implementation-slice proposal** with exact file/test scope; **no source edits before explicit GO**. This documentation commit grants no rollout approval.

#### G. Post-action navigation and success feedback for reset-and-save (owner decision 2026-11-19)

**Status:** Accepted future Session Editor / library navigation UX; documentation only, **not part of BUG-002** and no authorization for an immediate implementation. BUG-002's Session-action false-conflict fix is functionally accepted by the Product Owner after real Firefox private-mode NEXT → READY → START, pause/resume, reload and deliberate finish tests; keep that fix separate.

**Observed problem:** When a facilitator deliberately chooses the existing **end/reset-and-save Rundown** outcome (not Delete, Archive, Suspend or a different completion action), the app currently returns to the general landing page without a visible confirmation. This leaves the facilitator unsure whether the reset and Rundown save succeeded and where to find the Rundown next.

**Accepted target behavior:**
- After **authoritatively confirmed successful completion** of the specific *reset and save Rundown* action, navigate to the **Session Editor's execution/Rundown list**, in the relevant Session context, **not** silently to the generic home/landing page.
- Bring the affected Rundown/Execution into view or make it readily identifiable in the existing lifecycle group, respecting the actual persisted status and existing library organization.
- Display a **clearly visible but unobtrusive positive confirmation with a green checkmark** and localized, action-specific text explaining **exactly what succeeded: the Rundown was saved and reset**. Candidate German copy: **“Rundown gespeichert und zurückgesetzt.”** If useful, include the Rundown name. English equivalent required.
- The checkmark is **success feedback**, not a new saved-state flag, new lifecycle state, archive action or mandatory blocking dialog. Prefer an accessible status announcement (screen readers) that does not steal focus. Do not show success until persistence has been confirmed, and never claim that discarded timer progress was saved.
- The confirmation for other actions (**Unterbrechen**, **Archivieren**, **Löschen**, **Abschließen** without reset, etc.) must describe their **actual distinct outcomes**. Do not use a generic “Saved” message where it is inaccurate.
- Preserve the one authoritative Timer/Runtime/Store, recovery/ownership protection, current lifecycle rules and reload behavior. Determine the existing end/reset action's exact persistence and lifecycle semantics from code/contracts **before** specifying the final copy, group placement or navigation trigger. Do not change those semantics as a side effect of UX polish.
- A future implementation slice should cover desktop/mobile, DE/EN, keyboard/focus, the single-success-message lifecycle, existing filtered/hidden library entries, error/uncertain-write cases and no false success on failure.

**Out of scope here:** Any code change, new runtime state, redesign of confirmation dialogues, BUG-002 change or immediate navigation implementation. This records a Product Owner decision so it is not lost.

### EDITOR-002 — Unsaved Workshop-Notizen draft recovery („Für lange Winternächte“)

**Priority:** Someday / low — intentionally deferred. **Status:** Open idea, not approved for implementation; optional small feasibility spike only after separate approval.

**User need:** When the browser unexpectedly reloads, crashes or gets terminated on mobile while the Facilitator Panel contains **started but not yet saved** Workshop-Notizen in one or several phases or the Rundown area, it would be useful to restore those drafts without silently losing the text or disrupting the timer.

**Scope boundary:** This is **not** a mandate for autosave on typing, periodic background storage, a second recovery engine, cross-device sync, draft versioning or an additional notes library. The explicitly accepted save behavior on phase/Panel close, navigation into the Session Editor, suspend and archive remains **part of EDITOR-001**, along with safe storage and recovery of already committed note content and timer progress. Unexpected-reload recovery of **uncommitted drafts only** is deferred; do not promise it currently works.

**Optional mini-spike:** If a genuinely small and safe local approach appears plausible, a separately approved, narrowly scoped feasibility check may examine multi-phase draft ownership, conflict/staleness protection, explicit discard/reset/exit rules, browser reload/mobile PWA behavior and the interaction with authoritative timer recovery. Require a concrete low-complexity design and credible tests before proposing implementation. **If it is not clearly manageable, stop; leave this item parked for a long winter evening.** No delivery date or hidden dependency for EDITOR-001.

### UX-021 — Mobile Editor focus visibility and iOS auto-zoom

**Status:** Non-blocking Owner findings on staging v91, after Package 04 manual
acceptance (40/40 PASS including physical iPhone/IOS-001 verification).
The two bounded resource-focus/font corrections are implemented locally and
**independently accepted** (2026-12-03); focused verification passes. The Owner's
subsequent physical iPhone follow-up is complete with **explicit acceptance of
both residual issues as non-blocking UX debt**, not full resolution. Retain the
bounded corrections; phase focus remains unchanged. Further investigation or
implementation is deferred and requires separate authorization. Package 04
remains **ACCEPTED** and IOS-001 remains **closed**. These findings are **not
production release blockers**; overall production authorization is separate and
remains **NO-GO**. The prepared v92 rollout now follows
[RC-002](RC-002_PRODUCTION_DEPLOYMENT.md); its earlier blanket gate below is
explicitly superseded.

**Additional Owner finding on Staging v94 — 2026-12-21 (non-blocking, deferred):** in Chrome on
iPhone, adding a phase does not move focus into the newly added phase's title field. This is
recorded under UX-021 with the other mobile focus debt; it is not a Production blocker, is not
scheduled while the Editor Freeze applies, and needs separate authorization before any
investigation or implementation.

**Physical iPhone findings and Owner risk acceptance — 2026-12-03:**

- Adding phases or resources reveals the focused input in many, but not all,
  cases. No reliable reproduction conditions have been identified.
- Auto-zoom when editing notes remains unchanged.
- Both issues have manageable native workarounds. The Owner explicitly accepts
  their residual risk as non-blocking UX debt and retains the bounded corrections.
  Neither remaining issue is claimed resolved.

This disposition supersedes the earlier pending physical-acceptance and
phase-investigation gate wording for UX-021. It does not establish a root cause,
broader device coverage or a new deployed version. No further diagnosis,
runtime changes or regression runs accompany this documentation checkpoint.

**1. New phase/resource input visibility.** The Owner reports that adding a phase
or resource focuses the new input outside the visible viewport; it becomes visible
only after typing the first character. Inspection of the accepted v91 baseline
found different paths: [resource mutation focus](../src/js/editor-workspace.mjs) used
`focus({ preventScroll: true })` after rendering and restoring disclosures;
added-phase title focus already uses synchronous native `focus()` as required by
[IOS-001](archive/implementation/IOS-001_V90_EDITOR_KEYBOARD.md).

An isolated native Chromium probe at 390 × 844 CSS pixels shows normal additions
visible before typing (six phases, five resources). A synthetic activation of an
offscreen Add resource control proves that `preventScroll` can retain offscreen
focus; ordinary native refocus reveals
the same input. This isolates scroll suppression, **not** the exact physical
iPhone keyboard/first-character sequence. Both focus paths match accepted v90;
no new Package 04 regression is established.

**Accepted local correction:** resource creation now uses normal synchronous
native focus without scroll suppression. The existing helper accepts focus
options; resource removal explicitly retains `{ preventScroll: true }`. The target,
restored disclosures, user gesture and draft semantics are preserved. No custom
reveal loop, delayed focus or viewport logic is added.
The phase-specific cause remains unresolved and is **deferred**: do not replace
its already-native focus or add a workaround without a short actual iPhone
focus/viewport trace demonstrating the remaining obstruction.

**2. Persistent iOS auto-zoom on information fields.** The Owner reports zoom
when editing information fields that persists afterwards. At widths 320, 390 and
1280 CSS pixels with a 16px root, baseline Event Information and Phase Information
textarea fonts computed to **13.6px**; the category select was also 13.6px, while
ordinary name/title/duration/resource inputs were 16px. In [central CSS](../src/css/styles.css),
`.planner label` sets `.85rem`; the baseline Workspace textarea/control rule used
`font: inherit` without the explicit `1rem` used for inputs. The same rule existed
in accepted v90. The below-16px text is demonstrated and is a plausible iOS focus
auto-zoom trigger; Chromium cannot establish WebKit's actual scale transition or
the sole cause of persistent zoom on the reported device.

**Accepted local correction:** add `font-size: max(1rem, 16px)` after
`font: inherit` in the existing Workspace textarea/control rule, covering the
information fields and the same-sized select. This local font floor preserves
larger user font settings and manual zoom. The subsequent physical findings and
residual-risk disposition are recorded above; the font floor is not evidence
that the reported auto-zoom is resolved. No zoom reset or viewport restriction
is introduced.

**Accepted focused verification:** a disposable native Chrome 158.0.8127.88 /
Node 22.22.1 profile verifies immediate resource-label focus before typing,
including controlled offscreen activation, preserved disclosures/removal behavior,
raw text and zero authoritative writes. Computed textarea/select fonts are 16px
at 320/390/1280px in DE/EN and Light/Dark/System, with fitting 44px controls and
desktop layout. A 12px root retains the 16px floor; a 20px root is respected.
Existing Workspace and IOS-001 keyboard regressions pass, including zero JS
scroll under viewport feedback, static/sticky restoration and unchanged persisted
bytes. Versioned tests and all prior evidence are unchanged; full suites were
not rerun. The first disposable Workspace invocation omitted the established
Quick host precondition and failed its Recovery geometry check. Only that
temporary invocation was corrected; unchanged assertions then pass. The original
failed runner/log remain retained with the explanation in
[correction evidence](../.local-evidence/ux-021-correction-2026-12-03/), alongside
complete passing logs, metrics, screenshots and integrity fingerprints.

**Preserved boundaries and original physical verification plan:**
preserve native keyboard scrolling, manual pinch zoom, synchronous focus, the
IOS-001 static-while-editing/sticky-after-dismissal solution, and all draft/Save/
Recovery/data-safety behavior. No viewport architecture changes, scroll feedback
loops, JavaScript zoom resets, delayed focus or speculative workaround. Check real
iPhone repeated add/type/switch/dismiss interactions before the first keystroke,
long content and an already-open keyboard; retain focus/disclosures/raw values,
normal sticky restoration, and resource deletion behavior. Check computed fonts,
DE/EN, Light/Dark/System, 320px geometry, keyboard navigation and manual zoom.
The IOS-001 zero-programmatic-scroll feedback regression already passes locally.
This was the proposed verification scope before the Owner's physical follow-up
above; unreported variants are not inferred tested or required as a UX-021 release
gate. No further checks are authorized by the residual-debt disposition.

Compact [diagnostic evidence](../.local-evidence/package-04-mobile-findings-2026-12-03/)
contains the Owner report, unchanged-source fingerprints, raw probe, metrics and
v90/v91 source comparisons. Automated Chromium geometry is separate from the
Owner's physical acceptance. This item is distinct from the existing
[Package 08 disclosure-preservation requirement](#package-08--preserve-existing-phase-disclosure-states-acceptance-criterion),
which remains deferred and unchanged.

#### Staging v92 preparation — 2026-12-03

**Later policy supersession (2026-12-04):** the Owner explicitly replaces this
record's blanket fresh operational-confirmation gate with the permanent
[risk-based policy](RC-002_PRODUCTION_DEPLOYMENT.md). Original confirmations,
waivers, artifact hashes and verification limits below remain historical evidence;
they do not impose repeated routine backup/shutdown/mapping attestations. Actual
candidate-specific risks and unresolved Production gates still apply. The earlier
v92 artifact predates accepted Package 05 changes and was replaced by the freshly
verified cumulative release artifact. The
[v92 rollout and required documentation closure](RC-002_PRODUCTION_DEPLOYMENT.md#v92-staging-rollout-checkpoint--2026-12-04)
are completed under the later single Owner GO; Owner Staging acceptance is confirmed.
The original preparation and authorization limits below remain historical.

The Owner authorizes committing the accepted documentation and bounded product
corrections and preparing staging v92, **without push/deployment before fresh
operational confirmation**. Consolidated implementation commit
`fd193da90bbafb3613ec594aefccba9dd316983b` has parent
`9ae29c81858c930fdedf10b94532e61fa6a62780` and exactly nine files: the accepted
two product corrections plus seven existing documentation files. Accepted UX-021
product bytes match their reviewed evidence; no versioned tests changed in that
commit. All previous evidence is retained. The local-only
`/.local-evidence/` rule is added to `.git/info/exclude`; tracked ignore rules
and evidence files are untouched.

The separate v92 preparation changes thirteen source/test/development-entry files
only for coordinated shell/asset versions and corresponding version assertions.
Reversing those exact v91→v92 substitutions yields byte-identical accepted
implementation/tests, including all three browser synchronization corrections and
the DEVENV-001 fixes. The existing deterministic packager and deployment workflows
are unchanged. Staging still deploys automatically on an allowlisted `develop`
push; production remains manual-only. No push or workflow dispatch occurred.

Only version-affected verification ran under Node 22.22.1:

- `node --test --test-reporter=tap tests/packaging.test.mjs tests/editor-workspace-boundary.test.mjs tools/app-sync/gate.test.mjs`:
  **18/18 PASS**, zero failures/skips. This includes Header URL parity and package
  rejection/negative controls. All eight changed scripts pass syntax checks.
- The established packager creates and verifies **41 allowlisted files** and
  **43 exact precache URLs**. Every upload file matches current source bytes
  with the established LF normalization. Version/cache and dependency closure
  checks pass; no complete suite or accepted UX-021 browser check was rerun.
- Local artifact: `/home/noxvo/easytimer-handover/UX-021-staging-v92/`, upload tree
  `ftp/src/`, inventory outside `ftp/`. Inventory SHA-256:
  `88e25dba87baf5339c33730654497961c448e904bf623799920b7fa4392f4f1e`.
  [Preparation evidence](../.local-evidence/ux-021-staging-v92-preparation/)
  retains fingerprints, exact diffs, full raw logs and artifact verification.

Remote preflight: `develop` equals `9ae29c81858c930fdedf10b94532e61fa6a62780`;
`main` remains `81d86305a6ad84230675290c7d0ad35042d48177`. Before any push/transfer,
reconfirm remote state and obtain **fresh Owner confirmation** that participating
staging tabs/app windows including iPhone are closed; current server files and
hidden FTP deployment state are backed up; relevant browser/Recovery data are
preserved; and the isolated staging FTP account/DocumentRoot mapping is unchanged.
The v91-only disposable-data backup waiver does **not** carry forward. Follow
[RC-002](RC-002_PRODUCTION_DEPLOYMENT.md) and the existing
[operational gate](archive/implementation/IOS-001_V90_STAGING_ROLLOUT.md#fresh-preflight-and-operational-gate).
No private-backup inspection or operational readiness is claimed here.

**Subsequent documentation publication authorization (2026-12-03):** With the
physical iPhone residual-debt disposition above, the Owner authorizes finalizing,
committing and pushing the documentation to `develop`, explicitly without runtime
changes, a version bump or deployment. Remote preflight still finds `develop` at
`9ae29c8`, so publication also carries the two already accepted local ancestors:
implementation `fd193da` and v92 preparation
`ed8b2a10c73756a3e089f2be5edeacdbdcddcefa`. Use the established `[skip ci]`
commit convention to prevent the allowlisted ancestor changes from starting
staging deployment. The runtime/version bytes remain unchanged in this
documentation checkpoint. This publication authorization does not supply or
waive the fresh operational confirmations required before a later deployment.

Exact reserved v89 remains unchanged, SHA-256
`16408de58c481a04b8ef486d52106fdbcbd4f8418750c5f4ca5bd7ae59c95556`;
it was neither regenerated nor deployed. Package 04's v91 manual acceptance and
physical IOS-001 acceptance stand. At preparation, UX-021 physical acceptance and
phase-focus investigation were pending; the subsequent Owner residual-debt
disposition above supersedes that status without claiming resolution. Unrelated
historical findings, mandatory production safeguards and compatible-reader/
operational recovery requirements remain open. No main merge, Package 05 work or
production approval is implied.
The original preparation stopped locally; subsequent publication authority is
recorded above. No deployment is authorized; production remains **NO-GO**.

## Template portability and optional synchronization

### SYNC-001 — Optional Google Drive synchronization

**Development-entry status (2026-12-02):** The demonstrated DEVENV-001 Header URL initialization defect and obsolete Account test precondition are corrected and independently accepted; the complete mocked App-sync browser suite passes. See [scoped closure and remaining findings](#devenv-001--linux-development-verification-and-migration-findings). Historical real-Drive acceptance applies to its recorded baseline; current automated verification does not establish new real-account or cross-device acceptance. Existing sync production gates and priorities remain unchanged.

**Idea:** Eventually let a user access their own workshop templates across devices with Google sign-in and Google Drive storage, without creating an easyTimer-specific server or database. The earlier candidate was a small JSON document via Drive API and Google Identity Services, potentially in `appDataFolder`; the `drive.file` approach is an alternative if user-visible files become important.

**Spike first:** Verify OAuth consent/scopes, app registration/verification requirements, iOS Safari and installed-PWA sign-in flows, token expiry, offline behavior, cross-device conflicts, data recovery, realistic free-tier limitations, and long-term maintenance costs. Do **not** assume that a fully browser-only solution or permanent zero cost is guaranteed. JSON export/import must remain useful without Google sign-in.

**Status:** Immutable snapshots are the tested candidate; the rejected conditional-overwrite strategy is not a safe production basis. [SYNC-002C](archive/investigations/SYNC-002C_ISOLATED_INTEGRATION.md) is an **isolated integration PoC validated with real Google Drive**. Owner-operated Firefox tests confirmed first sync with real HTTP 409 and subsequent GET 200, divergent branches in normal/private contexts (3 snapshots, 2 heads, concurrent-content conflict), reload recovery after a simulated lost acknowledgement using GET only, preservation of newer dirty edits and a real authorization-expiry/reconnect condition. The second context was private Firefox on the same device, not another physical device. Automated/mock evidence remains separate in the report.

**SYNC-003A — Local application integration implemented and owner-validated with real Google Drive. Production NO-GO.** See [acceptance, migration boundaries and release blockers](archive/implementation/SYNC-003A_LOCAL_APPLICATION.md). The owner created and backed up a real test Rundown, published from normal Firefox, explicitly adopted it in initially empty private Firefox, edited 05:00 to 07:00, synchronized back without conflict and loaded the actual Session Timer READY at 07:00. This is same-device independent-context evidence, not physical second-device, iOS or deployment acceptance. The informal approximately three-second publication observation is not a benchmark.

**Production blockers:** replace the rejected technical migration confirmation with understandable DE/EN UX while retaining validation/readback/rollback safeguards; review safe production migration, packaging and public OAuth/privacy readiness. Actual iOS Safari/installed PWA, physical interruptions, real quota exhaustion and Opera GX rendering remain open. Future bounded identity UX should use official Google authorization, an actual account image when available and name/email in a compact account menu, with restrained header/mobile placement and a clear distinction between connected and synchronized. Evaluate `openid`, `profile`, `email` only under separate review; no additional scopes or account-data processing are approved here. Also review initial empty-library pending status and the connected-state Connect action. The initial false error is fixed; the zero-byte download remains unreproduced.

**Google account UX decision — future SYNC-001 productization, not implemented:** **Account identity at a glance. Sync details on demand.**

- Place a small, browser-inspired account icon beside the existing hamburger menu. When not signed in to easyTimer, show a neutral user silhouette; sign-in is optional, not onboarding.
- When signed in, show the familiar circular Google profile image only if available and authorized, with an unobtrusive fallback. Do not permanently display the account name or email in the header.
- Do not add status dots, badges, checkmarks, warning overlays or other sync indicators to the avatar. Account identity and synchronization status remain separate.
- Clicking opens compact account details and appropriate actions. Preserve accessible names, keyboard interaction, suitable touch targets, DE/EN, Light/Dark and responsive conventions.
- Hide the indicator entirely in timer fullscreen and mobile landscape.
- Reuse existing account information where possible. Do not request extra Google permissions solely for decoration without reviewing necessity, consent and privacy implications. Google authentication and synchronization remain optional.

This extends the existing identity-UX/productization requirement above; it does not create another ticket or authorize implementation, new scopes or account-data processing.

**SYNC-003B — functionally accepted in local development:** minimal accessible DE/EN A / B / Keep Both decisions for exactly two current snapshot heads with a unique validated common ancestor and live-versus-live Rundown conflicts. No default or automatic winner. Copies receive fresh stable IDs and collision-safe numbered names. A durable reconciliation intent retains the exact immutable ticket; local installation requires verified readback, complete discovery as the sole known head and an unchanged local revision/content. Independent changes and original snapshots remain recoverable. Stale reviews, local unpublished edits, existing tickets and unsupported ancestry/delete-versus-edit/restoration cases stop safely. Automated regressions passed. Owner-operated real Google Drive acceptance passed for A/B/Keep Both, explicit conflict-free reconciliation, live recovery and preservation of the second client's unpublished changes. Both Firefox contexts ended with the same 13:00 + 08:00 library and Synced (last checked). Final local diagnostics showed one valid head, matching base, no dirty changes and no pending tickets; they do not independently verify current remote Drive state. Production remains NO-GO. See [report and owner test](archive/implementation/SYNC-003B_CONFLICT_RESOLUTION.md). No version-history UI. Late-offline-edit-as-independent-copy remains deferred and unproven. No production approval.

The accepted transport remains append-only immutable snapshots without automatic cleanup. SYNC-002D1's replacement protocol is not adopted. DATA-001 and local-only operation remain independent.

**Approved targeted SYNC-003B correction:** fully validated conflict-free two-head proposals are now also supported through a complete readonly preview and explicit confirmation, without A/B radio choices or automatic publication. See [implementation and A-first owner acceptance](archive/implementation/SYNC-003B_CONFLICT_FREE_RECONCILIATION.md). The recovery path passed automated/synthetic verification and owner-operated real Google Drive acceptance, including recovery of the previously unsupported live state. Content-conflict decisions and pending-ticket/local-revision safeguards remain unchanged.

### SYNC-099 — Optional Snapshot Cleanup

**Priority:** Someday / Maybe / Very Low. **Status:** Deferred — no implementation planned.

Consider safe, criteria-based cleanup of obsolete Google Drive snapshots only if actual snapshot count, age, accumulated storage, API overhead or usability makes it necessary. Do not select fixed retention periods or thresholds now. Never delete snapshots merely because they are old or another file has a newer timestamp. Cleanup requires separately validated replacement, recovery and offline-device safety.

The append-only immutable snapshot architecture remains the accepted approach. SYNC-002D1's checkpoint/receipt replacement protocol was evaluated but is **not adopted**. SYNC-003A contains no cleanup code or scheduling.

## Timer and workshop execution roadmap

The following packages are **already covered in more detail** by the ET-001 decision register in [`EASYTIMER_UX_KONZEPT_v2.md`](EASYTIMER_UX_KONZEPT_v2.md). These entries are navigational reminders, **not a second specification**; check the canonical decisions before planning each epic.

Delivered Session Timer, Session Editor, recovery and navigation increments are summarized in the [changelog](../CHANGELOG.md). Historical implementation records remain under [`archive/implementation/`](archive/implementation/), including [ST-002B](archive/implementation/ST-002B_AUTOMATIC_SESSION_TIMER.md), [UX-011](archive/implementation/UX-011_SAFE_SESSION_NAVIGATION.md), [UX-014](archive/implementation/UX-014_REFRESH_SAFE_NAVIGATION.md), [UX-016](archive/implementation/UX-016_SHIFT_SUBTRACTION.md) and [UX-018](archive/implementation/UX-018_CONTEXTUAL_TIMEBOX_CONTROLS.md). UX-012 (`cfdf609`), UX-013 (`68c79cd`), REL-001A (`5503987`), REL-001B (`f3ad90c`), UX-014 (`0f48f06`) and UX-016 (`4b2de24`) are ancestors of the verified v60 production release. UX-018 shipped in v61 and UX-011 in v62. Unresolved follow-ups remain below under their own IDs.

### SW-001 — Stopwatch with Time Marks

**Priority:** Candidate / Design Review. **Status:** MVP approved by the Owner and implemented locally
on 2026-12-23 (see the record below) and accepted locally by the Owner as PWA v98 release candidate
(local commit; not pushed, not on Staging or Production). Everything beyond the
MVP scope below stays unauthorized.

**Original description:** add an optional third timer mode that counts elapsed time upward until explicitly stopped. While it is running, users can record time marks. Marks may optionally receive names, but entering or editing a name must never pause or otherwise interrupt the stopwatch.

Whether marks display absolute elapsed timestamps, intervals between marks, or both remains an open product decision. Interaction design, persistence and recovery behavior also require a separately approved design review. Preserve all existing Quick Timer and Session Timer functionality, and do not introduce this mode by changing their timing semantics.

#### SW-001 MVP — approved scope and local implementation record (2026-12-23)

**Decisions (Owner):** the MVP shows laps as the duration since the previous lap, or since Start for the
first lap, to tenths of a second. Marks are called laps; there are no names, rankings or exports.

**Behavior.** Entry points: the former disabled Home tile and a `Stopwatch` menu entry (also in the
information-page menu). The view shows elapsed time with tenths (`MM:SS.t`, `H:MM:SS.t` from one hour,
truncated), and Start / Lap, Stop, Reset.

- At zero, Stop and Reset are disabled. Running: Start becomes Lap, Stop and Reset are enabled.
  Stopped: Start (resumes the same measurement, excluding stopped time), Reset enabled, Stop disabled.
- Reset returns to zero, stops and clears all laps. Stop never creates a lap.
- Laps are shown newest first in a three-column table: **Rundennummer | Rundenzeit | Gesamtzeit** (EN: Lap number |
  Lap time | Total time), to tenths. Lap time is the duration since the previous mark (since Start for lap 1); total time
  is the stopwatch reading at the mark. Both derive from the stored cumulative lap values; the v98 storage format is
  unchanged. The table sits in a lap panel (introduced in PWA v99 on Staging, corrected and released to Production in PWA v100): on wide screens
  (>= 760 px) a fixed right-hand panel with an edge tab, modelled on the Facilitator Panel, **open by default even before
  the first lap** (empty state "Noch keine Rundenzeiten." / "No lap times yet."); on narrow screens a panel below the
  controls with a bounded height where only the list scrolls, which appears and opens with the first lap. Opening by
  itself never moves keyboard focus; after a manual collapse later laps do not reopen it. The open/collapsed preference
  lives in `sessionStorage` (`easyTimerStopwatchLaps.v1`, per tab) and also survives Reset. On wide screens an open panel
  reserves its width, so clock and controls are centred in the remaining space and do not move when laps are added; a
  collapsed panel releases the width and they are centred across the full view (the only horizontal move is the
  collapse or reopen itself).
  Export, lap names, lap deletion, Fullscreen and Nano-View remain follow-ups.
- There is no lap limit. Persisted data is
  still validated strictly on read (schema, integer timestamps, monotonic lap values). A realistic stopwatch
  session stays far below the `localStorage` quota (about 15 bytes per lap), so no cap is needed; if
  measured rendering or storage limits ever require one, that is a product decision to be raised first.
  Each lap announces itself through a polite live region; the clock is `role="timer"` with
  `aria-live="off"`, like the countdown.
- Elapsed time is derived from `Date.now()` timestamps (`baseMs` + running segment). A clock that moves
  backwards never produces negative or shrinking time and cannot invalidate stored laps.

**Continuity baseline and result.** The existing timer keeps one record per tab in `localStorage`
(`easyTimerRuntime.v1.*`) plus a tab context in `sessionStorage`. A reload in the same tab restores it
automatically; a new tab or a restarted browser or PWA offers a chooser, and a record in use elsewhere is
marked as such. The stopwatch intentionally behaves more simply: **one measurement per browser profile**
(`easyTimerStopwatch.v1`, schema version 1, validated strictly on read).

- Same-tab reload: the stopwatch view and the running or stopped measurement with its laps are restored.
- New tab, browser or PWA restart on the same profile: Home shows a short status on the tile
  (Running / Stopped); opening the stopwatch continues the measurement. Other tabs follow changes live
  through the `storage` event; every action re-reads the stored record under an exclusive Web Lock
  (`easytimer-stopwatch.v1`), so two tabs cannot overwrite each other with stale state.
- Switching browsers or profiles: `localStorage` is per origin and per browser profile, so another
  browser or profile starts at zero. The same holds for the Quick Timer and Event runs, which have no
  cross-browser synchronization either. **Gap reported, nothing added** (no sync, accounts or backend).
  A PWA window that does not share storage with the browser tab (for example iOS Home-Screen apps
  versus Safari) is the same gap; this was not testable here.
- **Write failure** (quota exceeded, storage blocked, or a write that does not read back): a rejected write
  leaves the stored record byte-identical, so every previously saved lap survives a reload. The new state
  stays visible in the current page only, and a status message says that the latest change was not
  saved and will be lost on reload; it never reports the lap as saved. The next successful write
  stores the complete state, including the changes that were pending. A record written by another tab in
  the meantime supersedes the pending state. If storage is unavailable altogether, the stopwatch works for
  the current page with the same warning.
- Unreadable stored data is shown as zero with a notice and replaced only by the next explicit action.

**Ownership and recovery rules preserved.** The stopwatch reads and writes only its own key. Entering it
reuses Home's guards: an active Event run, a pending or failed recovery, an exit in progress or a picker
operation block it. Leaving a started Quick Timer asks the existing confirmation and then discards it,
exactly as navigating to Home does today; a declined confirmation leaves the timer untouched.

**Files.** New: `src/js/stopwatch.mjs`, `src/js/stopwatch-view.mjs`, `tests/stopwatch.test.mjs`,
`tests/stopwatch-browser.mjs` (run through `tests/browser-check.mjs`, alone with
`EASYTIMER_STOPWATCH_ONLY=1`) and `tests/stopwatch-restart-browser.mjs` (full browser restart). Changed: `src/index.html`, `src/js/app.js`, `src/js/header.mjs`,
`src/js/info.js`, `src/css/styles.css`, `src/service-worker.js` (precache list),
`tools/release/package.mjs` (allowlist) and the affected tests.

**Verification (local, headless Chromium, Linux sandbox, 2026-12-23, after the final correction):** Node suite
737/737 (721 baseline plus 16 stopwatch tests, including the packaging test with 48 inventory files and
`pwaVersion` 98); `git diff --check` clean. `tests/stopwatch-browser.mjs` was run explicitly
through `EASYTIMER_STOPWATCH_ONLY=1 node tests/browser-check.mjs` (exit 0) and again as part of the full
`tests/browser-check.mjs` (exit 0, 71 PASS). It covers both entry points, tenths and lap timing, stop/resume,
reset, reload while running and stopped, a second tab of the same profile, Quick Timer ownership and the
discard confirmation, a real `QuotaExceededError` on the stopwatch key, the information-page routes, and
320 px in DE/EN. `tests/stopwatch-restart-browser.mjs` quits the whole browser and restarts it on the
same profile three times (running with laps, then stopped with laps): exit 0. Also exit 0:
`tests/pwa-upgrade-browser.mjs`, `tools/app-sync/browser-check.mjs`, `tests/artifact-offline-browser.mjs`;
`tests/release-transition-browser.mjs` 14 PASS; `tests/facilitator-nano-browser.mjs` 23 PASS, 0 FAIL,
1 WARN (the known headless Nano window size). `tests/release-upgrade-browser.mjs` (new) packages the PWA v97
source `b704871` with its own tooling, installs it, runs a Quick Timer, replaces it with the v98 candidate
on the same origin and profile (only `easytimer-shell-v98` remains, 50 precache entries byte-identical,
running timer and preferences untouched), uses the stopwatch and cold-starts offline: exit 0.
Candidate inventory: 48 files, `inventory.json` SHA-256
`3676526371da5be59221c08316f68a2c608c1df9e795ea800eff2781e14e8cfa`.
Existing tests adapted for the activated tile and the new menu entry: Home Tab order, the Stopwatch tile
assertion, the menu Tab order and the packaged file count.
**Unverified:** headed Chrome with native Document Picture-in-Picture; a physical iPhone and Safari;
an installed PWA window (including whether its storage is shared with the browser tab); a crash or kill
of the browser (the restart test quits gracefully, so unflushed writes are not covered); Staging and
Production.

#### SW-001 follow-ups (Owner, 2026-12-23) — approved for backlog recording only

None of these is authorized for implementation. Each needs its own scoped GO and must keep one
stopwatch measurement per browser profile and the existing Quick Timer, Event and recovery guards.

1. **Export after Stop.** Show an Export button while the stopwatch is stopped. Offer JSON, CSV, or both;
   the format choice stays open. The export contains the total elapsed time and the lap data, plus the
   saved lap names once naming exists. Deleted laps are omitted (see 4).
2. **Fullscreen and Nano-View.** Check each existing presentation (Fullscreen, expanded view, clock-only
   view, Presentation on phones and Nano-View) independently for stopwatch support. Add the usual entry
   button in a follow-up wherever that view can share the active stopwatch state and controls, without a
   second state or engine. Nano-View stays conditional on browser support (Document Picture-in-Picture).
3. **Lap names.** Selecting a lap opens a simple field with Save, Delete and Cancel. Save updates the name,
   Delete clears the name and Cancel discards the edit. The list shows the name and exports include it.
   Entering or editing a name must never interrupt or pause the running stopwatch.
4. **Lap deletion.** A trash button next to each lap, available while running and while stopped. Deleted
   laps are omitted from exports. The recorded durations of the remaining laps are preserved: deleting a
   lap does not merge its time into a neighbour. Lap numbering and the stored lap model (currently
   cumulative elapsed values, with durations derived) need a design decision before this is built.

**Other items outside the MVP:** rankings, cross-browser or cross-device synchronization, keyboard
shortcuts, absolute lap timestamps next to durations.

### Early manual phase advance in automatic transition mode

**Status:** Released to Staging and Production in PWA v109 on 2026-12-30
([release record](RC-002_PRODUCTION_DEPLOYMENT.md#v109-production-release--2026-12-30)). Accepted Owner requirement since 2026-12-22.

**Implementation record (2026-12-30):**

- One command path: the main control and Nano-View both call `activateNext()` in `src/js/app.js`;
  `transitionSession()` applies `NEXT` in both modes. `COMPLETE` stays manual-only.
- A running phase hands over to a running next phase. A paused or not yet started phase leaves the next one READY.
- The last automatic phase shows "Rundown ends automatically" and no Next control.
- Coinciding deadline: if reconciliation already changed the phase, `NEXT` does nothing. In addition, Next is
  ignored during the first second of an automatically running phase (not in the first phase), because the display
  can change just before a click lands. This also absorbs double-clicks.
- Phase outcomes: `recordExecutionPhaseOutcomes()` receives the previously observed run. Only phases crossed at their
  deadline since then get the planned duration; phases ended early keep their actual one.
- Compatibility: v108 and older reject a stored Event with an early-ended automatic phase (`invalidPhaseOutcomes`).
  Data is not changed, but a rollback below v109 would make the Event store unreadable until roll-forward.

**Original requirement:**

Automatic transitions are a convenience, not a restriction on facilitator
authority. When an Event is configured for automatic transitions, the
facilitator must still be able to deliberately end the current phase early and
advance to the next phase using the existing bottom-right Next Phase control.
Normal deadline-triggered automatic transitions remain enabled. An explicit
early advance must retain the selected automatic transition mode and use its
normal next-phase behavior, not switch the Event to manual mode.

Preserve a single authoritative timer, existing ownership and write guards,
actual phase outcomes, note drafts, recovery and archival semantics. Prevent
double advancement when an explicit advance coincides with expiration. Keep
the existing Nano-View Next control consistent with the main Timer's command
eligibility; no duplicate command path. Final-phase completion and other
existing lifecycle rules are not redefined by this requirement.

Owner noticed this in v95 Staging. The manual-only guard was already present
in released v94 (`src/js/app.js`, Next handler), so this is a confirmed product
behavior change rather than a demonstrated v95 regression.

### ST-004 — Hybrid countdown and unlimited Session phases

**Priority:** Later. **Status:** Future idea only; explicitly outside
EDITOR-001 and not authorized for implementation. Evaluate alongside or after
the standalone Stopwatch capability in SW-001.

A Session phase may eventually use either a fixed countdown timebox or an
explicitly selected unlimited duration. An unlimited phase measures elapsed
time in stopwatch style and is displayed with an unambiguous infinity symbol
(`∞`) plus accessible text. An unspecified duration (`-- min`) remains
incomplete and prevents Session start; it must never implicitly mean unlimited.

When the facilitator deliberately advances from an unlimited phase, retain its
elapsed time and let the following phase use its own selected timing mode. A
representative Rundown is: Welcome (15 min) → Keynote (30 min) → Open Discussion
(unlimited) → Outro (15 min).

Explore reuse of the future standalone Stopwatch capability without creating a
competing Timer engine. Preserve authoritative Session ownership, Pause/Resume,
Recovery, lifecycle semantics and compatibility with future synchronization.
Reporting and statistics implications require evaluation before any design or
implementation approval.

### ST-003 — Editing and statistics during a session

Later: edit the current and upcoming phases without stopping the running session, with protected current/completed phases, conflict-safe drafts, per-phase time saved/overrun, workshop totals, and recovery behavior. Follow ET-001 decisions 39–43, 45–48, and 53–56 instead of simplifying them silently.

**Status:** Later; depends on ST-002.

### ADHOC-002 — Minimal Ad-hoc Timer Overlay

**Priority:** Strictly after EDITOR-001, including the Facilitator Panel. **Status:** Deferred separate feature; implementation requires explicit Product Owner approval and is not part of EDITOR-001 or 0AM.

Provide a small accessible DE/EN countdown overlay above a still-visible, independently continuing Session Rundown. It is not another application mode and must never modify the Session Timer, rundown, phase transitions or Execution lifecycle. Reuse existing timer calculations with one separate ephemeral timer starting at `00:00`, `+1 min` and `+5 min` adjustments, and appropriate Start/Pause/Resume controls. At completion it remains at `00:00` until an explicit **Stop & Close** action. Stop & Close—and Escape if supported—requires confirmation before discarding and closing; there is no separate close button. Do not persist or recover this temporary timer after reload or crash, and add a brief FAQ explanation only when the feature is implemented.

### QT-002 — Optional Quick Timer refinements

Possible **manual duration entry** beyond the delivered additive/subtractive controls. Keep any extra control contextual and subordinate to the large clock. Do not regress the current deadline/timebox/overtime semantics or reintroduce a cluttered default editor.

**Status:** Later; exact UI and scope still open.

### REL-001 — Durable runtime restoration

REL-001A and REL-001B provide durable Quick Timer and Session Timer recovery and are deployed as part of the verified v60 production baseline. Running, paused, READY, overtime, phase progression, ownership refusal and explicit recovery selection are covered by the implementation records and regressions.

**Status:** Core Quick and Session recovery is complete and deployed. Remaining work is limited to separately approved hardening: real-device iOS/installed-PWA and screen-reader acceptance, the deferred four-hour recovery notification/dialog policy, and UX-017 candidate cleanup. Do not replay missed visual/audio events or silently discard meaningful Runs.

### UX-017 — Recovery Candidate Management

**Status:** Future UX refinement; backlog only, no implementation authorized.

**Owner observation:** Repeated local testing accumulates old Quick Timer and Session Timer recovery candidates. Provide a safe, understandable future way to manage or explicitly discard obsolete recoverable timers.

**Requirements for later design:** Never silently delete meaningful recoverable Runs. Respect active ownership and Web Locks; never discard a timer owned by another live tab. Distinguish active, recoverable, completed and deliberately discarded Runs. Define retention, cleanup criteria, confirmation and recovery consequences with the product owner before implementation. Do not choose automatic deletion, age thresholds or a storage migration now. Keep local runtime management separate from Google Drive snapshot cleanup (SYNC-099), Rundown definitions and account UX. Preserve normal recovery and its durable unresolved-choice safeguards.

### UX-020 — Startup & Timer Recovery UX

**Status:** Deferred; design and implementation require separate approval.
This item is not a Package 04 acceptance blocker.

- Evaluate the actual startup recovery triggers and avoid unnecessary interruptions.
- Prefer normal Home entry whenever no recovery decision is required.
- Redesign remaining recovery interactions with clear, user-oriented wording,
  meaningful timer information and consistent visual presentation.
- Preserve existing recovery and data-safety semantics.

**Owner functional requirement:** Unstarted Quick Timers must not be persisted
as recoverable timer instances, regardless of their configured duration. This is
a functional requirement, not merely a presentation improvement.

**Owner observation (staging v91):** Eleven unstarted Quick Timers with a duration
of `00:00` were offered for recovery.

**Required investigation and safe handling:** Investigate persistence triggers
and recovery eligibility. Existing obsolete entries must no longer clutter the
recovery selection. Define safe handling of legacy entries without compromising
valid recovery data. Investigation, design and implementation remain deferred;
no runtime or stored-data changes are authorized by this backlog entry.

Keep this work distinct from [UX-017 candidate management](#ux-017--recovery-candidate-management)
and the remaining [REL-001 hardening](#rel-001--durable-runtime-restoration).

### SIGNAL-001 — Visual and audible event signals

Independent visual/audio preferences, with audio off by default, event-specific controls (Quick expiry, ad-hoc, phase transitions, workshop completion), and browser-local persistence. Always keep a textual status. Respect platform audio restrictions.

**Status:** Released in PWA v111 on 2026-12-31 ([release record](RC-002_PRODUCTION_DEPLOYMENT.md#v111-production-release--2026-12-31)). The Owner approved the preview with both signals **off by default** and expects to fine-tune the frame and the settings after trying them.

- `src/js/signals.mjs` compares the timer before and after a tick. Only a time that runs out by itself gives a signal; any timer action ends a running one. The last phase counts as the end of the Event, so there is one signal, not two.
- Blue means it goes on (automatic phase change), red means the time is up. The text status never depends on the signals.
- The sounds are synthesised in the browser. After a reload the browser needs one click, which the timer view asks for.
- Nano-View and the Audience View show the frame too. Only the main window plays the sound.
- **Open:** listen to the sounds on real devices; ad-hoc signals are not part of this version. A tab that the browser slows down in the background can miss a signal (more than 3 seconds late).

## Presentation and remote control

### NANO-001 — Nano-View – Always-on-Top Timer View

**Priority:** Next feature immediately after EDITOR-001, including the Facilitator Panel, is fully completed, accepted and released to production; before SW-001. **Status:** Accepted product direction only; implementation requires separate explicit Product Owner approval and must not interrupt EDITOR-001.

> **Implementation status (2026-12-22, PWA v95 Staging candidate; native DPiP verified in headed Chrome, Owner acceptance pending):**
> implemented together with the Facilitator Panel under the combined Owner authorization, in
> `src/js/nano-view.mjs` plus the App binding.
>
> - **Affordance:** shown only where `documentPictureInPicture.requestWindow` exists in a secure
>   context, and not on smartphones. There is no simulated fallback.
> - **Display:** the Nano window renders the main view's already-derived time, status/overtime,
>   context and control labels. It holds no clock, deadline, persistence or lifecycle. Its own interval
>   only re-derives the display from the authoritative deadline, so it stays current while the main
>   tab is in the background.
> - **Controls:** primary (Start/Pause/Resume, or New run for Quick) and Next for Event phases (automatic Events: since v109).
>   Each command carries a token of the rendered state. It runs the main handler only if mode, Run,
>   Event, navigation revision, primary action and phase are unchanged and the main control is
>   enabled. Controls are hidden while the Editor or a main dialog is open.
> - **Lifecycle:** opening or closing the window never changes the timer.
>
> Native DPiP behavior was not verified in the development sandbox because no browser can start
> there. An Owner-run headed procedure is in `tests/facilitator-nano-browser.mjs`.

Provide a compact, primarily desktop-oriented secondary view of the currently active Quick Timer or Session Timer. Where supported, open it in a small floating, always-on-top browser window using the native Document Picture-in-Picture API so facilitators can keep essential timing information visible while working in presentations, Miro, browsers or other desktop applications. Show the time, minimal relevant context and only essential timer controls. Keep the UI lightweight, accessible and consistent with the existing DE/EN and theme conventions.

The Nano-View is strictly a view and controller of the existing authoritative timer: do not add another timer instance, timer engine, lifecycle, persistence or recovery architecture. Closing or hiding it must not stop, pause, reset or otherwise alter the timer. Unsupported browsers retain normal EasyTimer functionality. Do not require external utilities, administrator rights, PowerToys or installed desktop applications. Reliable visibility over another application's exclusive fullscreen presentation is desirable but not a release requirement, and precise programmatic window placement is not required. Verify actual browser support and behavior during the later technical design and acceptance phase; do not promise universal compatibility.

This item is distinct from PRES-001's same-device Moderator/Audience dual-window concept, VIS-001's alternative timer renderings and SW-001's separate elapsed-time mode. Detailed interaction design and implementation remain separately reviewable.

### PRES-001 — Moderator View & Audience View (same device)

**Use case:** An extended-desktop laptop controls a workshop while a projector, second display, or speaker-facing monitor shows an optimized, control-free clock.

- **Moderator View:** Full timer controls, adjustments, phase navigation, menus, and relevant planning/session context.
- **Audience View:** Large timer and overtime with just the relevant current/next phase and workshop progress information when useful. **No controls or hamburger.**
- A speaker-facing screen uses the **same Audience View**; no extra “Speaker View” mode.
- Two **simultaneous views of one running timer**, not two timers or separate timing engines.
- Open a second browser window on the **same device**. Explore lightweight same-origin synchronization (for example, `BroadcastChannel`) while keeping exactly one authoritative running state. Define how the display behaves on controller refresh/close, reconnect, tab suspension, and window movement to a projector.
- Optional show/hide display fields may be considered later; do not create unnecessary new presentation modes.

**Status:** First version of the Audience View released in PWA v111 on 2026-12-31 ([release record](RC-002_PRODUCTION_DEPLOYMENT.md#v111-production-release--2026-12-31)). No backend or remote-device support is part of this item. This is conceptually distinct from today's responsive Standard/Presentation layouts.

- `src/audience.html` with `src/js/audience.js` derives the picture from the last state it received. It stores nothing, requests no timer locks and sends no commands. `src/js/audience-view.mjs` is the app side; both use one `BroadcastChannel`.
- Only display fields are sent (names, phase titles, durations, clock state). Information, notes and resources stay in the app.
- One tab owns the window. A reload reconnects by itself; another tab takes over only after an explicit click, or when the owner is gone, its own timer is started and it is visible.
- **Owner decisions:** the projector keeps running when the laptop window closes; it follows the laptop's look; a finished Event ends calmly.
- **Open:** Owner test with a real projector, Firefox and Safari.

**Partly covered by Nano-View (Owner observation, 2026-12-30):** easyTimer runs in fullscreen on the projector while Nano-View stays on the laptop screen. Start, Pause, Resume and Next Phase work from there with one authoritative timer. This is an interim solution and does not replace the later audience, speaker and moderator views.

- **"+1 min" in Nano-View:** released in v111 (2026-12-31), for started Quick Timers. It uses the same adjustment as the main control. Events keep their planned phases, so they do not offer it.
- **Still missing in Nano-View:** Stop and other time changes.
- **Limit:** Nano-View needs Document Picture-in-Picture on a computer, for example in Chrome or Edge.

### REMOTE-001 — Cross-device control (separate architecture spike)

**Use case:** Control a timer from a smartphone or another computer while a separate device drives the visible display.

**Unresolved:** Discovery/pairing, ownership, authentication or access protection, networking and connectivity, synchronization and conflict handling, wake/refresh/reconnection, offline behavior, privacy, operational costs, and whether a genuinely serverless/no-cost solution would meet the requirements.

**Status:** Someday / Spike. Do **not** fold into PRES-001 or select infrastructure prematurely.

### LIVE-001 — Shared Live Timer & Remote Control

**Priority:** Low / Someday-Maybe; behind current UX, synchronization productization and production-release priorities. **Status:** Future backlog only; no provider choice, implementation design or PoC authorized.

**Goal:** Allow a live easyTimer session to be viewed and controlled across devices and independent user accounts, for example a desktop presentation with smartphone remote control. Coordinate future scoping with REMOTE-001; PRES-001 remains the separate same-device audience-view concept.

**Future requirements and evaluation criteria:**

- Shared live mode is optional; local-first behavior remains the default.
- Session transitions and timestamps are server-authoritative; clients render countdowns locally.
- Support cross-device and cross-account participation, preferably without mandatory Google sign-in.
- Join through QR codes or links, with separate viewing and control permissions.
- Handle concurrent commands, reconnection and offline behavior safely.
- Preserve existing Quick/Session Timer semantics, including overtime and phases.
- Keep shared live-session state separate from Google Drive Rundown backup/synchronization.
- Zero additional operating cost is a hard design constraint.
- Before choosing infrastructure, compare Cloudflare Durable Objects, Firebase Realtime Database and existing All-inkl PHP/MariaDB hosting. Evaluate free-tier ceilings, security, operational reliability and maintenance burden; do not assume any candidate meets the constraints without verification.
- Normal offline/local timer usage must have no mandatory backend dependency.

No infrastructure is selected and no implementation or experiment starts with this entry.

## Appearance and customization

### UI-DNA-001 — Shared Visual & Verbal Identity

**Priority:** Later / Design Review — EasyTimer harmonization is unscheduled.
**Status:** Future shared design direction only; no implementation is authorized.
Following concept review, implementation requires separate explicit Product
Owner approval.

**Goal:** Consolidate the existing design languages of EasyTimer, NoxPoll and
Planning Poker rather than redesigning them from scratch. Facilitator Toolbox
is an internal umbrella concept, not a public-facing brand. The products retain
their independent brands, domains, functionality, architecture and deployment.
Prefer a lightweight, versioned design reference, mockups and shared
design-token conventions over shared runtime or framework dependencies.

**Visual direction:** Harmonize headers, logo placement and proportions,
navigation, menus, footers, landing-page composition, typography, spacing,
content widths, icons, buttons, forms, dialogs, focus states and
Light/Dark/System conventions. Establish compatible neutral palettes and
semantic colors while retaining each product's logo and accent: EasyTimer's
navy/blue and NoxPoll's complementary green/pastel-green identities remain;
Planning Poker's accent palette is undecided. Consistency does not require
identical layouts or workflows. Preserve responsive behavior, accessibility,
product-specific interaction requirements and DE/EN semantic parity.

**Verbal direction:** Develop a recognizable voice for headlines, claims,
onboarding, empty states, FAQs, About pages and other informational content:
charming, slightly nerdy, occasionally humorous, approachable and professional.
Consequential actions, errors, and privacy and security communication must
remain clear and unambiguous in both languages.

**Sequencing and gates:**
- Shared conceptual work may begin after NoxPoll MVP-001, including mandatory
  release blockers, is complete and accepted; it may proceed while EasyTimer
  completes its existing approved work. NoxPoll is the preferred first
  implementation pilot, with high post-MVP priority before major functional
  expansion.
- EasyTimer is the preferred aesthetic reference. Its harmonization must wait
  for EDITOR-001, including the Facilitator Panel, to be completed, accepted and
  production-released, and must use the shared direction validated through
  NoxPoll. Preserve the approved Editor UX and
  [Home and terminology decisions](EDITOR-001_TERMINOLOGY_AND_HOME_2026-11-24.md),
  including the existing theme identity and semantic signal colors in the
  [responsive Editor decisions](EDITOR-001_UX-002_MOBILE_DESIGN_2026-11-24.md).
  NANO-001 remains the next feature after EDITOR-001 and before SW-001; this
  entry must not displace that commitment. UI-DNA-001's exact EasyTimer slot
  remains a Product Owner scheduling decision.
- Planning Poker has no immediate redesign; defer broad visual modernization
  until the shared direction is validated through NoxPoll. Necessary
  maintenance and bug fixes remain unaffected.

**Non-goals:** No public umbrella branding or mandatory cross-promotion; no
shared runtime dependencies, centralized live stylesheet, common frontend
framework or coupled release pipeline; no product rename or logo redesign
requirement; no new functionality, architecture changes or unrelated refactoring.
Previously approved product decisions remain intact. Report any concrete
conflict to the Product Owner rather than silently overriding it.

### UX-019 — Subtle Start/Resume and Stop Button Accents

**Priority:** High — small, high-impact UX improvement. **Status:** Released to staging and production in PWA v64 at commit `81882746101db90a426397d92a761c9f8b13512f`; verified production workflow run [`41236581208`](https://github.com/nox-vobiscum/easytimer/actions/runs/41236581208).

Improve action recognition and visual hierarchy, particularly on mobile where the primary Start action can have approximately the same prominence as Timebox and runtime-adjustment controls. Apply a subtle sage-green accent only to actions whose actual current function is to start or resume/continue a countdown in Quick Timer or Session Timer. Apply a restrained muted coral-red accent only to Stop, preferring a tinted surface and/or border over a strong alarm-red fill. Preserve all existing labels, icons, confirmation behavior, keyboard focus and touch targets.

Keep Pause, Reset, duration presets, runtime adjustments, Save, navigation and unrelated primary buttons unchanged; the established blue primary-action treatment remains everywhere else. Scope future styling by actual button action/state rather than one fixed text label. Define appropriate separate Light and Dark values, let System follow the established theme behavior, and preserve the existing blue focus indicators. Verify text and UI contrast and never rely on color alone to convey purpose.

This is a color-treatment-only increment: no button dimension or layout changes, new controls or settings, timer/Session behavior changes, overtime-color changes, global palette redesign, global primary-button recoloring or new dependencies. Before implementation, inspect actual Start, Resume/Continue and Stop rendering in both timer modes, identify the smallest scoped CSS change, evaluate Light/Dark/System on mobile and desktop, and present a focused visual comparison for owner acceptance. Implementation requires separate authorization.

### VIS-001 — Alternative Timer Visualizations

**Status:** The Product Owner accepted the disc view on 2026-12-30. It was released in PWA v110 on the same day ([release record](RC-002_PRODUCTION_DEPLOYMENT.md#v110-production-release--2026-12-30)).

**Hourglass:** Someday / Maybe (Owner, 2026-12-30). Clock state, preference and Nano-View wiring of the disc can be reused, and the concept preview already has a drawing. Still needed: a choice of three views instead of a two-way button, a layout for the tall narrow shape, overtime and pause states, FAQ texts and checks in all layouts.

**Implementation record (2026-12-30):**

- `src/js/disc-view.mjs` derives the drawing from the existing clock and `timeBudget()`. It holds no clock, deadline, persistence or lifecycle, and adds no dependency.
- Full circle = whole timebox (v110 and v111; replaced by the hour scale in v112, see below); remaining time shrinks clockwise. After zero, overtime grows clockwise from the top and stays full once it equals the timebox. An empty timebox shows an empty disc.
- Overtime is a hint, not an alarm (Owner decision): thin, pale stripes and a fine edge.
- The digits stay beside the disc and carry the accessible time; the disc is hidden from assistive technology.
- One button left of Nano-View switches between digits and disc, also for an open Nano-View. Digits remain the default. The preference is `easyTimerTimeView` in `localStorage`.
- With reduced motion the disc moves once per second, in step with the readout.
- Checks: `node --test tests/disc-view.test.mjs` and `node tests/disc-view-browser.mjs`. The browser check uses an iframe in place of the native Nano window.

**Hour scale (2027-01-02, released in PWA v112, [release record](RC-002_PRODUCTION_DEPLOYMENT.md#v112-production-release--2027-01-02)):**

- Owner decisions: one turn is always 60 minutes. A menu choice between 60 minutes and the set time was built and taken out again before release; it may come later. Further hours are rings, and the disc grows whenever an hour is over. Three hours are the intended maximum, because the Owner expects phases beyond 1.5 to 3 hours only in rare cases; above them a ring half as wide counts down the rest on its own scale.
- The surplus ring is blue-grey because its scale differs from the red hour rings. Its share is (remaining − 3 h) / (total − 3 h).
- The growth takes 0.9 seconds and runs in reverse when added time brings a ring back. It is skipped on the first picture and with reduced motion.
- There is no preference. `discState()` still supports the timebox scale and its unit tests, but the app always passes `hourScale: true`.
- Discs below 180 px leave out the edge numbers. Nano-View has no numbers. A note with the surplus time ("+21 h") was built and dropped before release as confusing (Owner decision); the FAQ explains the ring.
- Checks: the two disc suites above and `node tests/signals-audience-browser.mjs`.

**Rejected on the way to the hour scale (Owner, 2027-01-02).** The common reason: they need more explanation than they are worth.

- **Agenda pie** (the whole Event as one pie with a slice per phase): a plan rather than a timer. Short phases hardly move (15 minutes in four hours are a sixteenth of the circle), names do not fit with many phases, and coloured slices take the meaning "running out" away from red.
- **Phase ring** (thin ring for the whole Event around the disc of the current phase): overlaps with the phase bar of the Audience View. Together with hour rings it would put two scales into one picture.
- **Total time outside, current hour inside:** the inner disc runs empty and jumps back to full on every hour, which looks like "time is up".
- **Spare hours as small discs** below the disc: the same jump.
- **Hour rings with a disc that stays small:** the last hour would not look like the familiar timer.
- **Automatic switch to the hour scale only above 60 minutes:** a full disc would mean something different from timer to timer.

**Original requirement:**

Keep the existing digital countdown as the default. Explore two optional presentations of the same authoritative timer: a moderation-clock view with a red circular remaining-time segment that shrinks as time elapses, and a simplified hourglass view.

These are visualizations, not independent timers. They must reuse the current timer state, transitions, persistence and recovery rather than introducing another timing engine or duplicate state. Detailed visual design and the representation of zero and overtime remain open product decisions. Evaluate a lightweight CSS/SVG implementation without new dependencies before approving implementation.

### UX-015 — Timer View Typography & Information Hierarchy

**Priority:** Later — visual polishing, not part of UX-013. **Status:** UX-015A lower Session Timer information area and UX-015B upper Session hierarchy were released in PWA v66 at commit `33635ea44939187cc4e7be834fad0eb70fb4f6a1`; verified production workflow run [`41317875158`](https://github.com/nox-vobiscum/easytimer/actions/runs/41317875158). The borderless Next Phase control is included. Quick Timer typography and the compact-landscape menu observation remain open. CUSTOM-001 remains separate optional user customization.

**Goal:** Extend UX-013's restrained RBS-inspired utility-label language to Quick Timer and Session Timer, improving information hierarchy and consistency without unnecessary UI elements. The large countdown remains the undisputed visual focus.

**Session Timer — upper information area:** Review workshop name, current phase name and phase progress together. Treat the workshop name as secondary context, the current phase name as the principal contextual heading, and progress such as “Phase 1 von 3” as a subtle uppercase utility label. Avoid three equally weighted elements stacked above the countdown.

**Session Timer — lower information area (specific owner direction):** The two areas immediately above the existing workshop progress bar use the same intentional two-line pattern:

| Area | First line: subtle utility label, visually uppercase | Second line: more prominent actual value/title |
| --- | --- | --- |
| Left: workshop remaining time | DE: WORKSHOP-RESTZEIT; EN: WORKSHOP REMAINING | Remaining time, e.g. `20:00` |
| Right: upcoming phase | DE: NÄCHSTE PHASE; EN: NEXT PHASE | Upcoming phase title, e.g. `Discussion` |

Use localized mixed-case semantic text with uppercase applied through CSS, reusing the same small, semibold, subtly letter-spaced utility style from UX-013. Clearly distinguish labels from values. Align both areas cleanly above the progress bar with balanced spacing rather than rigid column symmetry; keep them compact and unobtrusive. Preserve existing next-phase navigation and its arrow, including the existing state/mode-specific behavior. Handle long phase titles, unavailable next phases and narrow screens gracefully. No extra boxes, cards, borders or decoration. Do not change the meaning or calculation of remaining time, overtime or progress.

**Quick Timer:** Explore consistent treatment for Countdown, duration selection and duration extension controls wherever it improves clarity. Avoid additional headings without a useful informational purpose.

**Design and acceptance boundaries:** Reuse existing fonts, theme colors and design tokens; avoid excessive uppercase, new dependencies or a broad design-system refactor. Support DE/EN, Light/Dark, desktop, mobile, fullscreen and mobile landscape. Preserve the deliberately minimal fullscreen/landscape layouts. This is visual polish only: no timer calculations, workshop progress, overtime behavior, phase transitions, navigation or persistence changes. Implementation and visual acceptance require separate owner approval.

**Additional owner observation — small-landscape menu overlap (future visual refinement only):** During local Google Account Header acceptance at 667 x 375 CSS pixels, the hamburger menu overlapped the underlying recovery selection and partially obscured the timer. The owner accepted account access and the scrollable panel as functionally sufficient; this was not a reported functional failure. Review compact menu placement and recovery/timer visibility in a separately approved visual pass, preserving accessible actions, scrolling, focus, recovery decisions and timer behavior. No implementation is authorized here; this observation is outside the Google Account Header checkpoint.

### CUSTOM-001 — Lightweight, optional presentation customization

Consider user-configurable colors, progress-bar treatment/visibility, information density, and perhaps limited layout options **after** the essential timer and session behavior stabilizes. Avoid a sprawling settings screen or aesthetic customization for its own sake. Keep Light/Dark/System and DE/EN behavior consistent.

**Status:** Someday, low priority.

UX-008 endgame highlighting is implemented locally and always enabled in both timer modes; it is not a pending customization item. A simple global ON/OFF preference remains an optional later refinement. Threshold percentages/tables, custom warning durations, endgame color pickers, flashing and additional warning levels are not planned as part of UX-008. See the [canonical UX-008 record](EASYTIMER_UX_KONZEPT_v2.md#ux-008--shared-timebox-endgame-highlight-approved-implemented-locally).


### I18N-001 — On-demand translation of a Rundown

**Priority:** Later / Future idea. **Status:** Parked at Product Owner request, not approved for implementation.

**User need:** A facilitator regularly switches the easyTimer UI between German and English for different teams, and wants a deliberate **Translate / Übersetzen** action to prepare an existing user-authored template or planned execution in the other language, rather than manually translating every title and note.

**Potential scope:** Rundown title, phase titles, prepared rundown-wide and phase notes, and other authored descriptive text as appropriate; resource URLs remain unchanged, and display labels need deliberate treatment. Target languages initially DE/EN. Avoid translating runtime state, IDs, timestamps, durations, categories or captured workshop notes implicitly. Preserve phase identity and the original text unless the user explicitly approves replacing it; favor preview/copy, safe confirmation and offline/free-first feasibility.

**Boundary:** Changing the interface language must **never automatically translate or mutate an existing personal template/execution**. The protected built-in retrospective may display bundled DE/EN content dynamically under the separate EDITOR-001 Pareto constraint. Any translation engine, privacy implications, offline operation, cost and preview UX require a separate future review; do not assume a third-party translation API or subscription.

## Reliability and browser compatibility

**Accepted mobile UX debt:** [UX-021](#ux-021--mobile-editor-focus-visibility-and-ios-auto-zoom)
owns the physical iPhone residual findings and explicit Owner risk acceptance.
They are non-blocking, including for production release; overall production
authorization and unrelated safeguards remain separate. Keep the canonical
description there rather than creating duplicate debt items.

### BUG-002 — Session next-phase transition enters recovery lockout (owner report 2026-11-18)

**Implementation update (2026-11-19):** Root cause confirmed and the narrowly
approved App-side fix is implemented in unreleased PWA v79; automated regression
and manual Firefox acceptance remain required before release readiness. The
authoritative Store successfully committed ordinary native Session actions
without changing their Runtime binding revision, as designed. The App then
treated the changed Runtime payload under that stable binding as an arbitrary
conflict and blocked local controls while leaving the confirmed target in
storage.

The App now captures the exact source and action options, reconstructs the target
with the existing authoritative Store transformation, and permits local Runtime
installation only when the returned confirmed record is byte-for-byte equal to
that target. Arbitrary, stale, foreign and unconfirmed records retain the
ordinary strict installer; local installation failure remains blocking and never
retries the write. No Runtime Bridge, Store, ownership, Recovery, lifecycle or
timer-engine contract changed.

**Priority:** High. **Status:** Fix implemented locally under the separately
approved BUG-002 scope; independent review and real Firefox acceptance remain
open. Runtime, Recovery, Store, ownership and clock semantics are unchanged.

**Observed steps (Firefox screenshot; exact origin/build beyond current testing context to verify):**

1. Start a Session using the currently tested native Editor/Session flow; example rundown: “Retrospektive Testdingens”, seven phases, first phase “Erste Phase”.
2. Let the timer run in phase 1, then activate the existing **Next Phase** arrow/button in the bottom-right of the Session Timer.
3. The UI displays a prominent **“Timer recovery”** banner: **“This session can no longer be changed safely. Reload to retry; stored data was not overwritten.”** At the same time, the timer remains visually rendered with phase **“Erste Phase”**, **“PHASE 1 OF 7”**, countdown **09:48** and status **“Running”** in the captured screenshot; Pause/Stop Workshop appear unavailable/disabled. Exact internal timer advancement and authoritative stored state are **unknown** from the screenshot alone.

**Additional Product Owner observations (same test sequence, 2026-11-18):**

- **On the initial lockout:** **Pause**, **Stop Workshop** and **Next Phase** cannot be clicked/activated. The main **menu** and **fullsize/fullscreen view control** still respond. Thus the UI is not globally frozen; session-changing commands specifically become unavailable. Distinguish genuine disabled state from an overlay intercepting pointer events during investigation.
- **After browser reload:** The session is displayed again in the first phase in **READY**. The session controls appear enabled/available again.
- **After clicking Start from that reloaded READY state:** The **same “Timer recovery / This session can no longer be changed safely...” error reappears**, and **the timer does not start/count down this time**. The resulting blocker is therefore **not limited to the Next Phase handler**; it also manifests on a subsequent Start attempt after reload. Exact restored/persisted run identity, timer state, revision, ownership and lock status are still unknown.
- These are **observations**, not proof of a particular defective lock, storage revision, runtime-state transition or recovery implementation. Preserve any meaningful recoverable state; do not bypass safety checks.

**Diagnostic addition:** Reproduce and compare both paths separately: **running phase 1 → Next Phase → lockout** and **reload → READY → Start → lockout/no countdown**. Inspect whether session controls are truly disabled due to protective read-only state; why menu and fullscreen remain functional; what persisted state was restored as READY; and whether any common guarded write/ownership/revision path fails on both Next Phase and Start. Record state transitions and concrete error codes without guessing.

**Expected:** The Next Phase command should either safely advance exactly one phase and continue ordinary timekeeping/persistence, or present a precise recoverable state without an unjustified lockout; never silently overwrite newer or conflicting state. Do not weaken recovery/lock protections to hide this symptom.

**Investigation plan (first, separate narrow diagnostic slice, no speculative fix):** Capture exact reproduction and environment (local v77 production build versus deployment; normal/private tab; single vs multiple tab; previous recovery candidates; local/remote revisions, ownership); browser console/error and relevant safe diagnostic logs; native phase-transition orchestration, active Runtime Bridge, Store writer, lock/revision checks and read-only reconciliation. Compare expected transition and persisted runtime snapshot; test first phase-to-second, later transitions, manual/automatic mode, reload/recovery and cross-tab conflicts without corrupting meaningful runs. Determine whether lockout is a legitimate detected conflict or an actual false conflict/regression. Report concrete causal codepath and smallest safe fix with focused regression tests **before** code changes; seek explicit GO. Avoid requesting user to clear localStorage, reset recovery, delete sessions or bypass safeguards before preserving the state.

**Scope:** This is distinct from resolved `BUG-001` (fullscreen Stop), future `UX-017` recovery-candidate management, `REL-001` recovery hardening and the UX-001 compact-phase-row work. **Do not silently bundle the runtime diagnostic/fix into frontend Slice 2.** Preserve the error screenshot/evidence in review notes; screenshot is not committed here. Real manual Firefox acceptance required after any eventual fix.

### BUG-001 — Fullscreen-safe Workshop Stop confirmation

**Status:** Released to staging and production in PWA v67 at commit
`72b2d28435ebb6b6e77739c454add57a49eee0f7`; verified production workflow run
[`41323065346`](https://github.com/nox-vobiscum/easytimer/actions/runs/41323065346).
An unreleased follow-up guard is implemented locally so that dialog Escape does
not also invoke the global fullscreen or expanded-view exit.

Firefox can hide a browser-native `window.confirm()` prompt behind its fullscreen
surface, leaving Workshop Stop visibly blocked until fullscreen is exited. The
regular Session Workshop Stop action now uses one localized document-modal
confirmation in normal and fullscreen presentation. Cancel and Escape preserve
the active Session, deadline and fullscreen; confirmation retains the existing
`STOP_WORKSHOP` reset semantics and restores sensible keyboard focus.
`Stop overtime` remains unchanged because it is not part of the reported defect.

## Documentation maintenance

### About and FAQ — user-facing copy refresh

**Status:** Accepted Owner backlog requirement (2026-12-22), important;
implementation separately scheduled. No change to v95 is authorized here.

Review and rewrite the public About and FAQ pages in both German and English
against the actually released product and its documented limitations. Use an
available human-centered writing/plain-language/UX-copy skill, with particular
attention to natural human expression, reading comprehension and the questions
real facilitators have. Avoid technical or internal jargon, AI boilerplate,
marketing filler and literal translations; use concise, idiomatic, approachable
language, clear headings, useful examples where needed and consistent terminology.

Audit content for outdated claims and missing explanations (including the
released Facilitator Panel, Nano-View and Import/Export). Distinguish available
features, browser-dependent behavior and deferred functionality; never imply
cross-device synchronization or unsupported capabilities. Keep DE/EN meaning
aligned while writing naturally in each language. Coordinate voice with
[UI-DNA-001](#ui-dna-001--shared-visual--verbal-identity), without requiring a
visual redesign or changes to timer behavior. Review the rendered pages for
readability, accessibility, mobile layout and offline availability. Owner
reviews the resulting copy before its release.

### DEVENV-001 — Linux development verification and migration findings

**Status / priority (2026-12-02):** Independently accepted bounded correction;
close only the demonstrated development-entry Header URL/duplicate-mount defect
and obsolete Account browser precondition. The development entry now imports
Header v90, matching the canonical App's resolved module URL including its query;
the existing gate tests include a URL-parity guard. The Account test explicitly
enters Quick Timer from Home after Library Back and awaits independent Timer/
visible fullscreen-control readiness. Home remains excluded from presentation;
native Fullscreen and all semantic assertions are preserved. No production
application change or sync productization is included. All unrelated environment,
documentation, migration, sync and production follow-up below remains open and
unscheduled. Preserve EDITOR-001, B2, Facilitator Panel and NANO-001 priorities.
Detailed verification and retained diagnostics are owned by the existing
[Package 04 acceptance record](archive/implementation/EDITOR-001_PACKAGE_04_SLICE_04_2.md#integrated-verification-and-independent-acceptance--2026-12-02).

The following 2026-11-27 diagnosis is retained as historical evidence; its Header
URLs describe that baseline. Package 04 reproduced the same cause with App
Header v90 before the bounded correction. Scoped closure does not resolve the
other findings below or confer production readiness.

**Evidence baseline:** `develop`, HEAD `81bb33d2c39c9df214b0e9beae69aa28a730c21c`, Ubuntu 26.04.1 LTS / WSL2 x86_64. 3.1B found no usable native Node/npm/browser on the inspected PATH. After environment preparation, 3.1E confirmed native Node 22.22.1 (`/usr/bin/node`), npm 9.2.0 (`/usr/share/nodejs/npm/bin/npm-cli.js`) and Chrome 158.0.8127.88 (`/usr/bin/google-chrome`, native binary `/opt/google/chrome/chrome`). All 598 Node tests across 37 tracked files passed, with zero failures/skips; full application/PWA browser regression, offline cold start/negative control, packaging verification and normal local HTTP startup passed. The isolated sync-browser regression failed. Investigation left the repository unchanged and removed its own temporary artifacts/processes; no security controls were disabled.

**Confirmed application defect — development entry only:** [entry.mjs](../tools/app-sync/entry.mjs) imports and mounts `header.mjs?v=59`, then imports `app.js?v=67`; the current [app.js](../src/js/app.js) imports and mounts `header.mjs?v=87`. Different ES module URLs create separate module instances and separate singleton state. The second [mountApplicationHeader](../src/js/header.mjs) call encounters the already-replaced `#application-header` placeholder and throws `TypeError: Cannot read properties of null (reading 'replaceWith')` at `header.mjs?v=87:10:50`, called from `app.js?v=67:26:27`.

- **Reproduction:** From the repository root, with native Chrome and a short temporary base directory, run `EASYTIMER_BROWSER=/usr/bin/google-chrome node tools/app-sync/browser-check.mjs`. The existing harness uses a fresh profile, ephemeral server and mocked authorized localhost origin; no real Google requests are needed. 3.1E.1 captured the exception through a temporary instrumented harness outside the repository.
- **Initialization evidence:** All captured resource HTTP responses were 200, including both header URLs; the development gate was enabled, no service worker controlled the page, the document was complete, `main[aria-busy=true]` remained, Home stayed hidden and the App mode was unset. Missing `drive-status` and zero Mock Drive requests are consequences of this early abort. Native Chrome/CDP worked; the cause is stale development integration, not Linux/WSL, sandbox denial or a demonstrated browser/runtime incompatibility. No new defect was established in the normal production startup path.
- **History / minimum corrective scope:** At `4d13975`, both imports used header v59; the development reference remained while the App advanced to v87. Historical [SYNC-003A acceptance](archive/implementation/SYNC-003A_LOCAL_APPLICATION.md) applies to earlier baselines. Align development/App header module identity, prevent renewed version drift and add a focused development-entry initialization regression check; rerun the isolated sync-browser regression. Do not change timer/Store/Recovery semantics, weaken safeguards or expand to sync productization. Further sync failures after initialization remain unverified.

**Portability considerations:**

- Browser harness defaults use Windows Edge/Chrome executable paths. Set `EASYTIMER_BROWSER` to a verified native executable for test processes only; Bash: `EASYTIMER_BROWSER=/usr/bin/google-chrome node tests/browser-check.mjs`. Check `type -a`, resolved paths and versions because inherited Windows PATH entries exist. No Playwright dependency/configuration is present; the harness launches Chromium directly through CDP. A native Chromium-compatible browser and its package-managed Linux libraries are required for browser tests; npm is not required for normal startup/tests. The optional DnD vendor rebuild uses its existing nested package/lockfile.
- Linux Chrome temporary singleton sockets have a pathname-length limit. A long diagnostic TMPDIR produced `Socket path too long` and no debugging port; a short task-owned `/tmp` directory restored startup without disabling the sandbox. Keep temporary bases short and clean up only task-created profiles/artifacts/processes. This was separate from the original Home failure. The incidental UPower/DBus warning did not cause that failure.
- Tracked text files had LF, no case-colliding tracked names were found and all tracked files had Git mode `100644`; Node-invoked scripts need no executable bit. These checks do not establish exhaustive Linux portability.

**Environment and documentation debt — minimum follow-up, separately scoped:**

- **Version reproducibility:** No root runtime/npm pin exists. [Time-travel guidance](DEV-001_TIME_TRAVEL.md) requires Node 22+, while the [production workflow](../.github/workflows/deploy-production.yaml) selects Node 20 and [staging](../.github/workflows/deploy.yaml) leaves Node unpinned. The browser harness uses global `WebSocket`. The optional [vendor lockfile](../tools/editor-phase-dndkit/package-lock.json) is format 3 with dependency engines Node >=18, not a project-wide runtime declaration. Record the verified versions and reconcile explicit development/CI requirements in a separately approved change; do not infer a mandatory npm version or authorize upgrades from this finding. CI packaging success alone does not establish browser-test readiness.
- **Startup port:** [README](../README.md) documents `node tools/app-sync/server.mjs`, which prints/serves `http://localhost:8000/`; [launch.json](../.vscode/launch.json) targets 8080. Align the debugger guidance/configuration with the actual startup command. Normal startup returned 200 for Home, App JS, CSS, service worker and manifest; the disabled development entry correctly returned 404.
- **Command examples:** Retain platform-neutral Node commands and provide Bash equivalents where documentation uses PowerShell-only syntax. For the tracked full Node suite, Bash: `mapfile -t test_files < <(git ls-files '*test.mjs'); node --test "${test_files[@]}"` replaces `node --test @(git ls-files '*test.mjs')`. Translate `$env:EASYTIMER_BROWSER` assignment to process-scoped Bash configuration; no shell/configuration rewrite is implied.
- **Artifact count:** [BRIEFING](BRIEFING.md#testing-and-quality-gates) and the historical checkpoint in [RC-001](RC-001_PRODUCTION_PACKAGING.md) mention 36 files; the current deterministic package generated and verified **41 files, PWA v87**. Correct current guidance against the verified inventory while preserving explicitly historical counts. Do not alter the production allowlist merely to match old documentation.

### CI-001 — Skip staging deployment for documentation-only pushes

**Status:** Implemented and validated locally; commit and publication require
separate owner approval. The staging workflow remains `develop`-only and uses a
conservative dependency allowlist. Documentation-only changes do not deploy;
application, release-tooling, test, workflow/action, package-metadata and Git
attribute changes do. Production remains manual-only.

### DOC-001 — Documentation Consolidation & Archiving

**Priority:** Low. **Status:** Complete and published to `develop` and `main` as
`3069802`. The documentation-only commit did not change the application,
production artifact or PWA v62.

**Goal:** Keep the `docs/` root intentionally small, navigable and focused on current, actionable project knowledge.

**Scope and acceptance criteria:**

- Audit existing documentation before designing the final structure.
- Keep only a small number of essential entry-point documents in the `docs/` root.
- Consolidate fragmented documentation into authoritative, up-to-date references where appropriate.
- Group historical PoCs, experiments, investigations, superseded plans and decision records into a structured archive.
- Preserve important technical reasoning and traceability.
- Provide clear navigation from current documentation to archived material when relevant.
- Update internal Markdown links, README references, agent instructions and tooling paths affected by relocation.
- Avoid redundant or contradictory sources of truth.
- Ensure future development documentation follows the new structure.

**Current result:** The root README, changelog and briefing are the primary entry points. Historical implementation and investigation records are grouped under `docs/archive/`; active references and relative links are maintained. Historical evidence remains intact. This status does not claim a commit or release.

## Maintenance of this backlog

- Add only specific ideas that have actually been discussed; avoid speculative feature inflation.
- Every approved development increment must update its corresponding backlog item, changelog entry and other affected documentation in the same reviewed implementation commit.
- The implementing developer, human or AI, may make those in-scope maintenance updates without separate documentation authorization. This does not authorize new requirements, unrelated reprioritization, a Git commit, push or deployment.
- When an idea is approved, move detailed requirements and acceptance criteria into that increment's plan; leave a short link/status here.
- If implemented, record the actual status and commit/release reference, then remove it from active future-work lists or retain only a concise historical reference when justified. Never remove unresolved requirements silently.
- Preserve unrelated concurrent or uncommitted owner edits and do not use maintenance work to expand implementation scope.
- Keep accepted product rules in `EASYTIMER_UX_KONZEPT_v2.md`; avoid copying its full ET-001 decision register here.
- Keep delivered ST-001 functionality separate from future planner improvements; direct insertion at a chosen position (PLAN-001) was released in PWA v63.
- Changes to code, branches, commits, pushes, merges, or deployment always require explicit owner approval.
