import test from 'node:test';
import assert from 'node:assert/strict';
import { createNativeTemplateDraftRecoveryService, createNativeEventDraftRecoveryService } from '../src/js/editor-template-draft-recovery-service.mjs';
import { createEditorDraftRecoveryStore, EDITOR_DRAFT_RECOVERY_PREFIX } from '../src/js/editor-draft-recovery.mjs';
import { insertTemplateInRecord, createPlannedExecutionFromDraftInRecord, updatePlannedExecutionPlanInRecord } from '../src/js/editor-storage.mjs';

function memory() {
    const values = new Map();
    const calls = [];
    return {
        values,
        calls,
        get length() { return values.size; },
        key(index) { return [...values.keys()][index] ?? null; },
        getItem(key) { calls.push(['get', key]); return values.get(key) ?? null; },
        setItem(key, value) { calls.push(['set', key]); values.set(key, value); },
        removeItem(key) { calls.push(['remove', key]); values.delete(key); },
    };
}

const phase = (changes = {}) => ({
    id: 'phase-1', title: 'Opening', durationSeconds: 600, category: 'presentation', notes: '', resources: [], ...changes,
});
const draft = (changes = {}) => ({
    mode: 'create',
    expectedAggregateRevision: 4,
    expectedTemplateRevision: null,
    template: {
        id: 'template-1', name: '', category: 'workshop', transitionMode: 'manual',
        preparedInformation: '', phases: [],
    },
    ...changes,
});
const workspace = (changes = {}) => ({
    schemaVersion: 1, revision: 4, templates: [], executions: [], activeRuntime: null, ...changes,
});

function fixture({ store: injectedStore, times = [100, 100, 100], ids = ['recovery-1', 'context-1'] } = {}) {
    const storage = memory();
    const store = injectedStore ?? createEditorDraftRecoveryStore(storage);
    const queue = [...times];
    const idQueue = [...ids];
    const service = createNativeTemplateDraftRecoveryService({
        store,
        createId: () => idQueue.shift(),
        now: () => queue.shift() ?? times.at(-1),
    });
    return { storage, store, service };
}

test('new Template drafts checkpoint immediately and retain the complete immutable baseline', () => {
    const { storage, service } = fixture();
    const initial = draft();
    const result = service.begin(initial);
    initial.template.name = 'Caller mutation';

    assert.equal(result.status, 'success');
    assert.equal(storage.values.size, 1);
    const stored = JSON.parse(storage.values.get(`${EDITOR_DRAFT_RECOVERY_PREFIX}recovery-1`));
    assert.equal(stored.savedAt, 100);
    assert.equal(stored.baseline.template.name, '');
    assert.equal(stored.draft.template.name, '');
    assert.equal(stored.entityId, 'template-1');
    assert.equal(stored.contextId, 'context-1');
});

test('existing Templates create no entry until the first mutation and then checkpoint every input synchronously', () => {
    const { storage, service } = fixture({ times: [200, 200, 200, 200] });
    const initial = draft({
        mode: 'update', expectedTemplateRevision: 3,
        template: { ...draft().template, name: 'Saved name', phases: [phase()] },
    });
    assert.equal(service.begin(initial).status, 'ready');
    assert.equal(storage.values.size, 0);

    const first = structuredClone(initial); first.template.name = 'A';
    const firstResult = service.checkpoint(first);
    assert.equal(firstResult.status, 'success');
    assert.equal(firstResult.record.savedAt, 200);
    const second = structuredClone(first); second.template.name = 'AB';
    const secondResult = service.checkpoint(second);
    assert.equal(secondResult.status, 'success');
    assert.equal(secondResult.record.savedAt, 201);
    assert.equal(JSON.parse([...storage.values.values()][0]).draft.template.name, 'AB');
    assert.equal(secondResult.record.baseline.template.name, 'Saved name');
});

