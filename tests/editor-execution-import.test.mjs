import test from 'node:test';
import assert from 'node:assert/strict';
import { createNativeExecutionImportService } from '../src/js/editor-execution-import.mjs';
import { createEditorStoreWriter, EDITOR_STORE_WRITE_LOCK } from '../src/js/editor-storage-lock.mjs';
import { createEditorRuntimeBridge } from '../src/js/editor-runtime-bridge.mjs';
import { createPlannedExecution, validateTemplate } from '../src/js/editor-domain.mjs';
import { serializeEditorExecution, serializeEditorTemplate, serializeEditorBackup,
    parseEditorPortability, MAX_EDITOR_PORTABILITY_BYTES } from '../src/js/editor-portability.mjs';
import { EDITOR_STORAGE_KEY, validateEditorStoreRecord, insertExecutionInRecord,
    activatePlannedExecutionInRecord, startReadyExecutionInRecord, applyStartedSessionActionInRecord,
    suspendActiveExecutionInRecord, resumeSuspendedExecutionInRecord, completeExecutionInRecord,
    insertTemplateInRecord } from '../src/js/editor-storage.mjs';
import { timeBudget } from '../src/js/timer.mjs';

const empty = () => ({ schemaVersion: 1, revision: 0, templates: [], executions: [], activeRuntime: null });
const template = () => validateTemplate({ schemaVersion: 2, kind: 'template', id: 'foreign-template', revision: 7,
    plan: { name: 'Imported workshop', category: 'workshop', transitionMode: 'automatic',
        preparedInformation: '**Prepared** information', phases: [
            { id: 'opening', title: 'Opening', durationSeconds: 60, category: 'presentation',
                notes: '*Welcome*', resources: [{ label: 'Board', url: 'https://example.test/board' }] },
            { id: 'discussion', title: 'Discussion', durationSeconds: 120, category: 'discussion',
                notes: 'Discuss', resources: [] },
            { id: 'closing', title: 'Closing', durationSeconds: 60, category: 'breakout',
                notes: 'Reflect', resources: [] },
        ] } });
const selected = record => record.executions.find(entry => entry.execution.id === 'foreign-event');
function bindings(record, entry = selected(record)) {
    const e = entry.execution;
    return { executionId: e.id, expectedAggregateRevision: record.revision,
        expectedExecutionRevision: e.revision, expectedRuntimeRevision: e.runtimeRevision,
        expectedAttemptId: e.attempt?.id ?? null,
        expectedRunId: entry.suspendedCheckpoint?.run.runId ?? record.activeRuntime?.run.runId ?? null };
}
function active(mode = 'automatic') {
    const t = template(); t.plan.transitionMode = mode;
    let record = { ...empty(), executions: [{ execution: createPlannedExecution(t, 'foreign-event'), suspendedCheckpoint: null }] };
    record = activatePlannedExecutionInRecord(record, { ...bindings(record), runtimeRunId: 'shared-run', savedAt: 1000 });
    return record;
}
function started(mode = 'automatic') {
    const record = active(mode);
    return startReadyExecutionInRecord(record, { ...bindings(record), attemptId: 'shared-attempt', startedAt: 1000 });
}
function fixture(kind = 'planned', progress = 'phase') {
    let record;
    if (kind === 'planned') {
        const execution = createPlannedExecution(template(), 'foreign-event');
        execution.currentPlan.phases[1].durationSeconds = null;
        record = { ...empty(), executions: [{ execution, suspendedCheckpoint: null }] };
    } else {
        record = kind === 'ready' ? active() : started(progress === 'overtime' || progress === 'between' ? 'manual' : 'automatic');
        const e = selected(record).execution;
        e.currentPlan.preparedInformation = 'Configured after activation';
        e.workshopNotes = { rundown: 'Workshop **notes**', phases: [{ phaseId: 'opening', text: 'Observed note' }] };
        if (progress === 'between') record = applyStartedSessionActionInRecord(record, {
            ...bindings(record), actionType: 'NEXT', occurredAt: 21_000 });
        const now = progress === 'overtime' ? 66_000 : progress === 'workshop' ? 251_000 : progress === 'between' ? 22_000 : 91_000;
        if (kind === 'completed') {
            record = completeExecutionInRecord(record, { ...bindings(record), expectedLifecycle: 'active',
                completedAt: now, workshopNotes: selected(record).execution.workshopNotes });
            const completed = selected(record).execution;
            completed.reflection = 'Archive reflection\n**Preserved**';
            // A removed historical Phase and a later added Phase remain distinct.
            completed.currentPlan.phases.splice(1, 1);
            completed.currentPlan.phases.push({ id: 'added', title: 'Added later', durationSeconds: 60,
                category: 'discussion', notes: 'Later guidance', resources: [] });
            completed.phaseOutcomes.push({ phaseId: 'added', conducted: false, activeMs: 0, overtimeMs: 0 });
        } else record = suspendActiveExecutionInRecord(record, { ...bindings(record), suspendedAt: now,
            workshopNotes: selected(record).execution.workshopNotes });
    }
    const entry = selected(record);
    entry.execution.revision = 17; entry.execution.runtimeRevision = 8;
    if (entry.suspendedCheckpoint) entry.suspendedCheckpoint.runtimeRevision = 8;
    return validateEditorStoreRecord(record).executions[0];
}

