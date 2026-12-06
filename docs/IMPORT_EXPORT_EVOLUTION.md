# Import/Export Evolution — Confirmed Concept

## Status and authority

**Owner decisions D-001–D-016 confirmed, 2026-12-04.** This is the single
authoritative concept for the next individual-object portability increment.
**Independent Concept Closure acceptance, 2026-12-06: ACCEPTED.** Both the complete
concept review and the complete four-document integration diff review passed:
0 Blocking, 0 Major, 0 Minor findings. Acceptance covers D-001–D-016,
supersessions, scope boundaries and documentation integration. The Owner
authorizes documentation acceptance closure, commit and publication to `develop`
with `[skip ci]` only.

Verification is limited to documentation: accepted evidence integrity, final
closure diff, cross-references, whitespace, exact file scope and local/remote Git
identity. No product tests or technical feasibility investigation are performed;
no implementation, physical-device or additional visual acceptance is claimed.
Implementation slicing, prioritization, product work, version change and
deployment remain unauthorized.

Baseline: `nox-vobiscum/easytimer`, `develop`,
`33b85ec5fd8444213ff1fd7a00feef61d2e006cc`. Staging v92 is technically verified
and Owner-accepted. Packages 01–04, Slices 05.1/05.2 and release-process
simplification remain closed; the
[RC-002 checkpoint](RC-002_PRODUCTION_DEPLOYMENT.md#v92-staging-rollout-checkpoint--2026-12-04)
owns delivery evidence and its actual verification limits. Production remains
**NO-GO**.

This is a **separate future implementation-package candidate**, with no binding
package number or implementation order. It is not an implicit extension of
Slice 05.3. Completing the previously scheduled concept discussion does not
authorize 05.3, Package 06 or any portability implementation.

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
| Package 05 deferred Import/Export discussion after 05.2 and before the 05.3 implementation decision | The discussion is complete and D-001–D-016 are confirmed here. Feasibility, slicing and implementation still require separate authorization; no implementation order is chosen. |
| Package 05 permits only READY completed-Event export as newly exposed functionality and excludes Event import | D-010/D-011 intentionally widen the future concept scope to symmetric inactive-object portability. They do not change existing capability classifications, the delivered matrix or authorize implementation in 05.3. |
| D-008 direct main-menu complete-data export | Superseded for this increment by D-010: internal serialization retained, public exposure withheld until corresponding import exists. |
| Earlier reusable Staging sample intention | D-016 defines individually importable representative files using regular Import; count, location, versioning and compatibility remain open. |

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

## Deferred intentions and feasibility questions

Deferred product intentions are complete-Library import/export, asynchronous
conflict-aware diff/delta synchronization, backup/restore, optional connected
storage and the future data-management area. Google integration is a candidate
context; an own database/accounts is a possible extension, not an architecture
decision. Live timer synchronization is separate. No scheduling or implementation
sequence is determined here.

The subsequent **Capability & Feasibility Preflight has not been performed**.
Its separately authorized scope must resolve these technical questions without
mistaking passive serialization for complete safe import:

- How to preserve every supported inactive lifecycle's full content/history while
  assigning independent identities and handling Execution, Attempt, Run,
  checkpoint and source-Template references safely.
- How suspended continuation preserves progress and measured time while excluding
  transfer/wait time, with regular resume and no automatic ownership transfer.
- How collision naming across complete namespaces, terminal-suffix families and
  canonical validation limits can preserve the confirmed preview name despite
  concurrent mutations. No lock, revision or retry design is selected here.
- Which existing parser, import, persistence/reconciliation, download, preview
  and navigation safeguards can be reused completely, and which require new
  functional work for the target. Preserve unfinished/uncertain-operation limits
  rather than silently treating them as solved.
- Whether the Owner's local sample files meet the eventual supported native
  contract; their contents have not been inspected in this task.

Exact suspended-Export copy and responsive placement await visual review. Sample
count, storage and versioning remain undecided. These are recorded open points,
not newly investigated blockers or implementation choices.

**Concept Closure is accepted; STOP after the remote documentation checkpoint.**
Technical feasibility, implementation slicing, prioritization and product work
require subsequent separate authorization.
