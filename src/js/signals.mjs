// Signals (SIGNAL-001): an optional frame and sound when a time runs out by itself.
// Display and sound only: it owns no clock, deadline or lifecycle and never changes the timer.
// The textual status stays the authoritative message, with or without signals.
export const SIGNALS_KEY = 'easyTimerSignals';
export const SIGNAL_SOUNDS = Object.freeze(['bowl', 'two', 'wood']);
export const SIGNAL_MS = 4400;
// Missed is missed: a tab that wakes up later shows the current state, not an old signal.
const LATE_MS = 3000;
// Both signals are an opt-in extra.
const DEFAULTS = Object.freeze({ visual: false, audio: false, sound: 'bowl', volume: 60, quick: true, phase: true, event: true });

export function parseSignalPreferences(raw) {
    let stored = null;
    try { stored = JSON.parse(raw); } catch { /* Unreadable preferences fall back to the defaults. */ }
    const result = { ...DEFAULTS };
    if (!stored || typeof stored !== 'object') return result;
    for (const key of ['visual', 'audio', 'quick', 'phase', 'event']) if (typeof stored[key] === 'boolean') result[key] = stored[key];
    if (SIGNAL_SOUNDS.includes(stored.sound)) result.sound = stored.sound;
    if (Number.isInteger(stored.volume) && stored.volume >= 10 && stored.volume <= 100) result.volume = stored.volume;
    return result;
}

// Compares the timer before and after a pure passage of time. Clicks never come through here.
export function expirySignal(before, after) {
    const { clock, run } = after;
    if (before.clock?.status !== 'RUNNING' || !clock) return null;
    let kind = null;
    let lateMs = clock.overtimeMs;
    if (!run) {
        if (!before.run && clock.status === 'FINISHED') kind = 'quick';
    } else if (before.run?.stage === 'PHASE') {
        if (run.stage === 'COMPLETED') kind = 'event';
        else if (run.currentIndex > before.run.currentIndex) {
            kind = 'phase-next';
            lateMs = clock.durationMs - clock.remainingMs;
        } else if (clock.status === 'FINISHED') kind = run.currentIndex === run.phases.length - 1 ? 'event' : 'phase';
    }
    return kind && lateMs <= LATE_MS ? kind : null;
}
export function signalWanted(preferences, kind) {
    return Boolean(preferences[kind === 'phase-next' ? 'phase' : kind]);
}

// The layer animates once per signal id; the text that changed is emphasised meanwhile.
export function showSignal(layer, signal) {
    const id = signal ? String(signal.id) : '';
    if ((layer.dataset.id ?? '') === id) return;
    layer.dataset.id = id;
    layer.classList.remove('sig-on');
    if (!signal) return;
    void layer.offsetWidth;
    layer.dataset.signal = signal.kind;
    layer.classList.add('sig-on');
}
export function markSignalText(node, signal, wanted) {
    const on = Boolean(signal && wanted);
    if (node.classList.contains('sig-text') !== on) node.classList.toggle('sig-text', on);
    if (on) node.dataset.signal = signal.kind;
}

// Synthesised, so there is no audio file to load and it works offline.
function buildSound(context, out, name, start) {
    const tone = (frequency, offset, peak, decay, attack = .012) => {
        const oscillator = context.createOscillator(), gain = context.createGain(), at = start + offset;
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(.0001, at);
        gain.gain.linearRampToValueAtTime(peak, at + attack);
        gain.gain.exponentialRampToValueAtTime(.0001, at + attack + decay);
        oscillator.connect(gain).connect(out);
        oscillator.start(at); oscillator.stop(at + attack + decay + .05);
    };
    if (name === 'bowl') { tone(440, 0, .3, 3, .03); tone(441.6, 0, .2, 3, .03); tone(1192, 0, .1, 1.5, .02); tone(2270, 0, .035, .7); }
    else if (name === 'two') for (const [frequency, offset] of [[659.3, 0], [523.3, .42]]) { tone(frequency, offset, .34, 1.3, .025); tone(frequency * 2, offset, .07, .7, .025); }
    else for (const offset of [0, .28]) { tone(523.3, offset, .5, .32, .004); tone(2088, offset, .12, .09, .003); }
}