function setup(record = empty(), generateId = n => `copy-${n}`) {
    let raw = JSON.stringify(record);
    const state = { reads: 0, writes: 0, ids: 0, held: false, failRead: false, failWrite: null,
        ack: null, lock: 'available', claims: 0 };
    const storage = {
        getItem(key) { assert.equal(key, EDITOR_STORAGE_KEY); state.reads++;
            if (state.failRead) throw Error('private read failure'); return raw; },
        setItem(key, value) { assert.equal(key, EDITOR_STORAGE_KEY); state.writes++;
            if (state.failWrite) { const e = Error('private write failure'); e.name = state.failWrite; throw e; }
            if (state.ack === 'source') return;
            raw = value; if (state.ack === 'readFailure') state.failRead = true; },
    };
    const locks = { async request(name, options, callback) {
        assert.equal(name, EDITOR_STORE_WRITE_LOCK, 'import never claims runtime ownership');
        assert.deepEqual(options, { mode: 'exclusive', ifAvailable: true }); state.claims++;
        if (state.lock === 'error') throw Error('private lock failure');
        if (state.lock === 'busy' || state.held) return callback(null);
        state.held = true;
        try { const result = callback({ name });
            if (state.lock === 'lateError') throw Error('late request failure'); return result;
        } finally { state.held = false; }
    } };
    const writer = createEditorStoreWriter({ getStorage: () => storage, locks });
    const service = createNativeExecutionImportService({ writer, createId: () => generateId(++state.ids) });
    return { state, writer, service, get raw() { return raw; }, set raw(value) { raw = value; } };
}
const importedEntry = (record, id = 'copy-1') => record.executions.find(entry => entry.execution.id === id);
const text = entry => serializeEditorExecution(entry);