test('checkpoint preserves recoverable intermediate text, notes, resources and structural mutations', () => {
    const { service } = fixture({ times: [300, 301] });
    service.begin(draft());
    const changed = draft({
        template: {
            ...draft().template,
            name: 'Unsaved workshop',
            category: 'training',
            transitionMode: 'automatic',
            preparedInformation: 'Bring **notes**',
            phases: [phase({
                title: '',
                durationSeconds: '1x',
                category: 'discussion',
                notes: 'Partial note',
                resources: [{ label: 'Slides', url: '' }, { label: '', url: 'https://example.test' }],
            })],
        },
    });
    const result = service.checkpoint(changed);

    assert.equal(result.status, 'success');
    assert.deepEqual(result.record.draft, changed);
    assert.deepEqual(result.record.baseline, draft());
});

test('confirmed Store versions are adopted and caller drafts remain copy-isolated', () => {
    const calls = [];
    const store = {
        create(record) { calls.push(['create', structuredClone(record)]); return { ...structuredClone(record), savedAt: 900 }; },
        update(record, expectedSavedAt) {
            calls.push(['update', structuredClone(record), expectedSavedAt]);
            return { ...structuredClone(record), savedAt: expectedSavedAt + 7 };
        },
        read() { return null; }, list() { return { records: [], errors: [] }; }, remove() {},
    };
    const { service } = fixture({ store, times: [10, 11, 12] });
    const initial = draft();
    assert.equal(service.begin(initial).record.savedAt, 900);
    const changed = structuredClone(initial); changed.template.name = 'One';
    const checkpoint = service.checkpoint(changed);
    assert.equal(checkpoint.record.savedAt, 907);
    changed.template.name = 'Caller changed again';
    assert.equal(checkpoint.record.draft.template.name, 'One');
    assert.deepEqual(calls.map(call => call[0]), ['create', 'update']);
    assert.equal(calls[1][2], 900);
});

test('checkpoint failures stay visible to the caller and never retry an unconfirmed mutation', () => {
    let creates = 0; let updates = 0;
    const store = {
        create(record) { creates += 1; return structuredClone(record); },
        update() { updates += 1; throw new Error('recoveryStorageWriteUnconfirmed'); },
        read() { return null; }, list() { return { records: [], errors: [] }; }, remove() {},
    };
    const { service } = fixture({ store, times: [100, 101, 102] });
    service.begin(draft());
    const changed = draft({ template: { ...draft().template, name: 'At risk' } });
    const failed = service.checkpoint(changed);
    assert.equal(failed.status, 'error');
    assert.equal(failed.error, 'recoveryStorageWriteUnconfirmed');
    assert.equal(failed.record.draft.template.name, '');
    assert.equal(service.checkpoint(changed).status, 'blocked');
    assert.deepEqual({ creates, updates }, { creates: 1, updates: 1 });
});

test('deactivation and a fresh existing edit never remove recovery records', () => {
    const { storage, service } = fixture({
        times: [100, 101, 200],
        ids: ['recovery-1', 'context-1', 'recovery-2', 'context-2'],
    });
    service.begin(draft());
    service.deactivate();
    const existing = draft({ mode: 'update', expectedTemplateRevision: 1 });
    assert.equal(service.begin(existing).status, 'ready');
    assert.equal(storage.values.size, 1);
    assert.equal(storage.calls.some(([operation]) => operation === 'remove'), false);
});

test('lists separate candidates, preserves corrupt entries and classifies exact revision conflicts', () => {
    const { storage, service } = fixture({ times: [400, 401] });
    service.begin(draft());
    storage.values.set(`${EDITOR_DRAFT_RECOVERY_PREFIX}broken`, '{not-json');

    const available = service.list(workspace());
    assert.equal(available.status, 'success');
    assert.deepEqual(available.candidates.map(candidate => candidate.status), ['restorable']);
    assert.deepEqual(available.errors, [{
        key: `${EDITOR_DRAFT_RECOVERY_PREFIX}broken`, code: 'recoveryParse',
    }]);
    assert.equal(service.list(workspace({ revision: 5 })).candidates[0].status, 'conflict');
    assert.equal(storage.values.has(`${EDITOR_DRAFT_RECOVERY_PREFIX}broken`), true);
});

