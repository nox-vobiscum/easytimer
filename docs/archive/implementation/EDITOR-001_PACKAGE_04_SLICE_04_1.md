# EDITOR-001 — Slice 04.1 local verification

**Date:** 2026-12-01 · **Stage:** independent re-review ACCEPTED;
Owner-authorized local checkpoint commit. R-001/R-002 are closed with no blocking
findings. No push, merge, deployment, release preparation or version bump.
Approved decisions, scope and ordering proof remain DRY in
[Package 04](../../PACKAGE_04_LIBRARY.md).

## Preflight

- Actual checkout: `develop`, initially clean, HEAD and fetched
  `origin/develop` both `8d897af6ec7e258a5317382f4aadb6f5778b2503`.
- No applicable `AGENTS.md` found. Read the binding briefing, Package 01–03,
  UX-001/002, evolution, terminology, backlog, implementation and affected tests.
- Initial preflight correctly stopped for the absent Event creation timestamp.
  The Owner then approved reverse authoritative insertion order conditional on
  verifying creation-order preservation, and clarified/approved D1 and D2.
  [The verified contract](../../PACKAGE_04_LIBRARY.md#ordering-contract-and-verified-basis)
  satisfies newest-created first without a timestamp or Schema/Store change.
- Existing identity-based return boundaries, lifecycle eligibility, central
  theme CSS and regression coverage were inspected before implementation.
  No remaining data-contract conflict was found.

## Original checkpoint verification results

Environment: Linux, Node `v22.22.1`, `/usr/bin/google-chrome`, localhost
disposable test servers and browser profiles. Server tests required execution
outside the listener-restricted sandbox. An initial sandbox-only Node attempt
failed three server cases with `listen EPERM`; the complete rerun passed without
exceptions. Existing assertions and safety guards were retained.

| Check | Result | Local raw evidence |
| --- | --- | --- |
| All Node test files, including tools/server regressions | 625 passed, 0 failed/skipped | [node-all.log](../../../.local-evidence/slice-04-1/node-all.log) |
| Focused Library order + Workspace boundary | 12 passed (3 ordering + 9 boundary) | [node-focused.log](../../../.local-evidence/slice-04-1/node-focused.log) |
| Entire browser suite | PASS, exit 0; no inherited CDP waiver | [browser-all.log](../../../.local-evidence/slice-04-1/browser-all.log) |
| Focused Library presentation | PASS, seven checkpoints | [library.log](../../../.local-evidence/slice-04-1/library.log) |
| Workspace, reload, recovery and IOS-001 | PASS | [workspace.log](../../../.local-evidence/slice-04-1/workspace.log) |
| Identity/navigation boundaries | PASS | [navigation.log](../../../.local-evidence/slice-04-1/navigation.log) |
| Zero-phase planning / strict Start boundary | PASS | [planning.log](../../../.local-evidence/slice-04-1/planning.log) |
| Unspecified/invalid timeboxes | PASS | [duration.log](../../../.local-evidence/slice-04-1/duration.log) |
| Public Picker/Editor/lifecycle cutover | PASS | [cutover.log](../../../.local-evidence/slice-04-1/cutover.log) |
| App Runtime/exit/recovery boundaries | PASS | [runtime.log](../../../.local-evidence/slice-04-1/runtime.log) |
| Syntax and whitespace | `node --check` on Workspace/new browser test and `git diff --check`: PASS | Local command results |

The focused Library checks cover both populated and empty tabs, per-tab
emptiness, all four lifecycle groups/counts/defaults, independent choices across
language rerenders, Editor return, actual import and deletion, fresh-visit reset,
localized A–Z with identity ties and newest-created group ordering. Clean Back,
Save & Back, discard and archive Back assert target focus, visible tab/group and
exact authoritative write counts. Creating a Template from Events returns to
Templates after Save; discarding an unpersisted Template retains Events.

Recovery checks cover named Template/Event drafts, localized type/time,
continuation and confirmed discard, explicit read-only diagnostics/export,
pending Template/Event tickets, conflict/no writable continuation, corruption,
load/restore failures and retry, uncertain writes, cleanup failures and legacy
partial-plan rollover. Recovery coexists with both genuinely empty tabs and
disappears when no entries/errors/notices remain. The existing reader accepts
safe-integer checkpoints outside JavaScript Date's range; the presentation now
uses a localized fallback, retains raw export and leaves eligibility unchanged.

Keyboard checks exercise tab ArrowLeft/Right wrap, Home/End, Tab into the active
panel, native disclosure Enter/Space and visible focus. DE/EN populated Library
geometry runs at 320, 768 and 1280 CSS px in Light/Dark/System, with >=44px visible
interactive targets and no horizontal overflow. Empty states run at 320px;
Recovery at 320/1280px. System follows emulated light/dark OS preference.
The tests use the actual theme action and assert active theme after resize;
screenshots wait for paint. Existing IOS-001 viewport feedback and sticky-action
regressions remain passing.

Reproduce the full checks from the repository root:

```bash
node --experimental-test-isolation=none --test --test-reporter=tap \
  tests/*.test.mjs tools/app-sync/*.test.mjs tools/sync-core/*.test.mjs \
  tools/sync-integration/*.test.mjs tools/sync-kiss-model/*.test.mjs \
  tools/sync-poc/*.test.mjs
EASYTIMER_BROWSER=/usr/bin/google-chrome node tests/browser-check.mjs
EASYTIMER_BROWSER=/usr/bin/google-chrome EASYTIMER_LIBRARY_ONLY=1 \
  EASYTIMER_SCREENSHOT_DIR=.local-evidence/slice-04-1 node tests/browser-check.mjs
```

## Original checkpoint visual evidence and limits

Screenshots use controlled synthetic records with the production Workspace,
central CSS, real services and in-memory storage. They are browser captures,
not design mockups or physical-device evidence. Representative captures were
visually inspected for hierarchy, readable copy, focus, wrapping and theme fit.
The evidence directory contains 34 PNGs spanning both languages and themes.

| State | Representative evidence |
| --- | --- |
| Empty Templates, DE / Light / 320px | [Screenshot](../../../.local-evidence/slice-04-1/library-empty-templates-de-light-320.png) |
| Empty Events, EN / Dark / 320px | [Screenshot](../../../.local-evidence/slice-04-1/library-empty-events-en-dark-320.png) |
| Populated Templates, DE / Dark / 1280px | [Screenshot](../../../.local-evidence/slice-04-1/library-populated-templates-de-dark-1280.png) |
| All Event groups, EN / Light / 1280px | [Screenshot](../../../.local-evidence/slice-04-1/library-populated-en-light-1280.png) |
| Recovery, DE / Dark / 320px | [Screenshot](../../../.local-evidence/slice-04-1/library-recovery-de-dark-320.png) |
| Recovery, EN / Light / 1280px | [Screenshot](../../../.local-evidence/slice-04-1/library-recovery-en-light-1280.png) |
| Pending/conflicting/corrupt, deliberate diagnostics open | [Screenshot](../../../.local-evidence/slice-04-1/library-recovery-blocked-en-system-1280.png) |
| Recovery above genuinely empty Library | [Screenshot](../../../.local-evidence/slice-04-1/library-recovery-empty-en-system-1280.png) |

No physical iPhone/Safari, screen-reader or additional browser acceptance was
performed for Slice 04.1. Automated geometry/keyboard checks and visual inspection
do not establish full accessibility conformance or Owner acceptance. Regular
record card renderers and their existing narrow secondary-action wrapping remain
unchanged; redesign belongs to Package 05. Pagination/target paging, examples and
visibility retain their separate gates. There is no remaining failing local test
or implementation deviation. Historical CDP, legacy refresh, v88 reload and
DEVENV-001/sync observations remain open; a passing current aggregate does not
close those records. Production safeguards and reserved v89 remain untouched.

## Focused independent review — R-001 and R-002

The independent review accepts the architecture, insertion ordering approach,
functional Library structure and original regression evidence. Only two bounded
Recovery presentation findings remained. Their approved behavior is recorded in
[Package 04](../../PACKAGE_04_LIBRARY.md#approved-decisions--d1-and-d2); the
corrections below were submitted as local implementation and verification.
Their subsequent acceptance and the separate local commit authorization are
recorded below; neither authorizes a release.

- **R-001:** Ordinary restorable cards retain type, name, status, timestamp and
  primary Continue editing. One initially closed native More options / Weitere
  Optionen disclosure contains the existing details, export and eligible discard
  actions. Disclosures are independent, keep choices through tab/language
  rerenders and reset on a new visit. The summary includes the draft name in its
  accessible label, has a visible keyboard focus and a minimum 44px target.
  JSON remains a separate deliberate disclosure. A conflict detected on Continue
  shows its warning and details action without automatically expanding JSON.
  Pending/conflicting/corrupt cards retain directly visible warnings, review
  actions and their existing eligibility/confirmation boundaries.
- **R-002:** The welcoming heading and intro appear when at least one restorable
  draft is actually displayed. Otherwise, including partial-list failure and
  notice-only states, the neutral heading is Review local drafts / Lokale
  Entwürfe prüfen. Retry, alerts and pending-save review remain visible.

Only five implementation/test/documentation files changed relative to the
reviewed checkpoint: [Workspace](../../../src/js/editor-workspace.mjs),
[central CSS](../../../src/css/styles.css),
[Library checks](../../../tests/editor-library-browser.mjs),
[Package 04](../../PACKAGE_04_LIBRARY.md) and this existing review record.
New evidence is isolated under
[review-corrections](../../../.local-evidence/slice-04-1/review-corrections/).
The original 34 screenshots and ten logs remain unchanged. No Schema, Store,
Recovery service/format, Editor behavior, regular Library cards, lifecycle,
ordering, persistence, version or release file changed for these corrections.

### Focused verification

| Check | Result | Evidence |
| --- | --- | --- |
| Original product presentation, before correction | PASS; fresh before screenshots and geometry | [before-library.log](../../../.local-evidence/slice-04-1/review-corrections/before-library.log) |
| Final Library / Recovery presentation | PASS; all original Library assertions plus R-001/R-002 cases | [library.log](../../../.local-evidence/slice-04-1/review-corrections/library.log) |
| Existing Workspace / reload / pending Recovery / IOS-001 boundaries | PASS | [workspace-recovery.log](../../../.local-evidence/slice-04-1/review-corrections/workspace-recovery.log) |
| Recovery codec/service, Workspace boundaries and Library ordering | 64 passed, 0 failed/skipped | [node-recovery.log](../../../.local-evidence/slice-04-1/review-corrections/node-recovery.log) |
| Syntax and whitespace | PASS | `node --check` on the two changed JavaScript files; `git diff --check` |

The focused checks retain all existing assertions. Added coverage exercises
native summary Enter/Space, Tab to the details action, focused read-only JSON,
closing diagnostics with focus return, independent options state, rerender
retention, fresh-visit defaults, export, canceled discard and unchanged exact
Store/recovery bytes. Ordinary closed/open options are checked at 320px with
44px targets, visible focus and no overflow; the existing DE/EN Light/Dark/System
matrix remains. The two-card closed height must be at least 20% below its
expanded-options height. Pending-only, conflict-only, corrupt-only, failed-list
(including a failure after successful partial reading), notice-only and mixed
restorable/blocked headings are checked in both languages. A late adoption
conflict must leave JSON closed and Store/recovery data unchanged; its explicit
details action still exposes and focuses the diagnostic JSON.

One interim run exposed a deferred native `toggle` timing race: diagnostics could
rerender before the open options state had been remembered. The correction
records summary activation synchronously and retains the native disclosure
behavior. A same-task open-and-review regression now verifies visible, focused
diagnostics without waiting for `toggle`. The
[interim failure](../../../.local-evidence/slice-04-1/review-corrections/library-initial-timing-failure.log)
is retained separately; the final focused runs pass.

Reproduce the focused checks from the repository root:

```bash
node --experimental-test-isolation=none --test --test-reporter=tap \
  tests/editor-template-draft-recovery-service.test.mjs \
  tests/editor-draft-recovery.test.mjs tests/editor-workspace-boundary.test.mjs \
  tests/editor-library-order.test.mjs
EASYTIMER_BROWSER=/usr/bin/google-chrome EASYTIMER_LIBRARY_ONLY=1 \
  EASYTIMER_SCREENSHOT_DIR=.local-evidence/slice-04-1/review-corrections/after \
  node tests/browser-check.mjs
EASYTIMER_BROWSER=/usr/bin/google-chrome EASYTIMER_NATIVE_WORKSPACE_ONLY=1 \
  node tests/browser-check.mjs
```

### Before/after visual evidence

Fresh captures use the same synthetic production-Workspace fixtures at 320px
and 1280px. Both languages and Light/Dark ordinary states are captured, along
with DE/EN System blocked states and an expanded-options example. The extra
evidence contains 13 before and 14 after Recovery screenshots; unrelated Library
captures from these runs are omitted. Raw card heights and headings are in the
[before metrics](../../../.local-evidence/slice-04-1/review-corrections/before/library-recovery-metrics.json)
and [after metrics](../../../.local-evidence/slice-04-1/review-corrections/after/library-recovery-metrics.json).

For two ordinary cards at 320px, combined card height falls from **914.6 to
694.6px in DE (24.1%)** and **861.8 to 653.8px in EN (24.1%)**, identically in
Light/Dark. These sums exclude the unchanged gap between cards. At 1280px the
same cards fall from 415.5 to 399.5px (3.9%); the substantive density improvement
is at the required narrow width. Names, type, status, time and primary action
remain visible. Blocked captures show the neutral heading with directly visible
warnings and pending review. The before blocked example retains JSON deliberately
opened earlier in that visit; after captures start with diagnostic JSON closed.

| State | Before | After |
| --- | --- | --- |
| Ordinary, DE / Light / 320px | [Before](../../../.local-evidence/slice-04-1/review-corrections/before/library-recovery-de-light-320.png) | [After](../../../.local-evidence/slice-04-1/review-corrections/after/library-recovery-de-light-320.png) |
| Ordinary, EN / Light / 1280px | [Before](../../../.local-evidence/slice-04-1/review-corrections/before/library-recovery-en-light-1280.png) | [After](../../../.local-evidence/slice-04-1/review-corrections/after/library-recovery-en-light-1280.png) |
| Blocked, DE / System / 320px | [Before](../../../.local-evidence/slice-04-1/review-corrections/before/library-recovery-blocked-de-system-320.png) | [After](../../../.local-evidence/slice-04-1/review-corrections/after/library-recovery-blocked-de-system-320.png) |
| Blocked, EN / System / 1280px | [Before](../../../.local-evidence/slice-04-1/review-corrections/before/library-recovery-blocked-en-system-1280.png) | [After](../../../.local-evidence/slice-04-1/review-corrections/after/library-recovery-blocked-en-system-1280.png) |

[Expanded options at 320px](../../../.local-evidence/slice-04-1/review-corrections/after/library-recovery-options-open-en-system-320.png)
show all eligible actions while diagnostic JSON still requires an explicit
details action. Representative before/after captures were visually inspected.
Verification is automated/simulated Chromium on Linux; no new physical iPhone,
Safari, screen-reader or Owner acceptance is claimed. The complete historical
suite was not rerun for these bounded corrections; the focused checks above
are the final correction evidence. All historical unresolved findings and
production/reserved-artifact safeguards remain binding.

## Changed-file inventory

- Product code: [Workspace](../../../src/js/editor-workspace.mjs),
  [central CSS](../../../src/css/styles.css).
- New tests: [ordering](../../../tests/editor-library-order.test.mjs),
  [Library browser checks](../../../tests/editor-library-browser.mjs).
- Maintained regressions: [browser harness](../../../tests/browser-check.mjs),
  [Workspace](../../../tests/editor-workspace-browser.mjs),
  [navigation](../../../tests/editor-navigation-browser.mjs),
  [planning](../../../tests/editor-planning-browser.mjs),
  [timeboxes](../../../tests/editor-duration-browser.mjs).
- Canonical decisions/status: [Package 04](../../PACKAGE_04_LIBRARY.md),
  [briefing](../../BRIEFING.md), [backlog](../../backlog.md),
  [UX-001](../../EDITOR-001_UX-001_DECISIONS_2026-11-16.md),
  [UX-002](../../EDITOR-001_UX-002_MOBILE_DESIGN_2026-11-24.md),
  [evolution](../../SESSION_EDITOR_EVOLUTION.md),
  [terminology](../../TERMINOLOGY_MAPPING.md),
  [README](../../../README.md), [changelog](../../../CHANGELOG.md), this record.
- Local evidence: [.local-evidence/slice-04-1](../../../.local-evidence/slice-04-1/),
  34 screenshots and 10 verification logs. No production assets or reserved
  recovery artifact changed; the only modified product sources are the two above.

## Historical pre-acceptance working-tree checkpoint

HEAD remains `8d897af6ec7e258a5317382f4aadb6f5778b2503` on `develop`, matching
`origin/develop`. Index empty (`git diff --cached --name-only` has no output).
Exact `git status --short` at handover (all changes belong to this slice):

```text
 M CHANGELOG.md
 M README.md
 M docs/BRIEFING.md
 M docs/EDITOR-001_UX-001_DECISIONS_2026-11-16.md
 M docs/EDITOR-001_UX-002_MOBILE_DESIGN_2026-11-24.md
 M docs/SESSION_EDITOR_EVOLUTION.md
 M docs/TERMINOLOGY_MAPPING.md
 M docs/backlog.md
 M src/css/styles.css
 M src/js/editor-workspace.mjs
 M tests/browser-check.mjs
 M tests/editor-duration-browser.mjs
 M tests/editor-navigation-browser.mjs
 M tests/editor-planning-browser.mjs
 M tests/editor-workspace-browser.mjs
?? .local-evidence/
?? docs/PACKAGE_04_LIBRARY.md
?? docs/archive/implementation/EDITOR-001_PACKAGE_04_SLICE_04_1.md
?? tests/editor-library-browser.mjs
?? tests/editor-library-order.test.mjs
```

At this checkpoint work stopped for focused independent re-review of R-001/R-002.
The original review accepted the architecture, ordering, functional structure
and supplied regression evidence without accepting the corrections in advance.
No Owner acceptance, commit/push or release action was inferred from that evidence.

## Independent re-review acceptance and local checkpoint authorization — 2026-12-01

The Product Owner reports the focused independent re-review verdict **ACCEPTED**.
**R-001 and R-002 are closed; no remaining blocking findings.** The Owner
explicitly authorizes the local checkpoint commit of exactly the 19 accepted
source, test and documentation files, including these acceptance-status updates.
Local evidence and both review archives are excluded from the commit and retained
unchanged.

Read-only commit preflight confirmed `develop` at implementation baseline
`8d897af6ec7e258a5317382f4aadb6f5778b2503`, an empty index and no unexpected
changes. All 302 checkpoint files matched the accepted original review archive
plus the accepted correction archive before the authorized documentation updates:

- `EDITOR-001-Package-04-Slice-04-1-review-evidence.tar.gz`, SHA-256
  `8185fd088030cbe581c4ca5215c1029fc7254dc208685bfaece0f5a8a649642d`.
- `EDITOR-001-Package-04-Slice-04-1-correction-evidence.tar.gz`, SHA-256
  `efce6e819d23a222b0fc52b17c69efbce3b3c9d15e6c5d458d2bee66254c6874`.

Archive manifests and file bytes were verified. Application and test contents
remain identical to the accepted evidence; no tests were rerun for this
documentation and commit checkpoint. The retained interim timing-failure log
and final passing logs remain unchanged.

This is acceptance of the local implementation, separate from subsequent
Package 04 staging and physical-device acceptance. Staging remains Package 03 /
IOS-001 v90; no new physical iPhone, Safari or screen-reader acceptance is claimed.
No push, merge, deployment, release preparation, PWA version bump or Slice 04.2
implementation is authorized. All historical unresolved observations, mandatory
production safeguards, complete compatible-reader requirements and the exact
reserved v89 recovery artifact remain binding and unchanged. No previous staging
exception or waiver carries forward.