for (const kind of ['planned', 'ready', 'started', 'completed']) {
    test(`${kind}: strict document preparation and explicit persistence preserve all content/history independently`, async () => {
        const original = fixture(kind); const before = structuredClone(original);
        const destination = { ...active(), templates: [template()] };
        const c = setup(destination);
        const prepared = c.service.prepareImport(text(original), destination.revision);
        assert.equal(prepared.status, 'prepared');
        const { candidate } = prepared;
        const expected = structuredClone(original);
        Object.assign(expected.execution, { id: 'copy-1', revision: 1, runtimeRevision: 0 });
        if (expected.suspendedCheckpoint) Object.assign(expected.suspendedCheckpoint, { executionId: 'copy-1', runtimeRevision: 0 });
        assert.deepEqual(candidate.entry, expected);
        assert.deepEqual([c.state.reads, c.state.writes, c.state.claims, c.state.ids], [0, 0, 0, 1]);
        const result = await c.service.persistImport(candidate);
        assert.equal(result.status, 'confirmed'); assert.equal(result.executionId, 'copy-1');
        assert.deepEqual(result.record.executions.slice(0, -1), destination.executions);
        assert.deepEqual(result.record.activeRuntime, destination.activeRuntime);
        assert.deepEqual(result.record.templates, destination.templates);
        assert.deepEqual(importedEntry(result.record), expected);
        assert.deepEqual(parseEditorPortability(text(importedEntry(result.record))).entry, expected);
        assert.deepEqual(original, before, 'source object is unchanged');
        assert.equal(c.state.writes, 1);
        const persisted = c.raw;
        const repeated = await c.service.persistImport(candidate);
        assert.equal(repeated.error.code, 'conflict'); assert.equal(c.state.writes, 1);
        candidate.entry.execution.currentPlan.preparedInformation = 'caller mutation';
        result.record.executions.at(-1).execution.workshopNotes.rundown = 'result mutation';
        assert.equal(c.raw, persisted, 'caller/result snapshots do not mutate storage');
    });
}

test('repeated documents create fresh Event IDs while Phase/Attempt/Run IDs remain scoped and consistent', async () => {
    const c = setup(); const original = fixture('started');
    for (let n = 1; n <= 3; n++) {
        const { candidate } = c.service.prepareImport(text(original), JSON.parse(c.raw).revision);
        const result = await c.service.persistImport(candidate);
        assert.equal(result.status, 'confirmed');
        const entry = importedEntry(result.record, `copy-${n}`);
        assert.deepEqual(entry.execution.attempt, original.execution.attempt);
        assert.deepEqual(entry.execution.phaseOutcomes, original.execution.phaseOutcomes);
        assert.deepEqual(entry.suspendedCheckpoint.run, original.suspendedCheckpoint.run);
        assert.equal(entry.suspendedCheckpoint.executionId, `copy-${n}`);
    }
    assert.equal(JSON.parse(c.raw).executions.length, 3);
});

test('missing, matching foreign and built-in source identities remain historical, never linked or auto-created', async () => {
    for (const source of [null, { kind: 'template', id: 'absent' }, { kind: 'template', id: 'foreign-template' },
        { kind: 'builtin', id: 'foreign-template' }]) {
        const local = template(); local.plan.name = 'Unrelated local Template'; local.plan.phases = [];
        const original = fixture('started'); original.execution.source = source;
        const c = setup({ ...empty(), templates: [local] });
        const { candidate } = c.service.prepareImport(text(original), 0);
        const result = await c.service.persistImport(candidate);
        assert.equal(result.status, 'confirmed');
        assert.deepEqual(importedEntry(result.record).execution.source, source);
        assert.deepEqual(result.record.templates, [local]);
        assert.deepEqual(importedEntry(result.record).execution.currentPlan, original.execution.currentPlan);
    }
});

test('generated source/existing IDs reject without overwrite, regeneration or a second write', async () => {
    for (const id of ['foreign-event', null, '', 42]) {
        const c = setup(empty(), () => id);
        assert.equal(c.service.prepareImport(text(fixture()), 0).status, 'error');
        assert.deepEqual([c.state.ids, c.state.reads, c.state.writes], [1, 0, 0]);
    }
    const existing = { ...empty(), executions: [{ execution: createPlannedExecution(template(), 'copy-1'), suspendedCheckpoint: null }] };
    const c = setup(existing);
    const { candidate } = c.service.prepareImport(text(fixture()), 0);
    assert.equal((await c.service.persistImport(candidate)).error.code, 'duplicateId');
    assert.equal(c.raw, JSON.stringify(existing)); assert.equal(c.state.writes, 0); assert.equal(c.state.ids, 1);
});