test('adopts one exact candidate, keeps its identity and rejects stale or changed baselines', () => {
    const storage = memory();
    const store = createEditorDraftRecoveryStore(storage);
    const savedPlan = { ...draft().template, name: 'Saved', phases: [phase()] };
    const savedTemplate = {
        schemaVersion: 2, kind: 'template', id: savedPlan.id, revision: 3,
        plan: (({ id: ignored, ...plan }) => plan)(savedPlan),
    };
    const authoritative = workspace({ templates: [savedTemplate] });
    const service = createNativeTemplateDraftRecoveryService({
        store, createId: kind => `${kind}-adopt`, now: () => 500,
    });
    const initial = draft({ mode: 'update', expectedTemplateRevision: 3, template: savedPlan });
    assert.equal(service.begin(initial).status, 'ready');
    const changed = structuredClone(initial); changed.template.name = 'Recovered';
    const checkpoint = service.checkpoint(changed);
    service.deactivate();

    const adopted = service.adopt({
        recoveryId: checkpoint.record.recoveryId,
        expectedSavedAt: checkpoint.record.savedAt,
        workspace: authoritative,
    });
    assert.equal(adopted.status, 'success');
    const continued = structuredClone(adopted.record.draft); continued.template.preparedInformation = 'Continued';
    const next = service.checkpoint(continued);
    assert.equal(next.record.recoveryId, checkpoint.record.recoveryId);
    assert.equal(next.record.contextId, checkpoint.record.contextId);
    assert.equal(next.record.savedAt, checkpoint.record.savedAt + 1);
    service.deactivate();
    assert.equal(service.adopt({
        recoveryId: checkpoint.record.recoveryId,
        expectedSavedAt: checkpoint.record.savedAt,
        workspace: authoritative,
    }).error, 'recoveryConflict');

    const changedStore = workspace({ templates: [{
        ...savedTemplate, plan: { ...savedTemplate.plan, name: 'Different baseline' },
    }] });
    assert.equal(service.list(changedStore).candidates[0].status, 'conflict');
});

test('persists pending save tickets, restores read-only reconciliation and confirms absent before editing', () => {
    const { storage, service } = fixture({ times: [600, 601, 602] });
    const editable = draft({
        template: { ...draft().template, name: 'Pending', phases: [phase()] },
    });
    const source = workspace();
    const template = {
        schemaVersion: 2, kind: 'template', id: editable.template.id, revision: 1,
        plan: (({ id: ignored, ...plan }) => plan)(editable.template),
    };
    const operation = { kind: 'create', template, expectedAggregateRevision: 4 };
    const target = insertTemplateInRecord(source, operation);
    const ticket = { draft: editable, operation, source, target };
    service.begin(editable);
    const pending = service.checkpointPending({ kind: 'templateSave', ticket });
    assert.equal(pending.status, 'success');
    assert.equal(pending.record.state, 'pending');
    service.deactivate();

    const restored = service.adopt({
        recoveryId: pending.record.recoveryId,
        expectedSavedAt: pending.record.savedAt,
        workspace: source,
    });
    assert.equal(restored.status, 'pending');
    assert.deepEqual(restored.record.pending.ticket, ticket);
    const absent = service.resolveAbsent();
    assert.equal(absent.status, 'success');
    assert.equal(absent.record.state, 'draft');
    assert.equal(absent.record.pending, null);
    assert.equal(JSON.parse([...storage.values.values()][0]).state, 'draft');
});

test('discard and cleanup use one remove attempt and reconcile the read-only result', () => {
    const base = memory();
    let removeCalls = 0; let failReadback = false;
    const storage = {
        get length() { return base.length; }, key: index => base.key(index),
        getItem(key) {
            if (failReadback) { failReadback = false; throw new Error('read failed'); }
            return base.getItem(key);
        },
        setItem: (key, value) => base.setItem(key, value),
        removeItem(key) { removeCalls += 1; base.removeItem(key); failReadback = true; },
    };
    const store = createEditorDraftRecoveryStore(storage);
    const service = createNativeTemplateDraftRecoveryService({
        store, createId: kind => `${kind}-remove`, now: () => 700,
    });
    const created = service.begin(draft());
    assert.equal(service.discard(created.record.recoveryId, created.record.savedAt).status, 'success');
    assert.equal(removeCalls, 1);
    assert.equal(base.values.size, 0);
});

