import test from 'node:test';
import assert from 'node:assert/strict';
import * as store from '../src/js/editor-storage.mjs';
import { createEditorStoreWriter } from '../src/js/editor-storage-lock.mjs';
import { createNativePlannedExecutionService } from '../src/js/editor-planner-service.mjs';
import { createNativeSessionLaunchService } from '../src/js/editor-launch-service.mjs';
import { createEditorDraftRecoveryStore } from '../src/js/editor-draft-recovery.mjs';
import { createNativeEventDraftRecoveryService } from '../src/js/editor-template-draft-recovery-service.mjs';
import { serializeEditorBackup, parseEditorPortability } from '../src/js/editor-portability.mjs';
import { libraryEvents, libraryTemplates } from '../src/js/editor-workspace.mjs';

const template = {
    schemaVersion: 2, kind: 'template', id: 'source', revision: 1,
    plan: { name: 'Source', category: 'workshop', transitionMode: 'manual', preparedInformation: '',
        phases: [{ id: 'p', title: 'Opening', durationSeconds: 60, category: 'presentation', notes: '', resources: [] }] },
};
const ids = record => record.executions.map(entry => entry.execution.id);

test('Library presentation copies use locale-aware A–Z with identity ties and reverse authoritative insertion per group', () => {
    const templates = [['z', 'Zulu'], ['b', 'alpha'], ['umlaut', 'Ähre'], ['a', 'Alpha']]
        .map(([id, name]) => ({ ...template, id, plan: { ...template.plan, name } }));
    const before = JSON.stringify(templates);
    for (const language of ['de', 'en']) {
        assert.deepEqual(libraryTemplates(templates, language).map(item => item.id), ['umlaut', 'a', 'b', 'z']);
        assert.deepEqual(libraryTemplates([...templates].reverse(), language).map(item => item.id), ['umlaut', 'a', 'b', 'z']);
    }
    assert.equal(JSON.stringify(templates), before);
    const executions = ['planned', 'suspended', 'planned', 'completed', 'active', 'suspended'].map((lifecycle, index) =>
        ({ execution: { id: String(index), lifecycle, revision: 100 - index } }));
    const original = JSON.stringify(executions);
    assert.deepEqual(libraryEvents(executions, 'planned').map(entry => entry.execution.id), ['2', '0']);
    assert.deepEqual(libraryEvents(executions, 'suspended').map(entry => entry.execution.id), ['5', '1']);
    assert.deepEqual(libraryEvents(executions, 'completed').map(entry => entry.execution.id), ['3']);
    assert.deepEqual(libraryEvents(executions, 'active').map(entry => entry.execution.id), ['4']);
    assert.equal(JSON.stringify(executions), original);
});
function memory() {
    const values = new Map();
    return {
        values, writes: 0, failReadback: false, failNextRead: false,
        get length() { return values.size; },
        key(index) { return [...values.keys()][index] ?? null; },
        getItem(key) {
            if (this.failNextRead) { this.failNextRead = false; throw Error('readback'); }
            return values.get(key) ?? null;
        },
        setItem(key, value) { values.set(key, value); this.writes++; this.failNextRead = this.failReadback; },
        removeItem(key) { values.delete(key); },
    };
}
const locks = { request: async (name, options, callback) => callback({ name }) };
function fixture() {
    const storage = memory();
    const writer = createEditorStoreWriter({ getStorage: () => storage, locks });
    const initial = store.insertTemplateInRecord({ schemaVersion: 1, revision: 0,
        templates: [], executions: [], activeRuntime: null }, { template, expectedAggregateRevision: 0 });
    storage.values.set(store.EDITOR_STORAGE_KEY, JSON.stringify(initial));
    return { storage, writer };
}
function binding(record, id) {
    const execution = record.executions.find(entry => entry.execution.id === id).execution;
    return { executionId: id, expectedAggregateRevision: record.revision,
        expectedExecutionRevision: execution.revision, expectedRuntimeRevision: execution.runtimeRevision,
        expectedLifecycle: execution.lifecycle, expectedAttemptId: execution.attempt?.id ?? null,
        expectedRunId: execution.attempt?.runtimeRunId ?? record.activeRuntime?.run.runId ?? null };
}
function newDraft(record) {
    return { executionId: null, expectedAggregateRevision: record.revision, expectedExecutionRevision: null,
        sourceTemplateId: template.id, template: { id: 'unpersisted-execution', ...structuredClone(template.plan) } };
}

