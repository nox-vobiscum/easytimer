# IOS-001 — Editor keyboard correction / PWA v90 local candidate

Date: 2026-11-30. **Expedited independent review PASSED on 2026-12-01.**
The Owner reports exact independent reconstruction of the accepted v90 inventory
and 11/11 boundary/packaging tests PASS. Staging rollout is separately authorized
after fresh operational confirmation; see the [execution checkpoint](IOS-001_V90_STAGING_ROLLOUT.md).
The preparation-only stop boundaries below describe the original review snapshot.
No implementation changes, production release, main merge or Package 04.
**Closure (2026-12-01):** Owner actual iPhone keyboard interaction/sticky
restoration and desktop functional Package 03 acceptance PASS. IOS-001 and
Package 03 are closed for staging on v90 `8a45cb3`. No broader device scenarios
are inferred. Earlier device-pending passages below describe the review snapshot;
historical observations and production safeguards remain open. See the
[final acceptance record](../../PACKAGE_03_SAVE_AND_DRAFT_LIFECYCLE.md#owner-staging-acceptance-and-closure--2026-12-01).

**Reconfirmed on staging v91 (2026-12-03):** Package 04 Owner manual acceptance
is 40/40 PASS, including physical iPhone verification and successful IOS-001
keyboard/sticky-action verification. See the [Package 04 acceptance record](EDITOR-001_PACKAGE_04_SLICE_04_2.md#owner-manual-staging-acceptance--2026-12-03)
for the reported scope. Non-blocking added-input visibility and information-field
auto-zoom follow-ups are tracked separately under [UX-021](../../backlog.md#ux-021--mobile-editor-focus-visibility-and-ios-auto-zoom);
they do not reopen the accepted IOS-001 feedback-loop correction. No application
change or broader device/zoom acceptance is inferred from that report. Subsequent
independently accepted UX-021 resource-focus/font corrections preserve IOS-001 and
leave phase focus unchanged. Subsequent Owner physical iPhone follow-up accepts
the residual UX-021 findings as non-blocking debt, without claiming resolution;
the canonical UX-021 record owns that disposition. IOS-001 remains closed.
Production remains NO-GO.

## Finding, authority and verified baseline

The Owner reports rapid continuous flicker, overlapping controls and an unusable
Editor when the actual iPhone keyboard opens on deployed v88. A static image
cannot establish stability. The Owner authorized this focused correction and a
v90 staging candidate, with a stop before commit/push/deployment.

- Local branch `develop`, HEAD and remote develop:
  `e888a942f874a6168614bf4a66140cb676f555dd`.
- Remote main: `81d86305a6ad84230675290c7d0ad35042d48177`.
- Read-only live preflight: all 41 staging files match accepted v88 bytes.
- Native WSL2 Linux `6.6.87.2-microsoft-standard-WSL2`, Node
  `/usr/bin/node` v22.22.1, Chrome `/usr/bin/google-chrome`
  158.0.8127.88 (native `/opt/google/chrome/google-chrome`). Native Chrome
  sandbox remains enabled. No Windows executable or `--no-sandbox` fallback.
- Eleven preexisting uncommitted v88 rollout-documentation files match the prior
  execution evidence's hashes. Their complete incoming patch and snapshots are
  preserved separately; the IOS-001 patch is relative to that incoming state.
- Applicable contract/DoD: [briefing](../../BRIEFING.md),
  [Package 03 checkpoint](../../PACKAGE_03_SAVE_AND_DRAFT_LIFECYCLE.md),
  [UX decisions](../../EDITOR-001_UX-002_MOBILE_DESIGN_2026-11-24.md),
  [DEVENV-001 findings](../../backlog.md#devenv-001--linux-development-verification-and-migration-findings),
  [packaging](../../RC-001_PRODUCTION_PACKAGING.md) and
  [deployment](../../RC-002_PRODUCTION_DEPLOYMENT.md).

## Verified feedback path and focused correction

In v88, `updateActionLayout()` writes visible-height, keyboard inset and measured
action height CSS properties. Those affect Editor padding, sticky bottom offset,
bar height/overflow and input scroll margins. It then measures the focused field
and bar, and may call `scrollBy()`. VisualViewport resize/scroll, window resize,
focus and the action-bar ResizeObserver can schedule it again. Added-phase title
focus calls the same correction immediately and after a viewport resize.

The final identical regression run on the preserved accepted **packaged v88**
uses an obscured/clamped field and feeds scroll, action resize and layout
notifications back into viewport events. It reports **14 programmatic scroll
requests during twelve sampled animation frames**, three root layout mutations
and two action resize notifications. It fails the zero-scroll assertion.
This verifies an unbounded feedback path when the correction cannot reveal the
field. It does not reproduce or capture the Owner's exact iPhone/WebKit event
sequence or prove that this is the only iOS factor.

The correction is confined to
[Editor presentation](../../../src/js/editor-workspace.mjs) and
[Editor CSS](../../../src/css/styles.css):

- Remove viewport-sized padding, moving sticky offset, measured action height
  and dynamic visible-height compensation. No bar/field geometry reads or scroll
  commands remain in the viewport layout handler.
- Remove the action-bar ResizeObserver and VisualViewport scroll listener.
  Coalesced focusin/focusout, window resize and visual viewport resize updates
  compare browser viewport heights and toggle only one presentation class.
- A focused input/textarea/select in a reduced visual viewport makes actions
  static in document flow, with no internal height/overflow restriction. Restoring
  the viewport restores normal sticky actions even if input focus is retained.
  Panning offset does not move the bar. Pinch zoom remains available and uses the
  same flow fallback while editing; no scale cap or user-scalable restriction.
- Default actions retain bottom-zero sticky positioning and safe-area padding;
  their height cap uses stable `svh`, independent of JS geometry compensation.
  CSS scroll margins reserve that stable bar limit for native focus when sticky,
  and return to one rem when actions use flow. This prevents desktop focus from
  stopping beneath sticky actions without measuring or scrolling in JavaScript.
- Added-phase title focus is synchronous and browser-native. Remove the
  preventScroll/manual-reveal sequence, resize correction and one-second timeout.
  There are no delayed scroll corrections to affect a later draft.

This is the explicitly authorized temporary flow exception to normal sticky
presentation. No Store, draft/recovery, reconciliation, revision, ownership,
Runtime, navigation, validation, Save eligibility or confirmation logic changes.
Existing intentional Save presentation restoration and phase-reorder navigation
are unchanged; neither is driven continuously by keyboard events.

## Verification and limits

| Check | Result |
| --- | --- |
| Documented Node globs (initial correction; final superset below) | Exit 0; 573 passed, zero failed/skipped |
| All 37 tracked Node files, including nested sync tests | Exit 0; 622 passed, zero failed/skipped |
| Full native application/PWA browser aggregate | Exit 0; 48 PASS checkpoints, including new keyboard probe, Save/recovery/rollover, delayed reads/navigation, Runtime, DE/EN/themes/320px/landscape |
| Final identical focused feedback probe on packaged v88 | Expected exit 1; 14 scroll requests, verifies regression sensitivity |
| Final identical focused probe on exact packaged v90 | Exit 0; zero programmatic scroll, one root state mutation, one action resize notification; later identical events cause zero new root mutations |
| Packaged v90 keyboard probe details | Repeated resize/scroll + MutationObserver/ResizeObserver feedback; clamped field; pan/zoom; dismissal retaining focus; blur/refocus; orientation; exact unchanged localStorage bytes during viewport changes |
| Existing native added-phase and sticky-layout regressions | Pass in full aggregate; synchronous focused title visible with native scrolling; DE/EN, Light/Dark/System at 320px and short landscape; minimum targets and no overlap/overflow |
| Production artifact/offline harness | Exit 0; 7 checkpoints, including cold start with server stopped/HTTP cache disabled and missing-cache negative control |
| Actual packaged v88→v90 transition | Exit 0; 4 checkpoints, all 43 cached URL/hash pairs exact, old document stays v88, fresh document v90, native Web Locks complete readers and true offline browser-process restart |
| Store/draft compatibility | Atomic target, mixed planning values, strict Runtime/archive, raw drafts, all pending ticket types including executionCreate, legacy rollover and foreign/newer records retained; zero reconciliation writes and byte-identical persisted fixtures |
| Packaging/unit safeguards and explicit artifact verification | Pass; deterministic 41-file v90 artifact, dependency closure and coordinated cache references |
| Whitespace / isolated patch reconstruction / final integrity | Recorded in durable evidence; no staging/index mutation |

The final full aggregate includes the final keyboard feedback probe and a stricter
added-phase native-focus assertion above the sticky bar. The final CSS refinement
reserves the stable sticky height cap in scroll margins; focused package, offline,
transition and Node verification were repeated on those exact bytes. Earlier
iteration logs/artifacts are retained under `iterations/` only for provenance;
root logs and the inventory above identify the final candidate.

No new actual iPhone/Safari execution is claimed. Native Chromium cannot emulate
the on-screen iOS keyboard animation/panning/scroll anchoring. The Owner must
verify the installed PWA on actual iPhone after a separately reviewed and
operationally authorized v90 staging rollout. Observe a continuous interaction,
not just screenshots: open/type/switch name, title, duration, notes and resource
fields; add an offscreen phase; dismiss keyboard while retaining focus where
possible; scroll normally; reopen repeatedly; rotate portrait/landscape; check
safe areas, DE/EN and normal sticky restoration. Include zoom and long content;
confirm no flicker, overlap or repeated scroll and all fields remain editable.
If it fails, stop and retain device/browser/version and a continuous recording
or remote Web Inspector event trace when available; do not mask it with delays.

Retain explicitly:

- Accepted v88 aggregate CDP handoff execution exception. This v90 full aggregate
  passes; it does not diagnose or retroactively resolve the intermittent v88
  execution exception.
- Intermittent legacy recovery refresh-interruption observation. Passing
  reconciliation tests are not evidence of its root-cause resolution.
- Undiagnosed live v88 fresh-profile reload timeout, whose post-reload/cache
  checks were not reached. Local v90 transition success does not resolve it.
- DEVENV-001 development-only sync browser startup defect. That unrelated browser
  harness was not rerun or corrected; all tracked sync Node tests pass.
- Real-device acceptance, fresh cohort/backup readiness and the mandatory
  incompatible-planning-write production safeguard. Production remains NO-GO.
  The v88-only disposable-data/profile-backup waiver and shutdown confirmations
  do not apply to a future v90 rollout or recovery operation.

## Candidate and reserved artifact identity

| Artifact | Identity |
| --- | --- |
| Candidate | PWA v90, `easytimer-shell-v90` |
| Candidate inventory SHA-256 | `49811de31832c6cb1b48264a428cb46dae286fb414af32acbc32cea1a57c77ae` |
| Package delta from accepted v88 | Exactly 10 files: 2 presentation corrections plus 8 coordinated shell/cache reference files; remaining 31 package files byte-identical |
| Coordinated references | Styles/App/Info/Header `?v=90`, worker v90; other module generations unchanged |
| Reserved v89 archive SHA-256 | `16408de58c481a04b8ef486d52106fdbcbd4f8418750c5f4ca5bd7ae59c95556` (unchanged) |
| Accepted v88 inventory SHA-256 | `d73c68aa33912d8351f34e03285de6c1e8370b784eaae1ac1719b094f5ec46de` (unchanged) |

The reserved archive stays at
`.local-release/package-03/EDITOR-001-Package-03-reserved-v89.tar.gz`.
v89 contains the old keyboard presentation: it remains a compatible reader
artifact, **not an IOS-001 fix**. Never reuse its generation, regenerate it or
automatically deploy it. Its [operational runbook](../../PACKAGE_03_RECOVERY_V89.md)
and separate backup/approval gates remain in force.

## Durable review evidence and independent reproduction

Evidence is preserved outside temporary storage in the ignored local directory
`.local-release/package-03/ios-001-v90/`. No evidence is uploaded to staging.

- `before-hashes.json`, `before/`, `preexisting-docs.patch`: verified incoming
  state; all eleven previous rollout documentation changes preserved.
- `ios-001-review.patch`: only changes since that incoming state, including new
  tests and authoritative documentation. `ios-001-application.patch` isolates the
  two functional presentation files; `coordinated-v90-assets.patch` the eight
  version-reference source files. `complete-working-tree.patch` also includes the
  separately preserved previous documentation changes.
- `node-tests.log`, `tracked-node-tests.log`, `browser-regression.log`,
  `packaged-keyboard.log`, `baseline-feedback-final-test.log`,
  `artifact-offline.log`, packaging logs and `integrity.json`.
- `candidate-v88-artifact/` and `candidate-v90-artifact/`: exact packages and
  inventories; v90 package archive `candidate-v90.tar.gz` with adjacent SHA-256.
- `v88-to-v90-transition.mjs`, `compatibility.mjs`, `fixtures.json`,
  `transition-provenance.json` and transition log/results: adapted accepted reader
  assertions and actual cache hashes/requests/persisted byte evidence.
- `review-files/`, `review-file-hashes.json`, `reconstruction.json` and
  `MANIFEST.sha256`: exact review state and reconstruction integrity.
- Read-only remote/live preflight and final state evidence. Archived alongside as
  `../EDITOR-001-Package-03-IOS-001-v90-review-evidence.tar.gz` with adjacent SHA-256.

From repository root, native Linux:

```sh
node --test tests/*.test.mjs tools/app-sync/*.test.mjs tools/sync-poc/*.test.mjs
mapfile -t test_files < <(git ls-files '*test.mjs')
node --test "${test_files[@]}"
EASYTIMER_BROWSER=/usr/bin/google-chrome TMPDIR=/tmp node tests/browser-check.mjs
EASYTIMER_BROWSER=/usr/bin/google-chrome TMPDIR=/tmp node tests/artifact-offline-browser.mjs
node tools/release/package.mjs --verify .local-release/package-03/ios-001-v90/candidate-v90-artifact
```

For the targeted regression, run the same command with each actual package as
`EASYTIMER_WEB_ROOT` (v88 must fail the zero-scroll assertion; v90 must pass):

```sh
EASYTIMER_BROWSER=/usr/bin/google-chrome TMPDIR=/tmp EASYTIMER_EDITOR_KEYBOARD_ONLY=1 \
EASYTIMER_WEB_ROOT="$PWD/.local-release/package-03/ios-001-v90/candidate-v90-artifact/ftp/src" \
node tests/browser-check.mjs
EASYTIMER_BROWSER=/usr/bin/google-chrome TMPDIR=/tmp \
node .local-release/package-03/ios-001-v90/v88-to-v90-transition.mjs
(cd .local-release/package-03 && sha256sum -c EDITOR-001-Package-03-reserved-v89.tar.gz.sha256)
```

Reconstruct from HEAD `e888a94` by applying `preexisting-docs.patch` first and
`ios-001-review.patch` second. Compare every review-file hash, verify package
inventory/bytes and rerun the focused probe. Keep the two incoming/current scopes
separate during review. No clean-checkout, reset, staging, commit or deployment
has been performed on the shared working tree.