test('cleanup removes a possible unconfirmed first checkpoint after an authoritative save', () => {
    let stored = null; let removes = 0;
    const store = {
        create(record) {
            stored = structuredClone(record);
            throw new Error('recoveryStorageWriteUnconfirmed');
        },
        update() { throw new Error('unexpected update'); },
        read(recoveryId) {
            return stored?.recoveryId === recoveryId ? structuredClone(stored) : null;
        },
        list() { return { records: stored ? [structuredClone(stored)] : [], errors: [] }; },
        remove(recoveryId, expectedSavedAt) {
            assert.equal(recoveryId, stored.recoveryId);
            assert.equal(expectedSavedAt, stored.savedAt);
            removes += 1; stored = null;
        },
    };
    const service = createNativeTemplateDraftRecoveryService({
        store, createId: kind => `${kind}-cleanup`, now: () => 800,
    });
    const editable = draft({ mode: 'update', expectedTemplateRevision: 1 });
    assert.equal(service.begin(editable).status, 'ready');
    const changed = structuredClone(editable); changed.template.name = 'Confirmed elsewhere';
    const failed = service.checkpoint(changed);
    assert.equal(failed.status, 'error');
    assert.equal(service.cleanup().status, 'success');
    assert.equal(removes, 1);
    assert.equal(stored, null);
});

function eventFixture({ wrapStore = store => store } = {}) {
    const storage = memory(); const store = wrapStore(createEditorDraftRecoveryStore(storage), storage);
    let count = 0;
    const createService = () => createNativeEventDraftRecoveryService({ store, createId: kind => kind + '-' + (++count), now: () => 100 });
    const plan = { name: 'Source', category: 'workshop', transitionMode: 'manual', preparedInformation: '', phases: [phase()] };
    const source = workspace({ templates: [{ schemaVersion: 2, kind: 'template', id: 'source', revision: 1, plan }] });
    const initial = { executionId: null, expectedAggregateRevision: source.revision, expectedExecutionRevision: null,
        template: { id: 'unpersisted-execution', ...structuredClone(plan) }, sourceTemplateId: 'source' };
    const target = createPlannedExecutionFromDraftInRecord(source, { templateId: 'source', executionId: 'event',
        expectedAggregateRevision: source.revision, currentPlan: plan });
    const persisted = { executionId: 'event', expectedAggregateRevision: target.revision, expectedExecutionRevision: 1,
        template: { id: 'event', ...structuredClone(plan) } };
    return { storage, store, source, initial, target, persisted, createService };
}

test('new and existing PLANNED recovery restores complete raw edits and exact immutable baseline after a new service context', () => {
    for (const kind of ['newExecution', 'execution']) {
        const c = eventFixture(); const service = c.createService();
        const initial = kind === 'newExecution' ? c.initial : c.persisted;
        const authoritative = kind === 'newExecution' ? c.source : c.target;
        assert.equal(service.begin(initial, kind).status, kind === 'newExecution' ? 'success' : 'ready');
        assert.equal(c.storage.values.size, kind === 'newExecution' ? 1 : 0);
        const edited = structuredClone(initial); edited.template.phases[0].durationSeconds = '1x';
        edited.template.phases[0].resources.push({ label: '', url: 'bad URL' }); edited.template.name = '  Raw edit  ';
        assert.equal(service.checkpoint(edited).status, 'success');
        const restored = c.createService(); const [candidate] = restored.list(authoritative).candidates;
        assert.equal(candidate.status, 'restorable');
        const result = restored.adopt({ recoveryId: candidate.record.recoveryId, expectedSavedAt: candidate.record.savedAt, workspace: authoritative });
        assert.equal(result.status, 'success');
        assert.deepEqual(result.record.baseline, initial); assert.deepEqual(result.record.draft, edited);
        const stale = structuredClone(authoritative); stale.revision++;
        assert.equal(c.createService().list(stale).candidates[0].status, 'conflict');
    }
});

test('Event recovery rejects lifecycle/baseline changes and never adopts a stale create checkpoint as writable', () => {
    const c = eventFixture(); const service = c.createService();
    service.begin(c.initial, 'newExecution');
    assert.equal(service.list(c.target).candidates[0].status, 'conflict');
    service.cleanup(); service.begin(c.persisted, 'execution'); service.checkpoint(c.persisted);
    const changed = structuredClone(c.target); changed.executions[0].execution.currentPlan.name = 'Elsewhere';
    assert.equal(service.list(changed).candidates[0].status, 'conflict');
    const removed = structuredClone(c.target); removed.executions = [];
    assert.equal(service.list(removed).candidates[0].status, 'conflict');
});

