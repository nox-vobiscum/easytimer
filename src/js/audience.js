// Audience View (PRES-001), window side: display only. It derives the picture from the last state the
// app sent, with the same pure functions. It stores nothing, requests no timer locks and sends no commands,
// so it keeps showing the right time while the app reloads or after it was closed.
import { transition, timeBudget } from './timer.mjs?v=54';
import { transitionSession } from './session.mjs?v=54';
import { timeVisualState, formatTimerReadout } from './time-visuals.mjs?v=54';
import { createDiscView, discState } from './disc-view.mjs';
import { AUDIENCE_ALIVE_MS, AUDIENCE_CHANNEL } from './audience-view.mjs';
import { SIGNAL_MS, expirySignal, showSignal, signalWanted } from './signals.mjs';

const copy = {
    en: { title: 'Audience View · easyTimer', hint: 'Move to the projector, then double-click for fullscreen', soon: 'Starting soon', READY: 'Ready', PAUSED: 'Paused', OVERTIME_PAUSED: 'Overtime paused', FINISHED: 'Time’s up', next: 'Next: ', last: 'Last phase', count: (n, total) => `Phase ${n} of ${total}`, done: 'Event finished' },
    de: { title: 'Publikumsansicht · easyTimer', hint: 'Auf den Beamer schieben, dann Doppelklick für Vollbild', soon: 'Gleich geht es los', READY: 'Bereit', PAUSED: 'Pausiert', OVERTIME_PAUSED: 'Überzeit pausiert', FINISHED: 'Zeit abgelaufen', next: 'Danach: ', last: 'Letzte Phase', count: (n, total) => `Phase ${n} von ${total}`, done: 'Event beendet' },
};
const FRESH_MS = 8000;
const UNANSWERED_LIMIT = 15;
const $ = id => document.getElementById(id);
const setText = (node, value) => { if (node.textContent !== value) node.textContent = value; };
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
const fullscreen = matchMedia('(display-mode: fullscreen)');

let state = null;
let current = { clock: null, run: null };
let host = location.hash.slice(1) || null;
let hostLostAt = Date.now();
let released = false;
let unanswered = 0;
let signal = null, signalId = 0, signalEnds = 0;
let shownPhase = null, freshUntil = 0;
// The opener's id counts only for the first load; after a reload the window asks for a timer again.
if (location.hash) history.replaceState(null, '', location.pathname);

const disc = createDiscView(document);
$('audience-time').before(disc.element);

function identity({ clock, run }) {
    return clock && [clock.status, clock.deadlineMs, clock.durationMs, clock.adjustmentMs, run?.currentIndex, run?.stage].join('|');
}
function advance() {
    if (!current.clock) return;
    const now = Date.now(), before = current;
    current = before.run ? transitionSession(before.run, before.clock, { type: 'TICK' }, now)
        : { run: null, clock: transition(before.clock, { type: 'TICK' }, now) };
    const kind = expirySignal(before, current);
    if (kind && state.signals && signalWanted(state.signals, kind)) { signal = { kind, id: ++signalId }; signalEnds = now + SIGNAL_MS; }
}
function receive(next) {
    // Let the old state run out first: an expiry belongs to it, a click on the laptop does not.
    advance();
    const own = identity(current);
    state = next;
    current = next.timer ? { clock: next.timer.clock, run: next.timer.run } : { clock: null, run: null };
    const passed = signal;
    advance();
    signal = identity(current) === own ? passed : null;
}

