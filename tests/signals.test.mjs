import test from 'node:test';
import assert from 'node:assert/strict';
import { createTimer, transition } from '../src/js/timer.mjs';
import { transitionSession } from '../src/js/session.mjs';
import { expirySignal, parseSignalPreferences, signalSummary, signalWanted } from '../src/js/signals.mjs';
import { audienceTimer } from '../src/js/audience-view.mjs';

const session = (transitionMode, currentIndex = 0) => {
    const phases = ['a', 'b'].map(id => ({ id, title: id, durationSeconds: 60, notes: 'private' }));
    const run = { runId: 'r', name: 'Event', phases, transitionMode, currentIndex, stage: 'PHASE', phaseOvertime: {} };
    return { run, clock: transition(createTimer(60000, 'session'), { type: 'START' }, 0) };
};
const later = (state, now, type = 'TICK') => transitionSession(state.run, state.clock, { type }, now);

test('a time that runs out by itself gives exactly one signal of the right kind', () => {
    const quick = { run: null, clock: transition(createTimer(60000), { type: 'START' }, 0) };
    const at = now => ({ run: null, clock: transition(quick.clock, { type: 'TICK' }, now) });
    assert.equal(expirySignal(quick, at(59999)), null);
    assert.equal(expirySignal(quick, at(60100)), 'quick');
    assert.equal(expirySignal(at(60100), at(60200)), null, 'only once');
    assert.equal(expirySignal(session('automatic'), later(session('automatic'), 60100)), 'phase-next');
    assert.equal(expirySignal(session('manual'), later(session('manual'), 60100)), 'phase');
    assert.equal(expirySignal(session('manual', 1), later(session('manual', 1), 60100)), 'event', 'the last phase counts as the end of the event');
    assert.equal(expirySignal(session('automatic', 1), later(session('automatic', 1), 60100)), 'event');
});

test('missed signals are not repeated later, and paused or ready timers give none', () => {
    const quick = { run: null, clock: transition(createTimer(60000), { type: 'START' }, 0) };
    assert.equal(expirySignal(quick, { run: null, clock: transition(quick.clock, { type: 'TICK' }, 70000) }), null);
    assert.equal(expirySignal(session('automatic'), later(session('automatic'), 65000)), null);
    const paused = { run: null, clock: transition(quick.clock, { type: 'PAUSE' }, 1000) };
    assert.equal(expirySignal(paused, { run: null, clock: transition(paused.clock, { type: 'TICK' }, 60100) }), null);
    assert.equal(expirySignal({ run: null, clock: null }, quick), null);
});

test('both signals are off by default and damaged preferences fall back', () => {
    const defaults = { visual: false, audio: false, sound: 'bowl', volume: 60, quick: true, phase: true, event: true };
    for (const raw of [null, '', '{', '[]', 'null', '3', '{"visual":"yes","sound":"x","volume":7}']) assert.deepEqual(parseSignalPreferences(raw), defaults, String(raw));
    const chosen = { ...defaults, visual: true, audio: true, sound: 'wood', volume: 30, phase: false };
    assert.deepEqual(parseSignalPreferences(JSON.stringify(chosen)), chosen);
    assert.equal(signalWanted(chosen, 'phase-next'), false);
    assert.equal(signalWanted(chosen, 'event'), true);
    assert.equal(signalSummary(defaults, 'de'), 'Sichtbar aus · Ton aus');
});

test('the Audience View receives display fields only and no message per tick', () => {
    const { run, clock } = session('manual');
    run.preparedInformation = 'private'; run.notes = 'private'; run.phases[0].resources = ['private'];
    const sent = audienceTimer(clock, run);
    assert.doesNotMatch(JSON.stringify(sent), /private/);
    assert.deepEqual(Object.keys(sent.run.phases[0]), ['id', 'title', 'durationSeconds']);
    assert.deepEqual(audienceTimer(later({ run, clock }, 5000).clock, run), sent);
    const shown = transitionSession(sent.run, sent.clock, { type: 'TICK' }, 5000);
    assert.equal(shown.clock.remainingMs, 55000);
    assert.equal(audienceTimer(createTimer(0), null), null, 'an empty timebox shows the neutral picture');
    assert.equal(audienceTimer(null, null), null);
});
