# Package 03 — Reserved compatible recovery artifact v89

> **IOS-001 boundary:** The reserved v89 archive remains byte-identical to its
> accepted identity. Its accepted Package 03 implementation includes the same
> Editor keyboard presentation as v88; it does **not** contain the local v90
> keyboard correction and must not be presented as fixing the iPhone blocker.
> No automatic v89 deployment is authorized. Reader compatibility is preserved;
> UI/device acceptance and separately authorized operational recovery remain
> distinct gates. See [IOS-001 evidence](archive/implementation/IOS-001_V90_EDITOR_KEYBOARD.md).

Date: 2026-11-30. **Focused independent re-review passed; technical preparation accepted.**
The Owner accepted both the unchanged v88 candidate and reserved v89 recovery
artifact. The coordinated v88 staging rollout is authorized only after fresh
operational prerequisites are satisfied; see the
[rollout checkpoint](archive/implementation/EDITOR-001_PACKAGE_03_V88_STAGING_ROLLOUT.md).
The authorized v88 transfer subsequently succeeded at `e888a94`; its live reload
probe stopped before cache verification and Owner acceptance remains pending.
This runbook describes a separately authorized recovery. It does not authorize
v89 deployment, production publication or Package 04.

## Identity and compatibility floor

| Item | Reserved identity |
| --- | --- |
| Implementation | `127065061163c764bc3fabc7e6d7ecfe8a52e750` (accepted Package 03 / Slice 03.3) |
| Recovery version / cache | PWA v89 / `easytimer-shell-v89` |
| Archive | `EDITOR-001-Package-03-reserved-v89.tar.gz` |
| Archive SHA-256 | `16408de58c481a04b8ef486d52106fdbcbd4f8418750c5f4ca5bd7ae59c95556` |
| Inventory SHA-256 | `2a84d8a51efdfb6022c52f9768b3627fb9c5b86a14ff0bfb67926690e2a21d50` |
| Content | 41 allowlisted files under `recovery-v89/ftp/src/`; inventory outside upload tree |
| Accepted v88 inventory (unchanged) | `d73c68aa33912d8351f34e03285de6c1e8370b784eaae1ac1719b094f5ec46de` |

v89 is a reserved recovery build of the accepted implementation, with only
coordinated shell/cache references and matching version assertions changed in
an isolated source snapshot. It retains all Package 02 planning forms and
strict executable/Runtime/archive validators, plus Package 03 raw Event/Template
drafts, `executionCreate`, `executionSave`, `templateSave` and safe legacy `plan`
reconciliation/rollover. It does not revert Package 03 behavior or fix an
implementation defect in v88. The distinct generation addresses the stale
same-worker v87-cache problem during a partial/failed v88 transfer.

Deployed v87 (`7425840`) is **not** a complete Package 03 rollback reader.
The earlier compatible-reader v87 artifact is also unsuitable as a generic
recovery before v88 activation because its worker is identical to deployed v87.
Use the exact reserved v89 package for the tested recovery paths, not a package
selected only by a version label. Never reuse v89 for different bytes. If v89 is
used, any later different package must have a separately prepared, verified
distinct generation; do not casually restore v87 or v88 files over it.

## Prerequisites before any transfer

1. Obtain fresh explicit Owner approval for the exact target, artifact and
   recovery operation. Confirm current staging cohort readiness across every
   participating origin/profile, including installed app windows and offline
   devices. The previous unavailable-iPhone v87 exception does not apply.
   Inspect running/queued transfers and stop competing publication through a
   separately authorized operation; an incomplete transfer must be quiescent.
2. Before replacing server files, verify a current download of the actual server
   application **and** `.ftp-deploy-sync-state.json` (or its verified configured
   name), preserving paths outside the webroot. Record target/account root,
   timestamp, inventory/checksums, deployment state, source identity where known
   and the exact recovery archive. Keep the pre-update deployed package and
   accepted v88 package. A Git checkout alone is not a server backup.
3. Preserve current per-origin/profile browser data before cleanup or retries:
   authoritative `easyTimerEditor.v1`, every
   `easyTimerEditorDraftRecovery.v1.*` raw/pending/foreign/malformed record and
   existing timer recovery data. Use a protected data copy/profile backup with
   the Owner; retain exact bytes and context. Take a consistent browser-profile
   copy only after its windows are closed. The application's complete local-data
   export is an additional Store copy, **not** a complete public restore path for
   all recovery records or browser state. No manual Store rewrite/import-based
   full restore is supplied by this runbook.
