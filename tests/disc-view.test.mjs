import test from 'node:test';
import assert from 'node:assert/strict';
import { discState, sectorPath } from '../src/js/disc-view.mjs';
import { createTimer, timeBudget, transition } from '../src/js/timer.mjs';

const act = (state, type, now, extra = {}) => transition(state, { type, ...extra }, now);
const disc = (state, options) => discState(state, timeBudget(state).totalMs, options);

test('the full circle is the whole timebox, whatever its length', () => {
    for (const duration of [60000, 300000, 7200000]) {
        const ready = createTimer(duration);
        assert.deepEqual(disc(ready), { overtime: false, paused: false, share: 1 });
        assert.equal(disc(act(act(ready, 'START', 0), 'TICK', duration / 4)).share, .75);
    }
});

test('overtime grows from zero to a full circle and stays there', () => {
    const running = act(createTimer(60000), 'START', 0);
    assert.deepEqual(disc(act(running, 'TICK', 60000)), { overtime: true, paused: false, share: 0 });
    assert.equal(disc(act(running, 'TICK', 90000)).share, .5);
    assert.equal(disc(act(running, 'TICK', 600000)).share, 1);
});

test('pause freezes the disc and an empty timebox stays empty', () => {
    const paused = act(act(createTimer(60000), 'START', 0), 'PAUSE', 15000);
    assert.deepEqual(disc(paused), { overtime: false, paused: true, share: .75 });
    assert.equal(disc(createTimer(0)).share, 0);
    assert.equal(discState({ status: 'FINISHED', remainingMs: 0, overtimeMs: 5000 }, 0).share, 0);
});

test('whole seconds follow the rounding of the readout and never change the clock', () => {
    const clock = { status: 'RUNNING', remainingMs: 29100, overtimeMs: 0 };
    const before = structuredClone(clock);
    assert.equal(discState(clock, 60000, { wholeSeconds: true }).share, .5);
    assert.equal(discState({ status: 'FINISHED', remainingMs: 0, overtimeMs: 30900 }, 60000, { wholeSeconds: true }).share, .5);
    assert.deepEqual(clock, before);
});

test('sector paths cover nothing, a part and the full circle', () => {
    assert.equal(sectorPath(0, 0, 80), '');
    assert.match(sectorPath(90, 360, 80), /^M100 100L180\.00 100\.00A80 80 0 1 1 100\.00 20\.00Z$/);
    assert.match(sectorPath(270, 360, 80), /A80 80 0 0 1/);
    assert.match(sectorPath(0, 360, 80), /^M100 20A80 80 0 1 1 99\.99 20Z$/);
});

// Hour scale: one turn is always 60 minutes.
const H = 3600000;
const hours = (remainingMs, totalMs, extra = {}) => discState({ status: 'RUNNING', remainingMs, overtimeMs: 0, ...extra }, totalMs, { hourScale: true });

test('on the hour scale the disc shows real minutes, also for short times', () => {
    assert.deepEqual(hours(H / 4, H / 4), { overtime: false, paused: false, share: .25, rings: [], surplus: null });
    assert.deepEqual(hours(H, H), { overtime: false, paused: false, share: 1, rings: [], surplus: null });
});

test('every further hour is a ring; the outermost one runs and disappears on the hour', () => {
    const shape = ms => { const { share, rings, surplus } = hours(ms, 3 * H); return { share, rings, surplus }; };
    assert.deepEqual(shape(1.5 * H), { share: 1, rings: [.5], surplus: null });
    assert.equal(shape(H + 1).rings.length, 1);
    assert.deepEqual(shape(H), { share: 1, rings: [], surplus: null });
    assert.deepEqual(shape(2 * H), { share: 1, rings: [1], surplus: null });
    assert.equal(shape(2 * H + 1).rings.length, 2);
    assert.deepEqual(shape(3 * H), { share: 1, rings: [1, 1], surplus: null });
});

test('the surplus ring counts everything beyond three hours on its own scale', () => {
    assert.deepEqual(hours(24 * H, 24 * H), { overtime: false, paused: false, share: 1, rings: [1, 1], surplus: { share: 1 } });
    assert.deepEqual(hours(13.5 * H, 24 * H).surplus, { share: .5 });
    const last = hours(3 * H + 1000, 24 * H);
    assert.deepEqual(last.rings, [1, 1]);
    assert.ok(last.surplus.share > 0 && last.surplus.share < .0001);
    assert.equal(hours(3 * H, 24 * H).surplus, null);
    assert.equal(hours(4 * H, 4 * H).surplus.share, 1);
});

test('overtime on the hour scale grows in real minutes and has no rings', () => {
    const late = overtimeMs => hours(0, 2 * H, { status: 'FINISHED', overtimeMs });
    assert.deepEqual(late(H / 4), { overtime: true, paused: false, share: .25, rings: [], surplus: null });
    assert.equal(late(5 * H).share, 1);
    assert.deepEqual(discState({ status: 'READY', remainingMs: 0, overtimeMs: 0 }, 0, { hourScale: true }), { overtime: false, paused: false, share: 0, rings: [], surplus: null });
});

test('added time brings a ring back, and the scale never changes the clock', () => {
    const running = act(act(createTimer(1.5 * H), 'START', 0), 'TICK', .75 * H);
    const before = structuredClone(running);
    assert.deepEqual(disc(running, { hourScale: true }).rings, []);
    assert.deepEqual(running, before);
    const extended = act(running, 'ADJUST', .75 * H, { amountMs: .5 * H });
    assert.deepEqual(disc(extended, { hourScale: true }).rings, [.25]);
    assert.equal(disc(extended).rings, undefined, 'The default scale has no rings');
});