test('durable create and update tickets restore only for read-only reconciliation and retain normalized raw draft binding', () => {
    for (const kind of ['newExecution', 'execution']) {
        const c = eventFixture(); const service = c.createService();
        const draft = kind === 'newExecution' ? c.initial : c.persisted;
        const source = kind === 'newExecution' ? c.source : c.target;
        service.begin(draft, kind);
        const edited = structuredClone(draft); edited.template.name = 'Edited';
        edited.template.phases[0].resources.push({ label: '', url: '' });
        service.checkpoint(edited);
        const snapshot = structuredClone(edited); snapshot.template.phases[0].resources = [];
        const { id, ...currentPlan } = snapshot.template;
        const target = kind === 'newExecution'
            ? createPlannedExecutionFromDraftInRecord(source, { templateId: 'source', executionId: 'candidate', expectedAggregateRevision: source.revision, currentPlan })
            : updatePlannedExecutionPlanInRecord(source, { executionId: 'event', expectedAggregateRevision: source.revision, expectedExecutionRevision: 1, currentPlan });
        const pending = { kind: kind === 'newExecution' ? 'executionCreate' : 'executionSave',
            ticket: { draft: snapshot, ...(kind === 'newExecution' ? { executionId: 'candidate' } : {}), source, target } };
        assert.equal(service.checkpointPending(pending).status, 'success');
        const record = service.current().record; const other = c.createService();
        assert.equal(other.adopt({ recoveryId: record.recoveryId, expectedSavedAt: record.savedAt, workspace: target }).status, 'pending');
        assert.deepEqual(other.current().record.pending, pending);
        assert.equal(other.discardCurrent().status, 'error', 'Pending Event cannot be discarded');
        assert.equal(other.resolveAbsent().status, 'success');
        assert.deepEqual(other.current().record.draft, edited);
        assert.deepEqual(other.current().record.baseline, draft);
    }
});

test('legacy plan observation remains decodable, pending and protected across Event recovery adoption', () => {
    const c = eventFixture(); const service = c.createService(); service.begin(c.initial, 'newExecution');
    const edited = structuredClone(c.initial); edited.template.name = 'Retained edits'; service.checkpoint(edited);
    const pending = { kind: 'plan', ticket: { executionId: 'legacy', retained: edited.template,
        sourceTemplateId: 'source', expectedPlan: c.source.templates[0].plan } };
    assert.equal(service.checkpointPending(pending).status, 'success');
    const record = service.current().record;
    const result = c.createService().adopt({ recoveryId: record.recoveryId, expectedSavedAt: record.savedAt, workspace: c.target });
    assert.equal(result.status, 'pending'); assert.deepEqual(result.record.pending, pending);
});

test('Event recovery rollover preserves newer context checkpoints and establishes a fresh confirmed update binding', () => {
    const c = eventFixture(); const first = c.createService(); first.begin(c.initial, 'newExecution');
    const old = first.current().record; const other = c.createService();
    other.adopt({ recoveryId: old.recoveryId, expectedSavedAt: old.savedAt, workspace: c.source });
    const edited = structuredClone(c.initial); edited.template.name = 'Newer context'; other.checkpoint(edited);
    assert.equal(first.checkpoint(c.initial).status, 'error');
    assert.equal(first.cleanup().status, 'conflict');
    assert.equal(first.begin(c.persisted, 'execution').status, 'ready');
    const changed = structuredClone(c.persisted); changed.template.name = 'After confirmed Save';
    assert.equal(first.checkpoint(changed).status, 'success');
    const listed = first.list(c.target).candidates;
    assert.equal(listed.length, 2);
    assert.equal(listed.find(item => item.record.recoveryId === old.recoveryId).record.draft.template.name, 'Newer context');
    assert.equal(listed.find(item => item.record.entityId === 'event').status, 'restorable');
});

