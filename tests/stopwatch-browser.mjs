import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { configureQuickTimebox } from './quick-timebox.mjs';

const KEY = 'easyTimerStopwatch.v1';

// SW-001. All storage, clock and window changes belong to the disposable browser harness.
export async function checkStopwatch({ evaluate, cdp }) {
    // A click that navigates can cancel its own evaluation; the navigation is what the test waits for next.
    const ignoreNavigation = error => { if (!/navigated or closed|Execution context was destroyed/.test(String(error?.message ?? error))) throw error; };
    const wait = async (expression, label = expression) => {
        for (let attempt = 0; attempt < 120; attempt++) {
            // An evaluation can be interrupted by the navigation being waited for; that only means "not yet".
            if (await evaluate(expression).catch(error => { if (/navigated or closed|Execution context was destroyed/.test(String(error?.message ?? error))) return false; throw error; })) return;
            await delay(50);
        }
        assert.fail(`Stopwatch timeout: ${label}`);
    };
    const q = (selector, property = 'textContent') => evaluate(`document.querySelector(${JSON.stringify(selector)}).${property}`);
    const menuClick = async selector => {
        await evaluate('if(document.querySelector("#preferences").hidden)document.querySelector("#menu-toggle").click()');
        await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
    };
    const shown = () => evaluate("!document.querySelector('#stopwatch-view').hidden");
    const readout = () => q('#stopwatch-time');
    const clockIs = async (expected, label) => { await wait(`document.querySelector('#stopwatch-time').textContent===${JSON.stringify(expected)}`, label); };
    const laps = () => evaluate("[...document.querySelectorAll('#stopwatch-lap-list tr')].map(row => [...row.children].map(cell => cell.textContent).join('|'))");
    const controls = () => evaluate(`(() => { const d = id => document.querySelector('#stopwatch-' + id);
        return { primary: d('primary').querySelector('.action-label').textContent, action: d('primary').dataset.action,
            primaryDisabled: d('primary').disabled, stopDisabled: d('stop').disabled, resetDisabled: d('reset').disabled }; })()`);
    const advance = ms => evaluate(`window.swNow+=${ms};document.dispatchEvent(new Event('visibilitychange'))`);
    const press = id => evaluate(`document.querySelector('#stopwatch-${id}').click()`);
    const stored = () => evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(KEY)}))`);
    let boot;
    const reload = async () => {
        const now = await evaluate('swNow');
        if (boot) await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: boot });
        boot = (await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `window.swReal=Date.now;window.swNow=${now};Date.now=()=>window.swNow;window.confirm=()=>true;` })).identifier;
        const before = await evaluate('performance.timeOrigin');
        await cdp('Page.reload');
        await wait(`performance.timeOrigin!==${before}&&document.body?.dataset.mode&&document.querySelector('main:not([aria-busy])')`, 'reload');
    };

    await evaluate('window.swReal=Date.now;window.swNow=Date.now();Date.now=()=>window.swNow;window.confirm=()=>true;localStorage.removeItem(' + JSON.stringify(KEY) + ')');
    try {
        // --- Entry point 1: the former placeholder tile on Home -------------------------------------------
        await menuClick('#open-home');
        await wait("document.body.dataset.mode==='home'&&!document.querySelector('#home-view').hidden");
        assert.equal(await q('#home-stopwatch', 'disabled'), false, 'Home tile is active');
        assert.equal(await q('#home-stopwatch-strip', 'hidden'), true, 'An unused stopwatch shows no status note');
        await evaluate("document.querySelector('#home-stopwatch').click()");
        await wait("!document.querySelector('#stopwatch-view').hidden");
        assert.equal(await evaluate("document.querySelector('#home-view').hidden&&document.querySelector('#timer-view').hidden"), true, 'Only the stopwatch is visible');
        assert.equal(await evaluate("document.activeElement.id"), 'stopwatch-heading', 'Opening moves focus to the heading');
        assert.equal(await readout(), '00:00.0');
        assert.deepEqual(await controls(), { primary: 'Start', action: 'start', primaryDisabled: false, stopDisabled: true, resetDisabled: true }, 'At zero Stop and Reset are disabled');
        assert.equal(await evaluate("matchMedia('(min-width: 760px)').matches===!document.querySelector('#stopwatch-laps-panel').hidden"), true, 'The lap panel is present from the start on wide screens only');
        assert.equal(await evaluate("document.querySelector('#open-stopwatch').getAttribute('aria-pressed')"), 'true');
        assert.equal(await evaluate("document.querySelector('#open-home').hasAttribute('aria-current')"), false);

        // --- Entry point 2: the menu, from another view ----------------------------------------------------
        await menuClick('#open-quick');
        await wait("document.body.dataset.mode==='quick'&&!document.querySelector('#timer-view').hidden");
        assert.equal(await shown(), false);
        await menuClick('#open-stopwatch');
        await wait("!document.querySelector('#stopwatch-view').hidden");
        assert.equal(await evaluate("localStorage.getItem(" + JSON.stringify(KEY) + ")"), null, 'Merely opening the stopwatch writes nothing');

        // --- Elapsed and lap timing ------------------------------------------------------------------------
        await press('primary');
        await wait("document.querySelector('#stopwatch-primary').dataset.action==='lap'");
        assert.deepEqual(await controls(), { primary: 'Lap', action: 'lap', primaryDisabled: false, stopDisabled: false, resetDisabled: false }, 'Running: Start becomes Lap');
        await advance(12_340);
        await clockIs('00:12.3', 'elapsed 12.3');
        await press('primary');
        await wait("document.querySelectorAll('#stopwatch-lap-list tr').length===1");
        assert.deepEqual(await laps(), ['1|00:12.3|00:12.3']);
        await advance(7_700);
        await press('primary');
        await wait("document.querySelectorAll('#stopwatch-lap-list tr').length===2");
        assert.deepEqual(await laps(), ['2|00:07.7|00:20.0', '1|00:12.3|00:12.3'], 'Newest first: lap number, lap time since the previous mark, total reading');
        assert.match(await q('#stopwatch-status'), /^Lap 2: 00:07\.7$/, 'The lap is announced');
        await press('stop');
        await wait("document.querySelector('#stopwatch-primary').dataset.action==='start'");
        assert.deepEqual(await controls(), { primary: 'Start', action: 'start', primaryDisabled: false, stopDisabled: true, resetDisabled: false }, 'Stopped: Start restored, Reset available');
        await clockIs('00:20.0', 'frozen at stop');
        assert.equal((await laps()).length, 2, 'Stop does not create a lap');
        await advance(60_000);
        await delay(250);
        assert.equal(await readout(), '00:20.0', 'Stopped time does not advance');
        await press('primary');
        await advance(2_000);
        await clockIs('00:22.0', 'resume excludes stopped time');
        await press('primary');
        await wait("document.querySelectorAll('#stopwatch-lap-list tr').length===3");
        assert.deepEqual(await laps(), ['3|00:02.0|00:22.0', '2|00:07.7|00:20.0', '1|00:12.3|00:12.3'], 'The first lap after resuming measures only running time');
        assert.equal(await evaluate("document.querySelector('#stopwatch-time').getAttribute('role')"), 'timer');
        assert.equal(await evaluate("document.querySelector('#stopwatch-time').getAttribute('aria-live')"), 'off');

        // --- Same-tab reload: running and stopped measurements with laps ------------------------------------------
        await advance(5_000);
        await reload();
        await wait("!document.querySelector('#stopwatch-view').hidden", 'stopwatch view restored after reload');
        await clockIs('00:27.0', 'running measurement continues across reload');
        assert.equal((await controls()).action, 'lap');
        assert.equal((await laps()).length, 3);
        await press('stop');
        await clockIs('00:27.0');
        await advance(30_000);
        await reload();
        await wait("!document.querySelector('#stopwatch-view').hidden");
        await clockIs('00:27.0', 'stopped measurement is frozen across reload');
        assert.equal((await controls()).action, 'start');
        assert.deepEqual(await laps(), ['3|00:02.0|00:22.0', '2|00:07.7|00:20.0', '1|00:12.3|00:12.3']);

        // --- New tab of the same profile: handoff, then live synchronization ----------------------------------------
        await press('primary');
        await advance(1_000);
        await evaluate("Boolean(window.swSecond=window.open('/','stopwatch-second'))");
        await wait("Boolean(swSecond.document.querySelector('#home-stopwatch'))&&swSecond.document.querySelector('main:not([aria-busy])')!==null", 'second tab loads');
        await evaluate("swSecond.Date.now=()=>window.swNow;swSecond.confirm=()=>true");
        assert.equal(await evaluate("swSecond.document.querySelector('#home-stopwatch-strip').hidden"), false, 'Home shows that a measurement exists');
        assert.equal(await evaluate("swSecond.document.querySelector('#home-stopwatch-note').textContent"), 'Running');
        await evaluate("swSecond.document.querySelector('#home-stopwatch').click()");
        await wait("!swSecond.document.querySelector('#stopwatch-view').hidden");
        await wait("swSecond.document.querySelector('#stopwatch-time').textContent==='00:28.0'", 'second tab continues the measurement');
        assert.equal(await evaluate("swSecond.document.querySelectorAll('#stopwatch-lap-list tr').length"), 3);
        await advance(4_000);
        await evaluate("swSecond.document.querySelector('#stopwatch-primary').click()");
        await wait("document.querySelectorAll('#stopwatch-lap-list tr').length===4", 'lap recorded in the second tab reaches the first tab');
        assert.equal((await laps())[0], '4|00:10.0|00:32.0');
        await evaluate("swSecond.document.querySelector('#stopwatch-stop').click()");
        await wait("document.querySelector('#stopwatch-primary').dataset.action==='start'", 'stop in the second tab reaches the first tab');
        await clockIs('00:32.0');
        await evaluate("swSecond.close()");

        // --- A real storage write failure -------------------------------------------------------------------------
        await press('primary'); // resume the stopped measurement
        await wait("document.querySelector('#stopwatch-primary').dataset.action==='lap'");
        await advance(1_000);
        const lapsBefore = (await stored()).laps.length;
        const recordBefore = await evaluate(`localStorage.getItem(${JSON.stringify(KEY)})`);
        assert.equal(await q('#stopwatch-notice', 'hidden'), true, 'No warning while saving works');
        await evaluate(`window.swSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key===${JSON.stringify(KEY)})throw new DOMException('The quota has been exceeded.','QuotaExceededError');return window.swSetItem.call(this,key,value)}`);
        await press('primary'); // Lap, but the write fails
        await wait(`document.querySelectorAll('#stopwatch-lap-list tr').length===${lapsBefore + 1}`, 'the unsaved lap is shown');
        assert.equal(await q('#stopwatch-notice', 'hidden'), false, 'The unsaved lap is announced as not saved');
        assert.match(await q('#stopwatch-notice'), /could not be saved/);
        assert.equal(await evaluate(`localStorage.getItem(${JSON.stringify(KEY)})`), recordBefore, 'Previously saved laps are untouched');
        assert.equal((await stored()).laps.length, lapsBefore, 'The failed lap is not in storage');
        await menuClick('[data-language="de"]');
        await wait("document.querySelector('#stopwatch-notice').textContent.startsWith('Die letzte Änderung')", 'German warning');
        await menuClick('[data-language="en"]');
        await evaluate('Storage.prototype.setItem=window.swSetItem');
        await advance(500);
        await press('primary'); // the next successful write persists the pending lap too
        await wait(`document.querySelectorAll('#stopwatch-lap-list tr').length===${lapsBefore + 2}`);
        await wait("document.querySelector('#stopwatch-notice').hidden", 'warning clears after a successful write');
        assert.equal((await stored()).laps.length, lapsBefore + 2, 'Pending and new lap are both stored now');
        await press('stop');
        await wait("document.querySelector('#stopwatch-primary').dataset.action==='start'");

        // --- Reset ---------------------------------------------------------------------------------------------
        await press('reset');
        await clockIs('00:00.0');
        assert.deepEqual(await controls(), { primary: 'Start', action: 'start', primaryDisabled: false, stopDisabled: true, resetDisabled: true });
        assert.deepEqual(await laps(), []);
        assert.equal(await evaluate("document.querySelector('#stopwatch-lap-list').children.length+'/'+document.querySelector('.stopwatch-lap-table').hidden"), '0/true', 'Reset clears the lap table (empty state)');
        assert.equal((await stored()).status, 'ZERO');
        assert.equal(await evaluate("document.activeElement.id"), 'stopwatch-primary', 'Focus moves to Start when Reset disables itself');
        await reload();
        await clockIs('00:00.0', 'reset survives reload');

        // --- Existing timer ownership ------------------------------------------------------------------------------
        const before = await evaluate(`localStorage.getItem(${JSON.stringify(KEY)})`);
        await menuClick('#open-quick');
        await wait("document.body.dataset.mode==='quick'&&!document.querySelector('#timer-view').hidden");
        await configureQuickTimebox(evaluate, 300_000);
        await evaluate("document.querySelector('#primary').click()");
        await wait("document.querySelector('#primary').dataset.action!=='start'");
        const timerKey = "'easyTimerRuntime.v1.'+sessionStorage.getItem('easyTimerRuntimeContext.v1')";
        const timerRecord = await evaluate(`localStorage.getItem(${timerKey})`);
        assert.equal(JSON.parse(timerRecord).clock.status, 'RUNNING');
        assert.equal(await evaluate(`localStorage.getItem(${JSON.stringify(KEY)})`), before, 'Using the timer never touches the stopwatch record');
        await evaluate('window.confirmations=[];window.confirm=message=>{confirmations.push(message);return false}');
        await menuClick('#open-stopwatch');
        await delay(200);
        assert.equal(await evaluate('confirmations.length'), 1, 'Leaving a started Quick Timer asks for the usual confirmation');
        assert.equal(await shown(), false, 'A declined confirmation keeps the running Quick Timer');
        assert.equal(await evaluate(`localStorage.getItem(${timerKey})`), timerRecord, 'The running Quick Timer record is unchanged');
        await evaluate('window.confirm=()=>true');
        await menuClick('#open-stopwatch');
        await wait("!document.querySelector('#stopwatch-view').hidden");
        assert.equal(await evaluate(`localStorage.getItem(${JSON.stringify(KEY)})`), before, 'Opening after confirmation still leaves the stopwatch record untouched');

        // --- Information pages keep a route back to the stopwatch -----------------------------------------------------
        await press('primary');
        await advance(3_000);
        await evaluate("document.querySelector('#menu-toggle').click()");
        const originBefore = await evaluate('performance.timeOrigin');
        await evaluate("document.querySelector('[data-information=about]').click()").catch(ignoreNavigation);
        await wait(`performance.timeOrigin!==${originBefore}&&document.querySelector('.info-return')?.textContent.trim()==='Back to Stopwatch'`, 'information page');
        assert.equal(await evaluate("document.querySelector('.info-return').textContent.trim()"), 'Back to Stopwatch');
        const infoOrigin = await evaluate('performance.timeOrigin');
        await evaluate("document.querySelector('.info-return').click()").catch(ignoreNavigation);
        await wait(`performance.timeOrigin!==${infoOrigin}&&document.body?.dataset.mode&&document.querySelector('main:not([aria-busy])')`);
        await wait("!document.querySelector('#stopwatch-view').hidden", 'return link opens the stopwatch');
        // Information-page menu entry
        await reload();
        await evaluate("document.querySelector('#menu-toggle').click()");
        const menuOrigin = await evaluate('performance.timeOrigin');
        await evaluate("document.querySelector('[data-information=faq]').click()").catch(ignoreNavigation);
        await wait(`performance.timeOrigin!==${menuOrigin}&&Boolean(document.querySelector('.info-return'))&&Boolean(document.querySelector('#menu-toggle'))`);
        await evaluate("document.querySelector('#menu-toggle').click()");
        const faqOrigin = await evaluate('performance.timeOrigin');
        await evaluate("document.querySelector('#open-stopwatch').click()");
        await wait(`performance.timeOrigin!==${faqOrigin}&&Boolean(document.body?.dataset.mode)`);
        await wait("!document.querySelector('#stopwatch-view').hidden", 'information-page menu opens the stopwatch');
        await press('reset');

        // --- Languages and a narrow viewport ---------------------------------------------------------------------------
        await cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 640, deviceScaleFactor: 1, mobile: true });
        await press('primary');
        for (let lap = 0; lap < 4; lap++) { await advance(1_000 + lap); await press('primary'); await wait(`document.querySelectorAll('#stopwatch-lap-list tr').length===${lap + 1}`); }
        await advance(3_600_000);
        await wait("document.querySelector('#stopwatch-time').dataset.long==='true'", 'hour format');
        const geometry = () => evaluate(`(() => {
            const rects = ['#stopwatch-time', '#stopwatch-primary', '#stopwatch-stop', '#stopwatch-reset', '#stopwatch-lap-list'].map(s => document.querySelector(s).getBoundingClientRect());
            return { overflow: document.documentElement.scrollWidth - innerWidth, inside: rects.every(r => r.left >= 0 && r.right <= innerWidth),
                tall: ['#stopwatch-primary', '#stopwatch-stop', '#stopwatch-reset'].every(s => document.querySelector(s).getBoundingClientRect().height >= 44),
                listOverflow: (box => box.scrollWidth - box.clientWidth)(document.querySelector('#stopwatch-laps-scroll')) };
        })()`);
        for (const language of ['en', 'de', 'en']) {
            await menuClick(`[data-language="${language}"]`);
            await evaluate('if(!document.querySelector("#preferences").hidden)document.querySelector("#menu-toggle").click()');
            const copy = language === 'de'
                ? { heading: 'Stoppuhr', lap: 'Runde', stop: 'Stoppen', reset: 'Zurücksetzen', laps: 'Runden', number: 'Runden\u00ADnummer', time: 'Rundenzeit', total: 'Gesamtzeit', menu: 'Stoppuhr' }
                : { heading: 'Stopwatch', lap: 'Lap', stop: 'Stop', reset: 'Reset', laps: 'Laps', number: 'Lap number', time: 'Lap time', total: 'Total time', menu: 'Stopwatch' };
            await wait(`document.querySelector('#stopwatch-heading').textContent===${JSON.stringify(copy.heading)}`, `heading ${language}`);
            assert.equal(await q('#stopwatch-primary .action-label'), copy.lap);
            assert.equal(await q('#stopwatch-stop .action-label'), copy.stop);
            assert.equal(await q('#stopwatch-reset .action-label'), copy.reset);
            assert.equal(await q('#stopwatch-laps-heading'), copy.laps);
            assert.deepEqual(await evaluate("[...document.querySelectorAll('.stopwatch-lap-table thead th')].map(th => th.id)"), ['stopwatch-col-number', 'stopwatch-col-time', 'stopwatch-col-total'], `column order: number, lap time, total time (${language})`);
            assert.equal(await q('#stopwatch-col-number'), copy.number, `lap number column header is localized (${language})`);
            assert.equal(await q('#stopwatch-col-time'), copy.time, `lap time column header is localized (${language})`);
            assert.equal(await q('#stopwatch-col-total'), copy.total, `total column header is localized (${language})`);
            assert.equal((await laps())[0].startsWith('4|'), true, 'the newest of four laps is first');
            assert.equal(await evaluate("document.querySelector('#open-stopwatch [data-copy=stopwatch]').textContent"), copy.menu);
            assert.deepEqual(await geometry(), { overflow: 0, inside: true, tall: true, listOverflow: 0 }, `320 px layout (${language}, hour readout, four laps)`);
        }
        await press('reset');
        await cdp('Emulation.clearDeviceMetricsOverride');
        await cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
        // Leave the shared harness page where later checks expect it: an untouched Quick Timer.
        await menuClick('#open-quick');
        await wait("document.body.dataset.mode==='quick'&&!document.querySelector('#timer-view').hidden");
        assert.equal(await q('#time'), '00:00', 'Harness continues with an untouched Quick Timer');
        console.log('PASS: Stopwatch entries, tenths and lap timing, stop/resume, reset, reload and second-tab continuity, timer ownership, storage write failure, information routes, 320 px layout in both languages.');
    } finally {
        if (boot) await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: boot }).catch(() => {});
        await evaluate(`localStorage.removeItem(${JSON.stringify(KEY)});delete window.confirm;if(window.swReal){Date.now=window.swReal}`).catch(() => {});
    }
}

// SW-001 lap display: three-column lap table and the lap panel (wide: fixed side panel with edge tab, narrow:
// below the controls). The panel must never move the clock or the controls, never take keyboard focus when it
// opens by itself, and only its list may scroll. All storage and clock changes belong to the disposable harness.
export async function checkStopwatchLapPanel({ evaluate, cdp }) {
    const wait = async (expression, label = expression) => {
        for (let attempt = 0; attempt < 120; attempt++) { if (await evaluate(expression).catch(error => { if (/navigated or closed|Execution context was destroyed/.test(String(error?.message ?? error))) return false; throw error; })) return; await delay(50); }
        assert.fail(`Lap panel timeout: ${label}`);
    };
    const advance = ms => evaluate(`window.swNow+=${ms};document.dispatchEvent(new Event('visibilitychange'))`);
    const menuClick = async selector => {
        await evaluate('if(document.querySelector("#preferences").hidden)document.querySelector("#menu-toggle").click()');
        await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
    };
    const key = async (name, code, windowsVirtualKeyCode, text) => {
        await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: name, code, windowsVirtualKeyCode, ...(text ? { text } : {}) });
        await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code, windowsVirtualKeyCode });
    };
    const pressEnterOnLap = async () => {
        await evaluate("document.querySelector('#stopwatch-primary').focus()");
        await key('Enter', 'Enter', 13, '\r');
    };
    const rows = () => evaluate("[...document.querySelectorAll('#stopwatch-lap-list tr')].map(row => [...row.children].map(cell => cell.textContent).join('|'))");
    const active = () => evaluate('document.activeElement?.id || document.activeElement?.tagName');
    // Positions of everything that must stay put, rounded to a quarter pixel.
    const layout = () => evaluate(`(() => {
        const r = selector => { const b = document.querySelector(selector).getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(v => Math.round(v * 4) / 4); };
        const time = document.querySelector('#stopwatch-time').getBoundingClientRect();
        return { clock: [Math.round((time.left + time.width / 2) * 4) / 4, Math.round(time.top * 4) / 4, Math.round(time.height * 4) / 4],
            primary: r('#stopwatch-primary'), stop: r('#stopwatch-stop'), reset: r('#stopwatch-reset'), heading: r('#stopwatch-heading') };
    })()`);
    const format = ms => { const tenths = Math.floor(ms / 100), s = Math.floor(tenths / 10);
        return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}.${tenths % 10}`; };
    const KEY = 'easyTimerStopwatch.v1', PREF = 'easyTimerStopwatchLaps.v1';
    let boot;
    const reload = async () => {
        const now = await evaluate('swNow');
        if (boot) await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: boot });
        boot = (await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `window.swReal=Date.now;window.swNow=${now};Date.now=()=>window.swNow;window.confirm=()=>true;` })).identifier;
        const before = await evaluate('performance.timeOrigin');
        await cdp('Page.reload');
        await wait(`performance.timeOrigin!==${before}&&document.body?.dataset.mode&&document.querySelector('main:not([aria-busy])')`);
    };

    await evaluate(`window.swReal=Date.now;window.swNow=Date.now();Date.now=()=>window.swNow;window.confirm=()=>true;localStorage.removeItem(${JSON.stringify(KEY)});sessionStorage.removeItem(${JSON.stringify(PREF)})`);
    try {
        for (const view of [{ width: 1280, height: 720, wide: true }, { width: 320, height: 640, wide: false }]) {
            const name = `${view.width}px`;
            await cdp('Emulation.setDeviceMetricsOverride', { width: view.width, height: view.height, deviceScaleFactor: 1, mobile: !view.wide });
            await evaluate(`localStorage.removeItem(${JSON.stringify(KEY)});sessionStorage.removeItem(${JSON.stringify(PREF)})`);
            await reload();
            await menuClick('#open-stopwatch');
            await wait("!document.querySelector('#stopwatch-view').hidden");
            assert.equal(await evaluate('matchMedia("(min-width: 760px)").matches'), view.wide, `${name}: layout mode`);

            // --- Before lap 1 -------------------------------------------------------------------------------------------
            await evaluate("document.querySelector('#stopwatch-primary').click()");
            await wait("document.querySelector('#stopwatch-primary').dataset.action==='lap'");
            await advance(2_500);
            await wait("document.querySelector('#stopwatch-time').textContent==='00:02.5'");
            const before = await layout();
            const centre = () => evaluate("(r => r.left + r.width / 2)(document.querySelector('#stopwatch-time').getBoundingClientRect())");
            if (view.wide) {
                assert.equal(await evaluate("(() => { const p = document.querySelector('#stopwatch-laps-panel'); return !p.hidden && p.dataset.open === 'true'; })()"), true, `${name}: the panel is open by default, before the first lap`);
                assert.equal(await evaluate("(() => { const n = document.querySelector('#stopwatch-no-laps'); return getComputedStyle(n).display !== 'none' && n.textContent; })()"), 'No lap times yet.', `${name}: empty state text`);
                assert.equal(await evaluate("document.querySelector('.stopwatch-lap-table').hidden&&getComputedStyle(document.querySelector('.stopwatch-lap-table')).display==='none'"), true, `${name}: no table in the empty state`);
                assert.equal(await evaluate("document.querySelector('#stopwatch-laps-tab').hidden"), true, `${name}: no edge tab while open`);
                const remaining = await evaluate("document.querySelector('#stopwatch-laps-panel').getBoundingClientRect().left / 2");
                assert.ok(Math.abs(await centre() - remaining) <= 1.5, `${name}: clock is centred in the space left of the open panel`);
            } else {
                assert.equal(await evaluate("document.querySelector('#stopwatch-laps-panel').hidden&&document.querySelector('#stopwatch-laps-tab').hidden"), true, `${name}: no panel or tab before lap 1`);
            }

            // --- Lap 1 by keyboard: the panel opens by itself and focus stays on the Lap button ------------------------------
            await pressEnterOnLap();
            await wait("document.querySelectorAll('#stopwatch-lap-list tr').length===1");
            assert.equal(await active(), 'stopwatch-primary', `${name}: focus stays on Lap after the panel opened`);
            assert.equal(await evaluate("!document.querySelector('#stopwatch-laps-panel').hidden&&document.querySelector('#stopwatch-laps-panel').dataset.open"), 'true', `${name}: panel opened automatically`);
            assert.equal(await evaluate("document.querySelector('#stopwatch-laps-toggle').getAttribute('aria-expanded')"), 'true');
            assert.deepEqual(await rows(), ['1|00:02.5|00:02.5'], `${name}: first lap time and total time`);
            assert.deepEqual(await layout(), before, `${name}: clock and controls did not move when the panel opened`);
            assert.equal(await evaluate("document.querySelector('#stopwatch-laps-tab').hidden"), true, `${name}: no edge tab while open`);
            assert.equal(await evaluate("document.querySelector('#stopwatch-no-laps').hidden"), true, `${name}: the empty state is gone with the first lap`);
            assert.equal(await evaluate("(() => { const panel = document.querySelector('#stopwatch-laps-panel').getBoundingClientRect(); const names = [...document.querySelectorAll('#stopwatch-lap-list tr')].length; return panel.width > 0 && names === 1; })()"), true);

            // --- 30 laps with different spacing; every lap time and total time is checked ------------------------------------------------
            let total = 2_500;
            const expected = [`1|${format(total)}|${format(total)}`];
            for (let lap = 2; lap <= 30; lap++) {
                const delta = 700 + (lap * 137) % 4_000;
                await advance(delta);
                await pressEnterOnLap();
                await wait(`document.querySelectorAll('#stopwatch-lap-list tr').length===${lap}`);
                total += delta;
                expected.unshift(`${lap}|${format(delta)}|${format(total)}`);
            }
            assert.deepEqual(await rows(), expected, `${name}: Total time is the reading at the lap, lap time the time since the previous lap, newest first`);
            assert.deepEqual(await layout(), before, `${name}: clock and controls unchanged after 30 laps`);
            assert.equal(await active(), 'stopwatch-primary', `${name}: focus still on Lap after 30 laps`);
            const scroll = await evaluate(`(() => { const box = document.querySelector('#stopwatch-laps-scroll');
                const clock = document.querySelector('#stopwatch-time').getBoundingClientRect().top;
                box.scrollTop = 120; const scrolled = box.scrollTop;
                return { overflowing: box.scrollHeight > box.clientHeight, scrolled, clockTop: document.querySelector('#stopwatch-time').getBoundingClientRect().top, clockBefore: clock,
                    page: document.documentElement.scrollHeight - innerHeight, pageX: document.documentElement.scrollWidth - innerWidth }; })()`);
            assert.equal(scroll.overflowing, true, `${name}: the list scrolls internally`);
            assert.ok(scroll.scrolled > 0, `${name}: the list can be scrolled`);
            assert.equal(scroll.clockTop, scroll.clockBefore, `${name}: scrolling the list does not move the clock`);
            assert.ok(scroll.page <= 0, `${name}: the page itself does not scroll (${scroll.page})`);
            assert.ok(scroll.pageX <= 0, `${name}: no horizontal page overflow`);
            assert.equal(await evaluate("(box => box.scrollWidth - box.clientWidth)(document.querySelector('#stopwatch-laps-scroll'))"), 0, `${name}: the lap list does not scroll horizontally`);
            const geometry = await evaluate(`(() => { const p = document.querySelector('#stopwatch-laps-panel').getBoundingClientRect();
                const c = document.querySelector('#stopwatch-time').getBoundingClientRect(); const a = document.querySelector('#stopwatch-actions, .stopwatch-actions').getBoundingClientRect();
                const t = document.querySelector('#stopwatch-lap-list').getBoundingClientRect();
                return { panelLeft: p.left, panelTop: p.top, panelBottom: p.bottom, panelRight: p.right, clockRight: c.right, actionsBottom: a.bottom, innerWidth, innerHeight, tableRight: t.right }; })()`);
            if (view.wide) {
                assert.ok(geometry.clockRight <= geometry.panelLeft, `${name}: the panel does not cover the clock`);
                assert.equal(geometry.panelTop, 64, `${name}: the panel starts below the header`);
                assert.equal(geometry.panelRight, geometry.innerWidth, `${name}: the panel sits at the right edge`);
                await evaluate('document.querySelector("#menu-toggle").click()');
                assert.equal(await evaluate(`(() => { const b = document.querySelector('#open-home').getBoundingClientRect(); const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return Boolean(hit?.closest('#preferences')); })()`), true, `${name}: the menu stays above the panel`);
                await evaluate('document.querySelector("#menu-toggle").click()');
            } else {
                assert.ok(geometry.panelTop >= geometry.actionsBottom, `${name}: the panel is below the controls`);
                assert.ok(geometry.panelBottom <= geometry.innerHeight, `${name}: the panel fits the viewport`);
                assert.ok(geometry.tableRight <= geometry.innerWidth, `${name}: the table fits the width`);
            }

            // --- Manual collapse; later laps must not reopen it ------------------------------------------------------------------
            await evaluate(`document.querySelector('#stopwatch-laps-toggle').click()`);
            assert.equal(await evaluate("document.querySelector('#stopwatch-laps-panel').dataset.open"), 'false');
            assert.equal(await active(), view.wide ? 'stopwatch-laps-tab' : 'stopwatch-laps-toggle', `${name}: focus returns to the visible control`);
            assert.equal(await evaluate("getComputedStyle(document.querySelector('#stopwatch-laps-scroll')).display==='none'||getComputedStyle(document.querySelector('#stopwatch-laps-panel')).display==='none'"), true, `${name}: list hidden while collapsed`);
            assert.equal(await evaluate("document.querySelector('#stopwatch-laps-tab').hidden"), false, `${name}: edge tab available after collapse`);
            const collapsed = await layout();
            if (view.wide) {
                assert.ok(Math.abs(await centre() - view.width / 2) <= 1.5, `${name}: collapsed, the clock is centred across the full view`);
                assert.deepEqual([collapsed.clock[1], collapsed.clock[2], collapsed.primary[1], collapsed.stop[1], collapsed.reset[1]], [before.clock[1], before.clock[2], before.primary[1], before.stop[1], before.reset[1]], `${name}: collapsing only moves the clock and controls horizontally`);
                assert.equal(await evaluate("document.querySelector('#stopwatch-laps-panel').getBoundingClientRect().width"), 0, `${name}: the collapsed panel takes no space`);
            } else assert.deepEqual(collapsed, before, `${name}: clock and controls unchanged after collapse`);
            await advance(1_000);
            await evaluate("document.querySelector('#stopwatch-primary').click()");
            await wait("document.querySelectorAll('#stopwatch-lap-list tr').length===31");
            assert.equal(await evaluate("document.querySelector('#stopwatch-laps-panel').dataset.open"), 'false', `${name}: a new lap does not reopen a collapsed panel`);
            assert.equal(await evaluate("document.querySelector('#stopwatch-laps-tab').getAttribute('aria-label')"), 'Show laps (31)', `${name}: the tab reports the count`);
            assert.deepEqual(await layout(), collapsed, `${name}: clock and controls unchanged while laps are added to the collapsed panel`);

            // --- Reopen manually, focus goes to the panel heading; Escape collapses again -----------------------------------------------
            await evaluate(`document.querySelector(${JSON.stringify(view.wide ? '#stopwatch-laps-tab' : '#stopwatch-laps-toggle')}).click()`);
            assert.equal(await evaluate("document.querySelector('#stopwatch-laps-panel').dataset.open"), 'true', `${name}: reopened`);
            assert.equal(await active(), 'stopwatch-laps-heading', `${name}: a manual reopen focuses the panel`);
            assert.equal((await rows()).length, 31);
            assert.deepEqual(await layout(), before, `${name}: clock and controls unchanged after reopening`);
            await key('Escape', 'Escape', 27);
            assert.equal(await evaluate("document.querySelector('#stopwatch-laps-panel').dataset.open"), 'false', `${name}: Escape collapses the panel`);
            await evaluate(`document.querySelector(${JSON.stringify(view.wide ? '#stopwatch-laps-tab' : '#stopwatch-laps-toggle')}).click()`);

            // --- Restored v98 laps: a record in the stored v98 format is shown with derived lap time and total time -------------------------
            await evaluate("document.querySelector('#stopwatch-stop').click()");
            await wait("document.querySelector('#stopwatch-primary').dataset.action==='start'");
            const v98 = { version: 1, status: 'STOPPED', baseMs: 61_234, startedAtMs: null, revision: 9, laps: [{ elapsedMs: 10_000 }, { elapsedMs: 25_500 }, { elapsedMs: 61_234 }] };
            await evaluate(`localStorage.setItem(${JSON.stringify(KEY)},${JSON.stringify(JSON.stringify(v98))});sessionStorage.removeItem(${JSON.stringify(PREF)})`);
            await reload();
            await wait("!document.querySelector('#stopwatch-view').hidden", 'stopwatch view restored');
            assert.deepEqual(await rows(), ['3|00:35.7|01:01.2', '2|00:15.5|00:25.5', '1|00:10.0|00:10.0'], `${name}: restored v98 laps with derived lap time and total time`);
            assert.equal(await evaluate("document.querySelector('#stopwatch-laps-panel').dataset.open"), 'true', `${name}: restored laps show the panel`);
            assert.equal(await evaluate(`localStorage.getItem(${JSON.stringify(KEY)})`), JSON.stringify(v98), `${name}: the stored v98 record is unchanged`);
            // The collapsed preference survives a reload and Reset of the same tab; new laps do not reopen the panel.
            await evaluate("document.querySelector('#stopwatch-laps-toggle').click()");
            await reload();
            await wait("!document.querySelector('#stopwatch-view').hidden");
            assert.equal(await evaluate("document.querySelector('#stopwatch-laps-panel').dataset.open"), 'false', `${name}: collapsed state survives a reload`);
            await evaluate("document.querySelector('#stopwatch-reset').click()");
            await wait("document.querySelector('#stopwatch-lap-list').children.length===0");
            assert.equal(await evaluate("document.querySelector('#stopwatch-laps-panel').hidden"), !view.wide, `${name}: after Reset the panel is ${view.wide ? 'still present (collapsed)' : 'absent until the first lap'}`);
            assert.equal(await evaluate("document.querySelector('#stopwatch-laps-panel').dataset.open"), 'false', `${name}: Reset keeps the collapsed preference`);
            await evaluate("document.querySelector('#stopwatch-primary').click()");
            await wait("document.querySelector('#stopwatch-primary').dataset.action==='lap'");
            await advance(1_000);
            await evaluate("document.querySelector('#stopwatch-primary').click()");
            await wait("document.querySelectorAll('#stopwatch-lap-list tr').length===1");
            assert.equal(await evaluate("document.querySelector('#stopwatch-laps-panel').dataset.open"), 'false', `${name}: a collapsed tab stays collapsed with the first lap of a new measurement`);
            assert.equal(await evaluate("getComputedStyle(document.querySelector('#stopwatch-laps-tab')).display!=='none'"), view.wide, `${name}: edge tab is visible on wide screens only`);
            await evaluate("document.querySelector('#stopwatch-reset').click()");
        }
        // Between phone and desktop widths the panel must not cover the clock either.
        await cdp('Emulation.setDeviceMetricsOverride', { width: 800, height: 700, deviceScaleFactor: 1, mobile: false });
        await evaluate(`sessionStorage.removeItem(${JSON.stringify(PREF)})`);
        await reload();
        await wait("!document.querySelector('#stopwatch-view').hidden", 'stopwatch view restored at 800 px');
        assert.equal(await evaluate("document.querySelector('#stopwatch-laps-panel').dataset.open"), 'true', '800px: open by default again without a stored preference');
        await evaluate("document.querySelector('#stopwatch-primary').click()");
        await wait("document.querySelector('#stopwatch-primary').dataset.action==='lap'");
        await advance(1_000);
        await evaluate("document.querySelector('#stopwatch-primary').click()");
        await wait("document.querySelectorAll('#stopwatch-lap-list tr').length===1");
        assert.equal(await evaluate("document.querySelector('#stopwatch-time').getBoundingClientRect().right<=document.querySelector('#stopwatch-laps-panel').getBoundingClientRect().left"), true, '800px: the panel does not cover the clock');
        await evaluate("document.querySelector('#stopwatch-reset').click()");
        await cdp('Emulation.clearDeviceMetricsOverride');
        await cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
        await menuClick('#open-quick');
        await wait("document.body.dataset.mode==='quick'&&!document.querySelector('#timer-view').hidden");
        console.log('PASS: Stopwatch lap panel: Lap number/Lap time/Total time columns, open-by-default empty state on desktop, centring when open and collapsed, auto-open on narrow screens without focus change, stable clock and controls (1280 and 320 px, 30 laps), internal list scroll, collapse/reopen, restored v98 laps.');
    } finally {
        if (boot) await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: boot }).catch(() => {});
        await evaluate(`localStorage.removeItem(${JSON.stringify(KEY)});sessionStorage.removeItem(${JSON.stringify(PREF)});delete window.confirm;if(window.swReal){Date.now=window.swReal}`).catch(() => {});
        await cdp('Emulation.clearDeviceMetricsOverride').catch(() => {});
        await cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false }).catch(() => {});
    }
}
