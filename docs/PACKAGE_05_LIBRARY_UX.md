# Package 05 — Library UX design and scope baseline

## Status and authority

**Slice 05.1 acceptance checkpoint (2026-12-03):** independent technical
re-review **ACCEPTED**; Product Owner visual acceptance **CONFIRMED**. All findings
**F-001, F-002, F-003, F-003a, F-004, F-005 and F-006 are closed**. Shared Cards,
explicit Info, the bounded Rundown-category refinement and every existing action
and safeguard are accepted. The Owner authorizes documentation closure and a
local acceptance commit from `6a8eabc9840b5e4dd5820f6ecd343dd117f737b8`.
No push, version change, deployment or Slice 05.2/05.3 implementation is authorized.
Stop after the local acceptance checkpoint.

The accepted final correction evidence is
`package-05-slice-05.1-final-corrections-review.tar.gz`
(SHA-256 `386385b7d0bb7d0f18f71311c3a1134c75c4f590627db74b68f18e320ef984ce`).
Before closure edits, all eleven implementation/documentation files matched its
accepted hashes exactly. Verification: 585 Node tests, focused Library and full
application browser regressions, packaged offline cold start with missing-cache
negative control, and development-only mocked sync browser regressions passed.
Firefox 159 and Chromium 158 verified actual pointer activation, viewport edges,
scroll, resize and narrow widths; Chromium covered actual 175% pinch/visual-viewport
zoom, Firefox normal and 150% CSS pixel scaling. DE/EN, Light/Dark, zero phases,
long titles, all lifecycle actions and selector draft/Save behavior were covered.
Owner visual acceptance is separately confirmed; automated touch, screenshots and
Firefox pixel scaling **do not establish physical-device or browser-UI zoom
acceptance**. No physical-device acceptance is claimed. Live deployment state was
not rechecked; no deployment occurred.

**Preceding design checkpoint (2026-12-03):** the Owner accepted the Capability &
Feasibility Preflight and selected **visual redesign with verified existing
capability integration**. This remains the single authoritative Package 05
record. That checkpoint authorized documentation only; the later separate Slice
05.1 implementation, correction and acceptance authorizations above supersede
that earlier STOP within their stated scope. Each later slice still needs
separate authorization and review.

Baseline: `nox-vobiscum/easytimer`, `develop`,
`2072be54a184f192847d7dad236481db82c6a3bf`. Packages 01–04 are accepted;
staging remains v91; v92 is prepared and pushed, not deployed. Production
remains **NO-GO**. These are the accepted preflight facts, not a new rollout.

[Package 04](PACKAGE_04_LIBRARY.md) remains authoritative for Library structure,
ordering, pagination, Recovery and navigation. Use the existing
[DE/EN terminology](TERMINOLOGY_MAPPING.md),
[Package 02 planning/Start safeguards](PACKAGE_02_PLANNING_AND_START.md) and
[Package 03 Save/draft contracts](PACKAGE_03_SAVE_AND_DRAFT_LIFECYCLE.md).
The earlier [UX-002 design](EDITOR-001_UX-002_MOBILE_DESIGN_2026-11-24.md)
and [long-term product decisions](SESSION_EDITOR_EVOLUTION.md) remain binding
except for the explicit scoped supersessions below.

## Accepted capability boundary

READY means an existing complete operation path can be reused with presentation
or wiring changes only. PARTIAL requires additional functional logic or
safeguards; ABSENT lacks a sufficient implementation; RESTRICTED is prohibited
by an existing contract. A Store transformation or similarly named service alone
does not establish readiness.

