import test from 'node:test';
import assert from 'node:assert/strict';
import { createNativeImportService } from '../src/js/editor-native-import.mjs';
import { createEditorStoreWriter, EDITOR_STORE_WRITE_LOCK } from '../src/js/editor-storage-lock.mjs';
import { createPlannedExecution, validateTemplate } from '../src/js/editor-domain.mjs';
import { serializeEditorTemplate, serializeEditorExecution, serializeEditorBackup,
    parseEditorPortability, MAX_EDITOR_PORTABILITY_BYTES } from '../src/js/editor-portability.mjs';
import { EDITOR_STORAGE_KEY, validateEditorStoreRecord, insertTemplateInRecord,
    activatePlannedExecutionInRecord, startReadyExecutionInRecord,
    suspendActiveExecutionInRecord, completeExecutionInRecord,
    resumeSuspendedExecutionInRecord } from '../src/js/editor-storage.mjs';

const empty = () => ({ schemaVersion: 1, revision: 0, templates: [], executions: [], activeRuntime: null });
const template = (name = 'Retrospektive', id = 'foreign-template') => validateTemplate({
    schemaVersion: 2, kind: 'template', id, revision: 7,
    plan: { name, category: 'workshop', transitionMode: 'automatic', preparedInformation: '**Prepared**',
        phases: [{ id: 'phase', title: 'Phase', durationSeconds: 60, category: 'discussion',
            notes: 'Guidance', resources: [{ label: 'Board', url: 'https://example.test/board' }] }] },
});
function bindings(record) {
    const e = record.executions[0].execution;
    return { executionId: e.id, expectedAggregateRevision: record.revision,
        expectedExecutionRevision: e.revision, expectedRuntimeRevision: e.runtimeRevision,
        expectedAttemptId: e.attempt?.id ?? null,
        expectedRunId: record.activeRuntime?.run.runId ?? null };
}
function eventRecord(variant, name = 'Retrospektive', id = 'foreign-event') {
    let r = { ...empty(), executions: [{ execution: createPlannedExecution(template(name), id), suspendedCheckpoint: null }] };
    if (variant === 'planned') return r;
    r = activatePlannedExecutionInRecord(r, { ...bindings(r), runtimeRunId: 'foreign-run', savedAt: 1000 });
    if (variant !== 'ready') r = startReadyExecutionInRecord(r, { ...bindings(r), attemptId: 'foreign-attempt', startedAt: 1000 });
    if (variant === 'active') return r;
    const workshopNotes = { rundown: '**Observed**', phases: [{ phaseId: 'phase', text: 'Phase note' }] };
    r = variant === 'completed'
        ? completeExecutionInRecord(r, { ...bindings(r), expectedLifecycle: 'active', completedAt: 31_000, workshopNotes })
        : suspendActiveExecutionInRecord(r, { ...bindings(r), suspendedAt: 31_000, workshopNotes });
    if (variant === 'completed') r.executions[0].execution.reflection = 'Archived reflection';
    return validateEditorStoreRecord(r);
}
const entry = (variant, name, id) => eventRecord(variant, name, id).executions[0];
const documentFor = variant => variant === 'template' ? serializeEditorTemplate(template())
    : serializeEditorExecution(entry(variant));
function namespace(names, kind = 'template') {
    return { ...empty(), ...(kind === 'template'
        ? { templates: names.map((name, i) => template(name, `local-${i}`)) }
        : { executions: names.map((name, i) => entry('planned', name, `local-${i}`)) }) };
}
function setup(record = empty(), createId = n => `copy-${n}`) {
    let raw = JSON.stringify(record);
    const state = { ids: 0, reads: 0, writes: 0, claims: 0, ack: null, failRead: false,
        failWrite: false, lock: null };
    const storage = {
        getItem(key) { assert.equal(key, EDITOR_STORAGE_KEY); state.reads++;
            if (state.failRead) throw Error('private read'); return raw; },
        setItem(key, value) { assert.equal(key, EDITOR_STORAGE_KEY); state.writes++;
            if (state.failWrite) throw Error('private write');
            if (state.ack === 'source') return;
            raw = value;
            if (state.ack === 'readFailure') state.failRead = true;
        },
    };
    const writer = createEditorStoreWriter({ getStorage: () => storage, locks: {
        async request(name, options, callback) {
            assert.equal(name, EDITOR_STORE_WRITE_LOCK, 'no runtime ownership claim'); state.claims++;
            assert.deepEqual(options, { mode: 'exclusive', ifAvailable: true });
            if (state.lock === 'busy') return callback(null);
            const result = callback({ name });
            if (state.lock === 'lateError') throw Error('private late failure');
            return result;
        },
    } });
    const service = createNativeImportService({ writer, createId: () => createId(++state.ids) });
    return { state, service, writer, get raw() { return raw; }, set raw(value) { raw = value; } };
}
function prepareName(name, names, kind = 'template') {
    const record = namespace(names, kind), c = setup(record);
    const text = kind === 'template' ? serializeEditorTemplate(template(name)) : serializeEditorExecution(entry('planned', name));
    const result = c.service.prepareImport(text, record);
    assert.equal(result.status, 'prepared', JSON.stringify(result));
    assert.deepEqual([c.state.reads, c.state.writes, c.state.claims, c.state.ids], [0, 0, 0, 1]);
    return result.candidate;
}