4. On the current compatible document, inspect pending operations through
   read-only Recheck and preserve unresolved tickets. Finish or safely suspend
   workshops through existing supported actions where possible; capture any
   unresolved owner/binding state and stop for a decision if safe closure is not
   possible. Never repeat an uncertain Save, allocate a replacement Event, force
   an ownership takeover or discard recovery to get through the update. Close
   old tabs/app windows in the confirmed cohort before normal use resumes.
5. Verify the archive hash and run the existing packager's `--verify` against
   extracted `recovery-v89/`. Confirm all 41 upload files, static dependency
   closure and exact inventory. Backups and authorization are operational gates;
   local automated fixtures do not satisfy them for a real deployment.

## Authorized recovery sequence

1. Follow [RC-002](RC-002_PRODUCTION_DEPLOYMENT.md) with the verified isolated
   target/account, strict explicit FTPS and serialized transfers. Transfer the
   **complete** `recovery-v89/ftp/` tree to the approved account-relative root,
   retaining `src/`. Do not upload inventory, docs or test fixtures. Preserve
   deployment state and unrelated remote files; no clean-slate deletion, remote
   cache sweep or partial worker-only substitution. A failed transfer must be
   quiesced before another complete transfer is authorized.
2. Read back the live worker and all 41 package files and compare bytes/hashes
   with the reserved inventory. Confirm HTML/App/CSS/header/info references use
   v89 where coordinated and the worker names `easytimer-shell-v89`. A changed
   worker or an apparent successful transfer alone is insufficient.
3. Open a controlled fresh online document in each participating profile. Let
   the worker update settle, then close/reopen the document again if it was
   opened before v89 activation. Verify both the **executing document's** v89
   module references/initialization and v89 worker control. Verify the exact
   43 precache URLs, including query strings and aliases, and their inventory
   bytes; only the v89 EasyTimer shell generation should remain. A worker claim
   does not replace code already executing in an old page. Do not resume writes
   in an old or mixed-generation document.
4. Verify the same Event / Attempt / Run and safe paused/recovered state where
   applicable, plus the retained raw drafts and pending tickets. Recheck pending
   `executionCreate` / `executionSave` read-only: exact source means absent,
   exact target means confirmed with its existing binding and canonical
   baseline; a different or unreadable Store stays unresolved. Preserve raw
   edits and overlapping foreign/newer records. No automatic retry, duplicate
   creation, reconciliation write, manual revision reset or destructive cleanup.
5. Close the app/browser, disconnect the network, cold-open the installed app
   or fresh document and verify offline initialization/recovery again. Restore
   connectivity and record the per-profile results and any unresolved state.
   The local WSL/Chrome evidence is not real iPhone acceptance.
6. If any identity, cache hash, initialization, ownership or recovery check is
   uncertain, stop normal editing and retain site data, exact tickets, server
   backups and logs. Obtain a focused decision; do not clear site data,
   unregister workers, reset storage, blindly replay Save, or roll back to an
   older incompatible reader. Any further transfer needs explicit authorization.

## Evidence and retained gates

[Focused preparation evidence](archive/implementation/EDITOR-001_PACKAGE_03_V89_RECOVERY_PREPARATION.md)
records deployed v87→v89, active v88→v89, missing/in-flight v88 install failures,
and an actual interrupted v88 activation, followed by fresh online and real
browser-process offline restarts. All cache URLs/bytes and Store/draft bytes are
checked. Reader/reconciliation verification is reused where implementation is
identical and rerun against actual packaged v89 modules.

Focused independent re-review accepted this technical artifact-preparation gate.
The exact archive, checksum and accepted evidence are now preserved outside
temporary storage in the local, Git-ignored `.local-release/package-03/` directory
at the repository root; the rollout checkpoint records readback verification.
This local reservation is not a current server/profile backup or an off-machine
backup. It does not authorize a v89 transfer or assert operational readiness.
For the separately authorized v88 staging rollout, the Owner now confirms all
participating tabs/app windows closed including iPhone and current FTP prerequisites
fulfilled, and waives profile backups solely because that rollout's browser data
is disposable test data. This does not waive this runbook's prerequisites for any
future v89 recovery, production or other rollout. Real installed iPhone/Safari
acceptance, operational rollback approval and the mandatory
incompatible-planning-write **production safeguard remain open**. Production is
NO-GO. The legacy refresh-interruption observation and accepted aggregate CDP
execution exception remain explicit in the Package 03 checkpoint.
