import { validatePersistedPlan, validateTemplate } from './editor-domain.mjs';
import { EDITOR_PORTABILITY_KINDS } from './editor-portability.mjs';
import { insertExecutionInRecord, insertTemplateInRecord,
    validateEditorStoreRecord, validateIndependentExecutionEntry } from './editor-storage.mjs';
import { createNativeImportOperations, exactImportFields,
    prepareIndependentTemplateImport } from './editor-template-import.mjs';
import { prepareIndependentExecutionImport } from './editor-execution-import.mjs';

const fail = code => { throw new Error(code); };
const isTemplate = kind => kind === EDITOR_PORTABILITY_KINDS.TEMPLATE;
const supported = kind => isTemplate(kind) || kind === EDITOR_PORTABILITY_KINDS.EXECUTION;
const planOf = candidate => isTemplate(candidate.kind) ? candidate.template.plan : candidate.entry.execution.currentPlan;

function suffixOf(name) {
    const match = /^(?:(.*) )?\(([0-9]+)\)$/su.exec(name);
    return match && { base: match[1] ?? '', number: BigInt(match[2]) };
}

function numberingBase(name) {
    let suffix;
    while ((suffix = suffixOf(name))) name = suffix.base;
    return name;
}

// Count UTF-16 units without cutting a supplementary Unicode character in half.
function prefixWithin(base, limit) {
    let prefix = '';
    for (const character of base) {
        if (prefix.length + character.length > limit) break;
        prefix += character;
    }
    return prefix;
}

function numberedName(base, number) {
    const suffix = ` (${number})`;
    const name = (prefixWithin(base, 120 - suffix.length) + suffix).trim();
    return name.length <= 120 ? name : null;
}

function proposeName(originalName, names) {
    if (!names.includes(originalName)) return originalName;
    // Only an exact collision activates suffix interpretation. Strip a terminal
    // suffix chain too, so another import never adds nested numbering.
    const base = numberingBase(originalName);
    let highest = 0n;
    for (const name of names) {
        const suffix = suffixOf(name);
        if (suffix && (numberingBase(name) === base || numberedName(base, suffix.number) === name)) {
            if (suffix.number > highest) highest = suffix.number;
        }
    }
    // Truncated families participate in the same scan, including digit-width
    // transitions. No gap filling, normalization, counter or persistent retry.
    return numberedName(base, highest + 1n) ?? fail('name');
}

function validateCandidate(candidate) {
    if (!supported(candidate?.kind)) fail('unsupportedImportKind');
    const field = isTemplate(candidate.kind) ? 'template' : 'entry';
    exactImportFields(candidate, ['kind', 'expectedAggregateRevision', field, 'naming'], 'invalidImportCandidate');
    if (!Number.isSafeInteger(candidate.expectedAggregateRevision) || candidate.expectedAggregateRevision < 0) {
        fail('invalidStoreRevision');
    }
    const object = isTemplate(candidate.kind) ? validateTemplate(candidate.template)
        : validateIndependentExecutionEntry(candidate.entry);
    if (isTemplate(candidate.kind) && object.revision !== 1) fail('invalidRevision');
    const valid = { kind: candidate.kind, expectedAggregateRevision: candidate.expectedAggregateRevision, [field]: object };
    exactImportFields(candidate.naming, ['originalName', 'proposedName'], 'invalidImportCandidate');
    const plan = planOf(valid);
    const originalName = validatePersistedPlan({ ...plan, name: candidate.naming.originalName }).name;
    if (originalName !== candidate.naming.originalName || plan.name !== candidate.naming.proposedName) fail('invalidImportCandidate');
    return { ...valid, naming: { originalName, proposedName: plan.name } };
}

function insertCandidate(record, candidate) {
    const { expectedAggregateRevision } = candidate;
    return isTemplate(candidate.kind)
        ? insertTemplateInRecord(record, { expectedAggregateRevision, template: candidate.template })
        : insertExecutionInRecord(record, { expectedAggregateRevision, entry: candidate.entry });
}

// Shared entry used by the Library import flow. The second prepareImport argument is a
// complete Store snapshot (not a page/tab/name list). Preparation performs no I/O.
// Confirm exactly this isolated candidate through the existing transaction;
// never recalculate its name or identity on conflict or uncertain acknowledgement.
export function createNativeImportService({ writer, createId } = {}) {
    return createNativeImportOperations({
        writer, createId, validateCandidate, insertCandidate,
        prepareCandidate(document, snapshot, generateId) {
            if (!supported(document.kind)) fail('unsupportedImportKind');
            if (document.entry?.execution.lifecycle === 'active') fail('unsupportedImportLifecycle');
            let record;
            try { record = validateEditorStoreRecord(snapshot); }
            catch { fail('invalidImportCandidate'); }
            const prepare = isTemplate(document.kind) ? prepareIndependentTemplateImport : prepareIndependentExecutionImport;
            const independent = prepare(document, record.revision, generateId);
            const candidate = { kind: document.kind, ...independent };
            const plan = planOf(candidate);
            const originalName = plan.name;
            const names = isTemplate(document.kind) ? record.templates.map(item => item.plan.name)
                : record.executions.map(item => item.execution.currentPlan.name);
            plan.name = proposeName(originalName, names);
            candidate.naming = { originalName, proposedName: plan.name };
            const valid = validateCandidate(candidate);
            insertCandidate(record, valid); // Pure validation, including ID/revision eligibility.
            return valid;
        },
        identity(candidate) {
            return { kind: candidate.kind, ...(isTemplate(candidate.kind)
                ? { templateId: candidate.template.id } : { executionId: candidate.entry.execution.id }) };
        },
    });
}
