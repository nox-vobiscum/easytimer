import test from 'node:test';
import assert from 'node:assert/strict';
import {
    STOPWATCH_STORAGE_KEY, availableActions, createStopwatch, createStopwatchStore, elapsedMs,
    formatStopwatch, lapDurations, parseStopwatch, transitionStopwatch,
} from '../src/js/stopwatch.mjs';

const run = (state, steps) => steps.reduce((current, [action, at]) => transitionStopwatch(current, action, at), state);

test('formats tenths with truncation and adds hours only from one hour', () => {
    assert.equal(formatStopwatch(0), '00:00.0');
    assert.equal(formatStopwatch(99), '00:00.0');
    assert.equal(formatStopwatch(100), '00:00.1');
    assert.equal(formatStopwatch(59_999), '00:59.9');
    assert.equal(formatStopwatch(60_000), '01:00.0');
    assert.equal(formatStopwatch(3_599_999), '59:59.9');
    assert.equal(formatStopwatch(3_600_000), '1:00:00.0');
    assert.equal(formatStopwatch(100 * 3_600_000 + 5_400), '100:00:05.4');
    assert.equal(formatStopwatch(-5), '00:00.0');
});

test('controls follow the specified availability rules', () => {
    const zero = createStopwatch();
    assert.deepEqual(availableActions(zero), { start: true, lap: false, stop: false, reset: false });
    const running = transitionStopwatch(zero, 'START', 1000);
    assert.deepEqual(availableActions(running), { start: false, lap: true, stop: true, reset: true });
    const stopped = transitionStopwatch(running, 'STOP', 2000);
    assert.deepEqual(availableActions(stopped), { start: true, lap: false, stop: false, reset: true });
});

test('elapsed time is derived from timestamps, so delayed rendering cannot drift', () => {
    const running = transitionStopwatch(createStopwatch(), 'START', 10_000);
    assert.equal(elapsedMs(running, 10_000), 0);
    assert.equal(elapsedMs(running, 10_250), 250);
    // A long background pause of the page only means a later "now".
    assert.equal(elapsedMs(running, 10_000 + 3_700_000), 3_700_000);
    // A wall clock that moved backwards never yields negative time.
    assert.equal(elapsedMs(running, 9_000), 0);
});

test('stop freezes the time and resuming excludes the stopped interval', () => {
    let state = run(createStopwatch(), [['START', 1000], ['STOP', 4000]]);
    assert.equal(state.status, 'STOPPED');
    assert.equal(elapsedMs(state, 99_000), 3000);
    state = transitionStopwatch(state, 'START', 100_000);
    assert.equal(elapsedMs(state, 102_000), 5000);
    assert.equal(transitionStopwatch(state, 'START', 103_000), state, 'Start while running is a no-op');
});

test('laps record the duration since Start or since the previous lap and stop never creates a lap', () => {
    let state = run(createStopwatch(), [['START', 0], ['LAP', 12_300], ['LAP', 20_000], ['STOP', 25_000]]);
    assert.deepEqual(state.laps, [{ elapsedMs: 12_300 }, { elapsedMs: 20_000 }]);
    assert.deepEqual(lapDurations(state).map(formatStopwatch), ['00:12.3', '00:07.7']);
    // Stopped time is not part of the next lap: 5 s before stop + 2 s after resume.
    state = run(state, [['START', 60_000], ['LAP', 62_000]]);
    assert.equal(state.laps.at(-1).elapsedMs, 27_000);
    assert.equal(formatStopwatch(lapDurations(state).at(-1)), '00:07.0');
    assert.equal(transitionStopwatch(run(createStopwatch(), [['START', 0], ['STOP', 1000]]), 'LAP', 2000).laps.length, 0, 'Lap needs a running stopwatch');
});

test('reset returns to zero, stops and clears all laps; at zero it is a no-op', () => {
    const running = run(createStopwatch(), [['START', 0], ['LAP', 1000]]);
    const reset = transitionStopwatch(running, 'RESET', 2000);
    assert.equal(reset.status, 'ZERO');
    assert.equal(reset.baseMs, 0);
    assert.deepEqual(reset.laps, []);
    assert.equal(reset.startedAtMs, null);
    assert.equal(transitionStopwatch(reset, 'RESET', 3000), reset);
    assert.deepEqual(transitionStopwatch(createStopwatch(), 'STOP', 1), createStopwatch());
    assert.equal(reset.revision > running.revision, true, 'Reset must outrank the previous revision across tabs');
});

