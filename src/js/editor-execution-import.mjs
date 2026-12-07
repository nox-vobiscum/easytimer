import { EDITOR_PORTABILITY_KINDS } from './editor-portability.mjs';
import { insertExecutionInRecord, validateIndependentExecutionEntry } from './editor-storage.mjs';
import { createNativeImportOperations, exactImportFields } from './editor-template-import.mjs';

const fail = code => { throw new Error(code); };

function validateCandidate(candidate) {
    exactImportFields(candidate, ['expectedAggregateRevision', 'entry'], 'invalidImportCandidate');
    if (!Number.isSafeInteger(candidate.expectedAggregateRevision) || candidate.expectedAggregateRevision < 0) {
        fail('invalidStoreRevision');
    }
    return {
        expectedAggregateRevision: candidate.expectedAggregateRevision,
        entry: validateIndependentExecutionEntry(candidate.entry),
    };
}

// Internal inactive-Event adapter. No Library/App mounting, clock operation,
// runtime ownership claim, source-Template lookup or durable Recovery registry.
export function createNativeExecutionImportService({ writer, createId } = {}) {
    return createNativeImportOperations({
        writer, createId, validateCandidate,
        prepareCandidate(document, expectedAggregateRevision, generateId) {
            if (document.kind !== EDITOR_PORTABILITY_KINDS.EXECUTION) fail('unsupportedImportKind');
            if (document.entry.execution.lifecycle === 'active') fail('unsupportedImportLifecycle');
            const id = generateId();
            if (id === document.entry.execution.id) fail('duplicateId');
            const execution = { ...document.entry.execution, id, revision: 1, runtimeRevision: 0 };
            const suspendedCheckpoint = document.entry.suspendedCheckpoint === null ? null : {
                ...document.entry.suspendedCheckpoint, executionId: id, runtimeRevision: 0,
            };
            // Phase, Attempt and Run identities are scoped by the Event binding.
            // Preserve them and every historical timestamp/provenance field.
            return { expectedAggregateRevision, entry: { execution, suspendedCheckpoint } };
        },
        insertCandidate(record, candidate) { return insertExecutionInRecord(record, candidate); },
        identity(candidate) { return { executionId: candidate.entry.execution.id }; },
    });
}
