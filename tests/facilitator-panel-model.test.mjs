import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
    RUNDOWN_NOTE, currentPhaseId, isDirty, mergeDrafts, normalizedNote, persistedNote,
    preparedSignature, safeResourceUrl, withNote,
} from '../src/js/facilitator-panel-model.mjs';
import { nanoViewSupported } from '../src/js/nano-view.mjs';
import {
    activatePlannedExecutionInRecord, insertTemplateInRecord, planExecutionFromTemplateInRecord,
    startReadyExecutionInRecord, updateExecutionWorkshopNotesInRecord, validateEditorStoreRecord,
} from '../src/js/editor-storage.mjs';

const plan = {
    name: 'Panel workshop', category: 'uncategorized', transitionMode: 'manual', preparedInformation: 'Bring markers',
    phases: [
        { id: 'p1', title: 'Open', durationSeconds: 300, category: 'uncategorized', notes: 'Welcome', resources: [] },
        { id: 'p2', title: 'Work', durationSeconds: 600, category: 'uncategorized', notes: '', resources: [{ label: 'Board', url: 'https://example.test/board' }] },
        { id: 'p3', title: 'Close', durationSeconds: 300, category: 'uncategorized', notes: '', resources: [] },
    ],
};
const empty = { rundown: '', phases: [] };

function startedRecord() {
    let record = { schemaVersion: 1, revision: 0, templates: [], executions: [], activeRuntime: null };
    record = insertTemplateInRecord(record, { template: { schemaVersion: 2, kind: 'template', id: 't', revision: 1, plan }, expectedAggregateRevision: 0 });
    record = planExecutionFromTemplateInRecord(record, { templateId: 't', executionId: 'e', expectedAggregateRevision: 1 });
    record = activatePlannedExecutionInRecord(record, { executionId: 'e', expectedAggregateRevision: 2, expectedExecutionRevision: 1, expectedRuntimeRevision: 0, runtimeRunId: 'run', savedAt: 1000 });
    return startReadyExecutionInRecord(record, { executionId: 'e', expectedAggregateRevision: 3, expectedExecutionRevision: 2, expectedRuntimeRevision: 1, attemptId: 'a', startedAt: 2000 });
}

test('a blank note is stored as absence and phase notes follow plan order', () => {
    let notes = withNote(empty, 'p3', 'Last', plan);
    notes = withNote(notes, 'p1', 'First', plan);
    notes = withNote(notes, RUNDOWN_NOTE, 'Event', plan);
    assert.deepEqual(notes, { rundown: 'Event', phases: [{ phaseId: 'p1', text: 'First' }, { phaseId: 'p3', text: 'Last' }] });
    assert.deepEqual(withNote(notes, 'p1', '   \n', plan).phases, [{ phaseId: 'p3', text: 'Last' }]);
    assert.equal(withNote(notes, RUNDOWN_NOTE, ' ', plan).rundown, '');
    assert.deepEqual(notes.phases.length, 2, 'inputs are not mutated');
    assert.throws(() => withNote(notes, 'missing', 'x', plan), /unknownPhase/);
});

test('note text is kept verbatim, including surrounding whitespace and line breaks', () => {
    const text = '  Line one\n\n- item\n';
    assert.equal(persistedNote(withNote(empty, 'p2', text, plan), 'p2'), text);
    assert.equal(normalizedNote(' \t'), '');
});

test('dirty detection treats blank drafts as deleting an existing note', () => {
    const notes = withNote(empty, 'p1', 'Saved', plan);
    assert.equal(isDirty(notes, 'p1', 'Saved'), false);
    assert.equal(isDirty(notes, 'p1', 'Changed'), true);
    assert.equal(isDirty(notes, 'p1', ''), true);
    assert.equal(isDirty(notes, 'p2', '  '), false);
});

test('mergeDrafts applies only changed drafts and returns the same object when nothing changed', () => {
    const notes = withNote(empty, 'p1', 'Saved', plan);
    assert.equal(mergeDrafts(notes, [['p1', 'Saved'], ['p2', '']], plan), notes);
    assert.deepEqual(mergeDrafts(notes, [['p1', ''], ['p2', 'New'], [RUNDOWN_NOTE, 'Event']], plan),
        { rundown: 'Event', phases: [{ phaseId: 'p2', text: 'New' }] });
});

