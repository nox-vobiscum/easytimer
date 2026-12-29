import test from 'node:test';
import assert from 'node:assert/strict';
import { createTimer, transition, timeBudget } from '../src/js/timer.mjs';
import { createRecovery as createRealRecovery, validateRuntime, restoreRuntime, isExpiredQuick, isLegacyEventRecord, CLEANUP_GRACE_MS, QUICK_RETENTION_MS } from '../src/js/recovery.mjs';
import { prepareSession, transitionSession, sessionRemaining } from '../src/js/session.mjs';

const createRecovery = options => createRealRecovery({ wait: async () => {}, ...options });
const prefix = 'easyTimerRuntime.v1.';
const contextKey = 'easyTimerRuntimeContext.v1';
function memory() {
    const data = new Map();
    return { data, writes: 0, fail: false, get length() { return data.size; }, key(i) { return [...data.keys()][i]; },
        getItem(key) { if (this.fail) throw new Error('blocked'); return data.get(key) ?? null; },
        setItem(key, value) { if (this.fail) throw new Error('quota'); this.writes++; data.set(key, value); },
        removeItem(key) { if (this.fail) throw new Error('blocked'); this.writes++; data.delete(key); } };
}
function lockManager() {
    const held = new Set();
    return { query: async () => ({ held: [...held].map(name => ({ name })) }), request(name, options, callback) {
        if (held.has(name)) return Promise.resolve(callback(null));
        held.add(name);
        return Promise.resolve(callback({ name })).finally(() => held.delete(name));
    } };
}
const record = clock => ({ schemaVersion: 1, contextId: 'test-context', savedAt: 10000, mode: 'quick', clock });
const act = (clock, type, now = 10000, extra = {}) => transition(clock, { type, ...extra }, now);

for (const status of ['READY', 'RUNNING', 'PAUSED', 'FINISHED']) {
    test(`${status}: validated roundtrip and authoritative elapsed time`, () => {
        let clock = createTimer(60000);
        if (status !== 'READY') clock = act(clock, 'START', 0);
        if (status === 'PAUSED') clock = act(clock, 'PAUSE', 10000);
        if (status === 'FINISHED') clock = act(clock, 'TICK', 80000);
        else clock = act(clock, 'TICK', 10000);
        const saved = { ...record(clock), savedAt: status === 'FINISHED' ? 80000 : 10000 };
        const restored = restoreRuntime(JSON.parse(JSON.stringify(saved)), 90000);
        assert.deepEqual(restored, act(clock, 'TICK', 90000));
        assert.equal(restored.status, status === 'RUNNING' ? 'FINISHED' : status);
    });
}
test('extensions preserve original duration, paused budget, Stop and Restart semantics', () => {
    let clock = act(createTimer(60000), 'START', 0);
    clock = act(clock, 'ADJUST', 10000, { amountMs: 30000 });
    clock = act(clock, 'PAUSE');
    const restored = restoreRuntime(record(clock), 9000000);
    assert.deepEqual(timeBudget(restored), timeBudget(clock));
    assert.equal(act(restored, 'STOP').remainingMs, 60000);
    assert.equal(act(restored, 'RESTART').deadlineMs, 70000);
});

test('negative Quick budgets restore in every state and invalid signed records stay rejected', () => {
    for (const status of ['READY', 'RUNNING', 'PAUSED', 'FINISHED']) {
        let clock = createTimer(300000);
        if (status === 'READY') clock = act(clock, 'ADJUST', 10000, { amountMs: -60000 });
        else {
            clock = act(clock, 'START', 10000);
            if (status === 'PAUSED') clock = act(clock, 'PAUSE', 20000);
            clock = act(clock, 'ADJUST', 20000, { amountMs: -60000 });
            clock = act(clock, 'TICK', status === 'FINISHED' ? 300000 : 20000);
        }
        const saved = { ...record(clock), savedAt: status === 'FINISHED' ? 300000 : 20000 };
        assert.deepEqual(restoreRuntime(saved, 400000), act(clock, 'TICK', 400000));
    }
    const clock = act(act(createTimer(300000), 'START', 0), 'ADJUST', 10000, { amountMs: -60000 });
    for (const adjustmentMs of [-300000, -299001, -300001, -1.5, NaN]) {
        assert.throws(() => validateRuntime(record({ ...clock, adjustmentMs })));
    }
});

test('negative adjustments survive same-tab reload and lock-protected takeover with stable identity', async () => {
    const storage = memory(), tabs = memory(), locks = lockManager(); let now = 10000;
    const options = { storage, tabs, locks, now: () => now, uuid: () => 'negative-owner' };
    let owner = await createRecovery(options);
    let clock = act(createTimer(300000), 'START', now); owner.save(clock, 'START');
    now = 20000; clock = act(clock, 'ADJUST', now, { amountMs: -60000 }); owner.save(clock, 'ADJUST');
    owner.close(); await Promise.resolve(); now = 30000;
    owner = await createRecovery(options);
    assert.equal(owner.restored.adjustmentMs, -60000); assert.equal(owner.restored.deadlineMs, 250000);
    const peer = await createRecovery({ ...options, tabs: memory(), uuid: () => 'negative-peer' });
    await assert.rejects(peer.recover('negative-owner'), /CONTEXT_ACTIVE/);
    owner.close(); await Promise.resolve(); now = 300000;
    const recovered = await peer.recover('negative-owner');
    assert.equal(recovered.adjustmentMs, -60000); assert.equal(recovered.overtimeMs, 50000);
    peer.save(act(recovered, 'STOP', now), 'STOP'); peer.close();
    assert.equal(JSON.parse(storage.getItem(prefix + 'negative-owner')).clock.adjustmentMs, 0);
});