test('zero-phase planned Event imports as a valid nonstartable independent record', async () => {
    const original = fixture(); original.execution.currentPlan.phases = [];
    const c = setup(); const { candidate } = c.service.prepareImport(text(original), 0);
    const record = (await c.service.persistImport(candidate)).record;
    assert.deepEqual(importedEntry(record).execution.currentPlan, original.execution.currentPlan);
    assert.equal(record.activeRuntime, null);
    const before = c.raw;
    await assert.rejects(c.writer.write(r => activatePlannedExecutionInRecord(r, {
        ...bindings(r, importedEntry(r)), runtimeRunId: 'local-run', savedAt: 1_000_000,
    })), /phasesRequired/);
    assert.equal(c.raw, before);
});

for (const progress of ['phase', 'overtime', 'workshop', 'between']) {
    test(`${progress}: imported suspended progress resumes through the regular Bridge with waiting time excluded`, async () => {
        const original = fixture('started', progress); const c = setup();
        const { candidate } = c.service.prepareImport(text(original), 0);
        let record = (await c.service.persistImport(candidate)).record;
        const e = importedEntry(record); const beforeClock = e.suspendedCheckpoint.clock;
        let claims = 0;
        const activeLock = { held: false, async claim() { this.held = true; claims++; } };
        const bridge = createEditorRuntimeBridge({ writer: c.writer, activeLock });
        const imported = structuredClone(e);
        record = await bridge.resumeSuspended({ ...bindings(record, e), resumedAt: 1_000_000 });
        assert.equal(claims, 1); assert.equal(activeLock.held, true);
        assert.deepEqual(record.activeRuntime.clock, beforeClock);
        assert.deepEqual(record.activeRuntime.run, original.suspendedCheckpoint.run);
        assert.deepEqual(importedEntry(record).execution.attempt, original.execution.attempt);
        assert.deepEqual(importedEntry(record).execution.currentPlan, original.execution.currentPlan);
        assert.deepEqual(importedEntry(record).execution.workshopNotes, original.execution.workshopNotes);
        assert.deepEqual(importedEntry(record).execution.phaseOutcomes, original.execution.phaseOutcomes);
        if (beforeClock.status !== 'READY') {
            record = await bridge.applySessionAction({ ...bindings(record, importedEntry(record)),
                actionType: 'RESUME', occurredAt: 1_500_000 });
            record = await bridge.applySessionAction({ ...bindings(record, importedEntry(record)),
                actionType: 'PAUSE', occurredAt: 1_505_000 });
            const old = timeBudget(beforeClock); const now = timeBudget(record.activeRuntime.clock);
            assert.equal(now.elapsedMs - old.elapsedMs, 5000, 'only newly resumed active time is measured');
        } else assert.equal(record.activeRuntime.clock.deadlineMs, null, 'between-phase READY remains unstarted');
        assert.deepEqual(original.execution.attempt, imported.execution.attempt);
    });
}

test('never-started suspension resumes READY without starting an Attempt or importing source timer state', async () => {
    const c = setup(); const original = fixture('ready');
    const { candidate } = c.service.prepareImport(text(original), 0);
    let record = (await c.service.persistImport(candidate)).record;
    const activeLock = { held: false, async claim() { this.held = true; } };
    const bridge = createEditorRuntimeBridge({ writer: c.writer, activeLock });
    record = await bridge.resumeSuspended({ ...bindings(record, importedEntry(record)),
        runtimeRunId: 'new-local-run', resumedAt: 3_000_000 });
    assert.equal(activeLock.held, true, 'only the later regular Resume acquires runtime ownership');
    assert.equal(importedEntry(record).execution.attempt, null);
    assert.equal(record.activeRuntime.run.runId, 'new-local-run');
    assert.equal(record.activeRuntime.clock.status, 'READY');
    assert.equal(record.activeRuntime.clock.deadlineMs, null);
    assert.deepEqual(importedEntry(record).execution.workshopNotes, original.execution.workshopNotes);
});

