// Nano View: a Document Picture-in-Picture *view* of the one authoritative timer.
// It owns no clock, deadline, persistence or lifecycle. The host renders display
// snapshots into it and receives tokenized commands that it validates against the
// current state before running the same handler as the regular control.
import { createDiscView } from './disc-view.mjs';
import { markSignalText, showSignal } from './signals.mjs';

const copy = {
    en: { open: 'Open Nano View', close: 'Close Nano View', description: 'Small floating timer window', windowTitle: 'easyTimer Nano', idle: 'No active timer' },
    de: { open: 'Nano-View öffnen', close: 'Nano-View schließen', description: 'Kleines schwebendes Timerfenster', windowTitle: 'easyTimer Nano', idle: 'Kein Timer aktiv' },
};

export function nanoViewSupported(win = globalThis) {
    return Boolean(win?.isSecureContext && typeof win.documentPictureInPicture?.requestWindow === 'function');
}

// Same-origin rules only; the Nano document stays offline-capable without fetching.
function collectStyles(source) {
    const parts = [];
    for (const sheet of source.styleSheets) {
        try { for (const rule of sheet.cssRules) parts.push(rule.cssText); }
        catch { /* A cross-origin sheet cannot be read and is not needed. */ }
    }
    return parts.join('\n');
}