test('intentional READY zero and PAUSED zero survive reload and explicit lock-protected takeover', async () => {
    for (const paused of [false, true]) {
        const storage = memory(), tabs = memory(), locks = lockManager(); let now = 10000;
        const options = { storage, tabs, locks, now: () => now, uuid: () => 'zero-owner' };
        let owner = await createRecovery(options);
        let clock = createTimer(300000);
        if (paused) {
            clock = act(clock, 'START', now); owner.save(clock, 'START');
            now = 130000; clock = act(clock, 'PAUSE', now);
        }
        clock = act(clock, 'ADJUST', now, { amountMs: -3600000 }); owner.save(clock, 'ADJUST');
        assert.equal(clock.remainingMs, 0);
        assert.equal(clock.adjustmentMs, paused ? -180000 : 0);
        owner.close(); await Promise.resolve(); now += 1000000;
        owner = await createRecovery(options);
        assert.deepEqual(owner.restored, clock);
        const peer = await createRecovery({ ...options, tabs: memory(), uuid: () => 'zero-peer' });
        await assert.rejects(peer.recover('zero-owner'), /CONTEXT_ACTIVE/);
        owner.close(); await Promise.resolve(); now += 1000000;
        const recovered = await peer.recover('zero-owner');
        assert.deepEqual(recovered, clock);
        if (paused) {
            const resumed = act(recovered, 'RESUME', now);
            assert.equal(resumed.deadlineMs, now); assert.equal(resumed.overtimeMs, 0);
            peer.save(resumed, 'RESUME');
            assert.equal(restoreRuntime(JSON.parse(storage.getItem(prefix + 'zero-owner')), now + 10000).overtimeMs, 10000);
        } else assert.deepEqual(act(recovered, 'START', now), recovered);
        peer.close();
    }
});

test('clamped expiry persists only effective adjustment and actual overtime origin', () => {
    let clock = act(createTimer(300000), 'START', 10000);
    clock = act(clock, 'ADJUST', 130000, { amountMs: -300000 });
    assert.equal(clock.adjustmentMs, -180000); assert.equal(clock.deadlineMs, 130000);
    const saved = { ...record(clock), savedAt: 130000 };
    assert.equal(restoreRuntime(saved, 140000).overtimeMs, 10000);
    for (const corrupt of [
        { ...clock, adjustmentMs: -300001 },
        { ...clock, status: 'RUNNING' },
        { ...createTimer(0), status: 'PAUSED' },
        { ...clock, status: 'PAUSED', deadlineMs: null, overtimeMs: 1 },
    ]) assert.throws(() => validateRuntime({ ...saved, clock: corrupt }));
});
test('actual start metadata survives extensions, pause/resume and reload; old records stay explicitly unknown', async () => {
    const storage = memory(), tabs = memory(), locks = lockManager(); let now = 10000;
    const options = { storage, tabs, locks, now: () => now, uuid: () => 'started' };
    let runtime = await createRecovery(options);
    let clock = createTimer(60000); runtime.save(clock);
    clock = act(clock, 'START', now); runtime.save(clock, 'START');
    const saved = () => JSON.parse(storage.getItem(prefix + 'started'));
    assert.equal(saved().startedAt, 10000);
    now = 20000; clock = act(clock, 'ADJUST', now, { amountMs: 30000 }); runtime.save(clock, 'ADJUST');
    assert.equal(saved().startedAt, 10000); assert.equal(saved().clock.durationMs + saved().clock.adjustmentMs, 90000);
    clock = act(clock, 'PAUSE', now); runtime.save(clock, 'PAUSE');
    now = 40000; clock = act(clock, 'RESUME', now); runtime.save(clock, 'RESUME');
    assert.equal(saved().startedAt, 10000); assert.notEqual(saved().savedAt, saved().startedAt);
    runtime.close(); await Promise.resolve(); runtime = await createRecovery(options);
    runtime.save(runtime.restored); assert.equal(saved().startedAt, 10000);
    now = 50000; clock = act(runtime.restored, 'RESTART', now); runtime.save(clock, 'RESTART');
    assert.equal(saved().startedAt, 50000);
    runtime.save(act(clock, 'STOP', now), 'STOP'); assert.equal(saved().startedAt, null); runtime.close();
    const old = record(act(createTimer(), 'START'));
    assert.equal(Object.hasOwn(validateRuntime(old), 'startedAt'), false, 'No inferred legacy start');
    assert.throws(() => validateRuntime({ ...old, startedAt: -1 }), /INVALID_START/);
});

test('availability inspection is read-only and stale availability never grants ownership', async () => {
    const storage = memory(), locks = lockManager();
    const a = await createRecovery({ storage, locks, tabs: memory(), now: () => 10000, uuid: () => 'owner' });
    a.save(createTimer());
    const c = await createRecovery({ storage, locks, tabs: memory(), now: () => 10000, uuid: () => 'chooser' });
    assert.equal(c.candidates[0].activeElsewhere, true);
    const before = storage.writes;
    await c.refreshAvailability(); assert.equal(storage.writes, before);
    a.close(); await Promise.resolve(); await c.refreshAvailability();
    assert.equal(c.candidates[0].activeElsewhere, false);
    const newOwner = await createRecovery({ storage, locks, tabs: { ...memory(), getItem: () => 'owner' }, now: () => 10000 });
    await assert.rejects(c.recover('owner'), /CONTEXT_ACTIVE/);
    assert.equal(c.candidates[0].activeElsewhere, true); assert.equal(storage.writes, before);
    newOwner.close(); c.close();
});
test('corrupt, unsupported and inconsistent records never restore', () => {
    const valid = record(createTimer());
    for (const invalid of [null, {}, { ...valid, schemaVersion: 2 }, { ...valid, mode: 'session' },
        { ...valid, contextId: '../unsafe' }, { ...valid, extra: true },
        { ...valid, clock: { ...valid.clock, remainingMs: 1 } },
        { ...valid, clock: { ...valid.clock, policy: 'session' } },
        { ...valid, clock: { ...valid.clock, status: 'PAUSED', overtimeMs: 1000 } },
        { ...valid, clock: { ...valid.clock, status: 'FINISHED', remainingMs: 0, deadlineMs: 5000 } }]) {
        assert.throws(() => validateRuntime(invalid));
    }
    assert.throws(() => restoreRuntime(record(act(createTimer(), 'START')), 9999), /CLOCK_ANOMALY/);
});
test('same-tab reload restores; duplicated live tab ID cannot overwrite owner', async () => {
    const storage = memory(), tabs = memory(), locks = lockManager();
    let now = 10000;
    const options = { storage, tabs, locks, now: () => now, uuid: () => 'first' };
    const first = await createRecovery(options);
    first.save(act(createTimer(60000), 'START'));
    const duplicateTabs = memory(); duplicateTabs.setItem(contextKey, tabs.getItem(contextKey));
    const duplicate = await createRecovery({ ...options, tabs: duplicateTabs, uuid: () => 'duplicate' });
    assert.equal(duplicate.restored, null);
    duplicate.save(createTimer(120000));
    assert.equal(JSON.parse(storage.getItem(prefix + 'first')).clock.durationMs, 60000);
    await assert.rejects(duplicate.recover('first'), /CONTEXT_ACTIVE/);
    duplicate.close(); first.close(); await Promise.resolve();
    now = 80000;
    const reload = await createRecovery(options);
    assert.equal(reload.restored.status, 'FINISHED');
    assert.equal(reload.restored.overtimeMs, 10000);
    reload.close();
});
test('restart without association offers all candidates; explicit selection rechecks ownership', async () => {
    const storage = memory(), locks = lockManager();
    for (const id of ['one', 'two']) {
        const runtime = await createRecovery({ storage, locks, tabs: memory(), now: () => 10000, uuid: () => id });
        runtime.save(createTimer(id === 'one' ? 60000 : 120000)); runtime.close(); await Promise.resolve();
    }
    const runtime = await createRecovery({ storage, locks, tabs: memory(), now: () => 20000, uuid: () => 'new' });
    assert.equal(runtime.restored, null); assert.equal(runtime.candidates.length, 2);
    runtime.save(act(createTimer(180000), 'START', 20000));
    const restored = await runtime.recover('two');
    assert.equal(restored.status, 'READY'); assert.equal(restored.durationMs, 120000);
    assert.equal(storage.getItem(prefix + 'new'), null, 'Explicitly replaced timer cannot reappear');
    runtime.close();
});

