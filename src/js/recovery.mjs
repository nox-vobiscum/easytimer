import { createTimer, transition } from './timer.mjs?v=54';
import { transitionSession } from './session.mjs?v=54';
import { validateTemplate } from './templates.mjs?v=37';

const PREFIX = 'easyTimerRuntime.v1.';
const CONTEXT = 'easyTimerRuntimeContext.v1';
// Unattended Quick Timers are removed after 72 hours without an open tab; a countdown counts from its expiry.
export const QUICK_RETENTION_MS = 72 * 60 * 60 * 1000;
// An expired record must stay untouched and unowned this long before it is removed. A reloading tab gives up
// its lock for a moment, and another tab may still see the storage from before the last write.
export const CLEANUP_GRACE_MS = 10 * 1000;
const SETTLE_MS = 100;
const integer = value => Number.isSafeInteger(value) && value >= 0;
const exact = (value, keys) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const actual = Object.keys(value).sort(), expected = [...keys].sort();
    return actual.length === expected.length && actual.every((key, index) => key === expected[index]);
};

function validateRun(run) {
    if (!exact(run, ['runId', 'sourceTemplateId', 'name', 'phases', 'transitionMode', 'currentIndex', 'stage', 'phaseOvertime'])
        || typeof run.runId !== 'string' || !run.runId.trim()) throw new Error('INVALID_RUN');
    const snapshot = validateTemplate({ id: run.sourceTemplateId, name: run.name, phases: run.phases, transitionMode: run.transitionMode });
    if (snapshot.name !== run.name || JSON.stringify(snapshot.phases) !== JSON.stringify(run.phases)
        || !integer(run.currentIndex) || run.currentIndex >= run.phases.length
        || !['PHASE', 'COMPLETED'].includes(run.stage)
        || (run.stage === 'COMPLETED' && run.currentIndex !== run.phases.length - 1)) throw new Error('INVALID_PHASE');
    const settled = run.phases.slice(0, run.stage === 'COMPLETED' ? run.phases.length : run.currentIndex);
    if (!exact(run.phaseOvertime, settled.map(phase => phase.id))
        || Object.values(run.phaseOvertime).some(value => !integer(value) || (run.transitionMode === 'automatic' && value !== 0))) throw new Error('INVALID_STATISTICS');
}