test('there is no lap limit: thousands of laps are recorded, validated and persisted', () => {
    let state = transitionStopwatch(createStopwatch(), 'START', 0);
    for (let index = 1; index <= 5000; index += 1) state = transitionStopwatch(state, 'LAP', index * 100);
    assert.equal(state.laps.length, 5000);
    assert.equal(availableActions(state).lap, true);
    assert.deepEqual(parseStopwatch(JSON.stringify(state)), state);
    assert.equal(lapDurations(state).every(duration => duration === 100), true);
});

test('a backwards clock step cannot make laps decrease or invalidate the stopped record', () => {
    let state = run(createStopwatch(), [['START', 10_000], ['LAP', 15_000], ['LAP', 12_000], ['STOP', 11_000]]);
    assert.deepEqual(state.laps.map(lap => lap.elapsedMs), [5000, 5000]);
    assert.equal(state.baseMs, 5000);
    assert.notEqual(parseStopwatch(JSON.stringify(state)), null);
});

test('persisted records survive a round trip and reject malformed data', () => {
    const states = [
        createStopwatch(),
        run(createStopwatch(), [['START', 5000], ['LAP', 6500]]),
        run(createStopwatch(), [['START', 5000], ['LAP', 6500], ['STOP', 9000]]),
    ];
    for (const state of states) assert.deepEqual(parseStopwatch(JSON.stringify(state)), state);
    const valid = states[2];
    const bad = [
        null, '', '{', '[]', JSON.stringify({ ...valid, version: 2 }), JSON.stringify({ ...valid, extra: 1 }),
        JSON.stringify({ ...valid, status: 'PAUSED' }), JSON.stringify({ ...valid, baseMs: -1 }), JSON.stringify({ ...valid, baseMs: 1.5 }),
        JSON.stringify({ ...valid, startedAtMs: 5 }), JSON.stringify({ ...states[1], startedAtMs: null }),
        JSON.stringify({ ...valid, laps: [{ elapsedMs: 3000 }, { elapsedMs: 2000 }] }),
        JSON.stringify({ ...valid, laps: [{ elapsedMs: 99_000 }] }), JSON.stringify({ ...valid, laps: [{ elapsedMs: 1, x: 1 }] }),
        JSON.stringify({ ...createStopwatch(), laps: [{ elapsedMs: 0 }] }), JSON.stringify({ ...createStopwatch(), baseMs: 5 }),
    ];
    for (const raw of bad) assert.equal(parseStopwatch(raw), null, String(raw));
});

function memoryStorage(initial = {}) {
    const data = new Map(Object.entries(initial));
    return { data, getItem: key => data.get(key) ?? null, setItem: (key, value) => { data.set(key, String(value)); } };
}

test('store persists every action and a second store on the same storage continues the measurement', async () => {
    const storage = memoryStorage();
    let clock = 1000;
    const first = createStopwatchStore({ storage, now: () => clock });
    await first.act('START');
    clock = 3000; await first.act('LAP');
    // A new store instance models a reload, a PWA restart or a second tab of the same profile.
    clock = 4000;
    const second = createStopwatchStore({ storage, now: () => clock });
    const loaded = second.load();
    assert.equal(loaded.status, 'RUNNING');
    assert.equal(elapsedMs(loaded, clock), 3000);
    assert.deepEqual(loaded.laps, [{ elapsedMs: 2000 }]);
    clock = 5000; await second.act('STOP');
    assert.equal(first.load().status, 'STOPPED');
    assert.equal(elapsedMs(first.load(), 99_000), 4000);
    clock = 6000; await first.act('RESET');
    assert.equal(second.load().status, 'ZERO');
});

test('store actions are serialized through the lock and re-read the stored record first', async () => {
    const storage = memoryStorage();
    const order = [];
    const locks = { request: async (name, options, callback) => { order.push(`${name}:${options.mode}`); return callback(); } };
    let clock = 0;
    const a = createStopwatchStore({ storage, locks, now: () => clock });
    const b = createStopwatchStore({ storage, locks, now: () => clock });
    await a.act('START');
    clock = 500; await b.act('LAP');
    clock = 900; await a.act('LAP');
    assert.deepEqual(a.load().laps, [{ elapsedMs: 500 }, { elapsedMs: 900 }]);
    assert.equal(order.every(entry => entry === 'easytimer-stopwatch.v1:exclusive'), true);
});