test('explicit candidate discard removes only the validated legacy Session and preserves current Quick recovery', async () => {
    const storage = memory(), locks = lockManager();
    const legacyTabs = memory();
    const legacy = await createRecovery({ storage, locks, tabs: legacyTabs, now: () => 10000, uuid: () => 'legacy-session' });
    const session = prepareSession(sessionTemplate(), 'legacy-run');
    legacy.save(session.clock, null, session.run, 180000);
    legacy.close(); await Promise.resolve();

    const quickTabs = memory();
    const current = await createRecovery({ storage, locks, tabs: quickTabs, now: () => 10000, uuid: () => 'current-quick' });
    const quick = act(createTimer(120000), 'START', 10000);
    current.save(quick, 'START');
    const currentRaw = storage.getItem(prefix + 'current-quick');
    assert.equal(current.candidates.length, 1);
    assert.equal(current.candidates[0].mode, 'session');

    assert.equal(await current.discard('legacy-session'), true);
    assert.equal(storage.getItem(prefix + 'legacy-session'), null);
    assert.equal(storage.getItem(prefix + 'current-quick'), currentRaw);
    assert.equal(quickTabs.getItem(contextKey), 'current-quick');
    assert.equal(current.candidates.length, 0);

    const duplicateTabs = memory(); duplicateTabs.setItem(contextKey, 'current-quick');
    const duplicate = await createRecovery({ storage, locks, tabs: duplicateTabs, now: () => 10000, uuid: () => 'duplicate-quick' });
    assert.equal(duplicate.restored, null, 'Current Quick ownership remains held after candidate discard');
    duplicate.close(); current.close();
});
test('Stop, Restart and mode replacement persist immediately without old run resurrection', async () => {
    const storage = memory(), tabs = memory(), locks = lockManager();
    const options = { storage, tabs, locks, now: () => 10000, uuid: () => 'stop' };
    let runtime = await createRecovery(options);
    let clock = act(createTimer(60000), 'START'); runtime.save(clock);
    clock = act(clock, 'STOP'); runtime.save(clock); runtime.close(); await Promise.resolve();
    runtime = await createRecovery(options); assert.equal(runtime.restored.status, 'READY');
    runtime.save(act(runtime.restored, 'RESTART')); runtime.close(); await Promise.resolve();
    runtime = await createRecovery(options); assert.equal(runtime.restored.deadlineMs, 70000);
    runtime.save(null); runtime.close(); await Promise.resolve();
    runtime = await createRecovery(options); assert.equal(runtime.restored, null); runtime.close();
});
test('ticks and repeated renders cause no periodic writes', async () => {
    const storage = memory(); let now = 10000;
    const runtime = await createRecovery({ storage, tabs: memory(), locks: lockManager(), now: () => now, uuid: () => 'ticks' });
    const clock = act(createTimer(60000), 'START'); runtime.save(clock);
    const writes = storage.writes;
    for (let i = 0; i < 100; i++) { now += 100; runtime.save(act(clock, 'TICK', now)); }
    assert.equal(storage.writes, writes); runtime.close();
});
test('unavailable locks, storage and quota fail visibly without throwing into timer operation', async () => {
    for (const kind of ['locks', 'storage', 'quota']) {
        const storage = memory(); if (kind === 'storage') storage.fail = true;
        const runtime = await createRecovery({ storage, tabs: memory(), locks: kind === 'locks' ? null : lockManager(), now: () => 10000, uuid: () => kind });
        if (kind === 'quota') storage.fail = true;
        assert.equal(runtime.save(createTimer()), false); assert.ok(runtime.error);
        assert.equal(act(createTimer(), 'START').status, 'RUNNING'); runtime.close();
    }
});
test('invalid associated record is not restored; backward clock invalidates persistence', async () => {
    const storage = memory(), tabs = memory(); let now = 10000;
    tabs.setItem(contextKey, 'bad'); storage.setItem(prefix + 'bad', '{broken');
    const runtime = await createRecovery({ storage, tabs, locks: lockManager(), now: () => now });
    assert.equal(runtime.restored, null); assert.ok(runtime.error);
    const clock = act(createTimer(), 'START'); runtime.save(clock); now = 9000;
    assert.equal(runtime.save(clock), false); assert.equal(runtime.error, 'CLOCK_ANOMALY'); runtime.close();
});
test('stale recovery review does not install another context', async () => {
    const storage = memory(), locks = lockManager();
    storage.setItem(prefix + 'test-context', JSON.stringify(record(createTimer())));
    const tabs = memory();
    const runtime = await createRecovery({ storage, tabs, locks, now: () => 10000, uuid: () => 'local' });
    await assert.rejects(runtime.recover('test-context', () => false), /STALE_RECOVERY/);
    assert.equal(tabs.getItem(contextKey), 'local'); runtime.save(createTimer());
    assert.ok(storage.getItem(prefix + 'local')); runtime.close();
});