test('authoritative insertion order survives creation, edits, every lifecycle, deletion and fresh Store reload', async () => {
    const { writer, storage } = fixture();
    let record = await writer.read();
    const write = async (transform, expected = ['oldest', 'middle', 'newest']) => {
        record = await writer.write(transform);
        assert.deepEqual(ids(record), expected);
        // A new Store/writer parses persisted bytes for every read, without an in-memory ordering cache.
        assert.deepEqual(ids(await createEditorStoreWriter({ getStorage: () => storage, locks }).read()), expected);
        assert.deepEqual(ids(parseEditorPortability(serializeEditorBackup(record)).record), expected);
    };
    for (const id of ['oldest', 'middle', 'newest']) {
        const transform = id === 'middle' ? store.createPlannedExecutionFromDraftInRecord : store.planExecutionFromTemplateInRecord;
        const expected = [...ids(record), id];
        await write(current => transform(current, { templateId: 'source', executionId: id,
            expectedAggregateRevision: current.revision,
            ...(id === 'middle' ? { currentPlan: { ...template.plan, name: 'Edited before first Save' } } : {}) }), expected);
    }
    await write(current => store.updatePlannedExecutionPlanInRecord(current, {
        executionId: 'oldest', expectedAggregateRevision: current.revision, expectedExecutionRevision: 1,
        currentPlan: { ...template.plan, name: 'Most recently edited, still oldest' },
    }));
    const activate = () => write(current => store.activatePlannedExecutionInRecord(current,
        { ...binding(current, 'middle'), runtimeRunId: 'run', savedAt: 1000 }));
    const suspend = () => write(current => store.suspendActiveExecutionInRecord(current,
        { ...binding(current, 'middle'), suspendedAt: 1100, workshopNotes: { rundown: '', phases: [] } }));
    const resume = started => write(current => store.resumeSuspendedExecutionInRecord(current,
        { ...binding(current, 'middle'), ...(started ? {} : { runtimeRunId: 'run' }), resumedAt: 1200 }));
    await activate(); await suspend(); await resume(false);
    await write(current => store.startReadyExecutionInRecord(current,
        { ...binding(current, 'middle'), attemptId: 'attempt', startedAt: 1200 }));
    await write(current => store.applyStartedSessionActionInRecord(current,
        { ...binding(current, 'middle'), actionType: 'PAUSE', occurredAt: 1250 }));
    await write(current => store.updateExecutionPreparedInformationInRecord(current, {
        ...binding(current, 'middle'), preparedInformation: 'Updated',
        phases: [{ phaseId: 'p', notes: 'Updated phase', resources: [] }],
    }));
    await write(current => store.updateExecutionWorkshopNotesInRecord(current,
        { ...binding(current, 'middle'), workshopNotes: { rundown: 'Notes', phases: [] } }));
    await write(current => store.suspendActiveExecutionInRecord(current,
        { ...binding(current, 'middle'), suspendedAt: 1300, workshopNotes: { rundown: 'Notes', phases: [] } }));
    await write(current => store.resumeSuspendedExecutionInRecord(current,
        { ...binding(current, 'middle'), resumedAt: 1400 }));
    await write(current => store.retainExecutionPlanInRecord(current, binding(current, 'middle')));
    await activate();
    await write(current => store.startReadyExecutionInRecord(current,
        { ...binding(current, 'middle'), attemptId: 'second-attempt', startedAt: 1200 }));
    await write(current => store.completeExecutionInRecord(current,
        { ...binding(current, 'middle'), completedAt: 1500, workshopNotes: { rundown: 'Archive', phases: [] } }));
    await write(current => store.updateCompletedReflectionInRecord(current, {
        executionId: 'middle', expectedAggregateRevision: current.revision,
        expectedExecutionRevision: current.executions[1].execution.revision, reflection: 'Reflection',
    }));
    await write(current => store.activatePlannedExecutionInRecord(current,
        { ...binding(current, 'oldest'), runtimeRunId: 'delete-run', savedAt: 2000 }));
    await write(current => store.discardExecutionInRecord(current, binding(current, 'oldest')), ['middle', 'newest']);
    await write(current => store.deleteTemplateInRecord(current, { templateId: 'source',
        expectedAggregateRevision: current.revision, expectedTemplateRevision: 1 }), ['middle', 'newest']);
});

