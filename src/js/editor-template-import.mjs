import { validateTemplate } from './editor-domain.mjs';
import { EDITOR_PORTABILITY_KINDS, parseEditorPortability } from './editor-portability.mjs';
import { insertTemplateInRecord, validateEditorStoreRecord } from './editor-storage.mjs';

const fail = code => { throw new Error(code); };
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const storageErrors = new Set([
    'storageRead', 'storageWrite', 'storageQuota', 'storageUnconfirmed',
    'storageReadback', 'storageValidation', 'storageBlocked',
]);
const lockErrors = new Set(['lockUnavailable', 'lockBusy', 'lockRequest']);
const validationErrors = new Set([
    'invalidData', 'invalidRevision', 'invalidStoreRevision', 'invalidImportCandidate',
    'invalidImportReconciliation', 'invalidCategory', 'invalidNotes', 'invalidResource',
    'name', 'phaseTitle', 'duration', 'phasesRequired', 'totalLimit',
    'portabilityEmpty', 'portabilityJSON', 'portabilitySize', 'portabilityInvalid',
    'portabilityVersion', 'portabilityKind', 'unsupportedImportKind', 'unsupportedImportLifecycle',
    'invalidLifecycle', 'invalidRuntimeRevision', 'invalidCheckpointBinding', 'invalidCheckpointClock',
    'unexpectedCheckpoint', 'missingCheckpoint', 'invalidPhaseOutcomes', 'invalidAttempt',
    'invalidAttemptBinding', 'invalidCompletion', 'invalidReflection',
]);

export function exactImportFields(value, fields, code) {
    if (!isObject(value) || Object.keys(value).length !== fields.length
        || fields.some(field => !Object.hasOwn(value, field))) fail(code);
}

function errorDetails(error) {
    const code = error?.message;
    if (code === 'conflict' || code === 'duplicateId') return { type: 'conflict', code };
    if (storageErrors.has(code)) return { type: 'storage', code };
    if (lockErrors.has(code)) return { type: 'lock', code };
    if (validationErrors.has(code)) return { type: 'validation', code };
    return { type: 'unexpected', code: 'unexpectedError' };
}

function validateCandidate(candidate) {
    exactImportFields(candidate, ['expectedAggregateRevision', 'template'], 'invalidImportCandidate');
    if (!Number.isSafeInteger(candidate.expectedAggregateRevision)
        || candidate.expectedAggregateRevision < 0) fail('invalidStoreRevision');
    const template = validateTemplate(candidate.template);
    if (template.revision !== 1) fail('invalidRevision');
    return { expectedAggregateRevision: candidate.expectedAggregateRevision, template };
}

// Shared internal transaction protocol; public Template import retains its adapter.
// No cached library or pending registry: the caller retains the isolated review
// candidate and, after an uncertain acknowledgement, the full reconciliation ticket.
export function createNativeImportOperations({ writer, createId = () => crypto.randomUUID(),
    prepareCandidate, validateCandidate, insertCandidate, identity } = {}) {
    if (!writer || typeof writer.read !== 'function' || typeof writer.write !== 'function'
        || [createId, prepareCandidate, validateCandidate, insertCandidate, identity]
            .some(callback => typeof callback !== 'function')) fail('invalidImportService');

    return Object.freeze({
        prepareImport(text, preparationContext) {
            try {
                const document = parseEditorPortability(text);
                const candidate = validateCandidate(prepareCandidate(document, preparationContext, createId));
                return { status: 'prepared', candidate };
            } catch (error) {
                return { status: 'error', error: errorDetails(error) };
            }
        },

        async persistImport(candidate) {
            let valid;
            let source = null;
            let target = null;
            try {
                valid = validateCandidate(candidate);
                const record = await writer.write(current => {
                    source = structuredClone(current);
                    target = insertCandidate(current, valid);
                    return target;
                });
                return { status: 'confirmed', ...identity(valid), record };
            } catch (error) {
                const details = errorDetails(error);
                // A LockManager rejection after its callback ran may also hide a
                // completed write. Never turn that acknowledgement into success.
                if (target !== null && ['storageUnconfirmed', 'storageReadback', 'lockRequest'].includes(details.code)) {
                    return {
                        status: 'uncertain',
                        error: details,
                        reconciliation: structuredClone({ candidate: valid, source, target }),
                    };
                }
                return {
                    status: 'error', error: details,
                    ...(valid ? { candidate: structuredClone(valid) } : {}),
                };
            }
        },

        async reconcileImport(ticket) {
            let valid;
            try {
                exactImportFields(ticket, ['candidate', 'source', 'target'], 'invalidImportReconciliation');
                const candidate = validateCandidate(ticket.candidate);
                const source = validateEditorStoreRecord(ticket.source);
                const target = validateEditorStoreRecord(ticket.target);
                const expected = insertCandidate(source, candidate);
                if (JSON.stringify(target) !== JSON.stringify(expected)) fail('invalidImportReconciliation');
                valid = { candidate, source, target };
                const record = await writer.read();
                const raw = JSON.stringify(record);
                const status = raw === JSON.stringify(target) ? 'confirmed'
                    : raw === JSON.stringify(source) ? 'absent' : 'unresolved';
                return {
                    status, ...identity(candidate), record,
                    ...(status === 'unresolved' ? { reconciliation: structuredClone(valid) } : {}),
                };
            } catch (error) {
                return {
                    status: valid ? 'unresolved' : 'error', error: errorDetails(error),
                    ...(valid ? { reconciliation: structuredClone(valid) } : {}),
                };
            }
        },
    });
}

// Reused by the common internal preparation entry; the public adapter stays unchanged.
export function prepareIndependentTemplateImport(document, expectedAggregateRevision, generateId) {
    if (document.kind !== EDITOR_PORTABILITY_KINDS.TEMPLATE) fail('unsupportedImportKind');
    const id = generateId();
    if (id === document.template.id) fail('duplicateId');
    return { expectedAggregateRevision, template: { ...document.template, id, revision: 1 } };
}

export function createNativeTemplateImportService({ writer, createId } = {}) {
    return createNativeImportOperations({
        writer, createId, validateCandidate,
        prepareCandidate: prepareIndependentTemplateImport,
        insertCandidate(record, candidate) { return insertTemplateInRecord(record, candidate); },
        identity(candidate) { return { templateId: candidate.template.id }; },
    });
}