const sessionTemplate = (mode = 'manual') => ({ id: 'saved-rundown', name: 'Synthetic workshop', transitionMode: mode,
    phases: [60, 120, 60].map((durationSeconds, index) => ({ id: `phase-${index}`, title: `Phase ${index}`, durationSeconds })) });
const sessionAct = (state, type, now) => transitionSession(state.run, state.clock, { type }, now);
const sessionRecord = (state, now) => ({ schemaVersion: 1, contextId: 'session-context', savedAt: now,
    mode: 'session', run: state.run, clock: state.clock, quickDurationMs: 90000, startedAt: null });

for (const mode of ['quick', 'session']) test(`a duplicated tab keeps announcing the ${mode} owner without taking it over`, async () => {
    const storage = memory(), locks = lockManager(), ownerTabs = memory(), tabs = memory();
    const owner = await createRecovery({ storage, locks, tabs: ownerTabs, now: () => 10000, uuid: () => 'live-owner' });
    const running = mode === 'session' ? sessionAct(prepareSession(sessionTemplate(), 'live-run'), 'START', 10000) : { clock: act(createTimer(60000), 'START') };
    owner.save(running.clock, 'START', running.run);
    const original = storage.getItem(prefix + 'live-owner');
    tabs.setItem(contextKey, ownerTabs.getItem(contextKey));
    const options = { storage, locks, tabs, now: () => 10000, uuid: () => 'copied-tab' };
    let copied = await createRecovery(options);
    assert.equal(copied.duplicate, true); assert.equal(copied.restored, null); assert.equal(copied.error, null);
    assert.equal(copied.candidates.length, 1); assert.equal(copied.candidates[0].activeElsewhere, true);
    copied.save(createTimer()); copied.close(); await Promise.resolve();
    // The reload belongs to the copy's own context now and still announces the owner.
    copied = await createRecovery(options);
    assert.equal(copied.duplicate, false); assert.equal(copied.restored.status, 'READY');
    assert.equal(copied.candidates.length, 1);
    await assert.rejects(copied.recover('live-owner'), /CONTEXT_ACTIVE/);
    await assert.rejects(copied.discard('live-owner'), /CONTEXT_ACTIVE/);
    assert.equal(storage.getItem(prefix + 'live-owner'), original);
    copied.close(); owner.close();
});

test('refresh follows changes, closing and removal of other tabs without touching the own record', async () => {
    const storage = memory(), locks = lockManager(), tabs = memory();
    const owner = await createRecovery({ storage, locks, tabs: memory(), now: () => 10000, uuid: () => 'changing-owner' });
    const viewer = await createRecovery({ storage, locks, tabs, now: () => 10000, uuid: () => 'viewer' });
    viewer.save(createTimer()); const own = storage.getItem(prefix + 'viewer');
    assert.equal(viewer.candidates.length, 0);
    owner.save(createTimer(120000)); await viewer.refresh();
    assert.equal(viewer.candidates[0].clock.durationMs, 120000); assert.equal(viewer.candidates[0].activeElsewhere, true);
    owner.close(); await Promise.resolve(); await viewer.refresh();
    assert.equal(viewer.candidates[0].activeElsewhere, false);
    const writes = storage.writes; await viewer.refresh(); assert.equal(storage.writes, writes, 'Refreshing only reads');
    storage.data.delete(prefix + 'changing-owner'); await viewer.refresh();
    assert.equal(viewer.candidates.length, 0); assert.equal(storage.getItem(prefix + 'viewer'), own);
    viewer.close();
});

test('records written before the Home markers stay readable, including an unanswered recovery decision', async () => {
    const storage = memory(), tabs = memory(); tabs.setItem(contextKey, 'test-context');
    const old = { ...record(createTimer()), recoveryPending: true };
    storage.setItem(prefix + 'test-context', JSON.stringify(old));
    const runtime = await createRecovery({ storage, tabs, locks: lockManager(), now: () => 10000, uuid: () => 'unused' });
    assert.equal(runtime.error, null); assert.equal(runtime.restored.status, 'READY');
    runtime.save(createTimer());
    assert.equal(Object.hasOwn(JSON.parse(storage.getItem(prefix + 'test-context')), 'recoveryPending'), false);
    runtime.close();
    assert.throws(() => validateRuntime({ ...old, recoveryPending: 'true' }), /INVALID_RECOVERY_DECISION/);
});

const oldEvent = () => sessionRecord(sessionAct(prepareSession(sessionTemplate(), 'old-run'), 'START', 10000), 10000);
const foreign = (contextId, clock, savedAt) => ({ schemaVersion: 1, contextId, savedAt, mode: 'quick', clock });
test('the 72-hour rule counts from expiry for countdowns, from the last use otherwise, and never covers Events', () => {
    const running = act(createTimer(3600000), 'START', 10000);
    const expiry = 10000 + 3600000;
    assert.equal(isExpiredQuick(foreign('a', running, 10000), expiry + QUICK_RETENTION_MS), false);
    assert.equal(isExpiredQuick(foreign('a', running, 10000), expiry + QUICK_RETENTION_MS + 1), true);
    const paused = act(running, 'PAUSE', 20000);
    assert.equal(isExpiredQuick(foreign('a', paused, 20000), 20000 + QUICK_RETENTION_MS), false);
    assert.equal(isExpiredQuick(foreign('a', paused, 20000), 20000 + QUICK_RETENTION_MS + 1), true);
    const event = oldEvent();
    assert.equal(isExpiredQuick(event, 10000 + 100 * QUICK_RETENTION_MS), false);
});