function bars(run) {
    const phases = run?.phases ?? [{ durationSeconds: 1 }];
    const key = phases.map(phase => phase.durationSeconds).join();
    const bar = $('audience-bar');
    if (bar.dataset.key === key) return bar.children;
    bar.dataset.key = key;
    bar.replaceChildren(...phases.map(phase => {
        const part = document.createElement('i'); part.style.flexGrow = String(phase.durationSeconds); part.append(document.createElement('b'));
        return part;
    }));
    return bar.children;
}
function render() {
    advance();
    if (signal && Date.now() > signalEnds) signal = null;
    const t = copy[state?.language === 'de' || (!state && navigator.language?.startsWith('de')) ? 'de' : 'en'];
    document.documentElement.lang = t === copy.de ? 'de' : 'en';
    if (document.title !== t.title) document.title = t.title;
    document.documentElement.dataset.theme = state?.theme ?? 'system';
    const windowed = !document.fullscreenElement && !fullscreen.matches;
    document.body.classList.toggle('audience-window', windowed);
    setText($('audience-hint'), t.hint);
    const { clock, run } = current;
    const done = run?.stage === 'COMPLETED';
    $('audience-idle').hidden = Boolean(clock);
    $('audience-done').hidden = !done;
    $('audience-main').hidden = !clock || done;
    showSignal($('signal'), signal);
    void keepAwake(Boolean(clock) && !done);
    if (!clock) { shownPhase = null; return; }
    if (done) { shownPhase = null; setText($('audience-done-title'), t.done); setText($('audience-done-name'), run.name); return; }

    const { totalMs } = timeBudget(clock), visual = timeVisualState(clock, totalMs), time = formatTimerReadout(clock);
    const phase = run ? run.phases[run.currentIndex] : null, title = phase?.title ?? '';
    const heading = $('audience-title');
    setText(heading, title);
    heading.style.setProperty('--l', String(Math.max(8, title.length)));
    const phaseKey = phase ? `${run.name}|${run.currentIndex}` : null;
    if (phaseKey !== shownPhase) {
        if (shownPhase !== null && phaseKey !== null) freshUntil = Date.now() + FRESH_MS;
        shownPhase = phaseKey;
    }
    heading.classList.toggle('fresh', Boolean(phase) && Date.now() < freshUntil);
    const node = $('audience-time');
    setText(node, time);
    node.dataset.visualState = visual;
    node.style.setProperty('--n', String(Math.max(5, time.length)));
    const showDisc = state.timeView === 'disc';
    document.body.classList.toggle('audience-disc', showDisc);
    if (showDisc) disc.update(discState(clock, totalMs, { wholeSeconds: calmMotion.matches, hourScale: true }));
    const paused = ['PAUSED', 'OVERTIME_PAUSED'].includes(clock.status);
    const status = clock.status === 'READY' ? run?.currentIndex > 0 ? t.READY : t.soon : paused || clock.status === 'FINISHED' ? t[clock.status] : '';
    setText($('audience-status-text'), status);
    $('audience-status').dataset.visualState = visual;
    $('audience-status').dataset.icon = paused ? 'pause' : clock.status === 'FINISHED' ? 'over' : '';
    $('audience-foot').hidden = !run;
    if (run) {
        const next = run.phases[run.currentIndex + 1];
        setText($('audience-next-label'), next ? t.next : '');
        setText($('audience-next'), next?.title ?? t.last);
        setText($('audience-count'), t.count(run.currentIndex + 1, run.phases.length));
    }
    const part = totalMs ? 1 - clock.remainingMs / totalMs : 0, index = run?.currentIndex ?? 0;
    [...bars(run)].forEach((bar, i) => {
        bar.firstChild.style.width = `${(i < index ? 1 : i > index ? 0 : part) * 100}%`;
        bar.classList.toggle('over', i === index && visual === 'EXPIRED');
    });
}

// The room must not end up in front of a sleeping screen. Optional: browsers may refuse or lack it.
let wakeLock = null, wakePending = false;
async function keepAwake(wanted) {
    if (!wanted) { wakeLock?.release().catch(() => {}); wakeLock = null; return; }
    if (wakeLock || wakePending || document.visibilityState !== 'visible' || !navigator.wakeLock) return;
    wakePending = true;
    try {
        const lock = await navigator.wakeLock.request('screen');
        wakeLock = lock;
        lock.addEventListener('release', () => { if (wakeLock === lock) wakeLock = null; });
        wakePending = false;
    } catch { setTimeout(() => { wakePending = false; }, 30000); }
}

const channel = new BroadcastChannel(AUDIENCE_CHANNEL);
function alive() {
    if (host !== null && ++unanswered > UNANSWERED_LIMIT) { host = null; hostLostAt = Date.now(); }
    channel.postMessage({ type: 'alive', host, released, since: host === null ? Date.now() - hostLostAt : 0 });
}
channel.onmessage = ({ data }) => {
    if (data?.type === 'ask') { alive(); return; }
    if (data?.type === 'take') released = false;
    if (released) return;
    if (data?.type === 'take' || (data?.type === 'state' && (host === null || host === data.host))) {
        const known = host === data.host;
        host = data.host; unanswered = 0;
        receive(data.state); render();
        if (!known) alive();
    } else if (data?.host !== host) return;
    else if (data.type === 'leave') { host = null; hostLostAt = Date.now(); }
    else if (data.type === 'close') {
        window.close();
        // A window the visitor opened by address cannot close itself: show the neutral picture instead.
        released = true; host = null; receive({ ...state, timer: null }); render(); alive();
    }
};
// Opening it again from another tab reuses this window and only changes the address.
window.addEventListener('hashchange', () => {
    host = location.hash.slice(1) || host; unanswered = 0; released = false;
    history.replaceState(null, '', location.pathname);
    alive();
});
window.addEventListener('pagehide', () => channel.postMessage({ type: 'bye' }));
window.addEventListener('pageshow', event => { if (event.persisted) alive(); });

function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen?.().catch(() => {});
}
document.addEventListener('dblclick', toggleFullscreen);
document.addEventListener('keydown', event => {
    if (event.key.toLowerCase() === 'f' && !event.ctrlKey && !event.metaKey && !event.altKey && !event.repeat) toggleFullscreen();
});
document.addEventListener('fullscreenchange', render);
fullscreen.addEventListener('change', render);
document.addEventListener('visibilitychange', render);
setInterval(render, 100);
setInterval(alive, AUDIENCE_ALIVE_MS);
render();
alive();
