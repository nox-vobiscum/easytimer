import { transition } from './timer.mjs?v=54';
import { hasSessionProgress, transitionSession } from './session.mjs?v=54';

// Read-only view model for the Home tiles. It never owns, restores or changes a timer.
// Only started timers count: a state of null means "nothing to announce".
export function quickState(clock, now) {
    const { status } = transition(clock, { type: 'TICK' }, now);
    return status === 'READY' ? null : status;
}

// An expired phase still belongs to a running event. Between two phases the event waits for its operator.
export function eventState(run, clock, now, started = hasSessionProgress(run, clock)) {
    if (!started) return null;
    const current = transitionSession(run, clock, { type: 'TICK' }, now);
    if (current.run.stage === 'COMPLETED') return 'FINISHED';
    return ['RUNNING', 'FINISHED'].includes(current.clock.status) ? 'RUNNING' : 'PAUSED';
}

// entries: [{ state, elsewhere }]. A timer owned by another open tab is announced but offers no action.
export function summarizeTimers(entries) {
    const started = entries.filter(entry => entry.state !== null);
    if (!started.length) return null;
    const count = started.length;
    const running = started.filter(entry => entry.state === 'RUNNING').length;
    const available = started.some(entry => !entry.elsewhere);
    if (count === 1) return { kind: available ? 'single' : 'elsewhere', state: started[0].state, count, running, action: available ? 'open' : null };
    return { kind: available ? 'many' : 'manyElsewhere', state: running ? 'RUNNING' : null, count, running, action: available ? 'choose' : null };
}