test('cleanup removes only expired Quick Timers that no open tab owns', async () => {
    const storage = memory(), locks = lockManager(); let now = 10000;
    const live = await createRecovery({ storage, locks, tabs: memory(), now: () => now, uuid: () => 'live-old' });
    live.save(act(act(createTimer(60000), 'START'), 'PAUSE'), 'PAUSE');
    storage.setItem(prefix + 'closed-old', JSON.stringify(foreign('closed-old', act(act(createTimer(60000), 'START'), 'PAUSE'), 10000)));
    const event = { ...oldEvent(), contextId: 'event-old' };
    storage.setItem(prefix + 'event-old', JSON.stringify(event));
    storage.setItem(prefix + 'damaged', '{');
    now += QUICK_RETENTION_MS;
    storage.setItem(prefix + 'closed-new', JSON.stringify(foreign('closed-new', act(act(createTimer(60000), 'START', now), 'PAUSE', now), now)));
    const viewer = await createRecovery({ storage, locks, tabs: memory(), now: () => now, uuid: () => 'viewer' });
    assert.ok(storage.getItem(prefix + 'closed-old'), 'Exactly 72 hours is still kept');
    now += 1; await viewer.refresh();
    assert.ok(storage.getItem(prefix + 'closed-old'), 'The grace period starts with the first sighting');
    assert.equal(viewer.cleanupPending, true);
    assert.equal(viewer.candidates.some(item => item.contextId === 'closed-old'), false, 'An expired timer is no longer offered');
    now += CLEANUP_GRACE_MS - 1; await viewer.refresh(); assert.ok(storage.getItem(prefix + 'closed-old'));
    now += 1; await viewer.refresh();
    assert.equal(storage.getItem(prefix + 'closed-old'), null); assert.equal(viewer.cleanupPending, false);
    for (const kept of ['live-old', 'event-old', 'damaged', 'closed-new']) assert.ok(storage.getItem(prefix + kept), kept);
    assert.deepEqual(viewer.candidates.map(item => item.contextId).sort(), ['closed-new', 'event-old', 'live-old']);
    live.close(); await Promise.resolve();
    now += CLEANUP_GRACE_MS * 100; await viewer.refresh(); now += CLEANUP_GRACE_MS; await viewer.refresh();
    assert.ok(storage.getItem(prefix + 'live-old'), 'Being seen open counts as use');
    now += QUICK_RETENTION_MS; await viewer.refresh(); now += CLEANUP_GRACE_MS; await viewer.refresh();
    assert.equal(storage.getItem(prefix + 'live-old'), null, 'An owner that ended without a note releases the expired record');
    viewer.close();
});

test('cleanup re-reads a record under its lock and keeps one that changed meanwhile', async () => {
    const storage = memory(), locks = lockManager(); let now = 10000;
    const key = prefix + 'reused';
    storage.setItem(key, JSON.stringify(foreign('reused', act(act(createTimer(60000), 'START'), 'PAUSE'), 10000)));
    const viewer = await createRecovery({ storage, locks, tabs: memory(), now: () => now, uuid: () => 'viewer' });
    now += QUICK_RETENTION_MS + 1; await viewer.refresh(); now += CLEANUP_GRACE_MS;
    let raced = false;
    const request = locks.request;
    locks.request = (name, options, callback) => {
        if (name === key) raced = true;
        if (name === key) storage.setItem(key, JSON.stringify(foreign('reused', act(act(createTimer(90000), 'START', now), 'PAUSE', now), now)));
        return request.call(locks, name, options, callback);
    };
    await viewer.refresh();
    assert.equal(raced, true);
    assert.equal(JSON.parse(storage.getItem(key)).clock.durationMs, 90000);
    assert.equal(viewer.candidates.length, 1);
    viewer.close();
});

test('a long pause survives the reload of its tab while another tab cleans up', async () => {
    // The time since the other tab last looked must not matter.
    for (const noted of [true, false]) for (const gap of [0, CLEANUP_GRACE_MS - 1, CLEANUP_GRACE_MS, 300000]) {
        const storage = memory(), locks = lockManager(), tabs = memory(); let now = 10000;
        const options = { storage, locks, tabs, now: () => now, uuid: () => 'reloading' };
        let owner = await createRecovery(options);
        const pause = act(act(createTimer(60000), 'START'), 'PAUSE');
        owner.save(pause, 'PAUSE');
        now += QUICK_RETENTION_MS + 3600000;
        const viewer = await createRecovery({ storage, locks, tabs: memory(), now: () => now, uuid: () => 'viewer' });
        now += CLEANUP_GRACE_MS * 2; await viewer.refresh();
        assert.equal(viewer.candidates[0]?.contextId, 'reloading', 'A timer in an open tab stays announced');
        now += gap;
        // The old document releases its lock; the new one has not claimed it yet.
        if (noted) owner.touch();
        owner.close(); await Promise.resolve(); await viewer.refresh();
        const other = await createRecovery({ storage, locks, tabs: memory(), now: () => now, uuid: () => 'other' });
        // With the note even a very slow reload is safe; without it the grace period still covers a normal one.
        now += noted ? CLEANUP_GRACE_MS * 60 : CLEANUP_GRACE_MS - 1;
        await viewer.refresh(); await other.refresh();
        assert.ok(storage.getItem(prefix + 'reloading'), `noted: ${noted}, gap: ${gap}`);
        owner = await createRecovery(options);
        assert.deepEqual(owner.restored, pause);
        for (const runtime of [owner, viewer, other]) runtime.close();
    }
});

