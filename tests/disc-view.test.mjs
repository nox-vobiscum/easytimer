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