export function createNanoView({ button, onCommand, onClosed = () => {}, onTick = () => {}, win = globalThis }) {
    let language = 'en';
    let pip = null;
    let opening = false;
    let nodes = null;
    let snapshot = null;
    let rendered = '';
    const t = () => copy[language];

    function renderButton() {
        const label = pip ? t().close : t().open;
        button.setAttribute('aria-label', label);
        button.title = `${label} – ${t().description}`;
        button.setAttribute('aria-pressed', String(Boolean(pip)));
    }

    function build(doc) {
        doc.title = t().windowTitle;
        const style = doc.createElement('style'); style.textContent = collectStyles(win.document);
        doc.head.append(style);
        doc.body.className = 'nano-body';
        const root = doc.createElement('main'); root.className = 'nano-root';
        const context = doc.createElement('p'); context.className = 'nano-context';
        const time = doc.createElement('div'); time.className = 'nano-time'; time.setAttribute('role', 'timer'); time.setAttribute('aria-live', 'off');
        const face = doc.createElement('div'); face.className = 'nano-face';
        const disc = createDiscView(doc, { compact: true });
        face.append(disc.element, time);
        const status = doc.createElement('p'); status.className = 'nano-status'; status.setAttribute('role', 'status');
        const controls = doc.createElement('div'); controls.className = 'nano-controls';
        const primary = doc.createElement('button'); primary.type = 'button'; primary.className = 'nano-primary';
        const next = doc.createElement('button'); next.type = 'button'; next.className = 'nano-next';
        const extend = doc.createElement('button'); extend.type = 'button'; extend.className = 'nano-extend';
        controls.append(primary, extend, next);
        root.append(context, face, status, controls);
        const signal = doc.createElement('div'); signal.className = 'signal-layer nano-signal'; signal.setAttribute('aria-hidden', 'true');
        doc.body.replaceChildren(root, signal);
        // Commands carry the token of the state they were rendered for.
        primary.addEventListener('click', () => { if (snapshot) onCommand('primary', snapshot.token); });
        extend.addEventListener('click', () => { if (snapshot?.extend) onCommand('extend', snapshot.extend.token); });
        next.addEventListener('click', () => { if (snapshot) onCommand('next', snapshot.token); });
        return { root, signal, context, disc, time, status, controls, primary, extend, next };
    }

    function setText(node, value) { if (node.textContent !== value) node.textContent = value; }

    function render() {
        if (!pip || !nodes || !snapshot) return;
        const doc = pip.document;
        doc.documentElement.dataset.theme = snapshot.theme;
        doc.documentElement.lang = language;
        const showDisc = Boolean(snapshot.active && snapshot.disc);
        nodes.root.dataset.view = showDisc ? 'disc' : 'digits';
        if (showDisc) nodes.disc.update(snapshot.disc);
        const signal = snapshot.active ? snapshot.signal : null;
        showSignal(nodes.signal, signal);
        markSignalText(nodes.context, signal, signal?.kind === 'phase-next');
        markSignalText(nodes.status, signal, signal?.kind !== 'phase-next');
        // The disc moves on every tick; neither it nor a signal must rebuild the controls each time.
        const key = JSON.stringify({ ...snapshot, disc: null, signal: null });
        if (key === rendered) return;
        rendered = key;
        const active = snapshot.active;
        nodes.root.dataset.mode = snapshot.mode ?? 'idle';
        setText(nodes.context, active ? snapshot.context : t().idle);
        nodes.context.title = active ? snapshot.contextTitle ?? snapshot.context : '';
        setText(nodes.time, active ? snapshot.time : '––:––');
        nodes.time.style.setProperty('--time-length', String(Math.max(5, nodes.time.textContent.length)));
        nodes.time.dataset.visualState = active ? snapshot.visualState : 'NORMAL';
        nodes.time.setAttribute('aria-label', active ? snapshot.timeLabel : t().idle);
        setText(nodes.status, active ? snapshot.status : '');
        for (const [node, control, className] of [[nodes.primary, snapshot.primary, 'nano-primary'], [nodes.extend, snapshot.extend, 'nano-extend'], [nodes.next, snapshot.next, 'nano-next']]) {
            node.hidden = !active || !control || control.hidden;
            if (node.hidden) continue;
            node.className = `${className}${control.action ? ` nano-action-${control.action}` : ''}`;
            node.disabled = Boolean(control.disabled);
            setText(node, '');
            if (control.icon) {
                const icon = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
                icon.setAttribute('viewBox', '0 0 24 24'); icon.setAttribute('aria-hidden', 'true'); icon.classList.add('nano-icon');
                const path = doc.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', control.icon);
                icon.append(path); node.append(icon);
            }
            const label = doc.createElement('span'); label.className = 'nano-label'; label.textContent = control.label; node.append(label);
            node.setAttribute('aria-label', control.ariaLabel ?? control.label);
            node.title = control.ariaLabel ?? control.label;
        }
        nodes.controls.hidden = nodes.primary.hidden && nodes.extend.hidden && nodes.next.hidden;
    }

    function closed() {
        pip = null; nodes = null; rendered = '';
        renderButton();
        onClosed();
    }

    async function open() {
        if (pip || opening || !nanoViewSupported(win)) return false;
        opening = true;
        try {
            // Requires the user's click (transient activation); the browser decides placement.
            const next = await win.documentPictureInPicture.requestWindow({ width: 320, height: 180 });
            pip = next;
            nodes = build(next.document);
            next.addEventListener('pagehide', closed, { once: true });
            // Timers in the visible Nano window keep its display fresh while the main tab is in the
            // background. Each tick only re-derives the display from the authoritative deadline.
            next.setInterval(() => onTick(), 250);
            renderButton();
            render();
            return true;
        } catch {
            pip = null; nodes = null;
            renderButton();
            return false;
        } finally { opening = false; }
    }

    function close() {
        if (pip) pip.close();
    }

    button.addEventListener('click', () => { if (pip) close(); else void open(); });

    return Object.freeze({
        update(next, nextLanguage) {
            const languageChanged = nextLanguage !== language;
            language = nextLanguage === 'de' ? 'de' : 'en';
            snapshot = next;
            if (languageChanged) { rendered = ''; if (pip) pip.document.title = t().windowTitle; }
            renderButton();
            render();
        },
        get isOpen() { return Boolean(pip); },
        get supported() { return nanoViewSupported(win); },
        open,
        close,
    });
}