test('noting an open tab changes neither the timer nor records it does not own', async () => {
    const storage = memory(), tabs = memory(); let now = 10000;
    const runtime = await createRecovery({ storage, tabs, locks: lockManager(), now: () => now, uuid: () => 'open' });
    runtime.touch(); assert.equal(storage.length, 0, 'Without a stored timer nothing is written');
    runtime.save(createTimer(60000));
    let clock = act(createTimer(60000), 'START', now); runtime.save(clock, 'START');
    now += 90000; runtime.touch();
    let saved = JSON.parse(storage.getItem(prefix + 'open'));
    assert.equal(saved.savedAt, now); assert.equal(saved.startedAt, 10000); assert.deepEqual(saved.clock, act(clock, 'TICK', now));
    now -= 1000; const raw = storage.getItem(prefix + 'open'); runtime.touch();
    assert.equal(storage.getItem(prefix + 'open'), raw, 'A clock set back never rewrites the record');
    now += 1000; runtime.save(null); runtime.touch(); assert.equal(storage.getItem(prefix + 'open'), null, 'An ended timer does not return');
    runtime.close();
});

test('discard removes only the confirmed state; a timer used meanwhile stays', async () => {
    const storage = memory(), locks = lockManager(); let now = 10000;
    storage.setItem(prefix + 'shared', JSON.stringify(foreign('shared', act(act(createTimer(60000), 'START'), 'PAUSE'), 10000)));
    const viewer = await createRecovery({ storage, locks, tabs: memory(), now: () => now, uuid: () => 'viewer' });
    const [shown] = viewer.candidates;
    now += 5000;
    const user = await createRecovery({ storage, locks, tabs: memory(), now: () => now, uuid: () => 'user' });
    const extended = act(await user.recover('shared'), 'ADJUST', now, { amountMs: 30000 });
    user.save(extended, 'ADJUST'); user.close(); await Promise.resolve();
    await assert.rejects(viewer.discard('shared'), /RECORD_CHANGED/);
    await viewer.refresh();
    await assert.rejects(viewer.discard('shared', shown), /RECORD_CHANGED/, 'A refreshed list does not renew an old confirmation');
    assert.equal(JSON.parse(storage.getItem(prefix + 'shared')).clock.adjustmentMs, 30000);
    assert.equal(await viewer.discard('shared', viewer.candidates[0]), true);
    assert.equal(storage.getItem(prefix + 'shared'), null);
    viewer.close();
});

test('a reload claims its timer although the lock is released slightly late', async () => {
    const storage = memory(), locks = lockManager(), tabs = memory();
    const options = { storage, locks, tabs, now: () => 10000, uuid: () => 'late' };
    const owner = await createRecovery(options); owner.save(act(createTimer(60000), 'START'), 'START');
    let waits = 0;
    const reloaded = await createRecovery({ ...options, wait: async () => { if (++waits === 2) { owner.close(); await Promise.resolve(); } } });
    assert.equal(reloaded.duplicate, false); assert.equal(reloaded.restored.status, 'RUNNING');
    reloaded.close();
});

test('unreadable records are reported apart from usable ones and removed only on request', async () => {
    const storage = memory(), locks = lockManager();
    storage.setItem(prefix + 'damaged', '{');
    storage.setItem(prefix + 'good', JSON.stringify(foreign('good', act(createTimer(60000), 'START'), 10000)));
    const future = act(createTimer(60000), 'START', 90000);
    storage.setItem(prefix + 'future', JSON.stringify(foreign('future', future, 90000)));
    const viewer = await createRecovery({ storage, locks, tabs: memory(), now: () => 10000, uuid: () => 'viewer' });
    assert.equal(viewer.error, null); assert.deepEqual(viewer.unreadable, ['damaged']); assert.equal(viewer.clockAnomaly, true);
    assert.deepEqual(viewer.candidates.map(item => item.contextId), ['good']);
    await viewer.discardUnreadable();
    assert.deepEqual(viewer.unreadable, []); assert.equal(storage.getItem(prefix + 'damaged'), null);
    assert.ok(storage.getItem(prefix + 'future'), 'A clock change never deletes a timer'); assert.ok(storage.getItem(prefix + 'good'));
    viewer.close();
});

test('only valid Event records of the old format are recognised as legacy', () => {
    const event = oldEvent();
    assert.equal(isLegacyEventRecord(JSON.stringify(event)), true);
    for (const raw of [null, '{', JSON.stringify(record(createTimer()))]) assert.equal(isLegacyEventRecord(raw), false);
});

for (const mode of ['manual', 'automatic']) for (const status of ['READY', 'RUNNING', 'PAUSED']) {
    test(`Session ${mode} ${status} restores the original run/snapshot with one authoritative clock`, () => {
        const source = sessionTemplate(mode);
        let state = prepareSession(source, 'stable-run');
        if (status !== 'READY') state = sessionAct(state, 'START', 0);
        state = sessionAct(state, status === 'PAUSED' ? 'PAUSE' : 'TICK', 10000);
        const saved = JSON.parse(JSON.stringify(sessionRecord(state, 10000)));
        source.name = 'Changed saved definition'; source.phases[0].durationSeconds = 600;
        const at = status === 'PAUSED' ? 9000000 : 20000;
        const restored = restoreRuntime(saved, at);
        assert.deepEqual(restored, { ...sessionAct(state, 'TICK', at), quickDurationMs: 90000 });
        assert.equal(restored.run.runId, 'stable-run'); assert.equal(restored.run.name, 'Synthetic workshop');
        assert.equal(restored.clock.status, status); assert.equal(restored.run.phases[0].durationSeconds, 60);
        assert.equal(sessionRemaining(restored.run, restored.clock), sessionRemaining(state.run, sessionAct(state, 'TICK', at).clock));
        assert.equal(restored.run === state.run, false, 'Restoration does not alias the input snapshot');
    });
}

test('manual absence retains current-phase overtime; Next settles it and restores a full READY phase', () => {
    const running = sessionAct(prepareSession(sessionTemplate(), 'manual-overtime'), 'START', 0);
    const checkpoint = sessionAct(running, 'TICK', 10000);
    let restored = restoreRuntime(sessionRecord(checkpoint, 10000), 180000);
    assert.equal(restored.run.currentIndex, 0); assert.equal(restored.clock.overtimeMs, 120000);
    assert.equal(sessionRemaining(restored.run, restored.clock), 180000);
    restored = sessionAct(restored, 'NEXT', 180000);
    restored = restoreRuntime(sessionRecord(restored, 180000), 3600000);
    assert.equal(restored.clock.status, 'READY'); assert.equal(restored.clock.remainingMs, 120000);
    assert.deepEqual(restored.run.phaseOvertime, { 'phase-0': 120000 });
});