test('unreadable stored data is reported, shown as zero and replaced only by an explicit action', async () => {
    const storage = memoryStorage({ [STOPWATCH_STORAGE_KEY]: '{"broken":true}' });
    const store = createStopwatchStore({ storage, now: () => 10 });
    assert.equal(store.load().status, 'ZERO');
    assert.equal(store.unreadable, true);
    assert.equal(storage.data.get(STOPWATCH_STORAGE_KEY), '{"broken":true}', 'Loading never overwrites');
    await store.act('START');
    assert.equal(store.unreadable, false);
    assert.equal(parseStopwatch(storage.data.get(STOPWATCH_STORAGE_KEY)).status, 'RUNNING');
});

test('the stopwatch stays usable when storage is unavailable, says it is unsaved, and only touches its own key', async () => {
    const touched = [];
    const storage = { getItem: key => { touched.push(key); throw new Error('denied'); }, setItem: key => { touched.push(key); throw new Error('denied'); } };
    const store = createStopwatchStore({ storage, now: () => 100 });
    await store.act('START');
    assert.equal(store.load().status, 'RUNNING');
    assert.equal(store.saved, false);
    assert.deepEqual([...new Set(touched)], [STOPWATCH_STORAGE_KEY]);
});

// A storage whose writes can be switched to fail like a full quota: the old value stays untouched.
function flakyStorage() {
    const data = new Map();
    const storage = {
        data, failing: false, silent: false,
        getItem: key => data.get(key) ?? null,
        setItem(key, value) {
            if (storage.failing) throw new DOMException('quota', 'QuotaExceededError');
            if (!storage.silent) data.set(key, String(value));
        },
    };
    return storage;
}

test('a failed write keeps every previously saved lap, shows the new lap as unsaved and later persists everything', async () => {
    const storage = flakyStorage();
    let clock = 0;
    const store = createStopwatchStore({ storage, now: () => clock });
    await store.act('START');
    clock = 1000; await store.act('LAP');
    clock = 2500; await store.act('LAP');
    assert.equal(store.saved, true);
    const persisted = storage.data.get(STOPWATCH_STORAGE_KEY);
    assert.equal(parseStopwatch(persisted).laps.length, 2);

    storage.failing = true;
    clock = 4000;
    const shown = await store.act('LAP');
    assert.equal(store.saved, false, 'The failed write is reported');
    assert.equal(shown.laps.length, 3, 'The lap is visible in this page');
    assert.equal(storage.data.get(STOPWATCH_STORAGE_KEY), persisted, 'The stored record, with both saved laps, is byte-identical');
    assert.equal(parseStopwatch(storage.data.get(STOPWATCH_STORAGE_KEY)).laps.length, 2, 'A reload would show exactly the saved laps');
    assert.equal(createStopwatchStore({ storage, now: () => clock }).load().laps.length, 2);
    assert.equal(store.load().laps.length, 3, 'This page keeps its pending lap');

    storage.failing = false;
    clock = 5000; await store.act('LAP');
    assert.equal(store.saved, true, 'A later successful write clears the warning');
    const recovered = parseStopwatch(storage.data.get(STOPWATCH_STORAGE_KEY));
    assert.deepEqual(recovered.laps.map(lap => lap.elapsedMs), [1000, 2500, 4000, 5000], 'The pending lap is persisted together with the new one');
});

test('a write that silently does not stick is detected by reading it back', async () => {
    const storage = flakyStorage();
    const store = createStopwatchStore({ storage, now: () => 1 });
    await store.act('START');
    storage.silent = true;
    await store.act('LAP');
    assert.equal(store.saved, false);
    assert.equal(parseStopwatch(storage.data.get(STOPWATCH_STORAGE_KEY)).laps.length, 0);
});

test('a newer record written by another tab supersedes a pending unsaved state', async () => {
    const storage = flakyStorage();
    let clock = 0;
    const first = createStopwatchStore({ storage, now: () => clock });
    const second = createStopwatchStore({ storage, now: () => clock });
    await first.act('START');
    storage.failing = true;
    clock = 500; await first.act('LAP');
    clock = 600; await first.act('LAP');
    assert.equal(first.saved, false);
    storage.failing = false;
    clock = 900; await second.act('RESET');
    // The pending state has a higher revision than the reset record but was derived from an older one.
    assert.equal(first.load().status, 'ZERO', 'The other tab’s newer record wins');
    assert.equal(first.saved, true, 'Nothing is pending any more');
});
