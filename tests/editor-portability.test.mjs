import test from 'node:test';
import assert from 'node:assert/strict';
import {
    activatePlannedExecution,
    createPlannedExecution,
    startActiveExecution,
    suspendReadyExecution,
    completeStartedExecution,
} from '../src/js/editor-domain.mjs';
import {
    captureExecutionRuntimeCheckpoint,
    recordExecutionPhaseOutcomes,
    suspendStartedExecutionWithCheckpoint,
} from '../src/js/execution-runtime.mjs';
import {
    EDITOR_PORTABILITY_FORMAT_VERSION,
    EDITOR_PORTABILITY_KINDS,
    MAX_EDITOR_PORTABILITY_BYTES,
    individualExportFilename,
    parseEditorPortability,
    serializeEditorBackup,
    serializeEditorExecution,
    serializeEditorTemplate,
} from '../src/js/editor-portability.mjs';
import { prepareSession, transitionSession } from '../src/js/session.mjs';

test('individual filenames use readable type/name slugs, bounded Unicode and no date or identity', () => {
    for (const [name, slug] of [
        ['Retrospektive', 'retrospektive'], ['Scrum Workshop', 'scrum-workshop'],
        ['Retrospektive (12)', 'retrospektive-12'], ['A\nB / : ? * < > | \\ "', 'a-b'],
        ['Ähre Café 東京', 'ahre-cafe-東京'], ['😀', null], ['.', null],
        ['A'.repeat(120), 'a'.repeat(64)], ['𐐀'.repeat(60), '𐐨'.repeat(32)],
    ]) for (const kind of ['template', 'event']) {
        const filename = individualExportFilename(kind, name);
        assert.equal(filename, `easytimer-${kind}-${slug || kind}.json`);
        assert.ok(filename.length < 100);
        assert.doesNotMatch(filename, /[\\/\u0000-\u001f:<>"|?*]/u);
        assert.equal(filename.isWellFormed(), true);
    }
    assert.throws(() => individualExportFilename('backup', 'Name'), /portabilityKind/);
});
import { completeExecutionInRecord, updateCompletedReflectionInRecord } from '../src/js/editor-storage.mjs';

const plan = name => ({
    name,
    category: 'workshop',
    transitionMode: 'manual',
    preparedInformation: '**Prepared** information',
    phases: [
        {
            id: `phase-${name.toLowerCase().replaceAll(' ', '-')}`,
            title: 'Opening',
            durationSeconds: 60,
            category: 'presentation',
            notes: '*Welcome*',
            resources: [{ label: 'Board', url: 'https://example.com/board' }],
        },
    ],
});

const template = (id = 'template-1', revision = 1) => ({
    schemaVersion: 2,
    kind: 'template',
    id,
    revision,
    plan: plan(`Workshop ${id}`),
});

const entry = (execution, suspendedCheckpoint = null) => ({ execution, suspendedCheckpoint });

function runtimeState(execution, runId, startedAt, savedAt) {
    const prepared = prepareSession({
        id: execution.source?.id ?? execution.id,
        name: execution.currentPlan.name,
        transitionMode: execution.currentPlan.transitionMode,
        phases: execution.currentPlan.phases,
    }, runId);
    const running = transitionSession(prepared.run, prepared.clock, { type: 'START' }, startedAt);
    return transitionSession(running.run, running.clock, { type: 'TICK' }, savedAt);
}

function activeFixture() {
    const ready = activatePlannedExecution(createPlannedExecution(template('template-deleted'), 'execution-active'));
    const execution = startActiveExecution(ready, 'attempt-active', 1000, 'run-active');
    const state = runtimeState(execution, 'run-active', 1000, 1500);
    return {
        entry: entry(recordExecutionPhaseOutcomes(execution, state.run, state.clock)),
        activeRuntime: {
            executionId: execution.id,
            attemptId: execution.attempt.id,
            runtimeRevision: execution.runtimeRevision,
            savedAt: 1500,
            run: state.run,
            clock: state.clock,
        },
    };
}

function suspendedStartedFixture() {
    const ready = activatePlannedExecution(createPlannedExecution(template('template-deleted'), 'execution-suspended-started'));
    const started = startActiveExecution(ready, 'attempt-suspended', 1000, 'run-suspended');
    const state = runtimeState(started, 'run-suspended', 1000, 1500);
    const checkpoint = captureExecutionRuntimeCheckpoint(started, state.run, state.clock, 1500);
    const suspended = suspendStartedExecutionWithCheckpoint(started, checkpoint);
    return entry(suspended.execution, suspended.checkpoint);
}

function completeRecord() {
    const active = activeFixture();
    const planned = createPlannedExecution(template('template-deleted'), 'execution-planned');
    const suspendedReady = suspendReadyExecution(
        activatePlannedExecution(createPlannedExecution(template('template-2'), 'execution-suspended-ready')),
    );
    return {
        schemaVersion: 1,
        revision: 12,
        templates: [template('template-1', 3), template('template-2', 2)],
        executions: [entry(planned), entry(suspendedReady), suspendedStartedFixture(), active.entry],
        activeRuntime: active.activeRuntime,
    };
}

test('incomplete native started history is rejected by portability without invented results', () => {
    const valid = completeRecord();
    const text = serializeEditorBackup(valid);
    const document = JSON.parse(text);
    const started = document.record.executions.find(item => item.execution.attempt !== null);
    delete started.execution.phaseOutcomes;
    assert.throws(() => parseEditorPortability(JSON.stringify(document)), /portabilityInvalid/);
    const roundtrip = parseEditorPortability(text);
    assert.deepEqual(roundtrip.record, valid);
    assert.deepEqual(roundtrip.record.executions.map(item => item.execution.phaseOutcomes),
        valid.executions.map(item => item.execution.phaseOutcomes));
});

test('complete backup round-trips every currently supported native aggregate field', () => {
    const source = completeRecord();
    const before = structuredClone(source);
    const parsed = parseEditorPortability(serializeEditorBackup(source));

    assert.deepEqual(source, before);
    assert.equal(parsed.formatVersion, EDITOR_PORTABILITY_FORMAT_VERSION);
    assert.equal(parsed.kind, EDITOR_PORTABILITY_KINDS.BACKUP);
    assert.deepEqual(parsed.record, source);
    assert.equal(parsed.record.executions[0].execution.source.id, 'template-deleted');
    assert.equal(parsed.record.executions[2].suspendedCheckpoint.attemptId, 'attempt-suspended');
    assert.equal(parsed.record.activeRuntime.attemptId, 'attempt-active');
    assert.notEqual(parsed.record, source);
    assert.notEqual(parsed.record.executions[0], source.executions[0]);
    parsed.record.templates[0].plan.name = 'Changed copy';
    assert.equal(source.templates[0].plan.name, 'Workshop template-1');
});

test('empty and multi-template backups serialize deterministically without source mutation', () => {
    const empty = { schemaVersion: 1, revision: 0, templates: [], executions: [], activeRuntime: null };
    const first = serializeEditorBackup(empty);
    const second = serializeEditorBackup(structuredClone(empty));
    assert.equal(first, second);
    assert.deepEqual(parseEditorPortability(first).record, empty);
    assert.match(first, /"kind": "editor-backup"/);
    assert.ok(first.endsWith('\n'));
});

test('individual Template export preserves complete Schema-2 planning data and isolation', () => {
    const source = template('template-1', 7);
    const before = structuredClone(source);
    const parsed = parseEditorPortability(serializeEditorTemplate(source));
    assert.deepEqual(source, before);
    assert.deepEqual(parsed, {
        formatVersion: 1,
        kind: 'editor-template',
        template: source,
    });
    assert.notEqual(parsed.template, source);
    assert.notEqual(parsed.template.plan.phases[0], source.plan.phases[0]);
});

test('individual Execution exports preserve planned, suspended and active snapshot contracts', () => {
    const planned = entry(createPlannedExecution(template(), 'execution-planned'));
    const suspended = suspendedStartedFixture();
    const active = activeFixture();

    const plannedDocument = parseEditorPortability(serializeEditorExecution(planned));
    const suspendedDocument = parseEditorPortability(serializeEditorExecution(suspended));
    const activeDocument = parseEditorPortability(serializeEditorExecution(active.entry, active.activeRuntime));

    assert.deepEqual(plannedDocument.entry, planned);
    assert.equal(plannedDocument.activeRuntime, null);
    assert.deepEqual(suspendedDocument.entry, suspended);
    assert.equal(suspendedDocument.activeRuntime, null);
    assert.deepEqual(activeDocument.entry, active.entry);
    assert.deepEqual(activeDocument.activeRuntime, active.activeRuntime);
    assert.notEqual(activeDocument.entry, active.entry);
    assert.notEqual(activeDocument.activeRuntime, active.activeRuntime);
});

test('empty Template and PLANNED exports and a mixed backup round-trip through the same format', () => {
    const source = template('empty-template');
    source.plan.phases = [];
    const planned = entry(createPlannedExecution(source, 'empty-event'));
    const mixed = completeRecord();
    mixed.templates.push(source);
    mixed.executions.push(planned);
    assert.deepEqual(parseEditorPortability(serializeEditorTemplate(source)).template, source);
    assert.deepEqual(parseEditorPortability(serializeEditorExecution(planned)).entry, planned);
    assert.deepEqual(parseEditorPortability(serializeEditorBackup(mixed)).record, mixed);
});

test('only canonical null is portable for an unspecified duration in Template and PLANNED documents', () => {
    const source = template('missing-duration');
    source.plan.phases[0].durationSeconds = null;
    const planned = entry(createPlannedExecution(source, 'missing-duration-event'));
    assert.deepEqual(parseEditorPortability(serializeEditorTemplate(source)).template, source);
    assert.deepEqual(parseEditorPortability(serializeEditorExecution(planned)).entry, planned);
    const invalid = structuredClone(source);
    invalid.plan.phases[0].durationSeconds = '';
    assert.throws(() => serializeEditorTemplate(invalid), /portabilityInvalid/);
    const mixed = completeRecord();
    mixed.templates.push(source);
    mixed.executions.push(planned);
    assert.deepEqual(parseEditorPortability(serializeEditorBackup(mixed)).record, mixed);
});

test('individual active exports reject missing, foreign and inconsistent runtime snapshots', () => {
    const active = activeFixture();
    assert.throws(() => serializeEditorExecution(active.entry), /portabilityInvalid/);
    assert.throws(() => serializeEditorExecution(active.entry, {
        ...active.activeRuntime,
        executionId: 'foreign-execution',
    }), /portabilityInvalid/);
    assert.throws(() => serializeEditorExecution(active.entry, {
        ...active.activeRuntime,
        runtimeRevision: active.activeRuntime.runtimeRevision + 1,
    }), /portabilityInvalid/);
    assert.throws(() => serializeEditorExecution(
        entry(createPlannedExecution(template(), 'execution-planned')),
        active.activeRuntime,
    ), /portabilityInvalid/);
});

test('strict parser rejects malformed, unknown, V1, oversized and structurally invalid documents', () => {
    assert.throws(() => parseEditorPortability(''), /portabilityEmpty/);
    assert.throws(() => parseEditorPortability('{broken'), /portabilityJSON/);
    assert.throws(() => parseEditorPortability(JSON.stringify({
        formatVersion: 2, kind: 'editor-template', template: template(),
    })), /portabilityVersion/);
    assert.throws(() => parseEditorPortability(JSON.stringify({
        formatVersion: 1, kind: 'unknown', template: template(),
    })), /portabilityKind/);
    assert.throws(() => parseEditorPortability(JSON.stringify({ schemaVersion: 1, templates: [] })), /portabilityVersion/);
    assert.throws(() => parseEditorPortability(JSON.stringify({
        formatVersion: 1, kind: 'editor-template', template: template(), extra: true,
    })), /portabilityInvalid/);
    assert.throws(() => parseEditorPortability(JSON.stringify({
        formatVersion: 1, kind: 'editor-template',
    })), /portabilityInvalid/);
    assert.throws(() => parseEditorPortability(JSON.stringify({
        formatVersion: 1, kind: 'editor-template', template: { ...template(), revision: -1 },
    })), /portabilityInvalid/);
    assert.throws(() => parseEditorPortability(JSON.stringify({
        formatVersion: 1, kind: 'editor-template', template: { ...template(), id: '' },
    })), /portabilityInvalid/);
    assert.throws(() => parseEditorPortability('x'.repeat(MAX_EDITOR_PORTABILITY_BYTES + 1)), /portabilitySize/);
});

test('serialization rejects output exceeding the shared UTF-8 byte limit without truncation or mutation', () => {
    const source = template();
    source.plan.preparedInformation = 'ä'.repeat(Math.floor(MAX_EDITOR_PORTABILITY_BYTES / 2) + 1);
    const before = structuredClone(source);
    assert.ok(JSON.stringify(source).length < MAX_EDITOR_PORTABILITY_BYTES);
    assert.ok(new TextEncoder().encode(source.plan.preparedInformation).byteLength > MAX_EDITOR_PORTABILITY_BYTES);
    assert.throws(() => serializeEditorTemplate(source), /portabilitySize/);
    assert.deepEqual(source, before);
});

test('native validation rejects duplicate identities, invalid checkpoints and malformed completed lifecycle', () => {
    const duplicate = completeRecord();
    duplicate.templates[1] = structuredClone(duplicate.templates[0]);
    assert.throws(() => serializeEditorBackup(duplicate), /portabilityInvalid/);

    const suspended = suspendedStartedFixture();
    const invalidCheckpoint = structuredClone(suspended);
    invalidCheckpoint.suspendedCheckpoint.attemptId = 'foreign-attempt';
    assert.throws(() => serializeEditorExecution(invalidCheckpoint), /portabilityInvalid/);

    const completed = entry({
        ...createPlannedExecution(template(), 'execution-completed'),
        lifecycle: 'completed',
    });
    assert.throws(() => serializeEditorExecution(completed), /portabilityInvalid/);
});

test('COMPLETED backup and individual Execution round-trips preserve frozen history and one editable reflection', () => {
    const source = completeRecord();
    const active = source.executions.find(item => item.execution.lifecycle === 'active').execution;
    const archived = completeExecutionInRecord(source, { executionId: active.id, expectedLifecycle: 'active',
        expectedAggregateRevision: source.revision, expectedExecutionRevision: active.revision,
        expectedRuntimeRevision: active.runtimeRevision, expectedAttemptId: active.attempt.id,
        expectedRunId: active.attempt.runtimeRunId, completedAt: 2000, workshopNotes: active.workshopNotes });
    const completed = archived.executions.find(item => item.execution.lifecycle === 'completed').execution;
    const reflected = updateCompletedReflectionInRecord(archived, { executionId: completed.id,
        expectedAggregateRevision: archived.revision, expectedExecutionRevision: completed.revision,
        reflection: '**Afterwards**\n- Lesson learned' });
    const before = structuredClone(reflected);
    assert.deepEqual(parseEditorPortability(serializeEditorBackup(reflected)).record, reflected);
    const selected = reflected.executions.find(item => item.execution.id === completed.id);
    assert.deepEqual(parseEditorPortability(serializeEditorExecution(selected)).entry, selected);
    assert.equal(parseEditorPortability(serializeEditorExecution(selected)).activeRuntime, null);
    assert.throws(() => serializeEditorExecution(selected, source.activeRuntime), /portabilityInvalid/);
    for (const change of [
        value => { value.execution.reflection = null; },
        value => { delete value.execution.completion; },
        value => { value.execution.completion.completedAt = 0; },
        value => { value.execution.completion.workshopOvertimeMs = -1; },
        value => { value.suspendedCheckpoint = {}; },
        value => { delete value.execution.phaseOutcomes; },
    ]) {
        const invalid = structuredClone(selected); change(invalid);
        assert.throws(() => serializeEditorExecution(invalid), /portabilityInvalid/);
        const raw = JSON.parse(serializeEditorExecution(selected)); raw.entry = invalid;
        assert.throws(() => parseEditorPortability(JSON.stringify(raw)), /portabilityInvalid/);
    }
    assert.deepEqual(reflected, before);
});

test('reflection uses the existing String contract and the unchanged UTF-8 portability size limit', () => {
    const source = startActiveExecution(activatePlannedExecution(createPlannedExecution(template(), 'completed')),
        'attempt', 1000, 'run');
    const completed = completeStartedExecution(source, { completedAt: 2000, workshopOvertimeMs: 0,
        workshopNotes: { rundown: '', phases: [] } });
    completed.reflection = 'é'.repeat(MAX_EDITOR_PORTABILITY_BYTES / 2 + 1);
    const before = structuredClone(completed);
    assert.throws(() => serializeEditorExecution(entry(completed)), /portabilitySize/);
    assert.deepEqual(completed, before);
});

test('serialization and parsing are passive and never require storage, locks, ownership or timer actions', () => {
    const source = completeRecord();
    let effects = 0;
    const guarded = new Proxy(source, {
        set() { effects += 1; return false; },
        deleteProperty() { effects += 1; return false; },
    });
    const raw = serializeEditorBackup(guarded);
    const parsed = parseEditorPortability(raw);
    assert.equal(effects, 0);
    assert.deepEqual(parsed.record, source);
    assert.deepEqual(source, completeRecord());
});