test('clock-incompatible Resume and completion reject without changing imported progress; corrected clock permits continuation', async () => {
    const original = fixture('started'); const c = setup();
    const { candidate } = c.service.prepareImport(text(original), 0);
    const record = (await c.service.persistImport(candidate)).record; const e = importedEntry(record);
    const before = c.raw;
    for (const operation of [
        r => resumeSuspendedExecutionInRecord(r, { ...bindings(r, e), resumedAt: original.suspendedCheckpoint.capturedAt - 1 }),
        r => completeExecutionInRecord(r, { ...bindings(r, e), expectedLifecycle: 'suspended',
            completedAt: original.suspendedCheckpoint.capturedAt - 1, workshopNotes: e.execution.workshopNotes }),
    ]) { await assert.rejects(c.writer.write(operation), /CLOCK_ANOMALY/); assert.equal(c.raw, before); }
    const corrected = await c.writer.write(r => resumeSuspendedExecutionInRecord(r, { ...bindings(r, e), resumedAt: 2_000_000 }));
    assert.deepEqual(corrected.activeRuntime.clock, original.suspendedCheckpoint.clock);
});

test('existing active destination and runtime ownership safeguards remain binding after import', async () => {
    const destination = started(); const c = setup(destination);
    const { candidate } = c.service.prepareImport(text(fixture('started')), destination.revision);
    const record = (await c.service.persistImport(candidate)).record; const e = importedEntry(record);
    assert.deepEqual(record.activeRuntime, destination.activeRuntime);
    await assert.rejects(c.writer.write(r => resumeSuspendedExecutionInRecord(r, { ...bindings(r, e), resumedAt: 1_000_000 })), /activeExecutionExists/);
    const bridge = createEditorRuntimeBridge({ writer: c.writer,
        activeLock: { held: false, async claim() { throw Error('lockBusy'); } } });
    const before = c.raw;
    await assert.rejects(bridge.resumeSuspended({ ...bindings(record, e), resumedAt: 1_000_000 }), /lockBusy/);
    assert.equal(c.raw, before); assert.deepEqual(JSON.parse(c.raw).activeRuntime, destination.activeRuntime);
});

test('equal embedded Attempt/Run IDs remain Event-bound when the destination later suspends and the import resumes', async () => {
    const destination = started(); const original = fixture('started'); const c = setup(destination);
    const { candidate } = c.service.prepareImport(text(original), destination.revision);
    let record = (await c.service.persistImport(candidate)).record;
    assert.equal(selected(record).execution.attempt.id, importedEntry(record).execution.attempt.id);
    assert.equal(selected(record).execution.attempt.runtimeRunId, importedEntry(record).execution.attempt.runtimeRunId);
    record = await c.writer.write(r => suspendActiveExecutionInRecord(r, {
        ...bindings(r), suspendedAt: 100_000, workshopNotes: selected(r).execution.workshopNotes,
    }));
    const destinationSuspended = structuredClone(selected(record));
    record = await c.writer.write(r => resumeSuspendedExecutionInRecord(r, {
        ...bindings(r, importedEntry(r)), resumedAt: 1_000_000,
    }));
    assert.deepEqual(selected(record), destinationSuspended);
    assert.equal(record.activeRuntime.executionId, 'copy-1');
    assert.deepEqual(record.activeRuntime.clock, original.suspendedCheckpoint.clock);
    assert.deepEqual(record.activeRuntime.run, original.suspendedCheckpoint.run);
});

test('adding a completed archive preserves old archives and their immutability', async () => {
    const original = fixture('completed', 'workshop');
    const existing = { ...empty(), executions: [original] }; const c = setup(existing);
    const { candidate } = c.service.prepareImport(text(original), 0);
    const result = await c.service.persistImport(candidate);
    assert.deepEqual(result.record.executions[0], original);
    assert.deepEqual(importedEntry(result.record).execution.completion, original.execution.completion);
    assert.deepEqual(importedEntry(result.record).execution.reflection, original.execution.reflection);
    const before = c.raw;
    for (const mutate of [r => { r.executions[0].execution.currentPlan.name = 'Overwrite'; },
        r => { r.executions.pop(); }, r => { r.executions[1].execution.completion.completedAt++; }]) {
        await assert.rejects(c.writer.write(r => {
            const target = structuredClone(r); mutate(target); target.revision++; return target;
        }), /immutableArchive/);
        assert.equal(c.raw, before);
    }
});

