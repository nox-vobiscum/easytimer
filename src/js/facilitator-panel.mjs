// Facilitator Panel: on-demand prepared reference plus Event/Phase Notes for the
// active Event. It never reads or changes the timer; the host supplies display
// snapshots and the only write path (onSaveNotes), which persists through the
// existing Store writer. Visual state is memory-only and intentionally best effort.
import {
    RUNDOWN_NOTE, currentPhaseId as phaseIdOf, isDirty, mergeDrafts, normalizedNote,
    persistedNote, preparedSignature, safeResourceUrl, withNote,
} from './facilitator-panel-model.mjs';

export { phaseIdOf as facilitatorCurrentPhaseId };

const copy = {
    en: {
        tab: 'Info & Notes', open: 'Open information and notes', title: 'Info & Notes', close: 'Close information and notes',
        widen: 'Widen panel', narrow: 'Narrow panel', jump: 'Jump to current phase', current: 'Current',
        event: 'Event', eventInformation: 'Event Information', eventNotes: 'Event Notes', phases: 'Phases',
        phaseInformation: 'Phase Information', resources: 'Resource links', phaseNotes: 'Phase Notes',
        addEventNote: 'Add event note …', addPhaseNote: 'Add phase note …', edit: 'Edit note', editEventNote: 'Edit event note', editPhaseNote: phase => `Edit phase note: ${phase}`,
        save: 'Save', discard: 'Discard edits', delete: 'Delete note', deleteConfirm: 'Delete this note?',
        phase: (number, title) => `Phase ${number}: ${title}`, minutes: minutes => `${minutes} min`, newTab: '(opens in a new tab)',
        saveFailed: 'The note could not be saved. Your text is kept. Please try again.',
        saveUncertain: 'Saving could not be confirmed. Your text is kept. Check the timer message before trying again.',
        closeFailed: 'Unsaved notes could not be saved, so the panel stays open. Your text is kept.',
        collapseFailed: 'The note could not be saved, so this section stays open. Your text is kept.',
    },
    de: {
        tab: 'Infos & Notizen', open: 'Infos & Notizen öffnen', title: 'Infos & Notizen', close: 'Infos & Notizen schließen',
        widen: 'Panel verbreitern', narrow: 'Panel verschmälern', jump: 'Zur aktuellen Phase', current: 'Aktuell',
        event: 'Event', eventInformation: 'Event-Informationen', eventNotes: 'Event-Notizen', phases: 'Phasen',
        phaseInformation: 'Phasen-Informationen', resources: 'Ressourcenlinks', phaseNotes: 'Phasen-Notizen',
        addEventNote: 'Event-Notiz hinzufügen …', addPhaseNote: 'Phasen-Notiz hinzufügen …', edit: 'Notiz bearbeiten', editEventNote: 'Event-Notiz bearbeiten', editPhaseNote: phase => `Phasen-Notiz bearbeiten: ${phase}`,
        save: 'Speichern', discard: 'Änderungen verwerfen', delete: 'Notiz löschen', deleteConfirm: 'Diese Notiz löschen?',
        phase: (number, title) => `Phase ${number}: ${title}`, minutes: minutes => `${minutes} Min.`, newTab: '(öffnet in neuem Tab)',
        saveFailed: 'Die Notiz konnte nicht gespeichert werden. Dein Text bleibt erhalten. Bitte erneut versuchen.',
        saveUncertain: 'Das Speichern konnte nicht bestätigt werden. Dein Text bleibt erhalten. Prüfe die Timer-Meldung, bevor du es erneut versuchst.',
        closeFailed: 'Ungespeicherte Notizen konnten nicht gespeichert werden. Das Panel bleibt geöffnet, dein Text bleibt erhalten.',
        collapseFailed: 'Die Notiz konnte nicht gespeichert werden. Dieser Bereich bleibt geöffnet, dein Text bleibt erhalten.',
    },
};

const IDLE_MS = 3500;
const ICON_PATHS = { close: 'M6 6l12 12M18 6 6 18', widen: 'M14 5l-7 7 7 7M20 5l-7 7 7 7', narrow: 'M10 5l7 7-7 7M4 5l7 7-7 7', jump: 'M12 4v12m-5-5 5 5 5-5M5 20h14', edit: 'M4 20h4L19 9l-4-4L4 16Zm9-13 4 4' };

