// Stopwatch view controller (SW-001). Presentation and input only: all state changes go through
// the store, which derives elapsed time from timestamps and persists every action.
import { availableActions, elapsedMs, formatStopwatch, lapDurations, STOPWATCH_STORAGE_KEY } from './stopwatch.mjs';

const PLAY = 'm8 4 12 8-12 8Z';
const LAP = 'M6 21V4m0 1h12l-2.5 4 2.5 4H6';

export function createStopwatchView({ store, getCopy, root, now = () => Date.now(), onChange = () => {} }) {
    const part = id => root.querySelector(`#stopwatch-${id}`);
    const time = part('time'), status = part('status'), notice = part('notice');
    const primary = part('primary'), stop = part('stop'), reset = part('reset');
    const list = part('lap-list'), table = root.querySelector('.stopwatch-lap-table');
    const panel = part('laps-panel'), tab = part('laps-tab'), toggle = part('laps-toggle');
    // Wide layouts show the panel as a fixed side panel with an edge tab; narrow ones put it below the controls.
    const wide = matchMedia('(min-width: 760px)');
    let state = store.load();
    let visible = false;
    let timer = null;
    let lapSignature = '';
    let busy = false;

    function copy() { return getCopy(); }
    // Panel preference lives in this tab only. 'auto' follows the layout: wide screens show the panel from the
    // start (with an empty state), narrow screens open it with the first lap. Once the user collapses it,
    // new laps never reopen it; the choice is kept per tab, also across Reset.
    const PANEL_KEY = 'easyTimerStopwatchLaps.v1';
    function panelPreference() {
        try { const value = sessionStorage.getItem(PANEL_KEY); return value === 'collapsed' || value === 'open' ? value : 'auto'; }
        catch { return memoryPreference; }
    }
    let memoryPreference = 'auto';
    function setPanelPreference(value) {
        memoryPreference = value;
        try { if (value === 'auto') sessionStorage.removeItem(PANEL_KEY); else sessionStorage.setItem(PANEL_KEY, value); } catch { /* In-memory preference only. */ }
    }
    const setText = (element, value) => { if (element.textContent !== value) element.textContent = value; };
    function paintLaps() {
        const t = copy();
        const durations = lapDurations(state);
        const hasLaps = state.laps.length > 0;
        // Wide: always present (empty state before the first lap). Narrow: appears with the first lap.
        const present = hasLaps || wide.matches;
        const open = present && panelPreference() !== 'collapsed';
        panel.hidden = !present;
        panel.dataset.open = String(open);
        tab.hidden = !present || open;
        const title = hasLaps ? `${t.swLaps} (${state.laps.length})` : t.swLaps;
        setText(part('laps-heading'), t.swLaps);
        const label = open ? t.swHideLaps : t.swShowLaps;
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', label); toggle.title = label;
        tab.setAttribute('aria-label', hasLaps ? `${t.swShowLaps} (${state.laps.length})` : t.swShowLaps); tab.title = t.swShowLaps;
        setText(tab.querySelector('.stopwatch-laps-tab-label'), title);
        setText(part('col-number'), t.swColumnNumber); setText(part('col-time'), t.swColumnLapTime); setText(part('col-total'), t.swColumnTotal);
        setText(part('no-laps'), t.swNoLaps);
        part('no-laps').hidden = hasLaps;
        table.hidden = !hasLaps;
        const signature = state.laps.map(lap => lap.elapsedMs).join();
        if (signature === lapSignature) return;
        lapSignature = signature;
        // Newest lap first: lap number, lap time (duration since the previous mark) and total time (the reading
        // when the lap was recorded, i.e. the stored value). Lap times are derived from the stored readings, so
        // the persisted format is unchanged.
        list.replaceChildren(...durations.map((duration, index) => {
            const row = document.createElement('tr');
            const number = document.createElement('th');
            number.scope = 'row';
            number.textContent = String(index + 1);
            const lapTime = document.createElement('td');
            lapTime.textContent = formatStopwatch(duration);
            const total = document.createElement('td');
            total.textContent = formatStopwatch(state.laps[index].elapsedMs);
            row.append(number, lapTime, total);
            return row;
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
    // Manual open and close. Opening moves focus to the panel heading, closing returns it to the control that
    // is still visible; automatic opening (first lap) never moves focus.
    function setPanelOpen(open) {
        setPanelPreference(open ? 'open' : 'collapsed');
        paintLaps();
        if (open) part('laps-heading').focus({ preventScroll: true });
        else (wide.matches ? tab : toggle).focus({ preventScroll: true });
    }
    wide.addEventListener?.('change', paintLaps);
    tab.addEventListener('click', () => setPanelOpen(true));
    toggle.addEventListener('click', () => setPanelOpen(panel.dataset.open !== 'true'));
    panel.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || event.defaultPrevented || panel.dataset.open !== 'true') return;
        event.preventDefault(); event.stopPropagation();
        setPanelOpen(false);
    });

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