test('automatic recovery catches up at exact scheduled boundaries without callback drift', () => {
    const running = sessionAct(prepareSession(sessionTemplate('automatic'), 'automatic-run'), 'START', 0);
    const saved = sessionRecord(sessionAct(running, 'TICK', 10000), 10000);
    for (const now of [60000, 180000, 240000, 3600000]) {
        const restored = restoreRuntime(saved, now);
        let timely = running;
        for (const boundary of [60000, 180000, 240000].filter(time => time <= now)) timely = sessionAct(timely, 'TICK', boundary);
        timely = sessionAct(timely, 'TICK', now);
        assert.deepEqual(restored, { ...timely, quickDurationMs: 90000 });
        assert.deepEqual(restoreRuntime(sessionRecord(restored, now), now), restored, 'Repeated restoration is idempotent');
    }
    const complete = restoreRuntime(saved, 3600000);
    assert.equal(complete.clock.deadlineMs, 240000); assert.equal(complete.clock.overtimeMs, 3360000);
    assert.equal(complete.run.stage, 'COMPLETED'); assert.equal(sessionRemaining(complete.run, complete.clock), 0);
});

test('paused phase overtime and final paused/stopped overtime remain frozen across long interruptions', () => {
    let state = sessionAct(prepareSession(sessionTemplate(), 'frozen-run'), 'START', 0);
    state = sessionAct(state, 'PAUSE', 75000);
    let restored = restoreRuntime(sessionRecord(state, 75000), 3600000);
    assert.equal(restored.clock.status, 'OVERTIME_PAUSED'); assert.equal(restored.clock.overtimeMs, 15000);
    restored = sessionAct(restored, 'RESUME', 3600000);
    restored = sessionAct(restored, 'NEXT', 3605000);
    assert.equal(restored.run.phaseOvertime['phase-0'], 20000);
    restored = sessionAct(restored, 'NEXT', 3605000);
    restored = sessionAct(restored, 'COMPLETE', 3606000);
    assert.equal(restored.clock.deadlineMs, 3606000, 'Early manual completion starts overtime at the explicit completion');
    restored = sessionAct(restored, 'PAUSE', 3616000);
    restored = restoreRuntime(sessionRecord(restored, 3616000), 9000000);
    assert.equal(restored.clock.status, 'OVERTIME_PAUSED'); assert.equal(restored.clock.overtimeMs, 10000);
    restored = sessionAct(restored, 'RESUME', 9000000);
    restored = sessionAct(restored, 'STOP_OVERTIME', 9005000);
    restored = restoreRuntime(sessionRecord(restored, 9005000), 999999999);
    assert.equal(restored.clock.status, 'OVERTIME_STOPPED'); assert.equal(restored.clock.overtimeMs, 15000);
    for (const type of ['TICK', 'PRIMARY', 'START', 'RESUME']) assert.deepEqual(sessionAct(restored, type, 1000000000), { run: restored.run, clock: restored.clock });
});

test('Session Stop, replacement and mode invalidation cannot resurrect an old run', async () => {
    const storage = memory(), tabs = memory(), locks = lockManager(); let now = 10000;
    const options = { storage, tabs, locks, now: () => now, uuid: () => 'session-persist' };
    let runtime = await createRecovery(options);
    let state = prepareSession(sessionTemplate(), 'first-run'); runtime.save(state.clock, null, state.run, 90000);
    state = sessionAct(state, 'START', now); runtime.save(state.clock, 'START', state.run, 90000);
    const original = JSON.parse(storage.getItem(prefix + 'session-persist'));
    assert.equal(original.startedAt, 10000);
    const writes = storage.writes;
    for (let i = 0; i < 100; i++) { now += 100; const ticked = sessionAct(state, 'TICK', now); runtime.save(ticked.clock, 'TICK', ticked.run, 90000); }
    assert.equal(storage.writes, writes, 'Session countdown ticks do not write periodically');
    runtime.close(); await Promise.resolve(); runtime = await createRecovery(options);
    assert.equal(runtime.restored.run.runId, 'first-run'); assert.equal(runtime.restored.quickDurationMs, 90000);
    state = sessionAct(runtime.restored, 'NEXT', now); runtime.save(state.clock, 'NEXT', state.run, 90000);
    assert.equal(JSON.parse(storage.getItem(prefix + 'session-persist')).startedAt, 10000, 'Later READY phases retain workshop start identity');
    state = sessionAct(state, 'PRIMARY', now); runtime.save(state.clock, 'PRIMARY', state.run, 90000);
    assert.equal(JSON.parse(storage.getItem(prefix + 'session-persist')).startedAt, 10000);
    state = sessionAct(state, 'STOP_WORKSHOP', now); runtime.save(state.clock, 'STOP_WORKSHOP', state.run, 90000);
    runtime.close(); await Promise.resolve(); runtime = await createRecovery(options);
    assert.equal(runtime.restored.clock.status, 'READY'); assert.equal(runtime.restored.run.currentIndex, 0);
    assert.deepEqual(runtime.restored.run.phaseOvertime, {});
    state = prepareSession(sessionTemplate('automatic'), 'replacement-run'); runtime.save(state.clock, null, state.run, 90000);
    runtime.close(); await Promise.resolve(); runtime = await createRecovery(options);
    assert.equal(runtime.restored.run.runId, 'replacement-run'); assert.equal(runtime.restored.clock.status, 'READY');
    runtime.save(null); runtime.close(); await Promise.resolve(); runtime = await createRecovery(options);
    assert.equal(runtime.restored, null); runtime.close();
});