for (const variant of ['template', 'planned', 'ready', 'started', 'completed']) {
    test(`${variant}: common content-driven entry prepares without I/O and confirms exactly the proposed copy`, async () => {
        const active = eventRecord('active', 'Retrospektive', 'destination-active');
        const before = { ...active, templates: [template('Retrospektive', 'local-template')] };
        const snapshot = structuredClone(before), text = documentFor(variant);
        const original = parseEditorPortability(text);
        const c = setup(before);
        const prepared = c.service.prepareImport(text, before);
        assert.equal(prepared.status, 'prepared');
        const { candidate } = prepared;
        assert.equal(candidate.kind, original.kind);
        assert.equal(candidate.expectedAggregateRevision, before.revision);
        assert.deepEqual(candidate.naming, { originalName: 'Retrospektive', proposedName: 'Retrospektive (1)' });
        const expected = structuredClone(original);
        if (variant === 'template') {
            Object.assign(expected.template, { id: 'copy-1', revision: 1 });
            expected.template.plan.name = 'Retrospektive (1)';
            assert.deepEqual(candidate.template, expected.template);
        } else {
            Object.assign(expected.entry.execution, { id: 'copy-1', revision: 1, runtimeRevision: 0 });
            expected.entry.execution.currentPlan.name = 'Retrospektive (1)';
            if (expected.entry.suspendedCheckpoint) Object.assign(expected.entry.suspendedCheckpoint, { executionId: 'copy-1', runtimeRevision: 0 });
            assert.deepEqual(candidate.entry, expected.entry, 'all content/history preserved apart from current name/local bindings');
        }
        assert.deepEqual([c.state.reads, c.state.writes, c.state.claims, c.state.ids], [0, 0, 0, 1]);
        assert.equal(c.raw, JSON.stringify(before)); assert.deepEqual(before, snapshot);
        assert.deepEqual(parseEditorPortability(text), original);
        const review = structuredClone(candidate);
        const result = await c.service.persistImport(candidate);
        assert.equal(result.status, 'confirmed'); assert.equal(result.kind, original.kind);
        assert.equal(result[variant === 'template' ? 'templateId' : 'executionId'], 'copy-1');
        assert.deepEqual(result.record.templates.slice(0, before.templates.length), before.templates);
        assert.deepEqual(result.record.executions.slice(0, before.executions.length), before.executions);
        assert.deepEqual(result.record.activeRuntime, before.activeRuntime);
        assert.deepEqual(candidate, review); assert.equal(c.state.ids, 1); assert.equal(c.state.writes, 1);
        if (variant === 'template') assert.deepEqual(result.record.templates.at(-1), candidate.template);
        else assert.deepEqual(result.record.executions.at(-1), candidate.entry);
        const raw = c.raw;
        assert.equal((await c.service.persistImport(candidate)).error.code, 'conflict');
        assert.equal(c.raw, raw); assert.equal(c.state.writes, 1, 'no duplicate insertion');
    });
}

