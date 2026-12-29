import test from 'node:test';
import assert from 'node:assert/strict';
import { createTimer, transition } from '../src/js/timer.mjs';
import { prepareSession, transitionSession } from '../src/js/session.mjs';
import { eventState, quickState, summarizeTimers } from '../src/js/saved-timers.mjs';

const act = (clock, type, now) => transition(clock, { type }, now);
const event = (transitionMode = 'manual') => prepareSession({ id: 'template', name: 'Workshop', transitionMode, phases: [
    { id: 'one', title: 'One', description: '', durationSeconds: 60 }, { id: 'two', title: 'Two', description: '', durationSeconds: 60 },
] }, 'run');
const step = (state, type, now) => transitionSession(state.run, state.clock, { type }, now);

test('a Quick Timer is announced only once it was started, with its state at viewing time', () => {
    const ready = createTimer(60000), running = act(ready, 'START', 0);
    assert.equal(quickState(ready, 0), null);
    assert.equal(quickState(running, 59000), 'RUNNING');
    assert.equal(quickState(running, 60000), 'FINISHED');
    assert.equal(quickState(act(running, 'PAUSE', 1000), 9000000), 'PAUSED');
    assert.equal(quickState(act(running, 'STOP', 1000), 2000), null, 'Stopped means ended');
});

test('an Event is announced from its first start; waiting between activities counts as paused', () => {
    const opened = event();
    assert.equal(eventState(opened.run, opened.clock, 0, false), null);
    let state = step(opened, 'START', 0);
    assert.equal(eventState(state.run, state.clock, 1000, true), 'RUNNING');
    assert.equal(eventState(state.run, state.clock, 90000, true), 'RUNNING', 'Overtime keeps running');
    const paused = step(state, 'PAUSE', 1000);
    assert.equal(eventState(paused.run, paused.clock, 90000, true), 'PAUSED');
    state = step(state, 'NEXT', 1000);
    assert.equal(state.clock.status, 'READY');
    assert.equal(eventState(state.run, state.clock, 2000, true), 'PAUSED');
    const automatic = step(event('automatic'), 'START', 0);
    assert.equal(eventState(automatic.run, automatic.clock, 90000, true), 'RUNNING');
    assert.equal(eventState(automatic.run, automatic.clock, 120000, true), 'FINISHED');
});

test('one timer shows its state; several show counts; timers of open tabs are never offered', () => {
    const own = state => ({ state, elsewhere: false }), other = state => ({ state, elsewhere: true });
    assert.equal(summarizeTimers([]), null);
    assert.equal(summarizeTimers([{ state: null, elsewhere: false }]), null);
    const one = summarizeTimers([own('PAUSED')]);
    assert.deepEqual([one.kind, one.state, Boolean(one.running), one.action], ['single', 'PAUSED', false, 'open']);
    const elsewhere = summarizeTimers([other('RUNNING')]);
    assert.deepEqual([elsewhere.kind, elsewhere.state, Boolean(elsewhere.running), elsewhere.action], ['elsewhere', 'RUNNING', true, null]);
    const many = summarizeTimers([own('PAUSED'), other('RUNNING'), own('FINISHED')]);
    assert.deepEqual([many.kind, many.count, many.running, many.action], ['many', 3, 1, 'choose']);
    const allElsewhere = summarizeTimers([other('RUNNING'), other('PAUSED')]);
    assert.deepEqual([allElsewhere.kind, allElsewhere.count, allElsewhere.action], ['manyElsewhere', 2, null]);
});
