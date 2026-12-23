// Stopwatch view controller (SW-001). Presentation and input only: all state changes go through
// the store, which derives elapsed time from timestamps and persists every action.
import { availableActions, elapsedMs, formatStopwatch, lapDurations, STOPWATCH_STORAGE_KEY } from './stopwatch.mjs';

const PLAY = 'm8 4 12 8-12 8Z';
const LAP = 'M6 21V4m0 1h12l-2.5 4 2.5 4H6';

export function createStopwatchView({ store, getCopy, root, now = () => Date.now(), onChange = () => {} }) {
    const part = id => root.querySelector(`#stopwatch-${id}`);
    const time = part('time'), status = part('status'), notice = part('notice');
    const primary = part('primary'), stop = part('stop'), reset = part('reset');
    const list = part('lap-list'), empty = part('no-laps');
    let state = store.load();
    let visible = false;
    let timer = null;
    let lapSignature = '';
    let busy = false;

    function copy() { return getCopy(); }
    function paintLaps() {
        const durations = lapDurations(state);
        const label = copy().swLapLabel;
        const signature = `${label}|${state.laps.map(lap => lap.elapsedMs).join()}`;
        empty.hidden = state.laps.length > 0;
        list.hidden = state.laps.length === 0;
        if (signature === lapSignature) return;
        lapSignature = signature;
        // Newest lap first keeps the latest result next to the clock.
        list.replaceChildren(...durations.map((duration, index) => {
            const item = document.createElement('li');
            const name = document.createElement('span');
            const value = document.createElement('span');
            name.className = 'stopwatch-lap-name';
            value.className = 'stopwatch-lap-time';
            name.textContent = `${label} ${index + 1}`;
            value.textContent = formatStopwatch(duration);
            item.append(name, value);
            return item;
        }).reverse());
    }
    function paint() {
        const t = copy();
        const text = formatStopwatch(elapsedMs(state, now()));
        if (time.textContent !== text) time.textContent = text;
        // Hours add three characters; a smaller size keeps the readout inside narrow viewports.
        time.dataset.long = String(text.length > 7);
        const allowed = availableActions(state);
        const running = state.status === 'RUNNING';
        primary.dataset.action = running ? 'lap' : 'start';
        primary.querySelector('.action-label').textContent = running ? t.swLap : t.swStart;
        primary.querySelector('path').setAttribute('d', running ? LAP : PLAY);
        primary.disabled = !(running ? allowed.lap : allowed.start);
        stop.disabled = !allowed.stop;
        reset.disabled = !allowed.reset;
        stop.querySelector('.action-label').textContent = t.swStop;
        reset.querySelector('.action-label').textContent = t.swReset;
        // Never imply that a change was stored when it was not.
        notice.textContent = store.unreadable ? t.swUnreadable : store.saved ? '' : t.swUnsaved;
        notice.hidden = !notice.textContent;
        part('laps-heading').textContent = t.swLaps;
        empty.textContent = t.swNoLaps;
        time.dataset.state = state.status;
        paintLaps();
    }
    function schedule() {
        const wanted = visible && state.status === 'RUNNING';
        if (wanted && !timer) timer = setInterval(paint, 100);
        else if (!wanted && timer) { clearInterval(timer); timer = null; }
    }
    function render() { paint(); schedule(); onChange(state); }
    function reload() { state = store.load(); render(); }

    async function act(action) {
        if (busy) return;
        busy = true;
        try {
            const before = state.laps.length;
            state = await store.act(action);
            if (state.laps.length > before) {
                const t = copy();
                status.textContent = t.swAnnounceLap.replace('{n}', String(state.laps.length)).replace('{time}', formatStopwatch(lapDurations(state).at(-1)));
            } else status.textContent = '';
        } finally { busy = false; }
        render();
        // A control that just became disabled must not leave keyboard focus on nothing.
        if (document.activeElement === document.body || document.activeElement?.disabled) primary.focus({ preventScroll: true });
    }
    primary.addEventListener('click', () => act(primary.dataset.action === 'lap' ? 'LAP' : 'START'));
    stop.addEventListener('click', () => act('STOP'));
    reset.addEventListener('click', () => act('RESET'));

    // Another tab of the same profile changed the measurement.
    window.addEventListener('storage', event => { if (event.key === null || event.key === STOPWATCH_STORAGE_KEY) reload(); });
    document.addEventListener('visibilitychange', () => { if (visible) reload(); });
    window.addEventListener('pageshow', () => { if (visible) reload(); });

    return {
        get state() { return state; },
        // Re-reads the stored measurement so a handoff from another tab or a restart continues it.
        show() { if (visible) paint(); else { visible = true; reload(); } },
        hide() { visible = false; schedule(); },
        refresh() { if (visible) paint(); },
        // The Home tile shows whether a measurement exists, without starting the ticker.
        summary() { return store.load().status; },
        focusHeading() { part('heading').focus({ preventScroll: true }); },
    };
}