test('revision conflict after preparation never rebases the candidate', async () => {
    const c = setup(); const { candidate } = c.service.prepareImport(text(fixture()), 0);
    const concurrent = insertTemplateInRecord(empty(), { template: template(), expectedAggregateRevision: 0 });
    c.raw = JSON.stringify(concurrent);
    const result = await c.service.persistImport(candidate);
    assert.equal(result.error.code, 'conflict'); assert.deepEqual(result.candidate, candidate);
    assert.equal(c.state.writes, 0); assert.equal(c.raw, JSON.stringify(concurrent));
});

test('uncertain acknowledgement retains exact snapshots; reconciliation is read-only and never duplicates', async () => {
    for (const kind of ['planned', 'ready', 'started', 'completed']) {
        const c = setup(started()); const { candidate } = c.service.prepareImport(text(fixture(kind)), started().revision);
        c.state.ack = 'readFailure';
        const result = await c.service.persistImport(candidate);
        assert.equal(result.status, 'uncertain'); assert.equal(result.error.code, 'storageUnconfirmed');
        const ticket = structuredClone(result.reconciliation);
        assert.equal((await c.service.reconcileImport(ticket)).status, 'unresolved');
        c.state.failRead = false;
        const confirmed = await c.service.reconcileImport(ticket);
        assert.equal(confirmed.status, 'confirmed'); assert.equal(confirmed.executionId, 'copy-1');
        assert.deepEqual(ticket, result.reconciliation);
        assert.equal((await c.service.persistImport(candidate)).error.code, 'conflict');
        assert.deepEqual([c.state.writes, c.state.ids], [1, 1]);
        const changed = { ...confirmed.record, revision: confirmed.record.revision + 1 };
        c.raw = JSON.stringify(changed);
        assert.equal((await c.service.reconcileImport(ticket)).status, 'unresolved');
        assert.equal(c.state.writes, 1);
    }
});

test('readback absence, late lock failure and corrupted reconciliation reads retain established uncertainty boundaries', async () => {
    for (const mode of ['source', 'lateError']) {
        const c = setup(); const { candidate } = c.service.prepareImport(text(fixture('started')), 0);
        if (mode === 'source') c.state.ack = 'source'; else c.state.lock = 'lateError';
        const result = await c.service.persistImport(candidate);
        assert.equal(result.status, 'uncertain'); c.state.lock = 'available';
        assert.equal((await c.service.reconcileImport(result.reconciliation)).status, mode === 'source' ? 'absent' : 'confirmed');
        c.raw = '{';
        const corrupt = await c.service.reconcileImport(result.reconciliation);
        assert.equal(corrupt.status, 'unresolved'); assert.equal(corrupt.error.code, 'storageValidation');
        assert.equal(c.state.writes, 1); assert.equal(c.state.ids, 1);
    }
});

test('storage, quota and lock rejections never retry or lose the isolated candidate', async () => {
    for (const [key, value, code] of [['failRead', true, 'storageRead'], ['failWrite', 'Error', 'storageWrite'],
        ['failWrite', 'QuotaExceededError', 'storageQuota'], ['lock', 'busy', 'lockBusy'], ['lock', 'error', 'lockRequest']]) {
        const c = setup(); const { candidate } = c.service.prepareImport(text(fixture()), 0);
        c.state[key] = value;
        const result = await c.service.persistImport(candidate);
        assert.equal(result.status, 'error'); assert.equal(result.error.code, code); assert.deepEqual(result.candidate, candidate);
        assert.equal(c.raw, JSON.stringify(empty())); assert.equal(c.state.claims, 1); assert.ok(c.state.writes <= 1);
    }
});