test('Event cleanup refuses a foreign same-version binding and preserves its checkpoint', () => {
    const c = eventFixture(); const service = c.createService(); service.begin(c.initial, 'newExecution');
    const original = service.current().record;
    const key = EDITOR_DRAFT_RECOVERY_PREFIX + original.recoveryId;
    const foreign = { ...original, contextId: 'foreign-context' };
    c.storage.values.set(key, JSON.stringify(foreign));
    assert.equal(service.cleanup().status, 'error');
    assert.deepEqual(c.store.read(original.recoveryId), foreign);
});

function legacyRolloverFixture(options) {
    const c = eventFixture(options); const service = c.createService();
    service.begin(c.initial, 'newExecution');
    const edited = structuredClone(c.initial);
    edited.template.name = '  Retained raw edits  ';
    edited.template.preparedInformation = 'Uncommitted information';
    edited.template.phases[0].durationSeconds = '1x';
    edited.template.phases[0].resources = [{ label: '', url: '' }, { label: 'Partial', url: 'bad URL' }];
    service.checkpoint(edited);
    service.checkpointPending({ kind: 'plan', ticket: { executionId: 'event', retained: edited.template,
        sourceTemplateId: 'source', expectedPlan: c.source.templates[0].plan } });
    const old = service.current().record;
    const { id, ...retained } = edited.template;
    const replacementDraft = { ...structuredClone(c.persisted), template: { id: 'event', ...retained } };
    return { ...c, service, old, replacementDraft };
}

function assertLegacyCopies(c, replacement) {
    assert.deepEqual(replacement.baseline, c.persisted, 'Canonical persisted baseline');
    assert.deepEqual(replacement.draft, c.replacementDraft, 'All raw retained edits and confirmed Event binding');
    assert.equal(replacement.editorKind, 'execution'); assert.equal(replacement.entityId, 'event');
    assert.equal(replacement.sourceTemplateId, null); assert.equal(replacement.state, 'draft');
    assert.equal(replacement.pending, null); assert.notEqual(replacement.recoveryId, c.old.recoveryId);
    assert.notEqual(replacement.contextId, c.old.contextId);
}

test('R-001 successful legacy rollover confirms all raw edits before exact old cleanup and survives a fresh context', () => {
    const c = legacyRolloverFixture(); c.storage.calls.length = 0;
    const result = c.service.rolloverLegacyPlan(c.persisted, c.replacementDraft);
    assert.equal(result.status, 'success'); assert.equal(result.cleanup.status, 'success');
    assertLegacyCopies(c, result.record);
    const operations = c.storage.calls;
    const newKey = EDITOR_DRAFT_RECOVERY_PREFIX + result.record.recoveryId;
    const oldKey = EDITOR_DRAFT_RECOVERY_PREFIX + c.old.recoveryId;
    const replacementSet = operations.findIndex(([op, key]) => op === 'set' && key === newKey);
    const replacementReadback = operations.findIndex(([op, key], i) => i > replacementSet && op === 'get' && key === newKey);
    const oldRemove = operations.findIndex(([op, key]) => op === 'remove' && key === oldKey);
    assert.ok(replacementSet >= 0 && replacementReadback > replacementSet && oldRemove > replacementReadback);
    assert.equal(c.store.read(c.old.recoveryId), null); assert.equal(c.storage.values.size, 1);
    const fresh = c.createService(); const [candidate] = fresh.list(c.target).candidates;
    assert.equal(candidate.status, 'restorable');
    const adopted = fresh.adopt({ recoveryId: candidate.record.recoveryId, expectedSavedAt: candidate.record.savedAt, workspace: c.target });
    assert.equal(adopted.status, 'success'); assertLegacyCopies(c, adopted.record);
});