test('panel writes change only notes and keep the authoritative runtime untouched', () => {
    const source = startedRecord();
    const execution = source.executions[0].execution;
    const workshopNotes = mergeDrafts(execution.workshopNotes, [[RUNDOWN_NOTE, 'Event note'], ['p2', 'Phase note']], execution.currentPlan);
    const target = updateExecutionWorkshopNotesInRecord(source, {
        executionId: 'e', expectedLifecycle: 'active', expectedAggregateRevision: source.revision,
        expectedExecutionRevision: execution.revision, expectedRuntimeRevision: execution.runtimeRevision,
        expectedAttemptId: 'a', expectedRunId: 'run', workshopNotes,
    });
    validateEditorStoreRecord(target);
    assert.equal(target.revision, source.revision + 1);
    assert.deepEqual(target.activeRuntime, source.activeRuntime);
    assert.equal(target.executions[0].execution.runtimeRevision, execution.runtimeRevision);
    assert.deepEqual(target.executions[0].execution.workshopNotes, workshopNotes);
    assert.throws(() => updateExecutionWorkshopNotesInRecord(target, {
        executionId: 'e', expectedLifecycle: 'active', expectedAggregateRevision: source.revision,
        expectedExecutionRevision: execution.revision, expectedRuntimeRevision: execution.runtimeRevision,
        expectedAttemptId: 'a', expectedRunId: 'run', workshopNotes,
    }), /conflict/, 'a stale write is rejected instead of overwriting newer notes');
});

test('current phase follows the run and is absent once the Event is completed', () => {
    const run = { stage: 'PHASE', currentIndex: 1, phases: plan.phases.map(phase => ({ id: phase.id })) };
    assert.equal(currentPhaseId(run), 'p2');
    assert.equal(currentPhaseId({ ...run, stage: 'COMPLETED' }), null);
    assert.equal(currentPhaseId(null), null);
});

test('prepared signature ignores occurrence notes and tracks prepared content', () => {
    const base = preparedSignature(plan);
    assert.equal(preparedSignature(structuredClone(plan)), base);
    assert.notEqual(preparedSignature({ ...plan, preparedInformation: 'Changed' }), base);
});

test('resource links open only http and https targets', () => {
    assert.equal(safeResourceUrl('https://example.test/a b'), 'https://example.test/a%20b');
    assert.equal(safeResourceUrl('http://example.test'), 'http://example.test/');
    for (const value of ['javascript:alert(1)', 'data:text/html,x', 'file:///etc/passwd', 'relative/path', '']) {
        assert.equal(safeResourceUrl(value), null, value);
    }
});

test('Nano View is offered only with Document Picture-in-Picture in a secure context', () => {
    const api = { requestWindow() {} };
    assert.equal(nanoViewSupported({ isSecureContext: true, documentPictureInPicture: api }), true);
    assert.equal(nanoViewSupported({ isSecureContext: false, documentPictureInPicture: api }), false);
    assert.equal(nanoViewSupported({ isSecureContext: true }), false);
    assert.equal(nanoViewSupported({ isSecureContext: true, documentPictureInPicture: {} }), false);
    assert.equal(nanoViewSupported(undefined), false);
});

test('companion views own no timer, storage or lifecycle authority', async () => {
    for (const file of ['facilitator-panel.mjs', 'facilitator-panel-model.mjs', 'nano-view.mjs', 'disc-view.mjs', 'signals.mjs']) {
        const source = await readFile(new URL(`../src/js/${file}`, import.meta.url), 'utf8');
        const imports = [...source.matchAll(/from\s+'([^']+)'/g)].map(match => match[1]);
        assert.ok(imports.every(path => ['./facilitator-panel-model.mjs', './disc-view.mjs', './signals.mjs'].includes(path)), `${file}: ${imports}`);
        assert.doesNotMatch(source, /localStorage|sessionStorage|indexedDB|navigator\.locks|BroadcastChannel|Date\.now|performance\.now/, file);
    }
});

test('the Audience View window derives its picture and holds no storage, locks or commands', async () => {
    const source = await readFile(new URL('../src/js/audience.js', import.meta.url), 'utf8');
    assert.doesNotMatch(source, /localStorage|sessionStorage|indexedDB|navigator\.locks|recovery|editor-/);
    const messages = [...source.matchAll(/postMessage\(\{ type: '([a-z]+)'/g)].map(match => match[1]);
    assert.deepEqual([...new Set(messages)].sort(), ['alive', 'bye']);
});
