import {
    EDITOR_DRAFT_RECOVERY_SCHEMA_VERSION,
    validateEditorDraftRecoveryRecord,
} from './editor-draft-recovery.mjs';
import { validateEditorStoreRecord } from './editor-storage.mjs';

const fail = code => { throw new Error(code); };
const copy = value => structuredClone(value);
const errorCode = error => typeof error?.message === 'string' && error.message
    ? error.message : 'recoveryCheckpointFailed';

function classify(record, workspace) {
    if (record.state === 'pending') return 'pending';
    const draft = record.draft;
    if (record.editorKind === 'newExecution') {
        const source = workspace.templates.find(item => item.id === draft.sourceTemplateId);
        return source && workspace.revision === draft.expectedAggregateRevision
            && JSON.stringify(record.baseline.template) === JSON.stringify({ id: draft.template.id, ...copy(source.plan) })
            ? 'restorable' : 'conflict';
    }
    if (record.editorKind === 'execution') {
        const execution = workspace.executions.find(item => item.execution.id === draft.executionId)?.execution;
        if (!execution || execution.lifecycle !== 'planned' || workspace.revision !== draft.expectedAggregateRevision
            || execution.revision !== draft.expectedExecutionRevision) return 'conflict';
        const expected = { executionId: execution.id, expectedAggregateRevision: workspace.revision,
            expectedExecutionRevision: execution.revision, template: { id: execution.id, ...copy(execution.currentPlan) } };
        return JSON.stringify(record.baseline) === JSON.stringify(expected) ? 'restorable' : 'conflict';
    }
    if (draft.mode === 'create') {
        return workspace.revision === draft.expectedAggregateRevision
            && !workspace.templates.some(template => template.id === draft.template.id)
            ? 'restorable' : 'conflict';
    }
    const template = workspace.templates.find(item => item.id === draft.template.id);
    if (!template || workspace.revision !== draft.expectedAggregateRevision
        || template.revision !== draft.expectedTemplateRevision) return 'conflict';
    const expectedBaseline = {
        mode: 'update',
        expectedAggregateRevision: workspace.revision,
        expectedTemplateRevision: template.revision,
        template: { id: template.id, ...copy(template.plan) },
    };
    return JSON.stringify(record.baseline) === JSON.stringify(expectedBaseline)
        ? 'restorable' : 'conflict';
}