for (const fault of ['write failure', 'readback throws', 'readback mismatch']) {
    test(`R-001 replacement ${fault} preserves old pending checkpoint/session and any uncertain replacement`, () => {
        const c = legacyRolloverFixture();
        const originalSet = c.storage.setItem, originalGet = c.storage.getItem;
        let readback = false;
        c.storage.setItem = (key, value) => {
            if (fault === 'write failure') throw new Error('quota');
            originalSet(key, value); readback = true;
        };
        c.storage.getItem = key => {
            if (readback) {
                readback = false;
                if (fault === 'readback throws') throw new Error('interrupted readback');
                return null;
            }
            return originalGet(key);
        };
        c.storage.calls.length = 0;
        const result = c.service.rolloverLegacyPlan(c.persisted, c.replacementDraft);
        assert.equal(result.status, 'error'); assert.deepEqual(c.service.current().record, c.old);
        assert.equal(c.service.current().persisted, true);
        assert.deepEqual(c.store.read(c.old.recoveryId), c.old);
        assert.equal(c.storage.calls.some(([op]) => op === 'remove'), false);
        c.storage.setItem = originalSet; c.storage.getItem = originalGet;
        const fresh = c.createService(); const listed = fresh.list(c.target).candidates;
        assert.equal(listed.find(item => item.record.recoveryId === c.old.recoveryId).status, 'pending');
        assert.equal(fresh.adopt({ recoveryId: c.old.recoveryId, expectedSavedAt: c.old.savedAt, workspace: c.target }).status, 'pending');
        const overlap = listed.find(item => item.record.recoveryId !== c.old.recoveryId);
        assert.equal(Boolean(overlap), fault !== 'write failure');
        if (overlap) { assert.equal(overlap.status, 'restorable'); assertLegacyCopies(c, overlap.record); }
        // Explicit reconciliation can make a fresh confirmed copy; uncertainty never
        // authorizes deleting or overwriting the earlier replacement.
        const retry = fresh.rolloverLegacyPlan(c.persisted, c.replacementDraft);
        assert.equal(retry.status, 'success'); assertLegacyCopies(c, retry.record);
        if (overlap) assert.deepEqual(c.store.read(overlap.record.recoveryId), overlap.record);
    });
}

test('R-001 interruption after replacement confirmation leaves both records recoverable before old cleanup', () => {
    let c; let interrupted = false;
    c = legacyRolloverFixture({ wrapStore: store => ({ ...store,
        remove() {
            interrupted = true;
            const fresh = c.createService(); const listed = fresh.list(c.target).candidates;
            assert.equal(listed.length, 2);
            assert.equal(listed.find(item => item.record.recoveryId === c.old.recoveryId).status, 'pending');
            const replacement = listed.find(item => item.record.recoveryId !== c.old.recoveryId);
            assert.equal(replacement.status, 'restorable'); assertLegacyCopies(c, replacement.record);
            throw new Error('document interrupted before cleanup');
        },
    }) });
    const result = c.service.rolloverLegacyPlan(c.persisted, c.replacementDraft);
    assert.equal(interrupted, true); assert.equal(result.status, 'success'); assert.equal(result.cleanup.status, 'error');
    assert.equal(result.cleanup.error, 'document interrupted before cleanup');
    assertLegacyCopies(c, result.record); assert.deepEqual(c.store.read(c.old.recoveryId), c.old);
});

for (const fault of ['remove failure', 'remove uncertainty']) {
    test(`R-001 ${fault} cannot lose confirmed replacement or replay legacy creation`, () => {
        const c = legacyRolloverFixture(); const originalRemove = c.storage.removeItem, originalGet = c.storage.getItem;
        let readFailures = 0;
        c.storage.removeItem = key => {
            if (fault === 'remove failure') throw new Error('remove rejected');
            originalRemove(key); readFailures = 2;
        };
        c.storage.getItem = key => {
            if (readFailures > 0) { readFailures--; throw new Error('cleanup read uncertain'); }
            return originalGet(key);
        };
        const result = c.service.rolloverLegacyPlan(c.persisted, c.replacementDraft);
        assert.equal(result.status, 'success'); assert.equal(result.cleanup.status, fault === 'remove failure' ? 'error' : 'uncertain');
        assertLegacyCopies(c, c.service.current().record);
        assert.deepEqual(c.store.read(result.record.recoveryId), result.record);
        assert.equal(c.service.rolloverLegacyPlan(c.persisted, c.replacementDraft).status, 'error', 'Live existing-Event session cannot repeat the rollover');
        if (fault === 'remove failure') assert.deepEqual(c.store.read(c.old.recoveryId), c.old);
    });
}

