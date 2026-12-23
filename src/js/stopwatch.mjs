// Stopwatch state machine and persistence (SW-001).
//
// Elapsed time is always derived from wall-clock timestamps, never from counted ticks, so delayed
// rendering, throttled background tabs and page reloads cannot cause drift. The stopwatch is fully
// independent of the Quick Timer and Event runtime records: it reads and writes only STORAGE_KEY.

export const STOPWATCH_STORAGE_KEY = 'easyTimerStopwatch.v1';
export const STOPWATCH_LOCK_NAME = 'easytimer-stopwatch.v1';

const integer = value => Number.isSafeInteger(value) && value >= 0;

export function createStopwatch() {
    return { version: 1, status: 'ZERO', baseMs: 0, startedAtMs: null, laps: [], revision: 0 };
}

export function elapsedMs(state, now) {
    if (state.status !== 'RUNNING') return state.baseMs;
    // A wall clock that moved backwards must never produce negative or shrinking time.
    return state.baseMs + Math.max(0, now - state.startedAtMs);
}

// Lap durations derive from cumulative elapsed values: the first lap measures from zero (Start),
// every later lap from the previous lap. Stopped time never enters either value.
export function lapDurations(state) {
    return state.laps.map((lap, index) => lap.elapsedMs - (index ? state.laps[index - 1].elapsedMs : 0));
}

export function availableActions(state) {
    const running = state.status === 'RUNNING';
    return {
        start: !running,
        lap: running,
        stop: running,
        reset: state.status !== 'ZERO',
    };
}

export function transitionStopwatch(state, action, now) {
    if (!Number.isFinite(now)) throw new TypeError('Invalid clock');
    const next = changes => ({ ...state, ...changes, revision: state.revision + 1 });
    switch (action) {
        case 'START':
            if (state.status === 'RUNNING') return state;
            return next({ status: 'RUNNING', startedAtMs: Math.trunc(now) });
        case 'STOP':
            if (state.status !== 'RUNNING') return state;
            // Never freeze below the last lap, even if the wall clock stepped backwards meanwhile.
            return next({ status: 'STOPPED', baseMs: Math.max(state.laps.at(-1)?.elapsedMs ?? 0, Math.trunc(elapsedMs(state, now))), startedAtMs: null });
        case 'LAP': {
            if (!availableActions(state).lap) return state;
            // Laps stay monotonic even if a stopped lap shares its tenth with the previous one.
            const previous = state.laps.at(-1)?.elapsedMs ?? 0;
            const elapsed = Math.max(previous, Math.trunc(elapsedMs(state, now)));
            return next({ laps: [...state.laps, { elapsedMs: elapsed }] });
        }
        case 'RESET':
            if (state.status === 'ZERO') return state;
            return { ...createStopwatch(), revision: state.revision + 1 };
        default: throw new TypeError('Unknown action');
    }
}

// Returns a valid state or null. Unknown or malformed data is never repaired or trusted.
export function parseStopwatch(raw) {
    let value;
    try { value = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch { return null; }
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const keys = Object.keys(value).sort().join();
    if (keys !== 'baseMs,laps,revision,startedAtMs,status,version' || value.version !== 1) return null;
    if (!['ZERO', 'RUNNING', 'STOPPED'].includes(value.status) || !integer(value.baseMs) || !integer(value.revision)) return null;
    if (!Array.isArray(value.laps)) return null;
    let previous = 0;
    for (const lap of value.laps) {
        if (!lap || typeof lap !== 'object' || Object.keys(lap).join() !== 'elapsedMs' || !integer(lap.elapsedMs) || lap.elapsedMs < previous) return null;
        previous = lap.elapsedMs;
    }
    if (value.status === 'RUNNING' ? !integer(value.startedAtMs) : value.startedAtMs !== null) return null;
    if (value.status === 'ZERO' && (value.baseMs !== 0 || value.laps.length)) return null;
    // Laps can only have been recorded while the stopwatch ran, so none may exceed the elapsed base.
    if (value.status === 'STOPPED' && previous > value.baseMs) return null;
    // A running record is not compared with the current clock: a clock that moved backwards must not discard it.
    return { version: 1, status: value.status, baseMs: value.baseMs, startedAtMs: value.startedAtMs, laps: value.laps.map(lap => ({ elapsedMs: lap.elapsedMs })), revision: value.revision };
}

// 00:00.0 below one hour, 1:00:00.0 from one hour. Tenths are truncated, like a physical stopwatch.
export function formatStopwatch(ms) {
    const tenths = Math.floor(Math.max(0, ms) / 100);
    const seconds = Math.floor(tenths / 10);
    const hours = Math.floor(seconds / 3600);
    const minutes = String(Math.floor(seconds / 60) % 60).padStart(2, '0');
    const rest = `${minutes}:${String(seconds % 60).padStart(2, '0')}.${tenths % 10}`;
    return hours ? `${hours}:${rest}` : rest;
}

// Persistence with cross-tab serialization. Every action re-reads the stored record under an
// exclusive lock, so two tabs of one profile always continue the same measurement.
//
// A failed write never changes what is already stored (a rejected setItem leaves the old value, and
// the written value is read back to catch silent failures). The new state is then kept in memory
// only and `saved` turns false, so the view can say plainly that the latest change is not stored.
// The next successful write persists the complete state, including the changes that were pending.
export function createStopwatchStore({ storage, locks, now = () => Date.now() } = {}) {
    let unreadable = false;
    let pending = null; // { state, baseRevision }: a state that could not be written yet
    function read() {
        try {
            const raw = storage.getItem(STOPWATCH_STORAGE_KEY);
            if (raw === null) return createStopwatch();
            const state = parseStopwatch(raw);
            if (!state) { unreadable = true; return createStopwatch(); }
            unreadable = false;
            return state;
        } catch { return createStopwatch(); }
    }
    function write(state) {
        const serialized = JSON.stringify(state);
        try {
            storage.setItem(STOPWATCH_STORAGE_KEY, serialized);
            return storage.getItem(STOPWATCH_STORAGE_KEY) === serialized;
        } catch { return false; }
    }
    function current() {
        const stored = read();
        if (!pending) return stored;
        // The pending state is only valid on top of the record it was derived from. Any other stored
        // record (another tab wrote meanwhile) is newer information and supersedes it.
        if (pending.baseRevision === stored.revision) return pending.state;
        pending = null;
        return stored;
    }
    return {
        // `unreadable` marks stored data that failed validation; it is shown as zero and replaced only by an explicit action.
        get unreadable() { return unreadable; },
        // False while the latest change exists only in this page.
        get saved() { return pending === null; },
        load() { return current(); },
        async act(action) {
            const run = () => {
                const base = current();
                const updated = transitionStopwatch(base, action, now());
                if (updated === base) return updated;
                if (write(updated)) { pending = null; unreadable = false; }
                else pending = { state: updated, baseRevision: pending?.baseRevision ?? read().revision };
                return updated;
            };
            return locks?.request ? locks.request(STOPWATCH_LOCK_NAME, { mode: 'exclusive' }, run) : run();
        },
    };
}