function createNativeDraftRecoveryService({
    store,
    kinds,
    createId = () => crypto.randomUUID(),
    now = () => Date.now(),
} = {}) {
    if (!store || ['create', 'update', 'read', 'list', 'remove'].some(method => typeof store[method] !== 'function')
        || typeof createId !== 'function' || typeof now !== 'function') fail('invalidTemplateRecoveryService');

    let session = null;

    function outcome(status, extra = {}) {
        return Object.freeze({
            status,
            error: session?.error ?? null,
            record: session?.record ? copy(session.record) : null,
            ...copy(extra),
        });
    }

    function stop(error) {
        session = {
            ...session,
            blocked: true,
            error: errorCode(error),
        };
        return outcome('error');
    }

    function persistRecord(changes) {
        if (!session) fail('templateRecoveryNotStarted');
        if (session.blocked) return outcome('blocked');
        try {
            const candidate = validateEditorDraftRecoveryRecord({
                ...session.record,
                savedAt: now(),
                ...copy(changes),
            });
            session.record = session.persisted
                ? store.update(candidate, session.record.savedAt)
                : store.create(candidate);
            session.persisted = true;
            return outcome('success');
        } catch (error) {
            return stop(error);
        }
    }

    function persist(nextDraft) {
        return persistRecord({ draft: copy(nextDraft) });
    }

    function readExact(recoveryId, expectedSavedAt) {
        const record = store.read(recoveryId);
        if (record === null) fail('recoveryNotFound');
        if (record.savedAt !== expectedSavedAt || !kinds.includes(record.editorKind)) fail('recoveryConflict');
        return record;
    }

    function removeOne(recoveryId, expectedSavedAt, confirmed = false, binding = null, requireExact = false) {
        try {
            if (!kinds.includes('template')) {
                const exact = readExact(recoveryId, expectedSavedAt);
                if (binding && (exact.contextId !== binding.contextId
                    || exact.editorKind !== binding.editorKind || exact.entityId !== binding.entityId
                    || exact.sourceTemplateId !== binding.sourceTemplateId
                    || JSON.stringify(exact.baseline) !== JSON.stringify(binding.baseline))) fail('recoveryConflict');
                if (requireExact && JSON.stringify(exact) !== JSON.stringify(binding)) fail('recoveryConflict');
                if (exact.state === 'pending' && !confirmed) fail('recoveryPending');
            }
            store.remove(recoveryId, expectedSavedAt);
            return { status: 'success', error: null, record: null };
        } catch (error) {
            const original = errorCode(error);
            try {
                const current = store.read(recoveryId);
                if (current === null) return { status: 'success', error: null, record: null };
                if (current.savedAt !== expectedSavedAt) {
                    return { status: 'conflict', error: 'recoveryConflict', record: copy(current) };
                }
                return { status: 'error', error: original, record: copy(current) };
            } catch (readError) {
                return { status: 'uncertain', error: errorCode(readError), record: null };
            }
        }
    }

    return Object.freeze({
        begin(draft, editorKind = kinds[0]) {
            session = null;
            try {
                if (!kinds.includes(editorKind)) fail('recoveryValidation');
                const baseline = copy(draft);
                const record = validateEditorDraftRecoveryRecord({
                    schemaVersion: EDITOR_DRAFT_RECOVERY_SCHEMA_VERSION,
                    recoveryId: createId('recovery'),
                    contextId: createId('context'),
                    savedAt: now(),
                    editorKind,
                    entityId: editorKind === 'newExecution' ? null : baseline.template.id,
                    sourceTemplateId: editorKind === 'newExecution' ? baseline.sourceTemplateId : null,
                    state: 'draft',
                    baseline,
                    draft: baseline,
                    pending: null,
                });
                session = { record, persisted: false, blocked: false, error: null };
                return draft.mode === 'create' || editorKind === 'newExecution' ? persist(draft) : outcome('ready');
            } catch (error) {
                return stop(error);
            }
        },

        checkpoint(draft) {
            return persist(draft);
        },

        list(workspace) {
            try {
                const authoritative = validateEditorStoreRecord(workspace);
                const listed = store.list();
                return Object.freeze({
                    status: 'success',
                    error: null,
                    candidates: listed.records
                        .filter(record => kinds.includes(record.editorKind))
                        .map(record => ({ status: classify(record, authoritative), record: copy(record) })),
                    errors: copy(listed.errors),
                });
            } catch (error) {
                return Object.freeze({
                    status: 'error', error: errorCode(error), candidates: [], errors: [],
                });
            }
        },

        adopt({ recoveryId, expectedSavedAt, workspace } = {}) {
            session = null;
            try {
                const authoritative = validateEditorStoreRecord(workspace);
                const record = readExact(recoveryId, expectedSavedAt);
                const assessment = classify(record, authoritative);
                if (assessment === 'conflict') {
                    return Object.freeze({ status: 'conflict', error: 'recoveryConflict', record: copy(record) });
                }
                session = { record, persisted: true, blocked: false, error: null };
                return outcome(record.state === 'pending' ? 'pending' : 'success', { assessment });
            } catch (error) {
                return Object.freeze({ status: 'error', error: errorCode(error), record: null });
            }
        },

        checkpointPending(pending) {
            return persistRecord({ state: 'pending', pending: copy(pending) });
        },

        resolveAbsent() {
            return persistRecord({ state: 'draft', pending: null });
        },

        rolloverLegacyPlan(baseline, draft) {
            const previous = session;
            try {
                if (!kinds.includes('execution') || !previous?.persisted
                    || previous.record.state !== 'pending' || previous.record.pending?.kind !== 'plan') fail('recoveryValidation');
                const ticket = previous.record.pending.ticket;
                const { id: ignored, ...retained } = ticket.retained;
                const { id: baselineId, ...persistedPlan } = baseline.template;
                const expectedDraft = { ...copy(baseline), template: { id: ticket.executionId, ...copy(retained) } };
                if (baseline.executionId !== ticket.executionId || baselineId !== ticket.executionId
                    || baseline.expectedExecutionRevision !== 1
                    || JSON.stringify(persistedPlan) !== JSON.stringify(ticket.expectedPlan)
                    || JSON.stringify(draft) !== JSON.stringify(expectedDraft)) fail('recoveryValidation');
                const candidate = validateEditorDraftRecoveryRecord({
                    schemaVersion: EDITOR_DRAFT_RECOVERY_SCHEMA_VERSION,
                    recoveryId: createId('recovery'), contextId: createId('context'), savedAt: now(),
                    editorKind: 'execution', entityId: ticket.executionId, sourceTemplateId: null,
                    state: 'draft', baseline: copy(baseline), draft: copy(draft), pending: null,
                });
                // create() confirms the complete replacement by exact readback. Until then
                // the old pending session and durable checkpoint remain untouched.
                const confirmed = store.create(candidate);
                session = { record: confirmed, persisted: true, blocked: false, error: null };
            } catch (error) {
                return outcome('error', { error: errorCode(error) });
            }
            // A crash or cleanup failure here leaves a recoverable existing-Event draft.
            // Overlapping records remain independent; never repurpose or sweep them.
            const cleanup = removeOne(previous.record.recoveryId, previous.record.savedAt, true, previous.record, true);
            return outcome('success', { cleanup });
        },

        current() {
            return Object.freeze({
                record: session?.record ? copy(session.record) : null,
                persisted: Boolean(session?.persisted),
                blocked: Boolean(session?.blocked),
                error: session?.error ?? null,
            });
        },

        discard(recoveryId, expectedSavedAt) {
            return Object.freeze(copy(removeOne(recoveryId, expectedSavedAt)));
        },

        discardCurrent() {
            if (!session) return outcome('success');
            if (!session.persisted && !session.blocked) { session = null; return outcome('success'); }
            const result = removeOne(session.record.recoveryId, session.record.savedAt, false, session.record);
            if (result.status === 'success') session = null;
            return Object.freeze(copy(result));
        },

        cleanup() {
            if (!session) return outcome('success');
            if (!session.persisted && !session.blocked) { session = null; return outcome('success'); }
            const result = removeOne(session.record.recoveryId, session.record.savedAt, true, session.record);
            if (result.status === 'success') session = null;
            return Object.freeze(copy(result));
        },

        deactivate() {
            session = null;
        },
    });
}

export function createNativeTemplateDraftRecoveryService(options = {}) {
    return createNativeDraftRecoveryService({ ...options, kinds: ['template'] });
}

export function createNativeEventDraftRecoveryService(options = {}) {
    return createNativeDraftRecoveryService({ ...options, kinds: ['execution', 'newExecution'] });
}
