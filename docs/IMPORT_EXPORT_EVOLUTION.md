# Import/Export Evolution — Confirmed Concept, Preflight and Implementation Plan

## Status and authority

**Owner decisions D-001–D-016 confirmed, 2026-12-04.** This is the single
authoritative concept for the next individual-object portability increment.
**Independent Concept Closure acceptance, 2026-12-06: ACCEPTED.** Both the complete
concept review and the complete four-document integration diff review passed:
0 Blocking, 0 Major, 0 Minor findings. Acceptance covers D-001–D-016,
supersessions, scope boundaries and documentation integration. At that checkpoint,
the Owner authorized documentation acceptance closure, commit and publication to
`develop` with `[skip ci]` only.

That Concept Closure verification was limited to documentation: accepted evidence
integrity, final closure diff, cross-references, whitespace, exact file scope and
local/remote Git identity. No product tests or technical feasibility investigation
were performed; no implementation, physical-device or additional visual acceptance
is claimed.
At that checkpoint, implementation slicing, prioritization, product work,
version change and deployment remained unauthorized.

Historical Concept Closure baseline: `nox-vobiscum/easytimer`, `develop`,
`33b85ec5fd8444213ff1fd7a00feef61d2e006cc`. Staging v92 is technically verified
and Owner-accepted. Packages 01–04, Slices 05.1/05.2 and release-process
simplification remain closed; the
[RC-002 checkpoint](RC-002_PRODUCTION_DEPLOYMENT.md#v92-staging-rollout-checkpoint--2026-12-04)
owns delivery evidence and its actual verification limits. Production remains
**NO-GO**.

**Preflight and implementation-plan closure, 2026-12-07:** the Capability &
Feasibility Preflight is reviewed; the Owner confirms T-001–T-003 and the
[four sequential slices and priority](#approved-implementation-plan-and-priority).
The published Concept Closure checkpoint and accepted documentation baseline are
`2ab96863dd9f7c8ca5e6c330f8c0aa48d85234f1` on `develop`.
This is the independent **Import/Export Evolution** implementation package,
separate from Package 05 and Package 06, without a new numeric designation.

**Independent Preflight & Plan documentation acceptance, 2026-12-07: ACCEPTED.**
0 Blocking, 0 Major, 0 Minor findings. Acceptance covers the preflight
consolidation, unchanged D-001–D-016, T-001–T-003, four-slice plan, priority,
separate implementation/release gates and documentation integration/continuity.
The Owner authorizes documentation acceptance closure, commit and publication to
`develop` with `[skip ci]`, followed by remote verification only.

Accepted evidence: `easytimer-import-export-preflight-plan-closure-review.tar.gz`.
Independent review verified archive contents, internal SHA-256 checksums,
complete documentation diff, exact file inventory, added-line whitespace and
decision consistency. The reported 67 resolved references, local Git state and
prior product test execution were **not independently repeated**. Acceptance
closure checks the current diff byte-for-byte against that archive, the final
closure diff, cross-references, whitespace, exact five-document scope and
local/remote identity. No new product tests or technical investigation; no
implementation, cross-device or physical-device acceptance is claimed. At that
checkpoint, slice implementation, version change and deployment remained unauthorized.

D-001–D-016 below remain the accepted concept. Their original statements that
technical feasibility and sequencing await authorization describe the earlier
concept checkpoint; the reviewed preflight, T-001–T-003 and approved plan below
explicitly supersede that status. They do not change the delivered v92 capability
boundary or grant implementation authority.

**Current implementation acceptance and release GO (2026-12-08):** all four
slices are independently technically accepted and remotely secured through
`4dd03214b72a8bfbfeb07367a62c1a5e58766add`. Slices 1/2/3 remain at `c694e390` /
`8fe23ba4` / `e53f523d`; S2-F001 is closed. The
[Slice 4 checkpoint](#slice-4--export-ux--portability-integration-checkpoint)
owns implementation/review evidence and its unchanged verification limits. The
historical integrated v93 rollout delivered that accepted state but was NOT
accepted after PWA-F001. Its correction is technically accepted at `5f7a57b`;
the separate corrective v94 GO authorizes coordinated versions, complete release
verification, publication/deployment and actual recovery of the reserved failed
live profile. The
[RC-002 v94 checkpoint](RC-002_PRODUCTION_DEPLOYMENT.md#v94-corrective-staging-rollout--2026-12-08)
owns current delivery/recovery status and historical v93 evidence. Earlier capability
tables
describe the historical v92 baseline. **Owner acceptance of Staging v94 is
CONFIRMED and the package is CLOSED (2026-12-21)**; see
[Owner acceptance and package closure](#owner-acceptance-and-package-closure--2026-12-21).
Earlier dated “pending” wording below is historical. No subsequent package or
Production deployment is authorized.

## Existing verified capabilities

These facts reuse accepted repository evidence; they are not a new technical
feasibility assessment of the target. The
[current Package 05 action matrix](PACKAGE_05_LIBRARY_UX.md#context-actions-and-final-presentation-matrix)
and [native Workspace/import record](SESSION_EDITOR_EVOLUTION.md) describe the
public boundary. Passive serialization/parsing alone does not establish a safe
persistent import or complete reusable operation path.

| Object / lifecycle | Existing public import | Existing Library individual JSON export | Confirmed target import / export (D-010, D-011) |
| --- | --- | --- | --- |
| Event Template | Yes, as an independent Event Template | Yes | Yes / Yes |
| Planned Event | No | Yes | Yes / Yes |
| Suspended Event, never started | No | No | Yes / Yes |
| Suspended Event, started | No | No | Yes / Yes |
| Completed Event | No | Yes, exposed in accepted Slice 05.2 | Yes / Yes |
| Active Event | No | No | Excluded / Excluded |

The existing native portability format passively serializes/parses individual
Event Templates, Events and complete native-data snapshots. Completed history
round trips are recorded in the
[accepted 05.2 evidence](PACKAGE_05_LIBRARY_UX.md#status-and-authority).
Passive handling of an ACTIVE snapshot is not ownership transfer or timer
activation. The existing public complete-local-data download has no corresponding
complete-data import/restore; D-008/D-010 below change its future public exposure,
not the accepted v92 implementation retroactively.

The existing Template import contract separates strict preparation from explicit
persistence, uses a fresh Template identity and captured revision, and preserves
validation, locking, confirmation and read-only reconciliation boundaries.
It does not establish Event import or durable recovery of unfinished imports;
the [recorded internal contract](SESSION_EDITOR_EVOLUTION.md)
describes the existing limits. Native JSON discriminators and domain terminology
remain distinct from localized UI copy; see the
[terminology mapping](TERMINOLOGY_MAPPING.md#product-concepts-and-implementation).
Historical V1/DATA-001 workflows are not a compatibility or migration path for
this increment.

## Strategic direction and scope — D-001, D-002

Keep five concerns distinct:

- Individual-object portability and sharing.
- Asynchronous Library synchronization.
- Backup and restore.
- Optional connected data storage.
- Live cross-device timer synchronization.

Account-free operation must remain fully usable. Future file-based Library
synchronization, Google Auth / Google Drive integration and potentially an own
database with user accounts should build on consistent domain semantics where
feasible. Avoid obstacles to those extensions without implementing speculative
infrastructure.

The next portability increment covers individual objects only, with the
type-preserving scope in D-010/D-011. Complete-Library import/export,
conflict-aware asynchronous diff/delta synchronization, backup/restore and
connected storage require separately authorized future increments. Google
integration is a candidate context, not a binding scheduling decision. Live
timer synchronization remains a separate concern.

## Independent, type-preserving copies — D-010, D-011

Regular data exports must only be publicly offered when a corresponding import
capability exists. The target matrix above includes all inactive Event variants
and Event Templates and excludes ACTIVE Events.

Import creates a **new independent object identity**, preserving object type,
lifecycle and all applicable prepared content, workshop notes, resources,
historical records, measured durations, reflection and suspended execution
progress. It never automatically converts between object types. A completed
Event remains a completed archive; a suspended Event remains suspended and may
later be resumed using the regular Library action. Import does not open a Timer,
start a clock, activate an Event or transfer ownership.

Explicitly support manual cross-device continuation:

**Suspend → Export → Transfer file → Import → Resume.**

Time spent transferring the file or waiting before resumption must not increase
measured active workshop time. The source-device Event remains unchanged. This
is independent-copy portability, not synchronization or exclusive ownership
handover. Execution, Attempt, Run, checkpoint and source-Template identity and
reference handling remain technical feasibility questions; no remapping or
storage design is selected here.

## Common Import interaction — D-003, D-004, D-005, D-007, D-013

### Entry and file selection

Expose the **same type-independent Import operation in both Library tabs**,
inside the selected tab's action area. A supported individual-object document
may be selected from either tab; validated contents determine type and lifecycle.

For an empty own-content collection, present a welcoming entry with Import as a
discreet, discoverable alternative. For populated own content, use the compact
regular action area. Built-in examples alone do not count as user-owned content.
Derive presentation from the actual collection state, not a persisted first-visit
flag. Remove the redundant permanent expandable import area; do not retain a
redundant prominent global Library Import action.

Activation immediately opens the system-native file picker: no preliminary
dialog, permanently visible file input, required drag-and-drop or extra step.
Cancelling file selection leaves the Library unchanged.

### Validated compact preview

After successful validation, reuse the accepted Library Card anatomy to show:

- Name, including the actual proposed imported name after any collision handling.
- Category icon, duration and phase count.
- Existing optional Info interaction.
- Object type and applicable lifecycle status.
- Selected filename.

The preview contains no Start, Plan, Edit or overflow actions, full phase list
or embedded Editor. Provide explicit Import confirmation, Cancel and another-file
selection. Never show an empty native file-selection caption alongside a valid
preview. Preserve applicable validation, revision, persistence and reconciliation
safeguards; a valid parsed document is not a confirmed import.

### Confirmed result and repeat import

Only after confirmed persistence, return to the Library, select the correct tab,
lifecycle group and page, and make the imported identity visible through the
established navigation mechanisms. Preserve sorting; do not introduce a custom
import ordering or automatically open the Editor or Timer.

Show concise success feedback and a **temporary** follow-up action that directly
reopens native selection for any supported type:

| DE | EN |
| --- | --- |
| Weiteres Element importieren | Import another item |

Do not add a permanent New badge or redundant permanent Import action.

## Name collisions and numbering — D-006, D-014, D-015

Imports never silently overwrite existing objects. Collision detection uses two
independent namespaces: **all Event Templates** and **all Events across every
lifecycle group**. Include all applicable records, not only visible or paginated
entries. Equal names across the two namespaces do not collide.

Compare names case-sensitively and exactly after existing canonical name
validation. Preserve intentional capitalization and internal-whitespace
differences; introduce no import-specific normalization, fuzzy/similarity matching
or content comparison. Automatic numbering applies **only to import**, not normal
creation, planning, editing or lifecycle transitions. There is no general
unique-name requirement or persistent numbering counter.

Only an actual identical-name collision invokes numbering. Assign `(1)`, `(2)`,
etc., using the highest existing matching suffix plus one; never fill gaps.
Interpret a terminal numeric suffix as a numbering suffix only when the imported
name itself collides. Apply the same case-sensitive rules to numbering families
and never create nested suffixes such as `Retrospektive (2) (1)`.

| Imported name | Existing names in its namespace | Proposed imported name |
| --- | --- | --- |
| Retrospektive | Retrospektive | Retrospektive (1) |
| Retrospektive (2) | None | Retrospektive (2) |
| Retrospektive (2) | Retrospektive only | Retrospektive (2) |
| Retrospektive (2) | Retrospektive (2), Retrospektive (3) | Retrospektive (4) |
| Retrospektive | Retrospektive, Retrospektive (1), Retrospektive (3) | Retrospektive (4) |

Show the actual proposed name before confirmation. Explain the collision and
resulting name with neutral informational copy; use an explicit copy-import
confirmation label where appropriate. No automatic merge, overwrite option,
inline renaming or second confirmation dialog.

Preserve the accepted preview name at persistence time through appropriate
safeguards. Concurrent mutations must never silently change the confirmed result.
The technical solution remains subject to a separately authorized feasibility
review.

## Export presentation and exposure — D-008, D-009, D-010, D-012

Keep JSON explicit in action labels:

| DE | EN |
| --- | --- |
| Exportieren (JSON) | Export (JSON) |

Use readable, recognizable, language-independent filenames with an `easytimer`
prefix. Individual objects have **no date suffix**, for example:

- `easytimer-template-retrospektive.json`
- `easytimer-event-scrum-workshop.json`

Future complete-data snapshots use an ISO date, for example
`easytimer-data-2026-12-04.json`. This naming direction does not authorize public
complete-data export now. Reuse existing sanitization/download mechanisms where
suitable. Export directly requests a download without preliminary confirmation;
do not claim a browser successfully saved the file merely because it was initiated.

### Complete-data export

D-008 originally proposed moving complete-data export to a direct main-menu
action, anticipating an application-wide data-management area. **D-010 supersedes
that placement for this increment:** do not publicly expose complete-data export
until a corresponding complete-data import capability exists. Retain the technical
serialization capability internally. Preserve the future direction of a shared
area for backup, restore, synchronization and connected storage; build no empty
or speculative data-management interface.

### Suspended-Event explanation

For both never-started and started suspended Events, opening the context menu
must immediately show a concise, neutral **two-sentence explanation associated
with Export**, visible before Export is activated. Explain continuation on another
device, the absence of synchronized simultaneous execution, and that destination
changes do not affect the original Event.

Use equivalent human-readable DE/EN copy. No warning color, alarm symbol,
tooltip-only disclosure, confirmation dialog or additional click. Exact wording
and responsive placement remain subject to visual review. Revisit the copy when
actual cross-device synchronization capabilities change.

## Reproducible Staging samples — D-016

Maintain a small collection of representative **individually importable JSON
files** covering relevant categories and lifecycle states, using regular product
Import. The Owner already has 15 individual sample files locally; their actual
contents and compatibility have **not been verified**. Reuse and supplement them
where appropriate after the necessary authorization.

Exact sample counts, storage location and versioning remain undecided. No special
Staging importer, bulk import, automated population infrastructure or public
Sample Library is in scope. This Concept Closure adds or modifies no fixtures.

## Explicit supersessions and continuity

| Earlier decision or boundary | Confirmed disposition |
| --- | --- |
| Package 05 deferred Import/Export discussion after 05.2 and before the 05.3 implementation decision | The discussion and Concept Closure are complete. Subsequent authorization covers the reviewed preflight and approved plan below; each implementation slice still requires its own GO. |
| Package 05 permits only READY completed-Event export as newly exposed functionality and excludes Event import | D-010/D-011 intentionally widen the future concept scope to symmetric inactive-object portability. They do not change existing capability classifications, the delivered matrix or authorize implementation in 05.3. |
| D-008 direct main-menu complete-data export | Superseded for this increment by D-010: internal serialization retained, public exposure withheld until corresponding import exists. |
| Earlier reusable Staging sample intention | D-016 defines individually importable representative files using regular Import; count, location, versioning and compatibility remain open. |
| Concept-only statements leaving feasibility, technical decisions and sequencing open | The reviewed preflight, T-001–T-003 and approved four-slice plan below supersede that status on 2026-12-07. D-001–D-016 and historical acceptance remain intact. |
| Previously undecided order of Import/Export Evolution, Slice 05.3 and Package 06 | Owner confirms Import/Export Evolution and integrated acceptance → Slice 05.3 → Package 06. Their accepted designs and unrelated priorities remain unchanged. **Further superseded on 2026-12-21:** Import/Export Evolution is closed; the Owner's [Editor Freeze](backlog.md#editor-freeze-and-production-readiness-priority--2026-12-21) defers Slice 05.3 and Package 06 without removing their accepted concepts. |

Accepted Packages 01–04 and Slices 05.1/05.2, their historical evidence and actual
verification limits remain intact. Existing Library Cards, navigation,
pagination, sorting and responsive contracts remain authoritative except for the
specific target import/export changes above. Preserve DE/EN parity, Light/Dark,
keyboard accessibility, focus handling and established touch targets.

Preserve draft, Recovery, runtime, ownership, archive-integrity and persistence
safeguards. Distinguish invalid files from recognized but unsupported documents
where existing capabilities permit. No V1 compatibility or migration, new timer
engine, silent data loss, overwrite, merge, activation or speculative architecture.
No Event deletion, Event-to-Template conversion or originating-Template overwrite
is introduced by this concept. Unrelated deferred Library copy/visual intentions,
Slice 05.3 and Package 06 retain their own gates. Production remains NO-GO.

## Reviewed Capability & Feasibility Preflight

**Technical conclusion:** the existing native Schema-2 architecture is a viable
foundation for the confirmed individual-object portability. Persistent Event
import needs additional functional operations and safeguards. Passive
serialization is not proof of persistent import readiness. No necessary schema
change or timer-engine replacement has been established; this is a feasibility
conclusion, not proof that the future operations already work.

Classifications describe complete concrete paths at the reviewed baseline:
**READY** = complete reusable operation; **PARTIAL** = foundation exists but
functionality or safeguards are missing; **ABSENT** = no sufficient implementation;
**RESTRICTED** = prohibited by an existing contract. Presentation readiness does
not imply persistence readiness.

### Object portability and persistence

| Concrete operation | Classification | Verified evidence and missing target work |
| --- | --- | --- |
| Strict passive individual serialization/parsing: Event Templates, planned Events, both suspended variants and completed Events | READY | [Native portability](../src/js/editor-portability.mjs#L17) validates exact envelope, version, discriminator and native Domain/Store content, with a 10 MiB UTF-8 limit and no write/activation. [Round trips](../tests/editor-portability.test.mjs#L147) include zero phases/unspecified duration and completed history/reflection with negative validation cases. |
| Public ACTIVE Event import/export | RESTRICTED | D-010/D-011 exclude it. Passive ACTIVE support is not ownership transfer; [Store validation](../src/js/editor-storage.mjs#L120) and [Runtime Bridge](../src/js/editor-runtime-bridge.mjs#L22) retain single-active/ownership safeguards. |
| Existing individual Event Template, planned-Event and completed-Event exports | READY | [Library actions/downloads](../src/js/editor-workspace.mjs#L974) and [context-browser coverage](../tests/editor-library-context-browser.mjs#L6). Target filename changes are classified separately below. |
| Individual export of either suspended variant | PARTIAL | Serializer and download adapter exist; [lifecycle menus](../src/js/editor-workspace.mjs#L1215) lack the public action and required visible explanation. |
| Existing independent persistent Event Template import | READY | [Template import](../src/js/editor-template-import.mjs#L53) creates a fresh ID/revision 1, explicitly persists and reconciles. [Import tests](../tests/editor-template-import.test.mjs#L111) cover isolation, one write, preserved runtime/content, stale revision rejection and ID collisions without regeneration. Target naming/UX are separate below. |
| Independent persistent planned-Event import | PARTIAL | Strict parsing/validation exist; no Event import service or safe independent insertion path. [Ordinary Template-derived creation](../src/js/editor-domain.mjs#L346) clears Attempt/occurrence notes and cannot substitute for type-preserving import. |
| Independent persistent suspended-Event import, never started | PARTIAL | Need independent insertion, local revisions and consistent checkpoint bindings before [regular Resume](../src/js/editor-storage.mjs#L542); import must preserve an existing destination active Event without activating the imported one. |
| Independent persistent suspended-Event import, already started | PARTIAL | Need the same insertion/reconciliation plus safe Attempt/Run/revision/checkpoint handling and T-001 clock feedback. [Checkpoint validation/freeze/resume](../src/js/execution-runtime.mjs#L102) and [foreign-binding rejection](../tests/execution-runtime.test.mjs#L247) are foundations, not import coverage. |
| Independent persistent completed-Event archive import | PARTIAL | Need a validated insertion operation preserving all history/notes/reflection. [Archive guard](../src/js/editor-storage.mjs#L800) protects existing completed identities while allowing an additional independent archive; [immutability tests](../tests/editor-storage.test.mjs#L969) must remain binding. |
| Overwrite or modify an existing completed archive through import | RESTRICTED | Existing immutable-archive protection and D-010/D-011 independent-copy semantics; no merge or overwrite path is authorized. |
| Exclusive writer, revision checks, persistence readback acknowledgement | READY | [Writer lock](../src/js/editor-storage-lock.mjs#L7) and [Store writer](../src/js/editor-storage.mjs#L854) are reusable foundations. Event import still needs its own valid transformation and service path. |
| Import reconciliation | READY for Templates; PARTIAL for Events | [Template reconciliation](../src/js/editor-template-import.mjs#L120) compares exact source/target/candidate through read-only observation; [tests](../tests/editor-template-import.test.mjs#L171) preserve conflict boundaries. Equivalent Event operation/ticket validation is missing. |
| Durable crash recovery of an unfinished import | ABSENT | Existing candidates/reconciliation tickets are memory-only in [Template import](../src/js/editor-template-import.mjs#L120) and [Workspace](../src/js/editor-workspace.mjs#L954); they are not Editor Draft Recovery. Preserve this limit; do not silently expand Recovery scope. |

### Naming and public interaction

| Concrete target path | Classification | Reusable evidence and missing work |
| --- | --- | --- |
| Native import collision naming, complete separate namespaces, suffix families and preview/persistence binding | ABSENT | [Canonical name validation](../src/js/editor-domain.mjs#L57) trims and limits names to 120 UTF-16 code units but permits duplicate names. [V1 sync numbering](../tools/sync-core/reconcile.mjs#L5) uses incompatible normalization/case folding/gap filling; it is not reusable unchanged. D-006/D-014/D-015 and T-003 require new native preparation logic and concurrent-mutation safeguards. |
| Context-sensitive Import entry in both tabs | PARTIAL | [Both-tab entry](../src/js/editor-workspace.mjs#L1321) exists, but opens the shared permanent Template-import area; own-content-aware target presentation is incomplete. |
| Immediate native file selection | PARTIAL | Native input exists in [current Import area](../src/js/editor-workspace.mjs#L1340); entry currently focuses a details summary instead of directly opening selection. |
| Shared type-independent validated import | PARTIAL | [Parser](../src/js/editor-portability.mjs#L17) is common; [service](../src/js/editor-template-import.mjs#L53) and [interaction](../src/js/editor-workspace.mjs#L954) accept only Templates. [Tests](../tests/editor-template-import.test.mjs#L95) explicitly reject valid completed/backup documents. |
| Compact Card/Info preview, filename, type and lifecycle | PARTIAL | [Shared Card](../src/js/editor-workspace.mjs#L1173) and [explicit Info controller](../src/js/editor-workspace.mjs#L1037) are reusable; current preview shows name/phase count and does not retain the filename. |
| Collision feedback | ABSENT | No native collision preparation or feedback exists in [current Import interaction](../src/js/editor-workspace.mjs#L954). |
| Differentiated invalid/recognized-unsupported feedback | PARTIAL | Parser/service codes exist; [Workspace](../src/js/editor-workspace.mjs#L954) gives generic import failure feedback. |
| Existing Template explicit confirmation/cancellation | READY | [Workspace](../src/js/editor-workspace.mjs#L954) separates preparation and confirmed writes; cancellation is deliberately blocked during uncertain persistence. Preserve that safeguard in the shared target UX. |
| Confirmed identity-based Import navigation | PARTIAL | [Tab/group/page/focus helper](../src/js/editor-workspace.mjs#L488) is READY infrastructure; current Import completion focuses the Library heading instead of the imported identity. |
| Temporary follow-up Import action | ABSENT | Missing from [current completion interaction](../src/js/editor-workspace.mjs#L954). |
| Download adapter / target readable filenames | READY / PARTIAL | [Download adapter](../src/js/editor-workspace.mjs#L974) exists; current Template sanitized names lack the prefix and Event filenames use IDs. D-009/D-012 presentation remains work. |
| Suspended-Event visible two-sentence pre-export explanation | ABSENT | Missing from [lifecycle menus](../src/js/editor-workspace.mjs#L1215); no additional confirmation or tooltip-only substitution is authorized. |
| Remove public complete-data export while retaining internal serializer | READY | Bounded presentation change in [Import/export area](../src/js/editor-workspace.mjs#L1340); [internal serialization](../src/js/editor-portability.mjs) stays available. This does not make full restore READY. |

The shared native popover controller, [central CSS](../src/css/styles.css#L746)
and [existing context-browser evidence](../tests/editor-library-context-browser.mjs#L6)
provide responsive, DE/EN, Light/Dark, pointer/keyboard, dismissal and focus
foundations. New import interactions still need their own verification; existing
Card evidence does not establish the new UX or physical-device behavior.

### Identity, continuation and archive findings

Verified invariants: [Store validation](../src/js/editor-storage.mjs#L120) enforces
top-level uniqueness within the separate Template/Event collections and at most
one active Event, not global Phase/Attempt/Run uniqueness. Phase IDs are
plan-scoped. [Source provenance](../src/js/editor-domain.mjs#L204) accepts an
absent originating Template without referential lookup. Equal foreign/local IDs
must therefore not be treated as proof of a local relationship (T-002).

Reference consistency covers current and immutable Start plans, workshop notes,
historical outcomes (including phases removed from the current plan), runtime
phases/overtime and checkpoint Execution/Attempt/Run/revision bindings; see
[Domain history validation](../src/js/editor-domain.mjs#L187) and
[checkpoint validation](../src/js/execution-runtime.mjs#L102). Fresh top-level
identity/local revisions are necessary. Whether a particular embedded identity
can remain unchanged must be demonstrated before persistence, including repeated
imports and unrelated destination records with matching foreign IDs.

Regular [suspended Resume](../src/js/editor-storage.mjs#L542) creates READY state
for never-started Events and preserves frozen progress for started Events. It
rejects an existing destination active Event and an invalid destination clock;
it does not add transfer/waiting time to measured active time. The
[Runtime Bridge regression](../tests/editor-runtime-bridge.test.mjs#L1646) covers
frozen Resume followed by explicit clock continuation. Reuse appears feasible
without changing timer semantics once imported bindings/revisions are valid;
cross-device import itself is not verified.

[Completion consistency](../src/js/editor-domain.mjs#L248) requires chronological
Start/completion timestamps and measured active time plus workshop overtime
within the wall-clock interval. [Completion/checkpoint checks](../src/js/editor-storage.mjs#L747)
remain binding. A destination clock behind the source can prevent Resume or
completion; T-001 accepts this limitation rather than rewriting history.
Adding an independent completed archive must preserve the configured Rundown,
immutable Start baseline, measurements, outcomes, notes and reflection while
leaving every existing archive untouched.

### Actual verification and remaining obligations

The preceding preflight executed **274/274 existing Node tests across seven
files**; this closure does not rerun them or add tests/fixtures:

| Existing test file | Passing tests |
| --- | ---: |
| [editor-portability.test.mjs](../tests/editor-portability.test.mjs) | 14 |
| [editor-template-import.test.mjs](../tests/editor-template-import.test.mjs) | 16 |
| [editor-domain.test.mjs](../tests/editor-domain.test.mjs) | 36 |
| [editor-storage.test.mjs](../tests/editor-storage.test.mjs) | 87 |
| [execution-runtime.test.mjs](../tests/execution-runtime.test.mjs) | 23 |
| [editor-runtime-bridge.test.mjs](../tests/editor-runtime-bridge.test.mjs) | 82 |
| [editor-storage-lock.test.mjs](../tests/editor-storage-lock.test.mjs) | 16 |

Browser evidence was inspected, **not freshly executed**. Cross-device Event
import and physical-device behavior remain unverified. The Owner's 15 local
sample files were unavailable and uninspected; their absence is not an
architectural preflight blocker and no compatibility acceptance is claimed.

Implementation must verify exact embedded identity/revision handling, absent or
unrelated source provenance, repeated imports, Event insertion/readback/reconciliation,
unchanged destination runtime/data, archive integrity, clock-rejection preservation,
and naming across all lifecycle groups/pages (including applicable built-in or
protected entries). Truncation collisions and mutations between preview and
confirmation require verification; no confirmed name may change silently.
These obligations do not select a new identity, locking or retry architecture.
No further consequential Owner decision is established by this closure beyond
the confirmed T decisions; genuinely new conflicts must be raised within the
separately authorized implementation scope.

## Confirmed technical decisions — T-001–T-003

**Owner-confirmed, 2026-12-07.** These subsequent decisions resolve the identified
clock, identity/provenance and maximum-length naming questions within D-001–D-016.

### T-001 — Device clock consistency: KISS

Retain existing clock-consistency and completion safeguards, including
`CLOCK_ANOMALY`. No historical timestamp rewriting, additional clock-domain
abstraction, automatic clock correction or weakening of protection. If the
destination clock prevents valid Resume/completion, provide understandable DE/EN
feedback and preserve the imported Event and progress. Allow regular continuation
after the device clock is corrected and existing checks pass. This is an
explicitly accepted manual portability limitation, not a timer redesign.
Transfer/waiting time remains excluded from measured active workshop time.

### T-002 — Identity and provenance

Generate fresh top-level Template/Event identities and initialize independent
local revision state under existing contracts. Preserve valid Phase IDs, and
Attempt/Runtime Run identities where demonstrated safe; consistently remap all
affected checkpoints/internal references. Preserve prepared content, workshop
notes, historical measurements/outcomes and original Template provenance as
historical information. A missing source Template is allowed and must not be
automatically created. Equal names or coincidentally matching foreign identities
must not imply a local relationship.

Exact embedded identity/revision handling follows verified domain invariants and
regression evidence. No speculative global identity architecture or weakening of
archive integrity, runtime ownership or Store validation.

### T-003 — Maximum-length names and collision numbering

Keep the **120 UTF-16-code-unit limit**. Only when the required numeric suffix
needs room, minimally truncate the imported base without damaging Unicode
characters. Preserve exact case-sensitive comparisons, separate namespaces,
highest existing suffix plus one and no gap filling. Resolve collisions caused
by truncation too. Show the actual final name before explicit confirmation and
never silently change that confirmed name during persistence. No general limit
increase, ordinary-create/edit restrictions, inline rename or extra confirmation.

## Approved implementation plan and priority

**Owner-approved, 2026-12-07; plan approval alone grants no implementation GO.** The independent descriptive
package has four sequential slices:

| Slice | Bounded outcome |
| --- | --- |
| 1 — Functional Portability | Safe native persistence for planned, suspended never-started, suspended already-started and completed Events. Cover independent identities, full history/provenance, checkpoint bindings, local revisions, acknowledgement and reconciliation; preserve unrelated records and active runtime. Verify regular Resume/archive behavior under T-001/T-002. ACTIVE import excluded; no new public Import/Export UX. |
| 2 — Import Preparation & Naming | One common type-independent contract using Slice 1 and existing Template safeguards. D-006/D-014/D-015/T-003 across complete namespaces, exact comparisons, suffix families, repeated imports, truncation and concurrency. Bind the confirmed preview to persistence; no duplicate or temporary competing import architecture. |
| 3 — Import UX | Context-sensitive entry in both tabs; immediate native selection; shared validation; compact Card/Info preview with filename/type/lifecycle; collision and differentiated error feedback; explicit confirm/cancel; confirmed identity navigation and temporary follow-up Import. Preserve responsive, DE/EN, accessibility, focus, Recovery and persistence contracts. |
| 4 — Export UX & Portability Integration | Both suspended exports with visible neutral two-sentence explanation; JSON labels/readable `easytimer` filenames; remove public complete-data export, retain internal serialization. Verify all supported lifecycle round trips and manual cross-device continuation within T-001; preserve source/unrelated destination data. Representative manual acceptance uses ordinary individual sample files; no bulk/special Staging importer or automated population infrastructure. |

Each slice requires a **separate explicit implementation GO**, bounded scope,
appropriate technical verification, independent review and Owner acceptance where
applicable. Do not expose an inconsistent intermediate public portability release.
Plan **one integrated Staging rollout after all four slices are accepted**; the
rollout needs its own GO under [RC-002](RC-002_PRODUCTION_DEPLOYMENT.md).
Production remains NO-GO.

Confirmed priority:

1. Import/Export Evolution — all four slices and integrated acceptance.
2. Slice 05.3 — Adaptive Library Layouts.
3. Package 06 — Protected Example Templates.

Complete the functional Library foundation before its three adaptive presentation
variants. This explicitly supersedes previously undecided sequencing; accepted
05.3/Package 06 designs and unrelated backlog priorities remain unchanged.

## Deferred intentions and implementation verification limits

Deferred product intentions are complete-Library import/export, asynchronous
conflict-aware diff/delta synchronization, backup/restore, optional connected
storage and the future data-management area. Google integration is a candidate
context; an own database/accounts is a possible extension, not an architecture
decision. Live timer synchronization is separate. No scheduling or implementation
sequence for those future extensions is determined here. The historical
[V1 sync contract](../tools/sync-core/canonical.mjs#L56) is not a native Event or
Google Drive-ready integration. Independent-copy portability must not be treated
as synchronization, backup/restore or exclusive cross-device handover. No new
future integration architecture is selected.

Exact suspended-Export copy and responsive placement await visual review. Sample
count, storage and versioning remain undecided. These are recorded open points,
not additional implementation authorization. The reviewed preflight and T
decisions resolve feasibility at the stated level; the implementation obligations
above remain open until demonstrated within their authorized slices.

**Historical Preflight & Plan documentation closure:** accepted and remotely
secured at `a081dc493ac61fcaa2f89b8bb178efad0dfb964c`. Its documentation-only
GO is complete. The subsequent separate Slice 1 GO is recorded below; all later
slices and release actions retain their separate authorization gates.

## Slice 1 — Functional Portability implementation checkpoint

**Independent Slice 1 technical acceptance, 2026-12-07: ACCEPTED.**
0 Blocking, 0 Major, 0 Minor findings; no corrective implementation required.
Acceptance covers the internal Functional Portability implementation and its
documented verification limits. Independent review inspected
`easytimer-import-export-slice1-functional-portability-review.tar.gz`, internal
checksums, the complete nine-file diff, new regression tests and relevant
execution logs. Independent test re-execution and full checkout reproduction
were **not performed**. This closure verifies the complete diff and all reviewed
file hashes against that evidence, preserves source/tests byte-for-byte and
changes acceptance/status wording only in the five reviewed documentation files.
No additional product tests, Owner visual or integrated portability acceptance
are claimed.

Baseline: `develop`, `a081dc493ac61fcaa2f89b8bb178efad0dfb964c`. The explicit
Slice 1 GO supersedes the earlier implementation STOP only for this internal
functional foundation. D-001–D-016, T-001–T-003, the four slice boundaries and
priority remain unchanged. The reviewed preflight matrices above describe their
historical baseline; the delivered public v92 capability matrix is unchanged.

- [Internal Event adapter](../src/js/editor-execution-import.mjs) prepares strict
  native individual documents and explicitly inserts planned, suspended
  never-started, suspended already-started and completed Events. ACTIVE and other
  document kinds are rejected before identity generation or persistence. Import
  performs no activation, Timer navigation, clock operation or runtime claim.
- [Validated Store insertion](../src/js/editor-storage.mjs) appends one independent
  Event under the existing aggregate contract. A fresh Event ID, revision **1**
  and runtime revision **0** initialize local history; suspended checkpoint Event
  and runtime-revision bindings are remapped consistently. Valid Phase, Attempt
  and Run IDs, original timestamps, configured Rundown, immutable Start baseline,
  resources/categories, notes, measurements/outcomes, completion and reflection
  are preserved. Source provenance remains opaque historical information: absent,
  built-in or coincidentally matching local Templates are neither created nor
  looked up or linked. No schema/provenance-model change was necessary.
- [Shared native import transaction](../src/js/editor-template-import.mjs) retains
  the existing Template adapter and exact-source/target protocol. Both adapters
  use the exclusive Store Writer, aggregate revision checks and confirmed
  readback. Conflicts/rejections do not rebase or regenerate IDs; uncertain
  acknowledgement retains isolated candidate/source/target snapshots for
  read-only reconciliation. Changed aggregates remain unresolved. No silent
  retry, merge, overwrite, duplicate insertion or durable unfinished-import
  Recovery is introduced. Existing archive immutability remains binding.
- Regular Store/Runtime Bridge Resume reuses frozen checkpoints and existing
  ownership/active-Event/clock safeguards. Transfer and waiting time are excluded
  from measured active time. Incompatible clocks reject without rewriting history
  or imported progress; corrected clocks permit regular continuation. Existing
  public DE/EN action failures are generic, so understandable clock-specific
  feedback under T-001 remains a later authorized UX obligation.

### Slice 1 verification and limits

[Focused Event regressions](../tests/editor-execution-import.test.mjs) cover all
four variants, zero phases, complete native round trips, repeated imports, source
and embedded identity collisions, checkpoint integrity, phase/workshop overtime,
between-phase READY, regular Resume, waiting-time exclusion, clock rejection,
active destination isolation, immutable archives, revision conflicts, rejected
writes, uncertain acknowledgement and read-only reconciliation. Invalid native
documents, unsupported kinds, ACTIVE, candidates and reconciliation tickets are
rejected without unauthorized mutation. Existing Template-import assertions remain
unchanged. Exact commands, outputs and baseline comparisons accompany the review
package. The following verification was executed for the reviewed Slice 1
implementation; acceptance closure does not rerun these gates:

| Verification | Result |
| --- | --- |
| Focused Event and existing Template import | **39/39 PASS**: 23 new Event tests and 16 unchanged Template tests |
| Established Node suites plus sync-core/integration/KISS regressions | **661/661 PASS** with Node v22.22.1 |
| Existing full Chromium application/PWA suite | **PASS on unmodified repeat**, including Template import, Workspace, runtime, navigation and Recovery |
| Focused Runtime App and navigation browser suites | **PASS** |
| Generated 41-file artifact, real offline cold start and missing-cache negative control | **PASS**, prepared PWA version remains 92 |
| Existing mocked-sync browser suite | **PASS**, including real IndexedDB; no real Google service |
| Changed-module syntax, complete-diff whitespace, scope and local references | **PASS** |

The initial sandbox Node run was blocked by process/loopback permissions; the
authorized host run passed. An initial full Chromium run hit a Library focus
`TypeError`; the same unchanged full suite subsequently passed. An auxiliary
isolated Workspace runner with different setup failed Recovery-button text
geometry on both baseline and candidate; the established full harness passed
those same geometry assertions. Logs retain these observations without weakening
assertions or claiming a deterministic diagnosis. These earlier non-deterministic
browser observations remain unresolved; technical acceptance does not close them.
No Firefox, physical-device or actual cross-device import acceptance is established
by these runs.

The Event adapter is deliberately unmounted and outside the unchanged 41-file
public artifact; the shared Template transaction remains packaged. No new public
Import/Export interaction, naming/collision numbering, filenames, suspended export,
complete-data-export removal, synchronization, backup/restore, timer semantics,
version or deployment changes. Automated/simulated evidence does not establish
physical-device, actual file transfer between devices or Owner visual/integrated
portability acceptance; the Owner’s 15 local sample files were not supplied or
verified.

**Historical Slice 1 acceptance closure GO (completed at `c694e390`):** commit and publish exactly the nine reviewed
files to `develop` with `[skip ci]`, then verify parent, inventory, unchanged
source/test hashes, local/remote identity, clean tree, empty index, unchanged
remote `main` and absence of deployment. **STOP after the confirmed remote
checkpoint.** No further implementation, Slice 2 authorization, version bump or
deployment. Staging remains accepted v92; Production remains NO-GO.

## Slice 2 — Import Preparation & Naming implementation checkpoint

**Independent Slice 2 technical review and focused S2-F001 re-review: ACCEPTED,
2026-12-07. S2-F001 CLOSED.** Remaining findings: 0 Blocking, 0 Major, 0 Minor.
Initial independent review required one Major correction (0 Blocking, 1 Major,
0 Minor); its history and the remaining reviewed Slice 2 scope are preserved.
Baseline: `develop`, `c694e390f5b5e08e5ed1afcfeadec12609667b01`, matching
remote `develop`. Slice 1 technical acceptance and remote checkpoint remain
intact. The historical Slice 2 implementation GO authorized only this internal
preparation/naming foundation and its verification/documentation. D-001–D-016,
T-001–T-003, historical preflight classifications, remaining slice boundaries and priorities
are unchanged; the earlier Slice 1 closure STOP is superseded only for Slice 2.

- [Shared internal entry](../src/js/editor-native-import.mjs),
  `createNativeImportService({ writer, createId })`, exposes
  `prepareImport(text, completeStoreSnapshot)`, `persistImport(candidate)` and
  `reconcileImport(ticket)` through the existing native transaction protocol.
  Strict native content determines Template/Event type and Event lifecycle.
  Invalid native content retains parser validation codes; valid complete-data
  snapshots and ACTIVE Events are explicitly unsupported before ID generation.
  Filename, Library tab and caller-supplied type play no role.
- Preparation validates an isolated complete aggregate snapshot without I/O,
  persistence, activation or ownership claims. It reuses the extracted Slice 1
  Template/Event preparation operations, preserving identity/provenance,
  checkpoint and immutable-history contracts. The candidate contains the native
  kind, independent Template or Event entry, captured aggregate revision and
  `naming.originalName` / `naming.proposedName`; their difference identifies a
  collision for later UX. Event lifecycle/started state remain authoritative in
  the validated entry. Only the current plan's name changes; immutable Start
  names, checkpoints, historical measurements, notes and source records remain
  untouched. Pure Store insertion validation also rejects ineligible IDs before
  a candidate is returned.
- Naming reads every record in the relevant complete Template or Event namespace,
  including ACTIVE Events, without page/group/visibility filters or a protected-ID
  exception. Exact canonical names preserve case, internal whitespace and Unicode
  normalization differences. Only an identical-name collision activates numeric
  suffix interpretation; highest matching suffix plus one avoids gaps and nested
  numbering. Decimal suffix arithmetic preserves precision beyond JavaScript's
  safe integer range without introducing a stored counter.
- Length handling uses code-point-safe prefix truncation under the existing
  **120 UTF-16-unit** validator. It truncates only as required for the final
  suffix, includes colliding truncated families in the maximum scan and handles
  digit-width transitions. Final candidates pass strict native/domain validation;
  ordinary creation/editing and duplicate-name permissions remain unchanged.
- Confirmation reuses the exclusive Writer, aggregate revision check, confirmed
  readback and exact-source/target read-only reconciliation. Candidate name and
  ID are copied before awaiting the Writer, never recalculated/replaced on
  conflict or uncertain acknowledgement. Concurrent changes reject rather than
  rebase, rename, merge or overwrite. Uncertainty retains the existing isolated
  ticket; no automatic retry or durable unfinished-import Recovery is added.
  Slice 3 must use this shared entry rather than add another import architecture.

### Slice 2 verification and limits

[New focused regressions](../tests/editor-native-import.test.mjs) cover all five
supported variants, canonical/exact comparisons and separate complete namespaces,
all Event lifecycle groups, repeated imports, numbered names/gaps, suffix precision,
120-unit/Unicode boundaries, truncation collisions and digit-width transitions.
They also cover strict invalid/unsupported/ACTIVE/backup rejection, zero-phase
planning, identity/content isolation, regular suspended Resume with preserved
Start history/frozen clock, concurrent name insertion, confirmation-time candidate
isolation, rejected writes/locks and read-only uncertain-write reconciliation.
The existing Template/Event tests and assertions are unchanged.

| Initial Slice 2 verification (before S2-F001 correction) | Result |
| --- | --- |
| Shared preparation plus existing Template/Event import tests | **84/84 PASS**: 45 new and 39 unchanged tests |
| Full established Node/domain/Store/runtime/portability and synchronization regressions | **706/706 PASS**, Node v22.22.1; includes packaging safeguards |
| Established full Chromium application/PWA suite | **PASS**, including public Template import, Workspace, runtime, navigation and Recovery |
| Generated artifact, real offline cold start and missing-cache negative control | **PASS**, v92; same 41-file inventory |
| Baseline/candidate packaged comparison | Only `editor-template-import.mjs` bytes change; extracted preparation preserves its public adapter behavior. Event/common internal adapters remain unmounted and outside the public artifact. |
| Changed-module/test syntax, complete-diff whitespace, scope and local references | **PASS** |

Exact commands, outputs, inventories, file hashes and complete diff (including
new files) accompany the review archive. During test development, the new Resume
test incorrectly assumed a checkpoint for a never-started suspended Event and
then a null READY clock; its fixture/options/assertions were corrected to the
existing regular Resume contract. No product Resume change or weakening of
existing assertions was needed. Final focused/full runs pass.

**S2-F001 correction verification, 2026-12-07:** the suffix regex now uses
dotAll (`s`) so canonical names containing internal line breaks participate in
the existing highest-suffix scan and suffix removal. Four added regressions
reproduced both reported failures before the fix, separately in the Template
and Event namespaces: `A\nB` with `A\nB` / `A\nB (1)`, and `A\nB (1)` with
`A\nB (1)`, both now propose `A\nB (2)` (`\n` denotes an actual newline).
No canonical validation, whitespace normalization, naming policy or existing
assertion changed. Fresh correction runs: **88/88 focused PASS** (49 shared
preparation tests and 39 unchanged Template/Event tests), **710/710 full Node
regressions PASS**, Node v22.22.1; syntax, whitespace, scope and reference checks
also pass. The correction archive includes the before-fix failures, correction
diff, final changed-file hashes and fresh logs.

Browser and artifact rows above remain initial Slice 2 evidence, not newly
executed correction checks. Only the unmounted shared module, its tests and this
checkpoint change in S2-F001; packaged product bytes and public integration paths
are unchanged, so additional browser/packaging runs were not required.

Independent acceptance verified both review archives, internal checksums,
correction diff, final file-hash inventories and relevant test logs. Both reported
naming failures were independently executed against the original and corrected
functions and are resolved. Full checkout reproduction and complete independent
test re-execution were not performed. Acceptance closure verified the current
complete cumulative diff and all nine final hashes against the correction archive;
source and tests remain byte-for-byte reviewed. No product tests were rerun for
this documentation closure. This is technical acceptance, not public UX or
integrated portability acceptance.

The unresolved non-deterministic browser observations in the
[Slice 1 limits](#slice-1-verification-and-limits) remain recorded and open; this
successful run does not diagnose or close them. No Firefox, physical-device,
actual cross-device transfer or Owner sample compatibility verification was
performed. Mocked synchronization is covered by the fresh Node suites; its
unchanged browser harness was not rerun in Slice 2. Clock-specific localized
public feedback remains the deferred T-001 UX obligation. Memory-only unfinished
import candidates/tickets retain the accepted Recovery limitation.

No new public import/export interaction or v92 capability change, ordinary naming
restriction, Schema/Store contract, timer semantics, archive permission, sync,
backup/restore, sample infrastructure, version or deployment change.
**Historical Slice 2 acceptance closure GO (completed at `8fe23ba4`):** commit and publish exactly the nine reviewed
files to `develop` with `[skip ci]`, then verify expected parent, exact inventory,
unchanged source/test hashes, local/remote identity, clean tree, empty index,
unchanged remote `main` and absence of deployment. **STOP after the confirmed
remote checkpoint.** No further implementation, Slice 3 authorization, version
bump or deployment. Staging remains accepted v92; Production remains **NO-GO**.


## Slice 3 — Import UX implementation checkpoint

**Independent technical and screenshot-based UX review: ACCEPTED, 2026-12-07.**
0 Blocking, 0 Major, 0 Minor findings; no corrective implementation required.
Baseline: `develop`, `8fe23ba4596942e9481dd0ec1f1228202095bba2`, matching remote
`develop`; remote `main` remains `f430c78a2e1e762d01178b8b31894643ab97f0b7`.
The Owner authorizes technical acceptance closure, the exact reviewed 23-file
commit and publication to `develop` with `[skip ci]`, followed by remote
verification only. D-001–D-016, T-001–T-003, accepted Slices 1/2, preflight history
and remaining gates stand.

Accepted evidence: `easytimer-import-export-slice3-import-ux-review.tar.gz` in the
established persistent review location. Independent review verified archive
checksums, all 23 delivered file hashes, relevant implementation and diff
sections, test logs and eight representative screenshots. Complete independent
test re-execution and full checkout reproduction were **not performed**.
Acceptance closure verified the current complete diff and all 23 hashes
byte-for-byte against the archive before documentation-only status updates;
reviewed non-documentation files remain unchanged. No product tests are rerun
for this closure. Owner visual/interactive and integrated portability acceptance
remain pending. The temporary follow-up action placement remains subject to
Owner visual acceptance; no correction is requested.

- [App](../src/js/app.js) mounts the accepted
  [shared native import service](../src/js/editor-native-import.mjs) in place of
  the public Template-only adapter. No parser, naming or persistence algorithm
  is duplicated or changed. [Workspace](../src/js/editor-workspace.mjs) uses a
  complete freshly read Store snapshot only for explicit file preparation;
  confirmation retains that candidate/name/identity/revision. Existing Writer
  acknowledgement and read-only reconciliation remain authoritative.
- Both data-derived Library entry states open one hidden native picker directly.
  The native Store contains own Templates, not legacy built-in examples. Built-in
  provenance on an independent Event still represents an owned Event. Cancel
  retains the Library or existing review; same-file selection is reset on direct
  activation. Generation checks discard stale file-read/snapshot completions.
- The compact review reuses the Card/category/summary and explicit Info controller,
  adds filename/type/lifecycle/started state and uses the prepared collision name.
  It excludes ordinary Card actions and Editor content. Explicit confirm, another
  file and cancel use existing tokens/44px targets, DE/EN and Light/Dark. Pending
  writes block duplicate confirmation; uncertain results retain memory-only tickets
  and block cancellation/new import. Invalid/unsupported/ACTIVE/backup/oversize,
  read/write rejection, revision conflict and reconciliation feedback is localized.
- Confirmed persistence/readback or target reconciliation installs its returned
  Store snapshot, then reuses identity-based tab/group/page/focus navigation and
  existing sorting. It does not activate or open an Editor/Timer. Success offers
  the temporary follow-up beside feedback, replacing the regular Import entry.
- T-001 clock-specific feedback is wired at regular Library/Picker Resume and
  Completion, and active Completion. The clock guards, runtime/ownership, Store,
  schema and historical content contracts are unchanged.
- The [package allowlist](../tools/release/package.mjs) and
  [offline precache](../src/service-worker.js) now include the native and Event
  import modules: **43 packaged files**, with PWA/assets still **v92**. This is
  an undeployed intermediate development artifact; integrated release remains
  gated on Slice 4 acceptance and a separate GO. Public complete-data export is
  retained separately from the removed permanent import area until Slice 4.
  Export filenames, suspended export and its explanation remain untouched.
  The existing FAQ's DE/EN import paragraph reflects the new individual-import
  boundary; no information-page design or export capability changes.

### Slice 3 verification and limits

The implementation's execution logs and exact commands accompany the accepted
complete review diff, file inventory/hashes, artifact inventory and screenshots.
These are retained implementation results, not new acceptance-closure test runs.

| Fresh verification | Result |
| --- | --- |
| Focused shared/Template/Event import and packaging tests | **90/90 PASS** (88 import + 2 packaging) |
| Full established Node/domain/Store/runtime/portability/synchronization regressions | **710/710 PASS**, Node v22.22.1 |
| Full Chromium application/PWA regression | **PASS on final repeat**, Chrome 158.0.8127.88; before the final FAQ-only copy alignment (subsequent packaging/offline checks include it); earlier failures retained below |
| Focused Library/Import browser regression | **PASS**, final real Enter/pointer confirmation and screenshot run |
| Focused real App runtime browser regression | **PASS**; real active Completion clock rejection preserves history/ownership with DE/EN feedback |
| Generated 43-file artifact, stopped-server offline cold start, disabled HTTP cache and missing-cache negative control | **PASS**; all five variants imported from on-disk files through the public native input. Real regular Resume/suspended Completion clock rejection preserves imported content in DE/EN; import while a destination Session owns runtime preserves exact paused clock/identity/progress and regular return. |
| Development-only mocked-sync browser suite | **PASS**; actual IndexedDB, mocked HTTP, no real Google integration |
| Syntax, complete-diff whitespace and local references | **PASS**, including all 355 local references in the seven changed documents; review archive includes verified patch reconstruction and checksums |

[Import browser regressions](../tests/editor-import-browser.mjs) use the real
Writer/shared service with controlled storage faults and disposable Workspace
records. They cover all five variants from the opposite tab; empty/populated
collections; pointer/keyboard picker activation and simulated cancellation;
preview isolation, Info, exact candidate confirmation; duplicate prevention;
known rejection, conflict and read-only source/target/divergent reconciliation;
identity tab/group/page/focus navigation and unchanged existing runtime/archives.
The ordinary packaged-App offline test additionally exercises actual on-disk
native File selection, both new transitive modules and the actual clock guards.
These are browser automation and simulated timestamps, not physical-device or
actual cross-device acceptance. Screenshots cover DE/EN, long/collision names,
zero phases, all supported variants, open Info, success/error/uncertain states,
desktop Light/Dark and narrow/mobile widths. Owner visual/interactive acceptance
is pending; screenshot-based independent review does not replace it.

During test development, stale selectors/assertions for the superseded import
area/navigation, an accumulated fixture listener, fixture ID leakage and an
incorrect page-size assumption were corrected. Existing zero-phase/incomplete
Template round-trip assertions now expect only the accepted import name suffix
and additionally verify source preservation and independent ID/revision. The new
focus assertion exposed
and corrected the review's heading-before-confirm focus priority. Earlier test
attempts are retained. The complete-suite repeat also reproduced the already
recorded non-deterministic Library focus TypeError; its assertions remain intact.
No diagnosis or resolution of that observation, or the earlier baseline Recovery
geometry observation, is claimed. See [Slice 1 limits](#slice-1-verification-and-limits).

No Firefox, physical-device, actual cross-device transfer or Owner sample-file
compatibility verification. Unfinished candidates and reconciliation tickets
remain memory-only; no durable unfinished-import Recovery expansion. Slice 4
integrated portability/manual sample acceptance remains open. No source Template
creation, ordinary naming restriction, timer change, full-library restore,
connected storage, special samples, Slice 05.3 or Package 06 work.

**Historical Slice 3 acceptance closure GO (completed at `e53f523d`):** STOP after
the authorized remote technical acceptance checkpoint. No further
implementation, Slice 4, version bump or deployment. Staging remains accepted
v92; Production **NO-GO**.

## Slice 4 — Export UX & Portability Integration checkpoint

**Independent technical, screenshot-based UX and integrated portability evidence
review: ACCEPTED, 2026-12-08.** 0 Blocking, 0 Major, 0 Minor findings; no corrective
implementation required. Implementation prepared on 2026-12-07 against baseline
`develop`, `e53f523d83c69149348d62b3b9ba31e20e1cdc1e`, matching remote `develop`
at preflight; remote `main` remains
`f430c78a2e1e762d01178b8b31894643ab97f0b7`. Initial tree/index were clean.
The separate Slice 4 GO supersedes only the preceding implementation STOP.
D-001–D-016, T-001–T-003, accepted Slices 1–3, priorities and release gates stand.

- [Workspace](../src/js/editor-workspace.mjs) adds Export to both suspended
  menus, preceded by the visible neutral two-sentence DE/EN explanation. The
  existing popover/menu semantics, keyboard/dismissal/focus controller, central
  tokens and 44px targets are reused. Internal scrolling in a tall menu no longer
  remeasures its natural height and resets its scroll position; Window and
  VisualViewport scroll events retain ordinary positioning.
- All individual exports read the current validated Store snapshot through the
  existing Planner read path, resolve the selected identity and serialize strictly.
  Missing, unreadable or now-ACTIVE sources fail closed. There is no Store write,
  activation, ownership operation, source deletion or new confirmation. The
  existing download adapter requests a browser download and restores overflow
  focus; it does not claim that the user's filesystem saved a file.
- [Filename helper](../src/js/editor-portability.mjs) uses the current object
  name, lowercase readable `easytimer-template-` / `easytimer-event-` slugs, existing
  Unicode/decomposition sanitization conventions and a 64-UTF-16-unit slug bound
  without splitting astral characters. No identity/date suffix or object-name
  normalization is introduced. Public labels are Export (JSON) / Exportieren (JSON).
- The dedicated public complete-data section, copy and wiring are removed,
  including its obsolete development setup focus hook. Internal
  `serializeEditorBackup()` and its strict validation/tests remain unchanged.
  The existing FAQ now describes the actual development capability boundary.

| Current local public operation | Event Template | Planned | Suspended never started | Suspended started | Completed | ACTIVE |
| --- | --- | --- | --- | --- | --- | --- |
| Individual native Export / Import | Yes / Yes | Yes / Yes | Yes / Yes | Yes / Yes | Yes / Yes | Excluded / Excluded |

Complete-data serialization remains internal; full restore, bulk import and
connected storage are unsupported. The preceding capability/preflight tables
retain their historical/deployed-v92 meaning.

### Slice 4 verification and limits

The review archive includes complete tracked/new diff, exact inventory/current
and baseline hashes, successful/failed logs, reproducible commands, actual exported
JSON documents and representative screenshots. Fresh implementation execution on
2026-12-07, reused unchanged for this technical acceptance closure:

| Verification | Result |
| --- | --- |
| Focused portability, shared/Template/Event import and packaging | **105/105 PASS** |
| Full Node/domain/Store/runtime/portability and established synchronization suites | **711/711 PASS**, Node v22.22.1 |
| Focused Chromium Library/import/context suite | **PASS**; DE/EN Light/Dark, 320/390/1024/1440, pointer/keyboard, focus, menu scrolling and visible explanation |
| Complete Chromium application/PWA suite | **PASS** on the complete repeat; initial failed attempt retained below |
| Established development-only mocked synchronization browser suites | **PASS**; native IndexedDB and mocked HTTP, no real Google access |
| Generated 43-file artifact, stopped-server offline cold start and missing-cache negative control | **PASS**, prepared PWA/assets remain v92 |
| Integrated public offline portability, two independent Chromium profiles | **PASS**, seven actual downloaded documents covering all five variants plus phase overtime and between-phase READY |

[Integrated browser verification](../tests/editor-portability-browser.mjs) uses
the ordinary packaged App, actual browser downloads to disk and the public native
picker/preview/confirmation flow. Both profiles cache the same artifact before
the HTTP server stops; HTTP cache is disabled. Four seeded active scenarios use
the public Suspend action before Export. Every document is imported twice into
an independent destination with colliding foreign identity/name, unrelated content,
an immutable archive and an active paused Session. Assertions compare all existing
records and runtime exactly, preserve complete imported content/history/checkpoint
bindings, require acknowledged persistence, and verify identity-based tab/group/
page/focus navigation and unchanged source data. Completed copies stay completed.

Separate regular Resume scenarios cover both suspended variants, including phase
overtime and between-phase READY. Frozen clocks, configured Rundown, immutable
Start/Attempt, outcomes, resources and workshop notes survive. Transfer/waiting
time adds no active duration; an explicit subsequent five seconds of activity adds
exactly five seconds. Started variants reject an incompatible destination clock
with the accepted DE/EN feedback and unchanged stored progress; correcting the
controlled clock permits regular Resume. Destination continuation leaves the
source unchanged. These are isolated-profile browser automation with simulated
history/timestamps, **not physical cross-device transfer or Owner acceptance**.

Existing assertions for obsolete JSON labels/filenames and the deliberately
removed public complete-data export were replaced with the approved labels,
read-only individual behavior, public absence and explicit internal serializer
round-trip checks. Domain/Store/timer/import contracts and all existing Node
assertions are preserved. Filename regressions cover numbering, punctuation,
line breaks, Unicode/astral boundaries and maximum names. Context regressions
also cover fresh changed sources and rejection of missing, now-ACTIVE and
unreadable sources without writes/downloads.

Initial focused browser execution found that the longer menu's internal scroll
reset its position, preventing pointer activation of lower actions; the next run
exposed non-Node Window scroll targets in the new guard. Both corrections are
within the shared popover controller, with original assertions retained; the
successful focused repeat and failed logs are included. The initial complete
Chromium run subsequently reached zero-phase planning and failed on an obsolete
synchronous-export/detached-Card test assumption. The test now waits for validated
export completion and resolves the current Card after tab/disclosure rerenders;
its content assertions remain intact. The complete repeat passed. All attempts
are retained. The unresolved earlier non-deterministic Library focus and Workspace
Recovery geometry observations remain open; see
[Slice 1 limits](#slice-1-verification-and-limits).

No Firefox, physical-device, actual cross-device transfer or Owner 15-sample
compatibility verification. No Owner visual/interactive or integrated portability
acceptance is claimed. Native picker cancellation retains Slice 3's simulated
coverage; candidates/tickets remain memory-only with no durable unfinished-import
Recovery. Temporary follow-up Import placement and final contextual Export
presentation remain for Owner visual acceptance, without a cosmetic change here.
No synchronization, source handover,
full-library restore, special sample infrastructure, Slice 05.3 or Package 06 work.

### Slice 4 independent acceptance and closure — 2026-12-08

Accepted evidence: `easytimer-import-export-slice4-export-portability-review.tar.gz`
under `/home/noxvo/review-evidence/easytimer/2026-12-07/`. Independent review
inspected internal archive checksums, all 20 delivered file hashes, relevant
product/test diffs, verification logs, seven actual exported native JSON documents
and four representative suspended-context screenshots. Complete independent
checkout reproduction, strict parser execution against the sample files and
complete test re-execution were **not performed**. This acceptance concerns the
technical implementation and evidence; it does not establish Owner visual,
interactive or actual physical-device portability acceptance.

Acceptance closure verified the current complete cumulative diff and all 20 file
hashes byte-for-byte against the accepted archive before status updates restricted
to the seven reviewed Markdown documents. All 13 reviewed product/test files,
including FAQ, CSS and the new integrated browser module, remain byte-identical.
No product tests are rerun for this closure; the complete successful/failed
verification history and all limits above remain unchanged.

The historical Slice 4 closure GO authorized the exact reviewed 20-file acceptance
commit and publication to `develop` with `[skip ci]`, followed by expected-parent,
file inventory,
product/test integrity, local/remote identity, clean tree/empty index, unchanged
remote `main` and no-deployment verification only. All four slices are technically
accepted and remotely secured at `4dd03214b72a8bfbfeb07367a62c1a5e58766add`;
**Import/Export Evolution is not closed**. Expected parent, exact 20-file scope,
reviewed product/test hashes, local/remote identity, clean tree/empty index,
unchanged main and no deployment were verified at that checkpoint.

The subsequent separately authorized integrated v93 rollout is owned by
[RC-002](RC-002_PRODUCTION_DEPLOYMENT.md#v93-integrated-importexport-staging-rollout--2026-12-08).
It supersedes the completed acceptance-only STOP solely for version preparation,
release verification, publication, Staging deployment and release documentation.
The later corrective v94 GO and actual failed-v93-profile recovery are owned by
[RC-002's current checkpoint](RC-002_PRODUCTION_DEPLOYMENT.md#v94-corrective-staging-rollout--2026-12-08);
all implementation decisions, technical acceptances and limits remain unchanged.
Owner interactive UX, own sample compatibility, actual physical-device portability
acceptance and package closure remain open. No further implementation or
subsequent package is authorized; Production **NO-GO**.

## Owner acceptance and package closure — 2026-12-21

On 2026-12-21 the Owner explicitly confirmed **successful Staging v94 acceptance**
of five areas:

1. Import preview and return to the Library.
2. Export, filenames and explanatory copy.
3. Compatibility with the Owner's existing personal sample files.
4. Actual cross-device continuation of a suspended Event.
5. Unchanged state of the original Event on the source device.

**Import/Export Evolution is CLOSED** on deployed Staging v94
(`fe9a82505947e683f67df090e6b1ec2a6ce5c698`). D-001–D-016, T-001–T-003, all four
slice acceptances and their recorded limits are unchanged. This closes the
previously pending Owner interactive UX, own-sample compatibility and actual
cross-device portability items.

**Kind of evidence.** This is Owner-reported manual acceptance, recorded as
reported; the confirmation is the Owner's statement in the 2026-12-21 checkpoint
instruction and no separate evidence archive exists. It is distinct from the
automated and independent technical verification above (v94 candidate suites,
live verification dated 2026-12-08 and the independent final technical release
review of 2026-12-09), which are unchanged and are not extended by this
acceptance. No test was run for this closure.

**Not inferred.** No specific device, operating system or browser version, Firefox,
installed-PWA or iPhone variant, further sample file beyond the Owner's personal
set, or scenario outside the five named areas is claimed. Historical v93 remains
NOT accepted. The earlier unresolved non-deterministic browser observations and
the documented memory-only handling of unfinished imports (no durable
unfinished-import Recovery) are unchanged. The temporary follow-up Import
placement stays as deployed; any later placement or copy refinement belongs to the
frozen final-visual-polish intention
([Editor Freeze](backlog.md#editor-freeze-and-production-readiness-priority--2026-12-21)).

Production v67 remains **NO-GO** until the remaining release gates close (the
incompatible Planning-write safeguard was retired on 2026-12-21); the
[Production Readiness preflight](RC-002_PRODUCTION_DEPLOYMENT.md#production-readiness-preflight--2026-12-21)
owns the current gate register. No implementation, version change, deployment or
subsequent package is authorized by this closure.
