import assert from 'node:assert/strict';

// Synthetic VisualViewport/scroll-clamp feedback is a regression model, not an
// iPhone keyboard emulator. Actual installed iPhone acceptance is a release gate.
export async function checkEditorKeyboard({ evaluate, click, cdp, waitForBrowserState, acceptExpectedConfirm }) {
    await cdp('Emulation.setDeviceMetricsOverride', {
        width: 390, height: 844, screenWidth: 390, screenHeight: 844, mobile: true, deviceScaleFactor: 1,
    });
    await click('[data-language="en"]');
    await evaluate(`(() => {
        const viewport = new EventTarget();
        Object.assign(viewport, { height: innerHeight, offsetTop: 0, scale: 1 });
        window.keyboardProbe = {
            viewport, descriptor: Object.getOwnPropertyDescriptor(window, 'visualViewport'),
            scrollBy: window.scrollBy, scrollTo: window.scrollTo,
            scrollIntoView: Element.prototype.scrollIntoView, scrolls: [], mutations: 0, layouts: 0,
        };
        Object.defineProperty(window, 'visualViewport', { configurable: true, value: viewport });
    })()`);
    try {
        await click('#home-editor');
        await waitForBrowserState(`Boolean(document.querySelector('#planner .planner-top'))`, 'Keyboard Editor library');
        await evaluate(`[...document.querySelectorAll('#planner button')].find(b => b.textContent === 'New Event Template').click()`);
        await waitForBrowserState(`Boolean(document.querySelector('#planner [data-field="name"]'))`, 'Keyboard Editor draft');
        await evaluate(`(() => {
            const p = keyboardProbe, root = document.querySelector('#planner');
            p.root = root; p.field = root.querySelector('[data-field="name"]');
            p.field.value = 'IOS-001 retained raw edit'; p.field.dispatchEvent(new Event('input', { bubbles: true }));
            p.field.focus();
            p.bytes = JSON.stringify(Object.keys(localStorage).sort().map(key => [key, localStorage.getItem(key)]));
            p.bounds = p.field.getBoundingClientRect;
            // A clamped/obscured field can remain outside the visual viewport
            // after a scroll request. Feed resulting viewport events back in.
            p.field.getBoundingClientRect = () => ({ top: 900, bottom: 944, height: 44 });
            window.scrollBy = (...args) => { p.scrolls.push(['by', args]); p.viewport.dispatchEvent(new Event('scroll')); };
            window.scrollTo = (...args) => { p.scrolls.push(['to', args]); };
            Element.prototype.scrollIntoView = function (...args) { p.scrolls.push(['into', args]); };
            p.observer = new MutationObserver(records => {
                p.mutations += records.length; p.viewport.dispatchEvent(new Event('resize'));
            });
            p.layoutObserver = new ResizeObserver(() => {
                p.layouts++; p.viewport.dispatchEvent(new Event('resize'));
            });
            p.layoutObserver.observe(root.querySelector('.native-workspace-save-actions'));
            p.observer.observe(root, { attributes: true, attributeFilter: ['class', 'style'] });
            p.viewport.height = 300;
        })()`);
        const frames = () => evaluate(`new Promise(resolve => {
            let remaining = 12;
            const tick = () => {
                for (let n = 0; n < 20; n++) {
                    keyboardProbe.viewport.dispatchEvent(new Event('resize'));
                    keyboardProbe.viewport.dispatchEvent(new Event('scroll'));
                }
                if (--remaining) requestAnimationFrame(tick); else requestAnimationFrame(resolve);
            }; requestAnimationFrame(tick);
        })`);
        await frames();
        const feedback = await evaluate(`({ scrollRequests: keyboardProbe.scrolls.length,
            layoutMutations: keyboardProbe.mutations, layoutNotifications: keyboardProbe.layouts,
            position: getComputedStyle(keyboardProbe.root.querySelector('.native-workspace-save-actions')).position })`);
        console.log('IOS-001 feedback probe: ' + JSON.stringify(feedback));
        assert.equal(feedback.scrollRequests, 0, 'Viewport/resize feedback must never request programmatic scrolling');
        assert.ok(feedback.layoutMutations <= 1, 'Repeated identical events cause at most one presentation state change');
        assert.ok(feedback.layoutNotifications <= 3, 'Action resizing fed back as viewport resize settles');
        assert.equal(feedback.position, 'static', 'Obscured editing viewport uses document-flow actions');
        await evaluate(`keyboardProbe.field.getBoundingClientRect = keyboardProbe.bounds; keyboardProbe.mutations = 0`);
        await frames();
        assert.equal(await evaluate('keyboardProbe.mutations'), 0, 'Stable feedback does not keep rewriting layout');

        for (const [height, offsetTop, scale, expected] of [
            [300, 130, 1, 'static'], [300, 0, 2, 'static'],
            ['full', 0, 1, 'sticky'], [280, 0, 1, 'static'], ['full', 0, 1, 'sticky'],
        ]) {
            await evaluate(`Object.assign(keyboardProbe.viewport, {
                height: ${height === 'full' ? 'document.documentElement.clientHeight' : height},
                offsetTop: ${offsetTop}, scale: ${scale}
            }); keyboardProbe.viewport.dispatchEvent(new Event('resize'))`);
            await frames();
            assert.equal(await evaluate(`getComputedStyle(keyboardProbe.root.querySelector('.native-workspace-save-actions')).position`),
                expected, 'Pan, zoom and keyboard dismissal restore the appropriate presentation with focus retained');
        }
        await evaluate(`keyboardProbe.viewport.height = 220; keyboardProbe.viewport.dispatchEvent(new Event('resize'))`);
        await frames();
        await evaluate(`keyboardProbe.field.blur()`);
        await frames();
        assert.equal(await evaluate(`getComputedStyle(keyboardProbe.root.querySelector('.native-workspace-save-actions')).position`),
            'sticky', 'Leaving an input clears the temporary flow presentation');
        await evaluate(`keyboardProbe.field.focus()`);
        await frames();
        assert.equal(await evaluate(`getComputedStyle(keyboardProbe.root.querySelector('.native-workspace-save-actions')).position`),
            'static', 'Refocusing an obscured input restores flow presentation');
        await cdp('Emulation.setDeviceMetricsOverride', {
            width: 844, height: 390, screenWidth: 844, screenHeight: 390, mobile: true, deviceScaleFactor: 1,
        });
        await frames();
        assert.deepEqual(await evaluate(`[
            document.activeElement === keyboardProbe.field, keyboardProbe.field.value,
            keyboardProbe.scrolls.length,
            JSON.stringify(Object.keys(localStorage).sort().map(key => [key, localStorage.getItem(key)])) === keyboardProbe.bytes,
            document.documentElement.scrollWidth <= innerWidth,
            getComputedStyle(keyboardProbe.root.querySelector('.native-workspace-save-actions')).position,
        ]`), [true, 'IOS-001 retained raw edit', 0, true, true, 'static'],
        'Orientation and repeated events preserve focus, raw draft, all Store/recovery bytes and native scrolling');
        console.log('PASS: IOS-001 repeated viewport feedback, clamped field, pan/zoom, dismissal with retained focus, blur/refocus and orientation; zero JS scroll and unchanged persisted bytes. Actual iPhone acceptance remains required.');
        await acceptExpectedConfirm(['Discard this unsaved draft and its local recovery copy? This cannot be undone.'],
            () => click('#planner [data-native-discard]'));
        await click('#open-home');
        await waitForBrowserState(`document.body.dataset.mode === 'home'`, 'Keyboard test returns Home');
    } finally {
        await evaluate(`(() => {
            const p = window.keyboardProbe; if (!p) return;
            p.observer?.disconnect(); p.layoutObserver?.disconnect();
            if (p.field && p.bounds) p.field.getBoundingClientRect = p.bounds;
            window.scrollBy = p.scrollBy; window.scrollTo = p.scrollTo;
            Element.prototype.scrollIntoView = p.scrollIntoView;
            Object.defineProperty(window, 'visualViewport', p.descriptor);
            window.dispatchEvent(new Event('resize'));
            delete window.keyboardProbe;
        })()`);
        await cdp('Emulation.clearDeviceMetricsOverride');
    }
}