test('invalid/inconsistent/unsupported documents and ACTIVE reject before any identity, lock or storage operation', () => {
    const c = setup(); const document = JSON.parse(text(fixture('started')));
    const malformed = modify => { const doc = structuredClone(document); modify(doc); return JSON.stringify(doc); };
    const live = started();
    for (const [value, code] of [
        ['', 'portabilityEmpty'], ['{', 'portabilityJSON'],
        [malformed(d => { d.formatVersion = 2; }), 'portabilityVersion'],
        [malformed(d => { d.kind = 'unknown'; }), 'portabilityKind'],
        [malformed(d => { d.entry.execution.currentPlan.phases[0].resources[0].url = 'javascript:alert(1)'; }), 'portabilityInvalid'],
        [malformed(d => { d.entry.extra = true; }), 'portabilityInvalid'],
        [malformed(d => { d.entry.suspendedCheckpoint.executionId = 'foreign'; }), 'portabilityInvalid'],
        [malformed(d => { d.entry.suspendedCheckpoint.runtimeRevision++; }), 'portabilityInvalid'],
        [malformed(d => { d.entry.suspendedCheckpoint.attemptId = 'foreign'; }), 'portabilityInvalid'],
        [malformed(d => { d.entry.suspendedCheckpoint.run.runId = 'foreign'; }), 'portabilityInvalid'],
        [malformed(d => { d.entry.execution.phaseOutcomes[0].activeMs++; }), 'portabilityInvalid'],
        [malformed(d => { d.entry.suspendedCheckpoint = null; }), 'portabilityInvalid'],
        ['é'.repeat(MAX_EDITOR_PORTABILITY_BYTES / 2 + 1), 'portabilitySize'],
        [serializeEditorTemplate(template()), 'unsupportedImportKind'], [serializeEditorBackup(empty()), 'unsupportedImportKind'],
        [serializeEditorExecution(selected(live), live.activeRuntime), 'unsupportedImportLifecycle'],
    ]) assert.deepEqual(c.service.prepareImport(value, 0), { status: 'error', error: { type: 'validation', code } });
    assert.deepEqual([c.state.ids, c.state.reads, c.state.writes, c.state.claims], [0, 0, 0, 0]);
});

test('invalid candidates, direct insertion and tampered tickets fail validation without mutation or storage access', async () => {
    const c = setup(); const { candidate } = c.service.prepareImport(text(fixture('started')), 0);
    const invalid = [null, { ...candidate, extra: true }, { ...candidate, expectedAggregateRevision: -1 }];
    for (const modify of [e => { e.execution.revision = 2; }, e => { e.execution.runtimeRevision = 1; },
        e => { e.suspendedCheckpoint.runtimeRevision = 1; }, e => { e.execution.source.extra = true; }]) {
        const copy = structuredClone(candidate); modify(copy.entry); invalid.push(copy);
    }
    for (const value of invalid) assert.equal((await c.service.persistImport(value)).status, 'error');
    assert.equal(c.state.reads, 0); assert.equal(c.state.claims, 0);
    const target = insertExecutionInRecord(empty(), candidate);
    target.executions[0].execution.currentPlan.name = 'Not the prepared target';
    const result = await c.service.reconcileImport({ candidate, source: empty(), target });
    assert.equal(result.error.code, 'invalidImportReconciliation'); assert.equal(c.state.reads, 0);
    assert.throws(() => insertExecutionInRecord(empty(), { entry: selected(active()), expectedAggregateRevision: 0 }), /unsupportedImportLifecycle/);
    assert.throws(() => insertExecutionInRecord({ ...empty(), revision: Number.MAX_SAFE_INTEGER },
        { ...candidate, expectedAggregateRevision: Number.MAX_SAFE_INTEGER }), /invalidStoreRevision/);
});