for (const change of ['newer', 'foreign context', 'same-version raw edits']) {
    test(`R-001 exact cleanup preserves ${change} old record and unrelated recovery records`, () => {
        const c = legacyRolloverFixture();
        const foreign = { ...structuredClone(c.old), recoveryId: 'unrelated', contextId: 'unrelated-context' };
        c.store.create(foreign);
        const changed = structuredClone(c.old);
        if (change === 'newer') changed.savedAt++;
        else if (change === 'foreign context') changed.contextId = 'another-context';
        else {
            changed.draft.template.name = 'Other raw edits at the same version';
            changed.pending.ticket.retained = structuredClone(changed.draft.template);
        }
        const originalSet = c.storage.setItem;
        c.storage.setItem = (key, value) => {
            originalSet(key, value);
            c.storage.values.set(EDITOR_DRAFT_RECOVERY_PREFIX + c.old.recoveryId, JSON.stringify(changed));
        };
        c.storage.calls.length = 0;
        const result = c.service.rolloverLegacyPlan(c.persisted, c.replacementDraft);
        assert.equal(result.status, 'success'); assert.notEqual(result.cleanup.status, 'success');
        assertLegacyCopies(c, result.record);
        assert.deepEqual(c.store.read(c.old.recoveryId), changed);
        assert.deepEqual(c.store.read(foreign.recoveryId), foreign);
        assert.equal(c.storage.calls.some(([op]) => op === 'remove'), false);
    });
}

test('R-001 replacement ID collision and invalid baseline or retained edits fail without retiring any checkpoint', () => {
    for (const fault of ['collision', 'baseline', 'raw edits', 'binding']) {
        const c = legacyRolloverFixture();
        const baseline = structuredClone(c.persisted), draft = structuredClone(c.replacementDraft);
        if (fault === 'collision') c.store.create({ ...structuredClone(c.old), recoveryId: 'recovery-3', contextId: 'foreign' });
        else if (fault === 'baseline') baseline.template.name = 'Not the persisted plan';
        else if (fault === 'raw edits') draft.template.phases[0].durationSeconds = 600;
        else { baseline.executionId = 'other'; draft.executionId = 'other'; }
        const before = new Map(c.storage.values); c.storage.calls.length = 0;
        assert.equal(c.service.rolloverLegacyPlan(baseline, draft).status, 'error');
        assert.deepEqual(c.storage.values, before); assert.deepEqual(c.service.current().record, c.old);
        assert.equal(c.storage.calls.some(([op]) => op === 'remove'), false);
    }
});

test('R-001 rechecking an old ticket preserves newer edits in an overlapping confirmed-Event recovery context', () => {
    const c = legacyRolloverFixture(); const originalSet = c.storage.setItem, originalGet = c.storage.getItem;
    let readback = false;
    c.storage.setItem = (key, value) => { originalSet(key, value); readback = true; };
    c.storage.getItem = key => {
        if (readback) { readback = false; throw new Error('interrupted acknowledgement'); }
        return originalGet(key);
    };
    assert.equal(c.service.rolloverLegacyPlan(c.persisted, c.replacementDraft).status, 'error');
    c.storage.setItem = originalSet; c.storage.getItem = originalGet;
    const other = c.createService();
    const overlap = other.list(c.target).candidates.find(item => item.record.recoveryId !== c.old.recoveryId);
    assert.equal(other.adopt({ recoveryId: overlap.record.recoveryId, expectedSavedAt: overlap.record.savedAt, workspace: c.target }).status, 'success');
    const newerDraft = structuredClone(overlap.record.draft); newerDraft.template.name = 'Newer edits in another context';
    const newer = other.checkpoint(newerDraft).record;
    assert.ok(newer.savedAt > overlap.record.savedAt);
    const result = c.service.rolloverLegacyPlan(c.persisted, c.replacementDraft);
    assert.equal(result.status, 'success'); assertLegacyCopies(c, result.record);
    assert.deepEqual(c.store.read(newer.recoveryId), newer, 'Only the exact old ticket is retired; no overlap is overwritten or swept');
    assert.equal(c.createService().list(c.target).candidates.filter(item => item.status === 'restorable').length, 2,
        'Each raw edit alternative remains available for explicit selection');
});