function svg(path) {
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('viewBox', '0 0 24 24'); icon.setAttribute('aria-hidden', 'true'); icon.setAttribute('focusable', 'false');
    icon.classList.add('facilitator-icon');
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path'); line.setAttribute('d', path);
    icon.append(line);
    return icon;
}

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function iconButton(path, className) {
    const button = el('button', `facilitator-icon-button ${className ?? ''}`.trim());
    button.type = 'button'; button.append(svg(path));
    return button;
}

export function createFacilitatorPanel({ panel, tab, onSaveNotes, onOpenChange = () => {}, confirm = message => window.confirm(message) }) {
    let language = 'en';
    let state = null;
    let executionId = null;
    let open = false;
    let width = 'narrow';
    let initialized = false;
    let rundownExpanded = false;
    let lastSignature = null;
    let lastLanguage = null;
    let lastNotes = null;
    let lastCurrent;
    let closing = false;
    let feedback = '';
    let idleTimer = 0;
    let frameSignature = '';
    let visible = false;
    let savedScroll = 0;
    const expanded = new Map();
    const editors = new Map();
    const noteBlocks = new Map();
    const t = () => copy[language];

    // Static frame, built once; section content is rebuilt only for prepared or language changes.
    const toolbar = el('div', 'facilitator-toolbar');
    const title = el('h2', 'facilitator-title'); title.id = 'facilitator-title'; title.tabIndex = -1;
    const widthButton = iconButton(ICON_PATHS.widen, 'facilitator-width');
    const closeButton = iconButton(ICON_PATHS.close, 'facilitator-close');
    toolbar.append(title, widthButton, closeButton);
    const readout = el('div', 'facilitator-readout'); readout.setAttribute('aria-hidden', 'true');
    const readoutTime = el('span', 'facilitator-readout-time'); const readoutStatus = el('span', 'facilitator-readout-status');
    readout.append(readoutTime, readoutStatus);
    const scroll = el('div', 'facilitator-scroll');
    const feedbackNode = el('p', 'facilitator-feedback'); feedbackNode.setAttribute('role', 'alert'); feedbackNode.hidden = true;
    const content = el('div', 'facilitator-content');
    scroll.append(feedbackNode, content);
    panel.replaceChildren(toolbar, readout, scroll);
    panel.setAttribute('aria-labelledby', title.id);
    tab.replaceChildren(svg('M4 5h16v14H4Zm10 0v14'), el('span', 'facilitator-tab-label'));

    tab.addEventListener('click', () => setOpen(true));
    // Escape is Save & Close for the Panel only; it never reaches page-level shortcuts.
    panel.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
        event.preventDefault(); event.stopPropagation();
        void requestClose();
    });
    closeButton.addEventListener('click', () => { void requestClose(); });
    widthButton.addEventListener('click', () => { width = width === 'narrow' ? 'wide' : 'narrow'; renderFrame(); onOpenChange(); });

    function wake() {
        tab.classList.remove('facilitator-tab-idle');
        clearTimeout(idleTimer);
        idleTimer = setTimeout(() => tab.classList.add('facilitator-tab-idle'), IDLE_MS);
    }
    for (const type of ['pointermove', 'pointerdown', 'keydown', 'touchstart', 'wheel']) {
        document.addEventListener(type, wake, { passive: true, capture: true });
    }
    tab.addEventListener('focus', wake);

    function currentId() { return state ? phaseIdOf(state.run) : null; }
    function plan() { return state?.execution.currentPlan; }
    function notes() { return state?.execution.workshopNotes ?? { rundown: '', phases: [] }; }
    function phaseTitle(phaseId) {
        const index = plan()?.phases.findIndex(phase => phase.id === phaseId) ?? -1;
        return index < 0 ? '' : t().phase(index + 1, plan().phases[index].title);
    }

    function setFeedback(message) {
        feedback = message;
        feedbackNode.textContent = message; feedbackNode.hidden = !message;
    }

    function renderFrame() {
        const signature = [language, width, open, feedback].join('|');
        if (signature === frameSignature) return;
        frameSignature = signature;
        tab.querySelector('.facilitator-tab-label').textContent = t().tab;
        tab.setAttribute('aria-label', t().open); tab.title = t().open;
        tab.setAttribute('aria-expanded', String(open)); tab.setAttribute('aria-controls', panel.id);
        title.textContent = t().title;
        closeButton.setAttribute('aria-label', t().close); closeButton.title = t().close;
        const widthLabel = width === 'narrow' ? t().widen : t().narrow;
        widthButton.replaceChildren(svg(width === 'narrow' ? ICON_PATHS.widen : ICON_PATHS.narrow));
        widthButton.setAttribute('aria-label', widthLabel); widthButton.title = widthLabel;
        panel.dataset.width = width;
        feedbackNode.textContent = feedback; feedbackNode.hidden = !feedback;
    }

    function disclosure(button, body, isOpen) {
        button.setAttribute('aria-expanded', String(isOpen));
        body.hidden = !isOpen;
    }

    function preparedText(className, text) {
        const node = el('p', `facilitator-prepared ${className ?? ''}`.trim(), text);
        return node;
    }

    function resourceList(resources) {
        const list = el('ul', 'facilitator-resources');
        for (const resource of resources) {
            const href = safeResourceUrl(resource.url);
            if (!href) continue;
            const link = el('a', undefined, resource.label);
            link.href = href; link.target = '_blank'; link.rel = 'noopener noreferrer';
            link.append(el('span', 'facilitator-visually-hidden', ` ${t().newTab}`));
            const item = el('li'); item.append(link); list.append(item);
        }
        return list.children.length ? list : null;
    }

    function noteLabel(key) { return key === RUNDOWN_NOTE ? t().eventNotes : t().phaseNotes; }

    function renderNote(key) {
        const block = noteBlocks.get(key);
        if (!block) return;
        const editor = editors.get(key);
        const saved = persistedNote(notes(), key);
        const fieldId = `facilitator-note-${key === RUNDOWN_NOTE ? 'event' : key}`;
        const existing = block.querySelector('textarea');
        if (editor && existing) {
            // Keep the focused field and its selection; refresh only actions and messages.
            existing.disabled = Boolean(editor.busy);
            block.querySelectorAll('[data-note-action]').forEach(button => {
                button.disabled = Boolean(editor.busy) || closing;
                if (button.dataset.noteAction === 'delete') button.hidden = !saved;
            });
            const error = block.querySelector('.facilitator-note-error');
            error.textContent = editor.error ?? ''; error.hidden = !editor.error;
            return;
        }
        block.replaceChildren();
        if (editor) {
            const label = el('label', 'facilitator-visually-hidden', key === RUNDOWN_NOTE ? t().eventNotes : `${t().phaseNotes} – ${phaseTitle(key)}`);
            label.htmlFor = fieldId;
            const field = el('textarea', 'facilitator-note-field'); field.id = fieldId; field.rows = 6; field.value = editor.draft;
            field.disabled = Boolean(editor.busy);
            field.addEventListener('input', () => { editor.draft = field.value; });
            const error = el('p', 'facilitator-note-error'); error.setAttribute('role', 'alert'); error.id = `${fieldId}-error`;
            error.textContent = editor.error ?? ''; error.hidden = !editor.error;
            field.setAttribute('aria-describedby', error.id);
            const actions = el('div', 'facilitator-note-actions');
            for (const [action, text, className] of [['save', t().save, 'facilitator-note-save'], ['discard', t().discard], ['delete', t().delete, 'facilitator-note-delete']]) {
                const button = el('button', className, text); button.type = 'button'; button.dataset.noteAction = action;
                button.disabled = Boolean(editor.busy) || closing;
                if (action === 'delete') button.hidden = !saved;
                button.addEventListener('click', () => noteAction(key, action));
                actions.append(button);
            }
            block.append(label, field, actions, error);
            return;
        }
        if (saved) {
            const text = el('p', 'facilitator-note-text', saved);
            text.addEventListener('click', () => beginEdit(key));
            const edit = iconButton(ICON_PATHS.edit, 'facilitator-note-edit');
            const name = key === RUNDOWN_NOTE ? t().editEventNote : t().editPhaseNote(plan()?.phases.find(phase => phase.id === key)?.title ?? '');
            edit.setAttribute('aria-label', name); edit.title = t().edit;
            edit.addEventListener('click', () => beginEdit(key));
            const row = el('div', 'facilitator-note-read'); row.append(text, edit);
            block.append(row);
        } else {
            const add = el('button', 'facilitator-note-add', key === RUNDOWN_NOTE ? t().addEventNote : t().addPhaseNote);
            add.type = 'button';
            if (key !== RUNDOWN_NOTE) add.setAttribute('aria-label', `${t().addPhaseNote} ${phaseTitle(key)}`);
            add.addEventListener('click', () => beginEdit(key));
            block.append(add);
        }
    }

    function focusNote(key) {
        const block = noteBlocks.get(key);
        (block?.querySelector('textarea') ?? block?.querySelector('.facilitator-note-edit, .facilitator-note-add'))?.focus({ preventScroll: true });
    }

    function beginEdit(key) {
        if (!editors.has(key)) editors.set(key, { draft: persistedNote(notes(), key), error: null, busy: false });
        renderNote(key);
        focusNote(key);
    }

    async function persist(keys, mutate) {
        const list = keys.map(key => editors.get(key)).filter(Boolean);
        list.forEach(editor => { editor.busy = true; editor.error = null; });
        keys.forEach(renderNote);
        let result;
        try { result = await onSaveNotes((current, currentPlan) => mutate(current, currentPlan ?? plan())); }
        catch { result = { status: 'error' }; }
        list.forEach(editor => { editor.busy = false; });
        if (result?.status === 'saved') return true;
        const message = result?.status === 'uncertain' ? t().saveUncertain : t().saveFailed;
        list.forEach(editor => { editor.error = message; });
        keys.forEach(renderNote);
        return false;
    }

    async function noteAction(key, action) {
        const editor = editors.get(key);
        if (!editor || editor.busy) return;
        if (action === 'discard') { editors.delete(key); renderNote(key); focusNote(key); return; }
        if (action === 'delete' && !confirm(t().deleteConfirm)) return;
        const text = action === 'delete' ? '' : editor.draft;
        if (action === 'save' && !isDirty(notes(), key, text)) { editors.delete(key); renderNote(key); focusNote(key); return; }
        const saved = await persist([key], (current, currentPlan) => withNote(current, key, text, currentPlan));
        if (!saved || editors.get(key) !== editor) return;
        editors.delete(key); renderNote(key); focusNote(key);
    }

    function dirtyKeys(keys = [...editors.keys()]) {
        return keys.filter(key => editors.has(key) && isDirty(notes(), key, editors.get(key).draft));
    }

    // Collapsing a section with an open note is Save & Close for that note only.
    async function collapse(key, apply) {
        const editor = editors.get(key);
        if (editor?.busy) return;
        if (editor && dirtyKeys([key]).length) {
            const saved = await persist([key], (current, currentPlan) => withNote(current, key, editor.draft, currentPlan));
            if (!saved) { editor.error = t().collapseFailed; renderNote(key); return; }
        }
        editors.delete(key);
        apply();
        renderNote(key);
    }

    function buildEvent() {
        const section = el('section', 'facilitator-event');
        const heading = el('h3', 'facilitator-section-heading');
        const toggle = el('button', 'facilitator-disclosure'); toggle.type = 'button';
        const label = el('span', 'facilitator-disclosure-copy');
        label.append(el('span', 'facilitator-kicker', t().event), el('span', 'facilitator-disclosure-title', plan().name));
        toggle.append(label, svg('m6 9 6 6 6-6'));
        heading.append(toggle);
        const body = el('div', 'facilitator-section-body'); body.id = 'facilitator-event-body';
        toggle.setAttribute('aria-controls', body.id);
        if (plan().preparedInformation.trim()) {
            body.append(el('h4', 'facilitator-label', t().eventInformation), preparedText('', plan().preparedInformation));
        }
        const notesHeading = el('h4', 'facilitator-label facilitator-notes-label', t().eventNotes);
        const block = el('div', 'facilitator-note'); noteBlocks.set(RUNDOWN_NOTE, block);
        body.append(notesHeading, block);
        disclosure(toggle, body, rundownExpanded);
        toggle.addEventListener('click', () => {
            if (!rundownExpanded) { rundownExpanded = true; disclosure(toggle, body, true); return; }
            void collapse(RUNDOWN_NOTE, () => { rundownExpanded = false; disclosure(toggle, body, false); });
        });
        section.append(heading, body);
        return section;
    }

    function buildPhase(phase, index) {
        const item = el('li', 'facilitator-phase'); item.dataset.phaseId = phase.id;
        const heading = el('h3', 'facilitator-section-heading');
        const toggle = el('button', 'facilitator-disclosure facilitator-phase-toggle'); toggle.type = 'button';
        const copyNode = el('span', 'facilitator-disclosure-copy');
        const meta = el('span', 'facilitator-kicker');
        meta.append(el('span', undefined, `${String(index + 1).padStart(2, '0')} · ${t().minutes(Math.round(phase.durationSeconds / 60))}`));
        const badge = el('span', 'facilitator-current-badge', t().current); badge.hidden = true;
        meta.append(badge);
        copyNode.append(meta, el('span', 'facilitator-disclosure-title', phase.title));
        toggle.append(copyNode, svg('m6 9 6 6 6-6'));
        heading.append(toggle);
        const body = el('div', 'facilitator-section-body'); body.id = `facilitator-phase-${index}`;
        toggle.setAttribute('aria-controls', body.id);
        // Empty prepared sections are omitted; the phase and its note entry always remain.
        if (phase.notes.trim()) body.append(el('h4', 'facilitator-label', t().phaseInformation), preparedText('', phase.notes));
        const links = resourceList(phase.resources);
        if (links) body.append(el('h4', 'facilitator-label', t().resources), links);
        const block = el('div', 'facilitator-note'); noteBlocks.set(phase.id, block);
        body.append(el('h4', 'facilitator-label facilitator-notes-label', t().phaseNotes), block);
        disclosure(toggle, body, Boolean(expanded.get(phase.id)));
        toggle.addEventListener('click', () => {
            if (!expanded.get(phase.id)) { expanded.set(phase.id, true); disclosure(toggle, body, true); return; }
            void collapse(phase.id, () => { expanded.set(phase.id, false); disclosure(toggle, body, false); });
        });
        item.append(heading, body);
        return item;
    }

    function buildContent() {
        noteBlocks.clear();
        const fragment = document.createDocumentFragment();
        fragment.append(buildEvent());
        const head = el('div', 'facilitator-phases-head');
        head.append(el('h3', 'facilitator-phases-title', t().phases));
        const jump = el('button', 'facilitator-jump'); jump.type = 'button';
        jump.append(svg(ICON_PATHS.jump), el('span', undefined, t().jump));
        jump.addEventListener('click', jumpToCurrent);
        head.append(jump);
        const list = el('ol', 'facilitator-phases');
        plan().phases.forEach((phase, index) => list.append(buildPhase(phase, index)));
        fragment.append(head, list);
        content.replaceChildren(fragment);
        for (const key of noteBlocks.keys()) renderNote(key);
        lastCurrent = undefined;
        renderCurrent();
    }

    // The marker follows the authoritative phase; nothing else moves.
    function renderCurrent() {
        const current = currentId();
        if (current === lastCurrent) return;
        lastCurrent = current;
        content.querySelectorAll('.facilitator-phase').forEach(item => {
            const isCurrent = item.dataset.phaseId === current;
            item.classList.toggle('facilitator-phase-current', isCurrent);
            item.querySelector('.facilitator-current-badge').hidden = !isCurrent;
            const toggle = item.querySelector('.facilitator-phase-toggle');
            if (isCurrent) toggle.setAttribute('aria-current', 'step'); else toggle.removeAttribute('aria-current');
        });
        const jump = content.querySelector('.facilitator-jump');
        if (jump) jump.hidden = current === null;
    }

    function jumpToCurrent() {
        const current = currentId();
        if (current === null) return;
        const item = [...content.querySelectorAll('.facilitator-phase')].find(node => node.dataset.phaseId === current);
        if (!item) return;
        expanded.set(current, true);
        disclosure(item.querySelector('.facilitator-phase-toggle'), item.querySelector('.facilitator-section-body'), true);
        const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
        item.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' });
        item.querySelector('.facilitator-phase-toggle').focus({ preventScroll: true });
    }

    function setOpen(next) {
        if (next === open || !state) return;
        open = next;
        if (open && !initialized) {
            initialized = true;
            const current = currentId();
            if (current !== null) expanded.set(current, true);
            buildContent();
        }
        if (!open) wake();
        sync();
        onOpenChange();
        if (open) title.focus({ preventScroll: true });
        else tab.focus({ preventScroll: true });
    }

    // Closing the Panel is Save & Close for every changed draft, in one write.
    async function requestClose() {
        if (!open || closing) return open === false;
        if ([...editors.values()].some(editor => editor.busy)) return false;
        const keys = dirtyKeys();
        if (keys.length) {
            closing = true;
            const drafts = keys.map(key => [key, editors.get(key).draft]);
            const saved = await persist(keys, (current, currentPlan) => mergeDrafts(current, drafts, currentPlan));
            closing = false;
            if (!saved) { setFeedback(t().closeFailed); keys.forEach(renderNote); return false; }
        }
        setFeedback('');
        for (const key of [...editors.keys()]) { editors.delete(key); renderNote(key); }
        setOpen(false);
        return true;
    }

    function sync() {
        const available = Boolean(state?.available);
        const show = available && open;
        // Hidden boxes lose their scroll offset; keep the reading position for the same Event.
        if (visible && !show) savedScroll = scroll.scrollTop;
        tab.hidden = !available || open;
        panel.hidden = !show;
        if (!visible && show) scroll.scrollTop = savedScroll;
        visible = show;
        renderFrame();
    }

    function reset() {
        executionId = null; open = false; initialized = false; rundownExpanded = false;
        expanded.clear(); editors.clear(); noteBlocks.clear(); content.replaceChildren();
        lastSignature = null; lastNotes = null; lastCurrent = undefined; closing = false; setFeedback('');
        scroll.scrollTop = 0; savedScroll = 0; frameSignature = '';
    }

    return Object.freeze({
        // state: { available, execution, run, readout: { time, status, visualState } }
        update(next, nextLanguage) {
            language = nextLanguage === 'de' ? 'de' : 'en';
            if (!next?.execution) {
                const wasOpen = open;
                if (executionId !== null) reset();
                state = null; sync();
                if (wasOpen) onOpenChange();
                return;
            }
            if (next.execution.id !== executionId) { reset(); executionId = next.execution.id; }
            state = next;
            const signature = preparedSignature(next.execution.currentPlan);
            if (initialized && (signature !== lastSignature || language !== lastLanguage)) buildContent();
            lastSignature = signature; lastLanguage = language;
            // Re-render only notes whose persisted text changed, so focus elsewhere is never disturbed.
            const notesNow = next.execution.workshopNotes;
            if (initialized && lastNotes) {
                for (const key of noteBlocks.keys()) if (persistedNote(lastNotes, key) !== persistedNote(notesNow, key)) renderNote(key);
            }
            lastNotes = notesNow;
            if (initialized) renderCurrent();
            if (readoutTime.textContent !== next.readout.time) readoutTime.textContent = next.readout.time;
            if (readoutStatus.textContent !== next.readout.status) readoutStatus.textContent = next.readout.status;
            readout.dataset.visualState = next.readout.visualState;
            sync();
        },
        get open() { return open && Boolean(state?.available); },
        get width() { return width; },
        hasUnsavedDrafts() { return dirtyKeys().length > 0; },
        // Complete snapshot for Suspend/Complete: persisted notes plus every changed draft.
        notesForExit(workshopNotes, currentPlan) {
            return mergeDrafts(workshopNotes, [...editors.entries()].map(([key, editor]) => [key, editor.draft]), currentPlan);
        },
        requestClose,
        reset() { const wasOpen = open; reset(); state = null; sync(); if (wasOpen) onOpenChange(); },
        normalizedNote,
    });
}