test('invalid or uncertain Session states are blocked before execution', () => {
    const valid = sessionRecord(prepareSession(sessionTemplate(), 'validated-run'), 10000);
    for (const mutate of [
        r => { r.run.currentIndex = 99; }, r => { r.run.stage = 'COMPLETED'; },
        r => { r.run.runId = ''; }, r => { r.run.phases[0].title = ' Leading whitespace'; },
        r => { r.run.phaseOvertime = { unknown: 5 }; }, r => { r.clock.durationMs = 120000; r.clock.remainingMs = 120000; },
        r => { r.clock.policy = 'quick'; }, r => { r.clock.adjustmentMs = 1000; },
        r => { r.clock.status = 'OVERTIME_STOPPED'; r.clock.remainingMs = 0; },
        r => { r.quickDurationMs = -1; }, r => { delete r.run; },
    ]) { const invalid = structuredClone(valid); mutate(invalid); assert.throws(() => restoreRuntime(invalid, 10000)); }
    let auto = sessionAct(prepareSession(sessionTemplate('automatic'), 'auto-invalid'), 'START', 0);
    assert.throws(() => validateRuntime(sessionRecord({ run: auto.run, clock: act(auto.clock, 'TICK', 60000) }, 60000)), /UNRECONCILED_SESSION/);
    auto = sessionAct(auto, 'TICK', 60000); auto.run.phaseOvertime['phase-0'] = 1;
    assert.throws(() => validateRuntime(sessionRecord(auto, 60000)), /INVALID_STATISTICS/);
    const impossible = sessionAct(prepareSession(sessionTemplate('automatic'), 'impossible'), 'START', 0);
    impossible.clock = { ...impossible.clock, status: 'OVERTIME_PAUSED', deadlineMs: null, remainingMs: 0, overtimeMs: 5000 };
    assert.throws(() => validateRuntime(sessionRecord(impossible, 65000)), /INVALID_SESSION_CLOCK/);
    let progressed = prepareSession(sessionTemplate(), 'invalid-stat-keys');
    progressed = sessionAct(sessionAct(progressed, 'NEXT', 10000), 'NEXT', 10000);
    progressed.run.phaseOvertime = { 'phase-0,phase-1': 0 };
    assert.throws(() => validateRuntime(sessionRecord(progressed, 10000)), /INVALID_STATISTICS/, 'Joined IDs must not masquerade as separate phase keys');
});

test('two Session contexts stay independent; explicit recovery respects live ownership and retains run identity', async () => {
    const storage = memory(), locks = lockManager();
    const tabs = memory(); const options = { storage, tabs, locks, now: () => 10000, uuid: () => 'session-owner' };
    const a = await createRecovery(options);
    const state = prepareSession(sessionTemplate(), 'owned-run'); a.save(state.clock, null, state.run);
    const duplicateTabs = memory(); duplicateTabs.setItem(contextKey, tabs.getItem(contextKey));
    const b = await createRecovery({ ...options, tabs: duplicateTabs, uuid: () => 'session-duplicate' });
    const other = prepareSession(sessionTemplate('automatic'), 'other-run'); b.save(other.clock, null, other.run);
    assert.equal(JSON.parse(storage.getItem(prefix + 'session-owner')).run.runId, 'owned-run');
    await assert.rejects(b.recover('session-owner'), /CONTEXT_ACTIVE/);
    a.close(); await Promise.resolve();
    const recovered = await b.recover('session-owner');
    assert.equal(recovered.run.runId, 'owned-run'); assert.equal(recovered.clock.status, 'READY');
    assert.equal(storage.getItem(prefix + 'session-duplicate'), null); b.close();
});

test('corrupt Session storage never reconstructs a partial or guessed run', async () => {
    const storage = memory(), tabs = memory();
    const damaged = sessionRecord(prepareSession(sessionTemplate(), 'damaged-run'), 10000);
    damaged.run.currentIndex = 999; tabs.setItem(contextKey, 'session-context');
    const raw = JSON.stringify(damaged); storage.setItem(prefix + 'session-context', raw);
    const runtime = await createRecovery({ storage, tabs, locks: lockManager(), now: () => 20000 });
    assert.equal(runtime.restored, null); assert.ok(runtime.error);
    assert.equal(storage.getItem(prefix + 'session-context'), raw, 'Inspection itself leaves invalid contents untouched');
    runtime.close();
});

test('Session storage/quota failure remains visible and never partially commits a new phase', async () => {
    const storage = memory(); const tabs = memory();
    const runtime = await createRecovery({ storage, tabs, locks: lockManager(), now: () => 10000, uuid: () => 'quota-session' });
    const first = prepareSession(sessionTemplate(), 'quota-run'); runtime.save(first.clock, null, first.run);
    const raw = storage.getItem(prefix + 'quota-session'); storage.fail = true;
    const next = sessionAct(first, 'NEXT', 10000);
    assert.equal(runtime.save(next.clock, 'NEXT', next.run), false); assert.equal(runtime.error, 'STORAGE_UNAVAILABLE');
    assert.equal(storage.data.get(prefix + 'quota-session'), raw);
    assert.equal(tabs.getItem(contextKey), null, 'A known failed write does not retain an automatic tab association');
    assert.equal(next.clock.status, 'READY', 'Live Session engine remains usable without durable storage'); runtime.close();
});

test('100-hour phases and a 1000-hour workshop recover without applying Quick limits', () => {
    const template = { id: 'long-workshop', name: 'Long workshop', transitionMode: 'automatic',
        phases: Array.from({ length: 10 }, (_, i) => ({ id: `long-${i}`, title: `Long phase ${i}`, durationSeconds: 360000 })) };
    const state = sessionAct(prepareSession(template, 'long-run'), 'START', 0);
    const complete = restoreRuntime(sessionRecord(state, 0), 3600000000 + 300000);
    assert.equal(complete.run.stage, 'COMPLETED'); assert.equal(complete.clock.deadlineMs, 3600000000);
    assert.equal(complete.clock.overtimeMs, 300000); assert.equal(sessionRemaining(complete.run, complete.clock), 0);
});

test('recovery does not add unsupported Session restart or duration-adjustment actions', () => {
    const state = prepareSession(sessionTemplate(), 'supported-actions');
    const original = structuredClone(state);
    for (const type of ['RESTART', 'RESTART_WORKSHOP', 'ADJUST']) assert.throws(() => sessionAct(state, type, 10000), /Unknown session action/);
    assert.deepEqual(state, original);
});