for (const [name, names, proposed] of [
    ['Retrospektive', [], 'Retrospektive'],
    ['Retrospektive', ['Retrospektive'], 'Retrospektive (1)'],
    ['Retrospektive', ['Retrospektive', 'Retrospektive (1)', 'Retrospektive (3)'], 'Retrospektive (4)'],
    ['Retrospektive (2)', [], 'Retrospektive (2)'],
    ['Retrospektive (2)', ['Retrospektive'], 'Retrospektive (2)'],
    ['Retrospektive (2)', ['Retrospektive (2)', 'Retrospektive (3)'], 'Retrospektive (4)'],
    ['Retrospektive', ['retrospektive', 'RETROSPEKTIVE', 'Retrospektive (9)'], 'Retrospektive'],
    ['Team  Retro', ['Team Retro', 'Team   Retro'], 'Team  Retro'],
    ['Team  Retro', ['Team  Retro', 'Team Retro (9)', 'team  Retro (12)'], 'Team  Retro (1)'],
    ['Retrospektive', ['Retrospektive', 'Retrospektive (9)'], 'Retrospektive (10)'],
    ['Retrospektive (2)', ['Retrospektive (2)', 'Retrospektive (99)'], 'Retrospektive (100)'],
    ['Retrospektive (2) (3)', ['Retrospektive (2) (3)'], 'Retrospektive (4)'],
    ['Retrospektive', ['Retrospektive', 'Retrospektive (9007199254740993)'], 'Retrospektive (9007199254740994)'],
]) {
    test(`exact import numbering: ${JSON.stringify(name)} with ${JSON.stringify(names)} → ${proposed}`, () => {
        for (const kind of ['template', 'event']) {
            const candidate = prepareName(name, names, kind);
            assert.deepEqual(candidate.naming, { originalName: name, proposedName: proposed });
        }
    });
}

for (const kind of ['template', 'event']) {
    test(`${kind}: newline base collision advances past the highest existing suffix`, () => {
        const candidate = prepareName('A\nB', ['A\nB', 'A\nB (1)'], kind);
        assert.deepEqual(candidate.naming, { originalName: 'A\nB', proposedName: 'A\nB (2)' });
    });
    test(`${kind}: colliding numbered newline name advances without a nested suffix`, () => {
        const candidate = prepareName('A\nB (1)', ['A\nB (1)'], kind);
        assert.deepEqual(candidate.naming, { originalName: 'A\nB (1)', proposedName: 'A\nB (2)' });
    });
}

test('canonical validation trims edges only; internal whitespace, case and Unicode normalization remain distinct', () => {
    const c = setup(), snapshot = namespace([' Retrospektive ', 'Team Retro', 'é']);
    const doc = JSON.parse(serializeEditorTemplate(template())); doc.template.plan.name = '  Retrospektive  ';
    const r = c.service.prepareImport(JSON.stringify(doc), snapshot);
    assert.deepEqual(r.candidate.naming, { originalName: 'Retrospektive', proposedName: 'Retrospektive (1)' });
    assert.equal(prepareName('e\u0301', ['é']).naming.proposedName, 'e\u0301');
    for (const name of ['', '   ', 'x'.repeat(121)]) {
        doc.template.plan.name = name;
        assert.equal(c.service.prepareImport(JSON.stringify(doc), snapshot).error.code, 'portabilityInvalid');
    }
    assert.equal(c.state.writes, 0);
});

test('Template/Event namespaces are separate; all records/pages and every Event lifecycle participate', () => {
    const r = namespace(Array.from({ length: 28 }, (_, i) => i === 27 ? 'Retrospektive (31)' : `Template ${i}`));
    r.executions = ['planned', 'ready', 'started', 'completed', 'active'].map((kind, i) =>
        entry(kind, i ? `Retrospektive (${i * 3})` : 'Retrospektive', `event-${i}`));
    r.activeRuntime = eventRecord('active', 'Retrospektive (12)', 'event-4').activeRuntime;
    const c = setup(r);
    assert.equal(c.service.prepareImport(documentFor('template'), r).candidate.naming.proposedName, 'Retrospektive');
    assert.equal(c.service.prepareImport(documentFor('completed'), r).candidate.naming.proposedName, 'Retrospektive (13)');
    r.templates.push(template('Retrospektive', 'builtin-or-protected-record'));
    assert.equal(c.service.prepareImport(documentFor('template'), r).candidate.naming.proposedName, 'Retrospektive (32)');
    const onlyTemplates = namespace(['Retrospektive', 'Retrospektive (100)']);
    assert.equal(c.service.prepareImport(documentFor('planned'), onlyTemplates).candidate.naming.proposedName, 'Retrospektive');
    const eventPages = namespace([...Array.from({ length: 28 }, (_, i) => `Event ${i}`),
        'Retrospektive', 'Retrospektive (41)'], 'event');
    assert.equal(c.service.prepareImport(documentFor('planned'), eventPages).candidate.naming.proposedName, 'Retrospektive (42)');
});