// Runtime records are separate from saved Rundowns, exports and account data.
export function validateRuntime(record) {
    const keys = ['schemaVersion', 'contextId', 'savedAt', 'mode', 'clock'];
    if (record && Object.hasOwn(record, 'startedAt')) keys.push('startedAt');
    if (record && Object.hasOwn(record, 'recoveryPending')) keys.push('recoveryPending');
    if (record?.mode === 'session') keys.push('run', 'quickDurationMs');
    if (!exact(record, keys)
        || record.schemaVersion !== 1 || !['quick', 'session'].includes(record.mode)
        || typeof record.contextId !== 'string' || !/^[a-zA-Z0-9-]{1,80}$/.test(record.contextId) || !integer(record.savedAt)) throw new Error('INVALID_RUNTIME');
    if (Object.hasOwn(record, 'startedAt') && record.startedAt !== null && !integer(record.startedAt)) throw new Error('INVALID_START');
    if (Object.hasOwn(record, 'recoveryPending') && typeof record.recoveryPending !== 'boolean') throw new Error('INVALID_RECOVERY_DECISION');
    const session = record.mode === 'session';
    if (session) { validateRun(record.run); createTimer(record.quickDurationMs); }
    const c = record.clock;
    const clockKeys = ['status', 'durationMs', 'adjustmentMs', 'remainingMs', 'deadlineMs', 'overtimeMs'];
    if (session) clockKeys.push('policy');
    if (!exact(c, clockKeys)
        || !['READY', 'RUNNING', 'PAUSED', 'FINISHED', ...(session ? ['OVERTIME_PAUSED', 'OVERTIME_STOPPED'] : [])].includes(c.status)) throw new Error('INVALID_CLOCK');
    createTimer(c.durationMs, session ? 'session' : 'quick');
    if (!session && ((c.status === 'READY' && record.startedAt != null) || (c.durationMs === 0 && c.status !== 'READY'))) throw new Error('INVALID_START');
    if (session && (c.policy !== 'session' || c.adjustmentMs !== 0
        || c.durationMs !== record.run.phases[record.run.currentIndex].durationSeconds * 1000
        || (record.run.stage === 'COMPLETED' && !['FINISHED', 'OVERTIME_PAUSED', 'OVERTIME_STOPPED'].includes(c.status))
        || (record.run.stage === 'PHASE' && (c.status === 'OVERTIME_STOPPED'
            || (record.run.transitionMode === 'automatic' && c.status === 'OVERTIME_PAUSED'))))) throw new Error('INVALID_SESSION_CLOCK');
    const total = c.durationMs + c.adjustmentMs;
    if (!Number.isSafeInteger(c.adjustmentMs) || ![c.remainingMs, c.overtimeMs].every(integer) || !Number.isSafeInteger(total) || total < 0
        || total > (session ? 360000000 : 359999000) || c.remainingMs > total) throw new Error('INVALID_BUDGET');
    if (['READY', 'PAUSED'].includes(c.status)) {
        if (c.deadlineMs !== null || c.overtimeMs !== 0 || (session && c.remainingMs <= 0)) throw new Error('INVALID_PAUSE');
        if (c.status === 'READY' && (c.adjustmentMs !== 0 || c.remainingMs !== c.durationMs)) throw new Error('INVALID_READY');
    } else if (['OVERTIME_PAUSED', 'OVERTIME_STOPPED'].includes(c.status)) {
        if (c.deadlineMs !== null || c.remainingMs !== 0) throw new Error('INVALID_OVERTIME');
    } else {
        if (!integer(c.deadlineMs) || (c.status === 'RUNNING' && (c.remainingMs <= 0 || c.overtimeMs !== 0))
            || (c.status === 'FINISHED' && c.remainingMs !== 0)) throw new Error('INVALID_DEADLINE');
        const calculated = transition(c, { type: 'TICK' }, record.savedAt);
        if (calculated.status !== c.status || calculated.remainingMs !== c.remainingMs || calculated.overtimeMs !== c.overtimeMs) throw new Error('INCONSISTENT_CLOCK');
    }
    if (session) {
        const reconciled = transitionSession(record.run, c, { type: 'TICK' }, record.savedAt);
        if (JSON.stringify(reconciled.run) !== JSON.stringify(record.run)
            || JSON.stringify(reconciled.clock) !== JSON.stringify(c)) throw new Error('UNRECONCILED_SESSION');
    }
    return structuredClone(record);
}

export function restoreRuntime(record, now) {
    const valid = validateRuntime(record);
    if (!integer(now) || (now < valid.savedAt && ['RUNNING', 'FINISHED'].includes(valid.clock.status))) throw new Error('CLOCK_ANOMALY');
    return valid.mode === 'session'
        ? { ...transitionSession(valid.run, valid.clock, { type: 'TICK' }, now), quickDurationMs: valid.quickDurationMs }
        : transition(valid.clock, { type: 'TICK' }, now);
}

// Event records are never removed automatically, whatever their age.
export function isExpiredQuick(record, now) {
    if (record.mode !== 'quick') return false;
    return now - Math.max(record.savedAt, record.clock.deadlineMs ?? 0) > QUICK_RETENTION_MS;
}

// Used by Home and startup to recognise an old Event record without claiming it.
export function isLegacyEventRecord(raw) {
    try { return validateRuntime(JSON.parse(raw)).mode === 'session'; } catch { return false; }
}