| Investigated capability | Accepted preflight classification | Consequence and evidence |
| --- | --- | --- |
| Edit an active Event directly from Library | PARTIAL | Public full-plan editing is planned-only. A separate information service does not complete Workspace, Recovery or ownership integration. [Services](../src/js/editor-planner-service.mjs), [Recovery](../src/js/editor-template-draft-recovery-service.mjs), [service regressions](../tests/editor-planner-service.test.mjs). |
| Edit a suspended Event, started or never started | PARTIAL in both cases | Same public integration gap; frozen progress and execution-aware edit safeguards cannot be inferred from planned editing. Same service/Recovery evidence. |
| Save an Event as an independent Event Template | Planned: PARTIAL; active: PARTIAL; suspended, started or never started: PARTIAL; completed: PARTIAL | Template CRUD is not an Event-to-Template transfer flow. [Template integration](../src/js/editor-template-integration.mjs) and [CRUD tests](../tests/editor-planner-service.test.mjs) do not implement that operation. |
| Delete a planned Event | PARTIAL | Existing Event discard accepts active/suspended Events, not planned deletion. [Store lifecycle gate](../src/js/editor-storage.mjs), [rejection regressions](../tests/editor-storage.test.mjs). |
| Delete a completed Event | RESTRICTED | Locked persistence rejects archive removal through `immutableArchive`; a separate approved operation is required. [Store protection](../src/js/editor-storage.mjs), [archive regressions](../tests/editor-storage.test.mjs). |
| Export a completed Event as individual JSON | READY | [Execution serialization](../src/js/editor-portability.mjs) preserves completed history; [portability tests](../tests/editor-portability.test.mjs) cover completed round trips. The existing [Workspace download path](../src/js/editor-workspace.mjs) can be wired to completed entries. |
| Create a new independent Event from a completed Event | ABSENT | Current creation requires an existing Template. No historical A/B/C selection and fresh READY copy operation exists. [Creation service](../src/js/editor-planner-service.mjs); retain the [archive reuse intention](SESSION_EDITOR_EVOLUTION.md#completed-executions--immutable-record-and-one-post-session-note-agreed-ux). |
| Explicitly update the originating Event Template | PARTIAL | Generic Template update does not supply transfer rules, overwrite confirmation or missing-source handling. [Template integration](../src/js/editor-template-integration.mjs), [service tests](../tests/editor-planner-service.test.mjs). |

**Only individual JSON export of completed Events may be newly exposed from
this investigated set.** All PARTIAL, ABSENT and RESTRICTED capabilities above,
and other incomplete archive/editor functionality, remain outside Package 05.
Their accepted long-term UX intentions are preserved, not cancelled. No
execution import, backup restore, ownership transfer or timer activation is
implied by JSON export.

## Shared entry design

Use one shared entry presentation model for Event Templates and every Event
lifecycle, retaining the same information, actions and permissions in all layouts.

- Make the entry name visually dominant. Card layouts preferably allow two
  title lines; Compact List prefers one. Adapt to usable space, using ellipsis
  only where necessary; the Info popover retains the full name.
- Display the agreed Event/Rundown category icon, without ordinary Card category
  text. The binding vocabulary is **tag** (uncategorized), **lightbulb with a
  small lower-right gear** (workshop), **users-round** (meeting),
  **graduation-cap** (training) and **presentation** (conference), from
  [UX-001 §4](EDITOR-001_UX-001_DECISIONS_2026-11-16.md#4-phase-list-categories-and-actions)
  with the later neutral-tag supersession in
  [UX-002 §3](EDITOR-001_UX-002_MOBILE_DESIGN_2026-11-24.md).
  F-001 explicitly confirms this mapping for Library. No exact standalone assets
  exist for the missing symbols; reproduce them in the existing inline SVG line
  vocabulary, reusing the existing presentation-board path. Retain accessible
  localized category names and labeled category-selection options where applicable.
  Rundown and Phase categories are distinct.
- Show planned total duration with a clock icon and **mandatory actual phase
  count** with a list icon, including zero and localized singular/plural forms
  (`0 Phasen` / `0 phases`, `1 Phase` / `1 phase`). Derive the count from the
  actual plan's phase array, never a placeholder. Reuse existing duration
  computation/formatting and incomplete-duration semantics: sum valid specified
  timeboxes and preserve the missing-timebox distinction. Do not invent actual
  duration or metadata.
- Remove UUIDs, revisions and technical source identifiers from ordinary Cards;
  these belong in Info. Use subtle surfaces compatible with current theme tokens.
- Prefer a compact header with category, title, metadata, Info, applicable edit
  pencil and overflow. Reflow metadata and management controls onto another row
  when necessary to preserve meaningful title space. No rigid device layouts,
  unnecessarily fixed heights or horizontal scrolling; interactive targets stay
  at least **44 × 44 CSS px**.
- F-002: use moderately smaller Library type and tighter Card padding, internal
  spacing and vertical gaps at wide and narrow widths. Preserve dominant titles,
  readable metadata, clear actions and the 44 × 44 CSS px target floor. Keep all
  adjustments scoped to Library; editable-field iOS font floors are unchanged.
- Keep central task actions explicitly labeled. In their ordinary resting state,
  both primary and secondary buttons are outlines without area-filling
  backgrounds. Primary uses a restrained theme-compatible accent; secondary a
  neutral outline that still looks enabled and actionable. Preserve distinct
  hover, focus, pressed and genuinely disabled states.
- Treat nonstartable preparation as legitimate work, not an error. Show the
  existing concrete reason with a discreet timer-off icon; no alarming color,
  warning badge or unnecessary error styling. Replace unavailable Start with
  existing Edit, without a duplicate pencil. Event Template planning remains
  independently available; eligibility is unchanged.
- Use neutral Cards throughout. Lifecycle group headings replace redundant
  per-entry lifecycle badges; no per-state color coding. Emphasize the single
  active Event neutrally, preferably with a stronger outline and a dominant
  full-width **Back to Timer** action in Card layouts. Retain equivalent priority
  in Compact List. There is no active edit pencil in the Package 05 matrix.

F-005 places the existing restrained lifecycle counter directly beside its label.
The full-width disclosure control, accessible name, counts, grouping and pagination
remain unchanged.

### Bounded Editor category refinement (F-006)

The Rundown category selector displays the selected category icon and localized
label, and the same icon/label pair for every option. Reuse the established Phase
category button/group popover presentation and native button activation, Tab,
Escape, cancellation, selected-option focus and focus restoration. Share the
Library Rundown SVG mapping; keep the Phase vocabulary distinct. Selection uses
the existing draft edit/checkpoint path and unchanged Save/validation/recovery
contracts. No new dropdown framework, dependency or wider Editor restructuring.
This explicit Owner-authorized presentation exception is within final Slice 05.1.

### Info popover

Every regular entry has a discreet circled-info control. **F-003 supersedes
hover/focus opening:** open only by click, tap, Enter or Space. Repeated trigger
activation, Escape, outside click or the existing close action dismisses Info.
Hover supplies visual feedback only; keyboard focus alone never opens it. No
hover preview, pinning or hybrid model. Preserve accessible names and expanded
state, nonmodal keyboard access, appropriate focus restoration and viewport-safe
positioning. F-004 measures native opening only once the panel is displayed,
right-aligns to the trigger and clamps to the visible visual viewport on opening,
scroll, resize and zoom. When metadata is taller than the available side, scroll
it within that space to keep the trigger accessible. Verify actual pointer
activation, including Firefox where available; programmatic clicks alone do not
exercise native-opening timing.

F-003a adds the established short native tooltip: **Details & Metadaten anzeigen**
(DE) / **Show details & metadata** (EN). Hover/focus never opens metadata;
remove the tooltip while Info is open and restore it on dismissal.
Show the full untruncated name
and useful existing metadata: identity, revision and applicable source provenance,
actual Attempt start or Event completion information. Only display truthful
available fields. Actual start/completion dates are not record creation/update
dates. Info adds no modal navigation or data persistence.

Creation and last-modification timestamps remain a desirable future requirement,
but are absent from current strict records. Do not introduce fields, infer dates
from revisions, or substitute runtime/Recovery checkpoint timestamps. The
limitation remains explicit until a separately approved data-contract decision.

Provide accessible dismissal, appropriate focus behavior/restoration and
viewport-safe positioning for keyboard, pointer and touch under this explicit
toggle contract.

## Context actions and final presentation matrix

Use the existing category-popover visual vocabulary: clearly labeled icon/text
rows, consistent ordering of comparable operations, 44 × 44 CSS px targets and
no nested submenus. Include only permitted, available actions; do not duplicate
directly visible actions. Destructive operations go last, visually separated.
Preserve operation-specific confirmations and safeguards, keyboard opening/closing,
viewport-safe positioning and focus restoration.

The three-dot trigger stays visible and operable even when there are no additional
actions. In that case show this noninteractive informational Empty State:

- DE: `Aktuell sind keine weiteren Aktionen verfügbar.`
- EN: `No additional actions currently available.`

This is neither an error, a disabled action nor a placeholder feature.

| Entry | Primary action | Secondary action | Direct pencil | Overflow |
| --- | --- | --- | --- | --- |
| Startable Event Template | Start Event | Plan Event | Yes | Export JSON, Delete |
| Nonstartable Event Template | Edit | Plan Event | No | Export JSON, Delete |
| Startable planned Event | Start Event | Edit | No | Export JSON |
| Nonstartable planned Event | Edit | None | No | Export JSON |
| Active Event | Back to Timer | None | No | Informational Empty State |
| Suspended Event, never started | Resume in Timer | None | No | Keep Rundown and reset progress, Discard Event |
| Suspended Event, started | Resume in Timer | Complete Event | No | Keep Rundown and reset progress, Discard Event |
| Completed Event | View archive | None | No | Export JSON |

Use the corresponding existing canonical DE labels and operation-specific wording
from the [terminology mapping](TERMINOLOGY_MAPPING.md) and
[Workspace copy](../src/js/editor-workspace.mjs). This matrix rearranges existing
actions plus the READY completed export; it does not widen permissions.

Preserve validation, authorization/ownership, runtime locks, confirmation,
persistence, reconciliation, Recovery and navigation throughout each complete
operation path. In particular:

- Library **Start Event** prepares READY; only countdown Start establishes the
  Attempt and first-Start baseline. Another active Event is never silently
  replaced. Existing progressed Quick Timer departure confirmation remains.
- A started suspended Event resumes frozen until explicit Continue. Completion
  remains unavailable for a never-started Event; active completion stays in the
  Timer. Existing Template deletion and suspended lifecycle dialogs retain their
  safe initial focus, Escape/cancel and focus-return behavior.
- **Keep Rundown and reset progress** retains the same Event/latest plan as
  Planned, clearing the Attempt, progress, results and Event/Phase Notes. This
  is the attempt-discard/plan-retention outcome, not permanent Event deletion.
- **Discard Event** permanently removes that Event, its plan and occurrence
  data; it leaves the source Event Template intact. Template deletion is a
  separate operation that never cascades to independent Events. **Complete
  Event** archives started history; **Discard changes & Back** only discards
  unsaved Editor changes. Do not conflate any of these operations.
- Retain exact-write confirmation, read-only reconciliation, recovery cleanup
  and current-snapshot navigation. Presentation work does not implement the
  separate [future reset-and-save navigation/feedback](backlog.md#g-post-action-navigation-and-success-feedback-for-reset-and-save-owner-decision-2026-11-19).

## Three selectable layouts

Retain [UX-002 §10.1](EDITOR-001_UX-002_MOBILE_DESIGN_2026-11-24.md#101-library-three-user-selectable-visual-layouts-abc):

| Choice | Presentation |
| --- | --- |
| A — Single-column Cards | Comfortable bounded width. |
| B — Adaptive Card Grid, default | One to three columns according to usable width. |
| C — Compact List | Horizontal where space allows; responsive reflow otherwise. |

Use one shared presentation component, identical entry information/actions and
permissions, and preserve reading order. No masonry, stretching of incomplete
grid rows, reduced functional labels, lost accessibility or omitted information
to fit Compact List. All three choices remain available at every width, even
when responsive layouts temporarily converge.

In Slice 05.3, place a compact three-choice icon selector in the Library header,
with clear selected state, localized accessible names and tooltips. Persist one
browser-local layout preference shared by both tabs across reopen/reload, using
the existing safe preference mechanism where suitable. Default to Grid for
missing/invalid preference; remain usable without preference storage. Resize or
orientation changes must not change the selected preference. No authoritative
record, Store, export, sorting or five-entry pagination changes.

Layout switching preserves the selected tab, all collection pages, independent
lifecycle disclosures, meaningful focus/scroll context and entry order. Change
presentation without reopening/resetting Workspace. Exact breakpoints, dimensions
and spacing require actual visual verification; they are not device constants.

## Approved sequence and review gates

| Slice | Coherent outcome | Gate |
| --- | --- | --- |
| 05.1 — Card Design & Information Hierarchy | Shared Cards: category icons, dominant name, duration, mandatory phase count, Info, responsive hierarchy, outline actions, nonstartable treatment and neutral active emphasis. | Preserve every currently available action and its safeguards until context-menu replacements exist. Review actual Cards before proceeding. |
| 05.2 — Context Actions | Final context menus and approved matrix, informational Empty State, READY completed-Event JSON export and verification of existing action/safety contracts. | Must be independently usable and visually coherent without 05.3. |
| 05.3 — Adaptive Library Layouts | Three selectable layouts, shared persistent local preference, preserved Library context and integrated responsive visual verification. | Design direction approved; independently prioritizable. Only a subsequent explicit Owner decision may defer or omit it. |

**Deferred Import/Export UX concept discussion:** schedule the discussion after
Slice 05.2 and before the Owner's decision to implement Slice 05.3. This is a
concept-discussion sequencing record only: no Import/Export UX design or
implementation authorization exists. It does not alter the already approved
capability and action boundaries, including Slice 05.2 completed-Event JSON export.

No premature layout selector or placeholder controls in 05.1/05.2. Each slice
requires separate implementation authorization and review; this documentation
does not start any slice. Verify real narrow/wide and intermediate compositions,
long names, zero/incomplete records, both languages, themes, pointer/keyboard/touch
and existing safety regressions within the authorized slice. Automated or
schematic evidence does not establish physical-device or Owner visual acceptance.

## Feasibility limits, continuity and exclusions

The accepted preflight establishes presentation feasibility without changing
authoritative data contracts. Relevant implementation facts remain explicit:

- At accepted preflight, Rundown category values and DE/EN labels existed but
  the native implementation had **no Rundown-category icon mapping**. Slice 05.1
  now supplies the agreed Library symbols above. The private
  [Phase icon mapping](../src/js/editor-phase-fields.mjs) covers different
  categories; neither taxonomy changes.
- The [duration helper](../src/js/editor-domain.mjs) and current
  [Workspace formatting](../src/js/editor-workspace.mjs) are reusable. Phase
  count derives directly from the selected plan, including zero. Existing
  [strict records](../src/js/editor-domain.mjs) provide provenance and actual
  Attempt/completion metadata, not creation/update dates.
- The native category popover supplies visual/focus patterns, not a complete
  general viewport-collision solution. Old unreachable V1 Planner positioning
  is a pattern reference only; do not reactivate it. Accessible Info and context
  positioning/dismissal belong to the approved presentation work.
- Existing safe [App preferences](../src/js/app.js) can support the shared layout
  choice through the established integration boundary. Keep direct browser
  storage out of Workspace. Separate current row renderers, fixed action grids
  and bounded widths in [Workspace](../src/js/editor-workspace.mjs) and
  [central CSS](../src/css/styles.css) need presentation changes; preserve DOM
  and focus context rather than relying on a destructive full Library rerender.
  No new dependency or infrastructure blocker was demonstrated.

Targeted supersessions, limited to Package 05:

| Earlier wording | Binding Package 05 decision |
| --- | --- |
| UX-002 §§2/2a: phase count optional/candidate | Phase count is mandatory, including localized zero/singular/plural. |
| UX-001 §2 and UX-002 §2a: one-line Card title; subtly filled primary; broadly direct Edit | Card titles preferably allow two lines; Compact List prefers one. Resting actions are outlines without area-filling backgrounds. Direct Edit/pencil placement follows this matrix. |
| UX-002 §2a: active pencil, suspended Edit, completed Create new Event, wider overflow intentions | Only verified capabilities are exposed in this package. The omitted long-term operations remain deferred; archive immutability and ownership rules are unchanged. |
| UX-002 §10.1 refers to its earlier full action matrix; §13 allows a filled Card primary surface | All layouts use this Package 05 matrix and resting outline styling. Global Editor primary actions and unrelated theme/timer signals are unaffected. |
| Earlier Package 05 Info hover/focus-opening design | F-003: explicit click/tap/Enter/Space toggle only; hover feedback and focus alone never open. Repeated activation, Escape, outside click and Close dismiss. |
| Older Package 05 STOP wording | Separate Owner authorizations cover Slice 05.1 implementation, corrections, documentation closure and local acceptance commit only. Push/deployment and later slices remain gated. |

Preserve all accepted Package 01–04 contracts, especially visit-local tabs,
localized ordering, independent lifecycle disclosures, five entries per
collection page, shared Recovery, empty Library behavior, identity-based
page-aware returns/focus restoration and existing Timer, Editor, persistence and
Recovery semantics. [Package 04](PACKAGE_04_LIBRARY.md) owns the details; do not
duplicate or reinterpret those contracts here.

Explicit exclusions: new business logic for non-READY capabilities; Schema or
Store contracts; lifecycle operations/permissions; Recovery or synchronization
redesign; timer behavior changes; protected example and persistent Hide/Show
(Package 06); category color implementation; creation/update timestamp fields;
production preparation or deployment. Category-based color coding remains the
deferred cross-application concept and **includes the Library**, alongside Event
Editor, Facilitator Panel and Audience View; no palette is approved here.

Deferred work remains owned by the existing
[EDITOR-001 backlog](backlog.md#editor-001--session-editor-evolution--facilitator-panel),
including its [Event-to-Template requirement](backlog.md#e-create-personal-template-from-any-execution--explicit-copy-not-mutation),
with runtime editing under [ST-003](backlog.md#st-003--editing-and-statistics-during-a-session).
The existing [archive/reuse/source-update decisions](SESSION_EDITOR_EVOLUTION.md#completed-executions--immutable-record-and-one-post-session-note-agreed-ux)
remain the long-term product authority. This scope record indexes exclusions;
it creates no duplicate backlog tickets. The desired future creation/update-date
information remains recorded above without a stored-field change.