for (const kind of ['template', 'event']) {
    test(`${kind}: repeated imports use fresh IDs, current full namespace and highest suffix without modifying originals`, async () => {
        const before = namespace(['Retrospektive', 'Retrospektive (3)'], kind), c = setup(before);
        for (let n = 1; n <= 3; n++) {
            const r = JSON.parse(c.raw), text = kind === 'template' ? documentFor('template') : documentFor('completed');
            const { candidate } = c.service.prepareImport(text, r);
            assert.equal(candidate.naming.proposedName, `Retrospektive (${n + 3})`);
            assert.equal((await c.service.persistImport(candidate)).status, 'confirmed');
        }
        const after = JSON.parse(c.raw);
        assert.deepEqual(after.templates.slice(0, before.templates.length), before.templates);
        assert.deepEqual(after.executions.slice(0, before.executions.length), before.executions);
        assert.equal(c.state.ids, 3); assert.equal(c.state.writes, 3);
    });
}

for (const [base, names, proposed] of [
    ['x'.repeat(120), [], 'x'.repeat(120)],
    ['x'.repeat(120), ['x'.repeat(120)], 'x'.repeat(116) + ' (1)'],
    ['x'.repeat(116), ['x'.repeat(116)], 'x'.repeat(116) + ' (1)'],
    ['x'.repeat(120), ['x'.repeat(120), 'x'.repeat(116) + ' (3)'], 'x'.repeat(116) + ' (4)'],
    ['x'.repeat(120), ['x'.repeat(120), 'x'.repeat(116) + ' (9)', 'x'.repeat(115) + ' (15)'], 'x'.repeat(115) + ' (16)'],
    ['x'.repeat(116), ['x'.repeat(116), 'x'.repeat(116) + ' (9)'], 'x'.repeat(115) + ' (10)'],
    ['x'.repeat(116) + ' (9)', ['x'.repeat(116) + ' (9)', 'x'.repeat(115) + ' (10)'], 'x'.repeat(115) + ' (11)'],
    ['a'.repeat(115) + '😀abc', ['a'.repeat(115) + '😀abc'], 'a'.repeat(115) + ' (1)'],
    ['😀'.repeat(60), ['😀'.repeat(60), '😀'.repeat(58) + ' (9)'], '😀'.repeat(57) + ' (10)'],
    ['x'.repeat(120), ['x'.repeat(120), 'x'.repeat(114) + ' (99)'], 'x'.repeat(116) + ' (1)'],
]) {
    test(`length/Unicode/truncation family: ${base.length} units → ${proposed.length} units (${names.length} existing)`, () => {
        for (const kind of ['template', 'event']) {
            const candidate = prepareName(base, names, kind);
            assert.equal(candidate.naming.proposedName, proposed);
            assert(proposed.length <= 120); assert(proposed.isWellFormed());
        }
    });
}

test('strict invalid, recognized unsupported, ACTIVE and complete-data documents reject before ID allocation', () => {
    const c = setup(), doc = JSON.parse(documentFor('template')), active = eventRecord('active');
    const invalidBackup = JSON.parse(serializeEditorBackup(empty())); invalidBackup.record.extra = true;
    const invalidEvent = JSON.parse(documentFor('started')); invalidEvent.entry.suspendedCheckpoint.executionId = 'wrong';
    for (const [text, code] of [
        ['', 'portabilityEmpty'], ['{', 'portabilityJSON'], ['{}', 'portabilityVersion'],
        [JSON.stringify({ ...doc, kind: 'legacy' }), 'portabilityKind'],
        [JSON.stringify({ ...doc, formatVersion: 2 }), 'portabilityVersion'],
        [JSON.stringify({ ...doc, extra: true }), 'portabilityInvalid'],
        [JSON.stringify(invalidEvent), 'portabilityInvalid'], [JSON.stringify(invalidBackup), 'portabilityInvalid'],
        [serializeEditorExecution(active.executions[0], active.activeRuntime), 'unsupportedImportLifecycle'],
        [serializeEditorBackup(empty()), 'unsupportedImportKind'],
        ['é'.repeat(MAX_EDITOR_PORTABILITY_BYTES / 2 + 1), 'portabilitySize'],
    ]) {
        assert.deepEqual(c.service.prepareImport(text, empty()), { status: 'error', error: { type: 'validation', code } });
    }
    assert.deepEqual([c.state.ids, c.state.reads, c.state.writes, c.state.claims], [0, 0, 0, 0]);
});