// A live Web Lock is the ownership authority, not a racy localStorage lease.
// Neither timestamps nor a copied sessionStorage ID can grant ownership.
export async function createRecovery({ storage, tabs, locks, now = () => Date.now(), uuid = () => crypto.randomUUID(),
    wait = ms => new Promise(done => setTimeout(done, ms)) }) {
    let id;
    let release;
    let healthy = true;
    let lastSemantic = null;
    let error = null;
    let recovering = false;
    let startedAt = null;
    let previousStatus = null;
    let previousRunId = null;
    let cachedRun = null;
    let runSemantic = null;
    const activity = new Map();
    let lastObserved = now();
    const claim = async candidate => {
        let resolve;
        const acquired = new Promise(done => { resolve = done; });
        locks.request(`${PREFIX}${candidate}`, { ifAvailable: true }, lock => {
            if (!lock) { resolve(false); return; }
            return new Promise(done => { release = done; resolve(true); });
        }).catch(() => resolve(false));
        return acquired;
    };
    const fail = reason => { healthy = false; error = reason; };
    const read = key => {
        const record = validateRuntime(JSON.parse(storage.getItem(PREFIX + key)));
        if (record.contextId !== key) throw new Error('INVALID_CONTEXT');
        restoreRuntime(record, now());
        return record;
    };
    let restored = null;
    let candidates = [];
    // Stored records of other contexts that cannot be offered: damaged ones, and ones from the future.
    let unreadable = [];
    let clockAnomaly = false;
    // True when this tab copied the association of another tab that is still open.
    let duplicate = false;
    const scan = () => {
        const found = [], damaged = [];
        let anomaly = false;
        for (let index = 0; index < storage.length; index++) {
            const key = storage.key(index);
            if (!key?.startsWith(PREFIX) || key === PREFIX + id) continue;
            const contextId = key.slice(PREFIX.length);
            try { found.push(read(contextId)); }
            catch (cause) {
                if (cause.message === 'CLOCK_ANOMALY') anomaly = true;
                else damaged.push(contextId);
            }
        }
        candidates = found; unreadable = damaged; clockAnomaly = anomaly;
    };
    const expiredSince = new Map();
    // When this document last saw another tab hold the record. That counts as use, even if the tab itself
    // never noted it: tabs still running an older version, or tabs that ended without an event.
    const seenOpen = new Map();
    const isExpired = (record, at) => isExpiredQuick(record, at)
        && !(at - seenOpen.get(record.contextId) <= QUICK_RETENTION_MS);
    // Removes a foreign record only while its lock proves that no open tab uses it, after a fresh check.
    const removeUnowned = async (contextId, accept) => {
        try {
            await locks.request(`${PREFIX}${contextId}`, { ifAvailable: true }, lock => {
                if (lock && storage.getItem(PREFIX + contextId) !== null && accept()) storage.removeItem(PREFIX + contextId);
            });
        } catch { /* The record stays listed; nothing else depends on its removal. */ }
    };
    const removeExpired = async () => {
        const at = now(), due = [];
        const expired = new Map(candidates.filter(record => isExpired(record, at))
            .map(record => [record.contextId, storage.getItem(PREFIX + record.contextId)]));
        for (const contextId of [...expiredSince.keys()]) if (!expired.has(contextId)) expiredSince.delete(contextId);
        for (const [contextId, raw] of expired) {
            const seen = expiredSince.get(contextId);
            // The grace period starts at the first sighting without an owner; without an answer it starts over.
            if (seen?.raw !== raw || activity.get(contextId) !== false || at < seen.at) expiredSince.set(contextId, { raw, at });
            else if (at - seen.at >= CLEANUP_GRACE_MS) due.push([contextId, raw]);
        }
        for (const [contextId, raw] of due) await removeUnowned(contextId, () => {
            try { return storage.getItem(PREFIX + contextId) === raw && isExpiredQuick(read(contextId), now()); } catch { return false; }
        });
        if (!due.length) return;
        for (const [contextId] of due) if (storage.getItem(PREFIX + contextId) === null) expiredSince.delete(contextId);
        scan();
    };
    try {
        if (!locks?.request) throw new Error('ISOLATION_UNAVAILABLE');
        const previous = tabs.getItem(CONTEXT);
        const known = Boolean(previous && /^[a-zA-Z0-9-]{1,80}$/.test(previous));
        // This tab's previous document, or a cleanup check, can hold the lock for a moment longer.
        let claimed = known && await claim(previous);
        for (let attempt = 0; known && !claimed && attempt < 3; attempt++) { await wait(SETTLE_MS); claimed = await claim(previous); }
        duplicate = known && !claimed;
        if (claimed) {
            id = previous;
            if (storage.getItem(PREFIX + id) !== null) {
                try {
                    const saved = read(id);
                    restored = restoreRuntime(saved, now());
                    startedAt = saved.startedAt ?? null;
                    previousStatus = saved.clock.status;
                    previousRunId = saved.run?.runId ?? null;
                }
                catch (cause) { error = cause.message; }
            }
        } else {
            id = uuid();
            if (!await claim(id)) throw new Error('ISOLATION_UNAVAILABLE');
        }
        tabs.setItem(CONTEXT, id);
        scan();
    } catch (cause) { fail(cause.message); }

    const refreshAvailability = async () => {
        // An advisory, read-only observation. Only claim() can grant ownership.
        try {
            if (!candidates.length || !locks?.query) return;
            const { held } = await locks.query();
            const names = new Set(held.map(lock => lock.name));
            activity.clear();
            for (const { contextId } of candidates) {
                activity.set(contextId, names.has(PREFIX + contextId));
                if (activity.get(contextId)) seenOpen.set(contextId, now());
            }
        } catch { activity.clear(); }
    };
    await refreshAvailability();
    if (healthy) try { await removeExpired(); } catch { /* A later refresh tries again. */ }

    return {
        restored,
        get error() { return error; },
        get unreadable() { return [...unreadable]; },
        get clockAnomaly() { return clockAnomaly; },
        duplicate,
        // True while an expired record waits for its removal: refresh again after CLEANUP_GRACE_MS.
        get cleanupPending() { return [...expiredSince.keys()].some(contextId => activity.get(contextId) !== true); },
        // An expired timer is announced only while another open tab still uses it.
        get candidates() { return candidates.filter(record => activity.get(record.contextId) === true || !isExpired(record, now())).map(record => ({ ...structuredClone(record), activeElsewhere: activity.get(record.contextId) ?? null })); },
        refreshAvailability,
        // Re-reads the records of other tabs. Never touches this tab's own record or ownership.
        async refresh() {
            if (!healthy || recovering) return;
            try { scan(); await refreshAvailability(); await removeExpired(); }
            catch { /* Keep the last known list; opening a timer checks everything again. */ }
        },
        // Records that this tab still uses its Quick Timer, so its retention starts when the tab is left.
        // Without this, a long pause would already be expired in the moment a reload releases the lock.
        touch() {
            if (!healthy) return;
            try {
                if (storage.getItem(PREFIX + id) === null) return;
                const saved = read(id), savedAt = now();
                if (saved.mode !== 'quick' || savedAt < saved.savedAt) return;
                storage.setItem(PREFIX + id, JSON.stringify(validateRuntime({ ...saved, savedAt, clock: restoreRuntime(saved, savedAt) })));
            } catch { /* The last saved state stays valid. */ }
        },
        // Only semantic transitions write. Deadline-based ticks need no persistence.
        save(clock, action = null, run = null, quickDurationMs = 300000) {
            if (!healthy) return false;
            if (run?.runId !== (previousRunId ?? undefined)) startedAt = null;
            if (!clock || (!run && clock.status === 'READY') || action === 'STOP_WORKSHOP') startedAt = null;
            else if (clock.status === 'RUNNING' && ((!run && action === 'RESTART')
                || (['START', 'PRIMARY'].includes(action) && previousStatus === 'READY' && (!run || run.currentIndex === 0) && startedAt === null)
                || (!run && action === 'START' && previousStatus === 'FINISHED'))) {
                // START/RESTART reset the original budget in the existing engine.
                startedAt = clock.deadlineMs - clock.durationMs;
            }
            previousStatus = clock?.status ?? null;
            previousRunId = run?.runId ?? null;
            // Session metadata is immutable in the coordinator; ordinary ticks reuse it.
            if (run !== cachedRun) { cachedRun = run; runSemantic = run ? JSON.stringify(run) : null; }
            const observed = now();
            if (!integer(observed) || (observed < lastObserved && clock && ['RUNNING', 'FINISHED'].includes(clock.status))) {
                try { tabs.removeItem(CONTEXT); storage.removeItem(PREFIX + id); } catch { /* Warn instead of promising recovery. */ }
                fail('CLOCK_ANOMALY'); return false;
            }
            // Frozen/READY clocks do not derive elapsed time from wall-clock changes.
            if (observed < lastObserved) lastSemantic = null;
            lastObserved = observed;
            const semantic = clock ? JSON.stringify({ status: clock.status, durationMs: clock.durationMs,
                adjustmentMs: clock.adjustmentMs, deadlineMs: clock.deadlineMs,
                startedAt, run: runSemantic, ...(run ? { quickDurationMs } : {}),
                ...(['PAUSED', 'OVERTIME_PAUSED', 'OVERTIME_STOPPED'].includes(clock.status) ? { remainingMs: clock.remainingMs, overtimeMs: clock.overtimeMs } : {}) }) : 'none';
            if (semantic === lastSemantic) return true;
            try {
                if (clock) {
                    const savedAt = now();
                    const current = run ? transitionSession(run, clock, { type: 'TICK' }, savedAt) : { clock: transition(clock, { type: 'TICK' }, savedAt) };
                    const record = validateRuntime({ schemaVersion: 1, contextId: id, savedAt, mode: run ? 'session' : 'quick', startedAt,
                        clock: current.clock, ...(run ? { run: current.run, quickDurationMs } : {}) });
                    storage.setItem(PREFIX + id, JSON.stringify(record));
                } else storage.removeItem(PREFIX + id);
                lastSemantic = semantic;
                return true;
            } catch {
                // Invalidate the association and obsolete record where storage permits.
                try { tabs.removeItem(CONTEXT); } catch { /* No recovery guarantee. */ }
                try { storage.removeItem(PREFIX + id); } catch { /* Report failure visibly. */ }
                fail('STORAGE_UNAVAILABLE');
                return false;
            }
        },
        async recover(candidateId, accept = () => true) {
            if (!healthy || recovering || !candidates.some(record => record.contextId === candidateId)) throw new Error('RECOVERY_UNAVAILABLE');
            recovering = true;
            // Keep the current lock until the selected context is proven unowned.
            const oldRelease = release;
            let acquired = false;
            try {
                acquired = await claim(candidateId);
                if (!acquired) { activity.set(candidateId, true); seenOpen.set(candidateId, now()); throw new Error('CONTEXT_ACTIVE'); }
                await wait(SETTLE_MS); // The previous owner's last write must have arrived here.
                const saved = read(candidateId);
                const clock = restoreRuntime(saved, now());
                if (!healthy || !accept()) throw new Error('STALE_RECOVERY');
                // The explicitly replaced current timer must not reappear as a candidate.
                storage.removeItem(PREFIX + id);
                tabs.setItem(CONTEXT, candidateId);
                startedAt = saved.startedAt ?? null;
                previousStatus = saved.clock.status; previousRunId = saved.run?.runId ?? null;
                oldRelease(); id = candidateId; lastSemantic = null; candidates = candidates.filter(record => record.contextId !== candidateId);
                return clock;
            } catch (cause) {
                if (acquired) { release(); release = oldRelease; }
                lastSemantic = null;
                throw cause;
            } finally { recovering = false; }
        },
        // Removes exactly the state the visitor confirmed. Any use of the timer in between needs a new decision.
        async discard(candidateId, { activeElsewhere, ...confirmed } = candidates.find(record => record.contextId === candidateId) ?? {}) {
            if (!healthy || recovering || !candidates.some(record => record.contextId === candidateId)) throw new Error('RECOVERY_UNAVAILABLE');
            recovering = true;
            const oldRelease = release;
            let acquired = false;
            try {
                acquired = await claim(candidateId);
                if (!acquired) { activity.set(candidateId, true); seenOpen.set(candidateId, now()); throw new Error('CONTEXT_ACTIVE'); }
                await wait(SETTLE_MS);
                if (!healthy) throw new Error('STALE_RECOVERY');
                if (JSON.stringify(read(candidateId)) !== JSON.stringify(confirmed)) throw new Error('RECORD_CHANGED');
                storage.removeItem(PREFIX + candidateId);
                candidates = candidates.filter(record => record.contextId !== candidateId);
                lastSemantic = null;
                release(); release = oldRelease; acquired = false;
                return true;
            } catch (cause) {
                if (acquired) { release(); release = oldRelease; }
                lastSemantic = null;
                throw cause;
            } finally { recovering = false; }
        },
        async discardUnreadable() {
            if (!healthy || recovering) throw new Error('RECOVERY_UNAVAILABLE');
            for (const contextId of unreadable) await removeUnowned(contextId, () => {
                try { read(contextId); return false; } catch (cause) { return cause.message !== 'CLOCK_ANOMALY'; }
            });
            scan();
        },
        close() { release?.(); healthy = false; },
    };
}