test('durable Event recovery and uncertain creation/update reconciliation retain insertion positions without replaying writes', async () => {
    const { writer, storage } = fixture();
    let next = 0; let recoveryId = 0;
    const service = createNativePlannedExecutionService({ writer, createId: () => `event-${++next}` });
    const recoveryStore = createEditorDraftRecoveryStore(memory());
    const recovery = () => createNativeEventDraftRecoveryService({ store: recoveryStore,
        createId: kind => `${kind}-${++recoveryId}`, now: () => 1000 });
    let record = await writer.read();
    for (let index = 0; index < 3; index++) {
        const draft = newDraft(record);
        const beforeReload = recovery();
        assert.equal(beforeReload.begin(draft, 'newExecution').status, 'success');
        const retained = beforeReload.current().record;
        const restored = recovery();
        assert.equal(restored.adopt({ recoveryId: retained.recoveryId,
            expectedSavedAt: retained.savedAt, workspace: record }).status, 'success');
        storage.failReadback = true;
        const result = await service.saveNewDraft(restored.current().record.draft, {
            beforeWrite: ticket => assert.equal(restored.checkpointPending({ kind: 'executionCreate', ticket }).status, 'success'),
        });
        assert.equal(result.status, 'uncertain'); storage.failReadback = false;
        const pending = restored.current().record;
        const afterReload = recovery();
        record = await writer.read();
        assert.equal(afterReload.adopt({ recoveryId: pending.recoveryId,
            expectedSavedAt: pending.savedAt, workspace: record }).status, 'pending');
        const writes = storage.writes;
        const confirmed = await service.reconcileNewSave(afterReload.current().record.pending.ticket);
        assert.equal(confirmed.status, 'confirmed'); assert.equal(storage.writes, writes);
        assert.deepEqual(ids(confirmed.record), Array.from({ length: index + 1 }, (_, i) => `event-${i + 1}`));
    }
    const edit = service.prepareDraft(record, 'event-1').draft;
    const existing = recovery(); existing.begin(edit, 'execution'); edit.template.name = 'Edited oldest';
    existing.checkpoint(edit); storage.failReadback = true;
    const saved = await service.saveDraft(edit, {
        beforeWrite: ticket => existing.checkpointPending({ kind: 'executionSave', ticket }),
    });
    assert.equal(saved.status, 'uncertain'); storage.failReadback = false;
    const writes = storage.writes;
    const confirmed = await service.reconcileSave(saved.reconciliation);
    assert.equal(confirmed.status, 'confirmed'); assert.equal(storage.writes, writes);
    assert.deepEqual(ids(confirmed.record), ['event-1', 'event-2', 'event-3']);

    // Legacy partial planning observes the already appended Event; recovery rollover only writes recovery data.
    const source = await writer.read(); const legacyDraft = newDraft(source); const legacy = recovery();
    legacy.begin(legacyDraft, 'newExecution');
    legacyDraft.template.name = 'Retained edits'; legacy.checkpoint(legacyDraft);
    assert.equal(legacy.checkpointPending({ kind: 'plan', ticket: { executionId: 'legacy', sourceTemplateId: 'source',
        expectedPlan: template.plan, retained: legacyDraft.template } }).status, 'success');
    await writer.write(current => store.planExecutionFromTemplateInRecord(current,
        { executionId: 'legacy', templateId: 'source', expectedAggregateRevision: current.revision }));
    const launch = createNativeSessionLaunchService({ writer, runtimeBridge: {
        activatePlanned() {}, reconcilePendingActivation() {},
    } });
    const observed = await launch.observeExecution('legacy');
    const baseline = service.prepareDraft(observed.record, 'legacy').draft;
    const retained = structuredClone(baseline); retained.template.name = 'Retained edits';
    const beforeRollover = storage.writes;
    assert.equal(legacy.rolloverLegacyPlan(baseline, retained).status, 'success');
    assert.equal(storage.writes, beforeRollover);
    assert.deepEqual(ids(await writer.read()), ['event-1', 'event-2', 'event-3', 'legacy']);
});
