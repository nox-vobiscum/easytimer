import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Reuse Package 04's real Store/Workspace fixture and its guarded cleanup.
export async function checkLibraryCards({ evaluate, cdp, waitForBrowserState }) {
    const state = expression => evaluate(`(() => { const f = libraryFixture, root = f.root; return ${expression}; })()`);
    const wait = expression => waitForBrowserState(`(() => { const root = libraryFixture.root; return ${expression}; })()`, 'Card state did not settle');
    const click = selector => state(`root.querySelector(${JSON.stringify(selector)}).click()`);
    const press = async (key, code) => {
        await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key === ' ' ? 'Space' : key, windowsVirtualKeyCode: code,
            ...(key === 'Enter' ? { text: '\r' } : {}) });
        await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key === ' ' ? 'Space' : key, windowsVirtualKeyCode: code });
    };
    await evaluate(`(async () => {
        const f = libraryFixture;
        const [domain, storage, runtime] = await Promise.all([import('/js/editor-domain.mjs'),
            import('/js/editor-storage.mjs'), import('/js/execution-runtime.mjs')]);
        const source = f.seed.templates[0];
        const names = ['A — Strategieworkshop: gemeinsame Ziele, Entscheidungen und nächste Schritte / Strategy workshop and next steps',
            'B — Offene Vorbereitung / Open preparation', 'C — Teamplanung / Team planning',
            'D — Moderationstraining / Facilitation training', 'E — Konferenz / Conference'];
        const categories = ['workshop', 'uncategorized', 'meeting', 'training', 'conference'];
        const templates = names.map((name, i) => ({ ...structuredClone(source), id: 'card-' + i,
            plan: { ...structuredClone(source.plan), name, category: categories[i] } }));
        templates[1].plan.phases = [];
        templates[2].plan.phases.push({ ...structuredClone(source.plan.phases[0]), id: 'untimed', durationSeconds: null });
        templates[4].plan.phases.push({ ...structuredClone(source.plan.phases[0]), id: 'closing', durationSeconds: 120 });
        const executions = structuredClone(f.seed.executions);
        const byId = id => executions.find(entry => entry.execution.id === id);
        byId('planned-old').execution.currentPlan = structuredClone(templates[0].plan);
        byId('planned-new').execution.currentPlan = structuredClone(templates[2].plan);
        executions.push({ execution: domain.createPlannedExecution(templates[1], 'planned-zero'), suspendedCheckpoint: null });
        byId('active').execution.currentPlan.name = 'Workshop im Timer / Workshop in progress';
        byId('suspended-old').execution.currentPlan.name = 'Für später vorbereitet / Prepared for later';
        byId('suspended-old').execution.source = { kind: 'builtin', id: 'example-rundown' };
        byId('completed-old').execution.currentPlan.name = 'Vorheriges Event / Previous event';
        // A started suspension needs a real frozen checkpoint, not a synthetic lifecycle flag.
        const now = 1796284800000;
        let suspended = domain.activatePlannedExecution(domain.createPlannedExecution(templates[3], 'suspended-new'));
        let record = storage.validateEditorStoreRecord({ ...f.empty, revision: 1,
            executions: [{ execution: suspended, suspendedCheckpoint: null }],
            activeRuntime: runtime.prepareReadyExecutionRuntime(suspended, 'card-run', now) });
        record = storage.startReadyExecutionInRecord(record, { executionId: suspended.id, expectedAggregateRevision: record.revision,
            expectedExecutionRevision: suspended.revision, expectedRuntimeRevision: suspended.runtimeRevision,
            attemptId: 'card-attempt', startedAt: now });
        suspended = record.executions[0].execution;
        record = storage.suspendActiveExecutionInRecord(record, { executionId: suspended.id, expectedAggregateRevision: record.revision,
            expectedExecutionRevision: suspended.revision, expectedRuntimeRevision: suspended.runtimeRevision,
            expectedAttemptId: suspended.attempt.id, expectedRunId: 'card-run', suspendedAt: now + 1000,
            workshopNotes: { rundown: '', phases: [] } });
        executions[executions.findIndex(entry => entry.execution.id === suspended.id)] = record.executions[0];
        byId('completed-new').execution = domain.completeStartedExecution(domain.startActiveExecution(
            domain.activatePlannedExecution(domain.createPlannedExecution(templates[4], 'completed-new')), 'archive-attempt', now, 'archive-run'),
            { completedAt: now + 3600000, workshopOvertimeMs: 0, workshopNotes: { rundown: '', phases: [] } });
        f.cardSeed = storage.validateEditorStoreRecord({ ...f.seed, templates, executions });
        f.cardWrites = f.writes; await f.reset(f.cardSeed);
    })()`);
    const originalTheme = await evaluate('document.documentElement.dataset.theme');
    const before = await state('f.raw');
    const metrics = [];
    try {
        const actions = id => state(`[...root.querySelector('[data-native-record-id="${id}"] .native-entry-actions').children].map(node => node.textContent)`);
        assert.deepEqual(await actions('card-0'), ['Start Event', 'Plan Event', 'Edit', 'Export JSON', 'Delete']);
        assert.deepEqual(await actions('card-1'), ['Edit', 'Plan Event', 'Export JSON', 'Delete']);
        assert.deepEqual(await actions('card-2'), ['Edit', 'Plan Event', 'Export JSON', 'Delete']);
        assert.equal(await state(`root.querySelector('[data-native-record-id=card-1] .native-entry-summary').textContent`), '0 min0 phases');
        assert.equal(await state(`root.querySelector('[data-native-record-id=card-2] .native-entry-summary').textContent`), '1 min2 phases');
        assert.equal(await state(`root.querySelector('[data-native-record-id=card-2] .start-unavailable').textContent`), '1 timebox missing. Set it before starting.');
        await click('[data-library-tab=events]'); await click('[data-library-disclosure=completed]');
        for (const [id, expected] of [
            ['planned-old', ['Start Event', 'Edit', 'Export JSON']], ['planned-new', ['Edit', 'Export JSON']],
            ['planned-zero', ['Edit', 'Export JSON']], ['active', ['Back to Timer']],
            ['suspended-old', ['Resume in Timer', 'Keep Rundown and reset progress', 'Discard Event']],
            ['suspended-new', ['Resume in Timer', 'Keep Rundown and reset progress', 'Discard Event', 'Complete Event']],
            ['completed-new', ['View archive']],
        ]) assert.deepEqual(await actions(id), expected, id);
        assert.equal(await state(`(() => { const card = root.querySelector('[data-native-record-id=active]');
            return parseFloat(getComputedStyle(card).borderTopWidth) > parseFloat(getComputedStyle(root.querySelector('[data-native-record-id=planned-old]')).borderTopWidth)
                && card.querySelector('.native-entry-actions button').getBoundingClientRect().width === card.querySelector('.native-entry-actions').getBoundingClientRect().width; })()`), true);
        for (const [id, expected, absent] of [
            ['suspended-old', ['Built-in source', 'example-rundown'], ['Attempt started', 'Completed']],
            ['suspended-new', ['Source Event Template', 'card-3', 'Attempt started'], ['Completed']],
            ['completed-new', ['Source Event Template', 'card-4', 'Attempt started', 'Completed'], []],
        ]) {
            await click(`[data-native-record-id=${id}] .native-entry-info`);
            const text = await state(`root.querySelector(':popover-open').textContent`);
            expected.forEach(value => assert.ok(text.includes(value), value));
            absent.forEach(value => assert.ok(!text.includes(value), value));
            await press('Escape', 27);
        }
        await click('[data-library-tab=templates]');
        const info = '[data-native-record-id=card-0] .native-entry-info';
        // F-003: focus and hover never open Info; native button activation toggles it.
        const expanded = () => state(`root.querySelector('${info}').getAttribute('aria-expanded')`);
        const settled = () => state('new Promise(resolve => setTimeout(resolve, 220))');
        await state(`root.querySelector('${info}').focus()`);
        await settled();
        assert.equal(await state(`!root.querySelector(':popover-open')`), true, 'focus alone stays closed');
        assert.equal(await expanded(), 'false');
        assert.equal(await state(`root.querySelector('${info}').title`), 'Show details & metadata');
        await press('Enter', 13);
        await wait(`Boolean(root.querySelector(':popover-open'))`);
        assert.equal(await expanded(), 'true');
        assert.equal(await state(`root.querySelector('${info}').hasAttribute('title')`), false, 'tooltip suppressed while Info is open');
        assert.equal(await state(`root.querySelector(':popover-open h4').textContent`), await state(`root.querySelector('[data-native-record-id=card-0] h3').textContent`));
        await press('Tab', 9);
        assert.equal(await state(`document.activeElement.textContent`), 'Close information');
        await press('Escape', 27);
        assert.equal(await state(`document.activeElement.matches('${info}') && !root.querySelector(':popover-open')`), true);
        for (const [key, code] of [['Enter', 13], [' ', 32]]) {
            await press(key, code);
            await wait(`Boolean(root.querySelector(':popover-open'))`);
            assert.equal(await expanded(), 'true');
            await press(key, code);
            await settled();
            assert.equal(await state(`!root.querySelector(':popover-open')`), true, 'repeated keyboard activation closes');
            assert.equal(await expanded(), 'false');
        }
        await press('Enter', 13);
        await click(':popover-open button');
        assert.equal(await state(`document.activeElement.matches('${info}') && !root.querySelector(':popover-open')`), true);
        await state(`(() => { root.querySelector('[data-library-tab=templates]').focus(); root.querySelector('${info}').scrollIntoView({block:'center'}); })()`);
        const point = await state(`(() => { const b = root.querySelector('${info}').getBoundingClientRect(); return {x:b.x+b.width/2,y:b.y+b.height/2}; })()`);
        const pointerClick = async position => {
            await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', ...position, button: 'left', clickCount: 1 });
            await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', ...position, button: 'left', clickCount: 1 });
        };
        await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point });
        await settled();
        assert.equal(await state(`!root.querySelector(':popover-open')`), true, 'hover alone stays closed');
        await pointerClick(point);
        await wait(`Boolean(root.querySelector(':popover-open'))`);
        await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 });
        await state(`root.querySelector('[data-library-tab=templates]').focus({preventScroll:true})`);
        await settled();
        assert.equal(await state(`Boolean(root.querySelector(':popover-open'))`), true, 'pointer/focus departure does not dismiss explicit Info');
        await pointerClick(point);
        await wait(`!root.querySelector(':popover-open')`);
        assert.equal(await expanded(), 'false');
        await pointerClick(point);
        await pointerClick({ x: 2, y: 2 });
        await wait(`!root.querySelector(':popover-open')`);
        assert.equal(await expanded(), 'false', 'outside click synchronizes expanded state');
        // Real touch toggles on each tap, without hover or focus opening first.
        await cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
        const tap = async () => {
            await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{...point, radiusX: 2, radiusY: 2}] });
            await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        };
        await tap();
        await wait(`Boolean(root.querySelector(':popover-open'))`);
        assert.equal(await expanded(), 'true');
        await tap();
        await wait(`!root.querySelector(':popover-open')`);
        assert.equal(await expanded(), 'false');
        await tap();
        await wait(`Boolean(root.querySelector(':popover-open'))`);
        await cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
        await pointerClick({ x: 2, y: 2 });
        await wait(`!root.querySelector(':popover-open')`);
        for (const language of ['de', 'en']) {
            await state(`f.workspace.setLanguage('${language}')`);
            assert.deepEqual(await state(`[...root.querySelectorAll('[data-library-panel=templates] .native-entry-category')].map(node => node.getAttribute('aria-label'))`),
                language === 'de' ? ['Rundown-Kategorie: Workshop', 'Rundown-Kategorie: Ohne Kategorie', 'Rundown-Kategorie: Besprechung', 'Rundown-Kategorie: Training', 'Rundown-Kategorie: Konferenz']
                    : ['Rundown category: Workshop', 'Rundown category: Uncategorized', 'Rundown category: Meeting', 'Rundown category: Training', 'Rundown category: Conference']);
            assert.equal(await state(`root.querySelector('${info}').title`), language === 'de' ? 'Details & Metadaten anzeigen' : 'Show details & metadata');
            for (const theme of ['light', 'dark']) {
                await evaluate(`document.querySelector('#preferences [data-theme=${theme}]').click()`);
                for (const [width, height] of [[1440, 1000], [1024, 768], [390, 844], [320, 740]]) {
                    await cdp('Emulation.setDeviceMetricsOverride', { width, height, mobile: false, deviceScaleFactor: 1 });
                    for (const tab of ['templates', 'events']) {
                        await click(`[data-library-tab=${tab}]`);
                        await state('new Promise(resolve => { scrollTo(0,0); requestAnimationFrame(() => requestAnimationFrame(resolve)); })');
                        const measurements = await state(`(() => {
                            const violations = [];
                            if (document.documentElement.scrollWidth > innerWidth) violations.push('page overflow');
                            const cards = [...root.querySelectorAll('[data-library-panel=${tab}] .native-library-card')];
                            for (const card of cards) {
                                if (!card.checkVisibility()) continue;
                                const visibleText = card.querySelector('.native-entry-content').innerText;
                                if (visibleText.includes('ID:') || visibleText.includes('Revision:')) violations.push('technical metadata on Card');
                                const title = card.querySelector('h3');
                                if (title.clientHeight > parseFloat(getComputedStyle(title).lineHeight) * 2 + 1) violations.push('title exceeds two lines');
                                if (!card.querySelector('.native-entry-category[aria-label] svg')) violations.push('missing accessible category');
                                for (const control of card.querySelectorAll('button')) {
                                    if (!control.checkVisibility()) continue;
                                    const b = control.getBoundingClientRect();
                                    if (b.width < 44 || b.height < 44 || b.left < 0 || b.right > innerWidth + .5 || control.scrollWidth > control.clientWidth)
                                        violations.push('control bounds: ' + control.textContent);
                                    if (control.closest('.native-entry-actions') && getComputedStyle(control).backgroundColor !== 'rgba(0, 0, 0, 0)')
                                        violations.push('filled resting action');
                                }
                            }
                            return { width: innerWidth, tab: '${tab}', violations, cards: cards.length };
                        })()`);
                        assert.deepEqual(measurements.violations, [], `${language}/${theme}/${width}/${tab}`);
                        metrics.push({ language, theme, ...measurements });
                        if (tab === 'events') assert.equal(await state(`([...root.querySelectorAll('.native-library-disclosure')].every(control => {
                            const [chevron,label,count] = control.children, a=label.getBoundingClientRect(), b=count.getBoundingClientRect();
                            return b.left-a.right >= 0 && b.left-a.right <= 9 && control.getBoundingClientRect().width > b.width+a.width;
                        }))`), true, 'count beside label; disclosure remains full width');
                        if (tab === 'templates') {
                            assert.equal(await state(`root.querySelector('[data-native-record-id=card-1] .native-entry-summary').textContent`), language === 'de' ? '0 Min.0 Phasen' : '0 min0 phases');
                            assert.equal(await state(`root.querySelector('[data-native-record-id=card-3] .native-entry-summary').textContent`), language === 'de' ? '1 Min.1 Phase' : '1 min1 phase');
                        }
                        if (process.env.EASYTIMER_SCREENSHOT_DIR) {
                            const { cssContentSize } = await cdp('Page.getLayoutMetrics');
                            const shot = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true,
                                clip: { x: 0, y: 0, width: cssContentSize.width, height: cssContentSize.height, scale: 1 } });
                            await writeFile(join(process.env.EASYTIMER_SCREENSHOT_DIR, `cards-${tab}-${language}-${theme}-${width}.png`), Buffer.from(shot.data, 'base64'));
                        }
                    }
                    // Open near the bottom/right; resize/scroll must keep Info inside the viewport.
                    await click('[data-library-tab=templates]');
                    await state(`root.querySelector('[data-native-record-id=card-4] .native-entry-info').scrollIntoView({block:'end'})`);
                    await state('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
                    const edge = await state(`(() => { const b = root.querySelector('[data-native-record-id=card-4] .native-entry-info').getBoundingClientRect();
                        return {x:b.x+b.width/2,y:b.y+b.height/2}; })()`);
                    await pointerClick(edge);
                    await wait(`Boolean(root.querySelector(':popover-open'))`);
                    await state('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
                    const bounds = await state(`(() => { const b = root.querySelector(':popover-open').getBoundingClientRect();
                        return b.left >= 8 && b.right <= innerWidth - 7 && b.top >= 8 && b.bottom <= innerHeight - 7; })()`);
                    assert.equal(bounds, true, 'Info viewport collision');
                    if (process.env.EASYTIMER_SCREENSHOT_DIR && ((language === 'de' && theme === 'dark') || (language === 'en' && theme === 'light'))) {
                        await press('Escape', 27);
                        await state(`root.querySelector('[data-native-record-id=card-0] .native-entry-info').scrollIntoView({block:'center'})`);
                        await click('[data-native-record-id=card-0] .native-entry-info');
                        const shot = await cdp('Page.captureScreenshot', { format: 'png' });
                        await writeFile(join(process.env.EASYTIMER_SCREENSHOT_DIR, `cards-info-${language}-${theme}-${width}.png`), Buffer.from(shot.data, 'base64'));
                    }
                    await press('Escape', 27);
                }
            }
        }
        await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 740, mobile: true, deviceScaleFactor: 1 });
        await click('[data-library-tab=templates]');
        await click('[data-native-record-id=card-0] .native-entry-info');
        await cdp('Emulation.setPageScaleFactor', { pageScaleFactor: 1.75 });
        await wait(`(() => { const b=root.querySelector(':popover-open').getBoundingClientRect(), v=visualViewport;
            return v.scale > 1.7 && b.left >= v.offsetLeft+7 && b.right <= v.offsetLeft+v.width-7 && b.top >= v.offsetTop+7 && b.bottom <= v.offsetTop+v.height-7; })()`);
        await state('scrollBy(0,80)');
        await wait(`(() => { const b=root.querySelector(':popover-open').getBoundingClientRect(), v=visualViewport;
            return b.left >= v.offsetLeft+7 && b.right <= v.offsetLeft+v.width-7 && b.top >= v.offsetTop+7 && b.bottom <= v.offsetTop+v.height-7; })()`);
        await press('Escape', 27);
        await cdp('Emulation.setPageScaleFactor', { pageScaleFactor: 1 });
        // Context changes close Info and preserve deliberate tab/disclosure state without any writes.
        await click('[data-native-record-id=card-0] .native-entry-info');
        await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 320, mobile: false, deviceScaleFactor: 1 });
        await wait(`(() => { const b = root.querySelector(':popover-open').getBoundingClientRect(); return b.top >= 8 && b.bottom <= innerHeight - 7; })()`);
        await press('Escape', 27);
        // Model a panned/zoomed visual viewport independently of the Editor keyboard layout.
        assert.equal(await state(`(() => {
            const descriptor = Object.getOwnPropertyDescriptor(window, 'visualViewport');
            const viewport = Object.assign(new EventTarget(), { offsetLeft: 20, offsetTop: 10, width: 300, height: 240 });
            Object.defineProperty(window, 'visualViewport', { configurable: true, value: viewport });
            try {
                root.querySelector('[data-native-record-id=card-0] .native-entry-info').click();
                Object.assign(viewport, { offsetLeft: 60, offsetTop: 40, width: 240, height: 180 });
                viewport.dispatchEvent(new Event('resize')); viewport.dispatchEvent(new Event('scroll'));
                const panel = root.querySelector(':popover-open'), b = panel.getBoundingClientRect();
                return b.left >= 68 && b.right <= 293 && b.top >= 48 && b.bottom <= 213 && panel.scrollHeight > panel.clientHeight;
            } finally {
                root.querySelector(':popover-open button')?.click();
                Object.defineProperty(window, 'visualViewport', descriptor);
            }
        })()`), true);
        await click('[data-native-record-id=card-0] .native-entry-info');
        await click('[data-library-tab=events]');
        assert.equal(await state(`!root.querySelector(':popover-open') && root.querySelector('[data-library-disclosure=completed]').getAttribute('aria-expanded') === 'true'`), true);
        await click('[data-native-record-id=active] .native-entry-info');
        await click('[data-library-disclosure=active]');
        assert.equal(await state(`!root.querySelector(':popover-open')`), true);
        assert.equal(await state('f.raw'), before);
        assert.equal(await state('f.writes'), await state('f.cardWrites'));
        if (process.env.EASYTIMER_SCREENSHOT_DIR) await writeFile(join(process.env.EASYTIMER_SCREENSHOT_DIR, 'cards-metrics.json'), JSON.stringify(metrics, null, 2) + '\n');
        console.log('PASS: shared Cards preserve every lifecycle action; actual zero/singular/plural phase counts, summed/missing duration, five accessible Rundown categories, full Info/provenance/actual dates, explicit click/Enter/Space/touch toggle, hover/focus staying closed, dismissal and focus return; 320/390/1024/1440, DE/EN and Light/Dark geometry/outline checks; no Store writes.');
    } finally {
        await cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
        await state(`(async () => { f.workspace.setLanguage('en'); await f.reset(f.seed); })()`);
        await cdp('Emulation.clearDeviceMetricsOverride');
        await evaluate(`document.querySelector('#preferences [data-theme=${originalTheme}]').click()`);
    }
}