test('preparation requires a complete valid snapshot and rejects generated source/local identity collisions', () => {
    for (const snapshot of [null, 0, { revision: 0, templates: [] }, { ...empty(), revision: -1 }]) {
        const c = setup(); assert.equal(c.service.prepareImport(documentFor('template'), snapshot).error.code, 'invalidImportCandidate');
        assert.equal(c.state.ids, 0);
    }
    for (const variant of ['template', 'started']) {
        const field = variant === 'template' ? 'template' : 'event';
        for (const id of [null, '', 42, `foreign-${field}`, 'local-0']) {
            const r = namespace(['Existing'], field), c = setup(r, () => id);
            assert.equal(c.service.prepareImport(documentFor(variant), r).status, 'error');
            assert.equal(c.state.ids, 1); assert.equal(c.state.writes, 0);
        }
    }
});

for (const variant of ['template', 'started', 'completed']) {
    test(`${variant}: concurrent aggregate changes reject without renaming/rebasing/regeneration`, async () => {
        const before = namespace(['Retrospektive'], variant === 'template' ? 'template' : 'event'), c = setup(before);
        const { candidate } = c.service.prepareImport(documentFor(variant), before), review = structuredClone(candidate);
        const concurrent = insertTemplateInRecord(before, { template: template('Other', 'concurrent'), expectedAggregateRevision: before.revision });
        c.raw = JSON.stringify(concurrent);
        const result = await c.service.persistImport(candidate);
        assert.deepEqual(result, { status: 'error', error: { type: 'conflict', code: 'conflict' }, candidate: review });
        assert.equal(c.raw, JSON.stringify(concurrent)); assert.deepEqual(candidate, review);
        assert.equal(c.state.ids, 1); assert.equal(c.state.writes, 0);
    });
}

for (const variant of ['template', 'started', 'completed']) {
    test(`${variant}: uncertain writes reconcile exact candidate read-only, with no silent retry or renaming`, async () => {
        for (const ack of ['source', 'readFailure', 'lateError']) {
            const before = namespace(['Retrospektive'], variant === 'template' ? 'template' : 'event'), c = setup(before);
            const { candidate } = c.service.prepareImport(documentFor(variant), before);
            const review = structuredClone(candidate);
            c.state.ack = ack; if (ack === 'lateError') c.state.lock = ack;
            const result = await c.service.persistImport(candidate);
            assert.equal(result.status, 'uncertain'); assert.deepEqual(result.reconciliation.candidate, review);
            c.state.failRead = false; c.state.lock = null;
            const writes = c.state.writes, raw = c.raw;
            const observed = await c.service.reconcileImport(result.reconciliation);
            assert.equal(observed.status, ack === 'source' ? 'absent' : 'confirmed');
            assert.equal(c.state.writes, writes); assert.equal(c.raw, raw); assert.equal(c.state.ids, 1);
            c.raw = JSON.stringify(insertTemplateInRecord(JSON.parse(raw), {
                template: template('Unrelated', 'newer'), expectedAggregateRevision: JSON.parse(raw).revision }));
            assert.equal((await c.service.reconcileImport(result.reconciliation)).status, 'unresolved');
            assert.equal(c.state.writes, writes);
            const tampered = structuredClone(result.reconciliation); tampered.candidate.naming.proposedName = 'Changed';
            assert.equal((await c.service.reconcileImport(tampered)).status, 'error');
        }
    });
}

test('invalid candidates reject before Writer; rejected storage/locks retain final name and identity', async () => {
    const c = setup(), { candidate } = c.service.prepareImport(documentFor('completed'), empty());
    for (const mutate of [v => { v.naming.proposedName = 'Changed'; }, v => { v.entry.execution.revision = 2; },
        v => { v.naming.originalName = ' padded '; }, v => { v.extra = true; },
        v => { v.expectedAggregateRevision = -1; }, v => { v.entry.execution.id = ''; }]) {
        const invalid = structuredClone(candidate); mutate(invalid);
        assert.equal((await c.service.persistImport(invalid)).status, 'error');
    }
    assert.equal(c.state.claims, 0); assert.equal(c.state.writes, 0);
    for (const key of ['failWrite', 'lock']) {
        c.state[key] = key === 'lock' ? 'busy' : true;
        const r = await c.service.persistImport(candidate);
        assert.equal(r.status, 'error'); assert.deepEqual(r.candidate, candidate);
        c.state[key] = null;
    }
    assert.equal(c.state.ids, 1); assert.equal(c.raw, JSON.stringify(empty()));
});