export function createSignalSound({ win = globalThis, onChange = () => {} } = {}) {
    const Context = win.AudioContext ?? win.webkitAudioContext;
    let context = null, master = null, unlocking = false;
    const level = volume => Math.pow(volume / 100, 1.6) * 1.2;
    function hush() {
        if (!master) return;
        master.gain.cancelScheduledValues(context.currentTime);
        master.gain.setTargetAtTime(0, context.currentTime, .06);
        master = null;
    }
    return Object.freeze({
        supported: Boolean(Context),
        get ready() { return context?.state === 'running'; },
        get unlocking() { return unlocking; },
        // Browsers allow sound only after a click or key press; call this from one.
        unlock() {
            if (!Context || context?.state === 'running' || unlocking) return;
            try {
                if (!context) { context = new Context(); context.onstatechange = onChange; }
                unlocking = true;
                const done = () => { if (unlocking) { unlocking = false; onChange(); } };
                context.resume().then(done, done);
                win.setTimeout(done, 1000);
            } catch { unlocking = false; }
        },
        play(name, volume) {
            if (!context) return;
            try {
                hush();
                master = context.createGain(); master.gain.value = level(volume); master.connect(context.destination);
                buildSound(context, master, name, context.currentTime + .03);
            } catch { /* The visible status does not depend on sound. */ }
        },
        setVolume(volume) { if (master) master.gain.value = level(volume); },
        hush,
    });
}

const labels = {
    en: { on: 'on', off: 'off', summary: (visual, audio) => `Visual ${visual} · Sound ${audio}` },
    de: { on: 'an', off: 'aus', summary: (visual, audio) => `Sichtbar ${visual} · Ton ${audio}` },
};
export function signalSummary(preferences, language) {
    const t = labels[language];
    return t.summary(preferences.visual ? t.on : t.off, preferences.audio ? t.on : t.off);
}

export function bindSignalDialog({ dialog, sound, getPreferences, setPreferences }) {
    const range = dialog.querySelector('input[type="range"]');
    const render = () => {
        const preferences = getPreferences();
        dialog.querySelectorAll('[data-signal-switch]').forEach(button => {
            const [key, value] = button.dataset.signalSwitch.split(':');
            button.setAttribute('aria-pressed', String(preferences[key] === (value === 'on')));
        });
        dialog.querySelectorAll('[data-signal-sound]').forEach(button => button.setAttribute('aria-pressed', String(preferences.sound === button.dataset.signalSound)));
        dialog.querySelectorAll('[data-signal-event]').forEach(box => { box.checked = preferences[box.dataset.signalEvent]; });
        range.value = String(preferences.volume);
        dialog.querySelector('.signals-sound').hidden = !preferences.audio;
        dialog.querySelector('fieldset').disabled = !preferences.audio && !preferences.visual;
        dialog.querySelector('.signals-none').hidden = preferences.audio || preferences.visual;
    };
    const change = next => { setPreferences({ ...getPreferences(), ...next }); render(); };
    const sample = () => { sound.unlock(); sound.play(getPreferences().sound, getPreferences().volume); };
    dialog.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (button?.dataset.signalSwitch) {
            const [key, value] = button.dataset.signalSwitch.split(':');
            change({ [key]: value === 'on' });
            if (key === 'audio') { if (value === 'on') sample(); else sound.hush(); }
        } else if (button?.dataset.signalSound) { change({ sound: button.dataset.signalSound }); sample(); }
    });
    dialog.querySelectorAll('[data-signal-event]').forEach(box => box.addEventListener('change', () => change({ [box.dataset.signalEvent]: box.checked })));
    range.addEventListener('input', () => { change({ volume: Number(range.value) }); sound.setVolume(getPreferences().volume); });
    range.addEventListener('change', sample);
    return render;
}
