// Pure Facilitator Panel note rules. No DOM, storage, timer or lifecycle access.
// Notes are keyed by RUNDOWN_NOTE (Event-Notizen) or a stable phase ID (Phasen-Notizen).
export const RUNDOWN_NOTE = 'rundown';

const blank = text => typeof text !== 'string' || !text.trim();

export function persistedNote(notes, key) {
    if (key === RUNDOWN_NOTE) return typeof notes?.rundown === 'string' ? notes.rundown : '';
    return notes?.phases?.find(entry => entry.phaseId === key)?.text ?? '';
}

// A blank note is stored as absence: '' for the Event, no entry for a Phase.
export function withNote(notes, key, text, plan) {
    const next = { rundown: typeof notes?.rundown === 'string' ? notes.rundown : '', phases: [...(notes?.phases ?? [])].map(entry => ({ ...entry })) };
    if (key === RUNDOWN_NOTE) {
        next.rundown = blank(text) ? '' : text;
        return next;
    }
    if (!plan?.phases?.some(phase => phase.id === key)) throw new Error('unknownPhase');
    const phases = next.phases.filter(entry => entry.phaseId !== key);
    if (!blank(text)) phases.push({ phaseId: key, text });
    // Deterministic plan order keeps snapshots comparable; validation does not depend on it.
    const order = new Map(plan.phases.map((phase, index) => [phase.id, index]));
    next.phases = phases.sort((a, b) => (order.get(a.phaseId) ?? Infinity) - (order.get(b.phaseId) ?? Infinity));
    return next;
}

export function normalizedNote(text) {
    return blank(text) ? '' : text;
}

export function isDirty(notes, key, draft) {
    return normalizedNote(draft) !== persistedNote(notes, key);
}

// drafts: iterable of [key, text]. Only changed drafts are applied.
export function mergeDrafts(notes, drafts, plan) {
    let merged = notes;
    for (const [key, text] of drafts) {
        if (isDirty(notes, key, text)) merged = withNote(merged, key, text, plan);
    }
    return merged;
}

export function currentPhaseId(run) {
    if (!run || run.stage === 'COMPLETED') return null;
    return run.phases?.[run.currentIndex]?.id ?? null;
}

// Only the prepared, read-only content affects the rendered reference sections.
export function preparedSignature(plan) {
    return JSON.stringify([plan?.name, plan?.preparedInformation,
        (plan?.phases ?? []).map(phase => [phase.id, phase.title, phase.durationSeconds, phase.category, phase.notes, phase.resources])]);
}

export function safeResourceUrl(value) {
    try {
        const url = new URL(value);
        return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
    } catch { return null; }
}