test('renamed suspended copies retain checkpoint/Start history and use regular Resume', async () => {
    for (const variant of ['ready', 'started']) {
        const original = entry(variant), before = namespace(['Retrospektive'], 'event'), c = setup(before);
        const { candidate } = c.service.prepareImport(serializeEditorExecution(original), before);
        const result = await c.service.persistImport(candidate), imported = result.record.executions.at(-1);
        assert.deepEqual(imported.execution.attempt, original.execution.attempt);
        assert.deepEqual(imported.suspendedCheckpoint, candidate.entry.suspendedCheckpoint);
        const resumed = resumeSuspendedExecutionInRecord(result.record, {
            executionId: imported.execution.id, expectedAggregateRevision: result.record.revision,
            expectedExecutionRevision: 1, expectedRuntimeRevision: 0,
            expectedAttemptId: imported.execution.attempt?.id ?? null,
            expectedRunId: imported.suspendedCheckpoint?.run.runId ?? null,
            ...(variant === 'ready' ? { runtimeRunId: 'resumed-ready-run' } : {}), resumedAt: 1_000_000 });
        assert.equal(resumed.executions.at(-1).execution.currentPlan.name, 'Retrospektive (1)');
        if (variant === 'started') assert.deepEqual(resumed.activeRuntime.clock, imported.suspendedCheckpoint.clock);
        else {
            assert.equal(resumed.activeRuntime.clock.status, 'READY');
            assert.equal(resumed.activeRuntime.clock.deadlineMs, null);
        }
        assert.deepEqual(resumed.executions.at(-1).execution.attempt, original.execution.attempt);
    }
});

test('zero-phase Templates and planned Events remain valid nonstartable candidates', async () => {
    for (const variant of ['template', 'planned']) {
        const doc = JSON.parse(documentFor(variant));
        const plan = variant === 'template' ? doc.template.plan : doc.entry.execution.currentPlan;
        plan.phases = [];
        const c = setup(), { candidate } = c.service.prepareImport(JSON.stringify(doc), empty());
        assert.equal((await c.service.persistImport(candidate)).status, 'confirmed');
        assert.equal(JSON.parse(c.raw).activeRuntime, null);
    }
});

test('a concurrent same-name insertion rejects the confirmed proposal instead of incrementing it', async () => {
    const before = namespace(['Retrospektive']), c = setup(before);
    const { candidate } = c.service.prepareImport(documentFor('template'), before);
    const changed = insertTemplateInRecord(before, { template: template('Retrospektive (1)', 'concurrent'), expectedAggregateRevision: 0 });
    c.raw = JSON.stringify(changed);
    const r = await c.service.persistImport(candidate);
    assert.equal(r.error.code, 'conflict'); assert.equal(r.candidate.naming.proposedName, 'Retrospektive (1)');
    assert.equal(c.state.writes, 0); assert.equal(c.state.ids, 1);
    assert.equal(c.raw, JSON.stringify(changed));
});

test('confirmation isolates the exact name/identity before awaiting the exclusive Writer', async () => {
    const c = setup(); let release;
    const wait = new Promise(resolve => { release = resolve; });
    const service = createNativeImportService({ createId: () => 'confirmed-copy', writer: {
        read: () => c.writer.read(), write: async transform => { await wait; return c.writer.write(transform); },
    } });
    const { candidate } = service.prepareImport(documentFor('completed'), empty());
    const confirmed = structuredClone(candidate);
    const pending = service.persistImport(candidate);
    candidate.entry.execution.id = 'later-id'; candidate.entry.execution.currentPlan.name = 'Later name';
    candidate.naming.proposedName = 'Later name'; release();
    const result = await pending;
    assert.equal(result.status, 'confirmed'); assert.equal(result.executionId, 'confirmed-copy');
    assert.deepEqual(result.record.executions[0], confirmed.entry);
});
