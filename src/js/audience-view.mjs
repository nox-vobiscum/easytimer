// Audience View (PRES-001), app side: opens the display-only window and sends it what to show.
// The app keeps the one authoritative timer. The window gets display fields only: never notes,
// information texts or categories, and it sends no timer commands.
export const AUDIENCE_CHANNEL = 'easytimer-audience.v1';
export const AUDIENCE_ALIVE_MS = 2000;
const HOST_KEY = 'easyTimerAudience.v1';
const SILENCE_MS = 90000; // Browsers may slow a covered window down to one message a minute.

const copy = {
    en: { open: 'Open Audience View', close: 'Close Audience View', description: 'Separate picture for the projector' },
    de: { open: 'Publikumsansicht öffnen', close: 'Publikumsansicht schließen', description: 'Eigenes Bild für den Beamer' },
};

export function audienceTimer(clock, run) {
    if (!clock || (!run && clock.status === 'READY' && clock.durationMs === 0)) return null;
    // While a deadline is set, the window derives these itself. Leaving them out avoids a message per tick.
    const ticking = clock.deadlineMs !== null;
    return {
        clock: {
            status: clock.status, durationMs: clock.durationMs, adjustmentMs: clock.adjustmentMs, deadlineMs: clock.deadlineMs,
            remainingMs: ticking ? 0 : clock.remainingMs, overtimeMs: ticking ? 0 : clock.overtimeMs,
            ...(clock.policy ? { policy: clock.policy } : {}),
        },
        run: run ? {
            name: run.name, transitionMode: run.transitionMode, currentIndex: run.currentIndex, stage: run.stage, phaseOvertime: {},
            phases: run.phases.map((phase, index) => ({ id: `p${index}`, title: phase.title, durationSeconds: phase.durationSeconds })),
        } : null,
    };
}

export function createAudienceHost({ button, getState, onChange = () => {}, onBlocked = () => {}, win = globalThis }) {
    const supported = typeof win.BroadcastChannel === 'function';
    const id = win.crypto.randomUUID();
    const channel = supported ? new win.BroadcastChannel(AUDIENCE_CHANNEL) : null;
    let language = 'en', present = false, hosting = false, lastAlive = 0, sent = '', lastFlag = null;
    const flag = value => {
        if (value === lastFlag) return;
        lastFlag = value;
        // Tab-scoped, so the tab that showed the timer takes over again first after a reload.
        try { if (value) win.sessionStorage.setItem(HOST_KEY, '1'); else win.sessionStorage.removeItem(HOST_KEY); }
        catch { /* Without tab storage the window still finds this tab a little later. */ }
    };
    const flagged = () => { try { return win.sessionStorage.getItem(HOST_KEY) === '1'; } catch { return false; } };
    const post = (type, extra = {}) => channel?.postMessage({ type, host: id, ...extra });
    function send(type = 'state') {
        const state = getState();
        sent = JSON.stringify(state);
        post(type, { state });
    }
    function set(nextPresent, nextHosting) {
        const changed = present !== nextPresent || hosting !== nextHosting;
        present = nextPresent; hosting = nextHosting;
        if (changed) { renderButton(); onChange(); }
    }
    function mayAdopt(since) {
        const active = getState().timer !== null;
        if (flagged()) return active || since >= 1000;
        return active && since >= 5000 && win.document.visibilityState === 'visible';
    }
    function renderButton() {
        const t = copy[language], open = present && hosting;
        const label = open ? t.close : t.open;
        if (button.getAttribute('aria-label') !== label) { button.setAttribute('aria-label', label); button.title = `${label} – ${t.description}`; }
        button.setAttribute('aria-pressed', String(open));
    }
    if (channel) {
        channel.onmessage = ({ data }) => {
            if (data?.type === 'bye') { set(false, false); return; }
            if (data?.type !== 'alive') return;
            if (data.released) { set(false, false); return; }
            lastAlive = Date.now();
            if (data.host === id || (data.host === null && mayAdopt(data.since))) {
                flag(true); set(true, true); send();
            } else {
                if (data.host !== null) flag(false);
                set(true, false);
            }
        };
        win.addEventListener('pagehide', () => { if (hosting) post('leave'); });
        win.addEventListener('pageshow', event => { if (event.persisted) post('ask'); });
    }
    button.addEventListener('click', () => {
        if (!supported) return;
        if (present && hosting) { post('close'); flag(false); set(false, false); return; }
        flag(true);
        // The window is open but shows another tab's timer: bring this one onto the projector.
        if (present) { set(true, true); send('take'); return; }
        const opened = win.open(`audience.html#${id}`, 'easytimer-audience', 'popup,width=1100,height=680');
        if (!opened) { flag(false); onBlocked(); }
    });
    return Object.freeze({
        supported,
        get isOpen() { return present && hosting; },
        // Called once the timer of this tab is known. A duplicated tab inherits the mark but not the timer.
        start({ duplicate = false } = {}) { if (duplicate) flag(false); post('ask'); },
        update(nextLanguage) {
            language = nextLanguage === 'de' ? 'de' : 'en';
            if (present && Date.now() - lastAlive > SILENCE_MS) set(false, false);
            renderButton();
            if (present && hosting && JSON.stringify(getState()) !== sent) send();
        },
    });
}
