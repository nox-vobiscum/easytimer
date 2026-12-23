import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { configureQuickTimebox } from './quick-timebox.mjs';

const KEY = 'easyTimerStopwatch.v1';

// SW-001. All storage, clock and window changes belong to the disposable browser harness.
export async function checkStopwatch({ evaluate, cdp }) {
    const wait = async (expression, label = expression) => {
        for (let attempt = 0; attempt < 120; attempt++) {
            if (await evaluate(expression)) return;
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
    const laps = () => evaluate("[...document.querySelectorAll('#stopwatch-lap-list li')].map(li => li.textContent)");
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
        assert.equal(await q('#home-stopwatch-note', 'hidden'), true, 'An unused stopwatch shows no status note');
        await evaluate("document.querySelector('#home-stopwatch').click()");
        await wait("!document.querySelector('#stopwatch-view').hidden");
        assert.equal(await evaluate("document.querySelector('#home-view').hidden&&document.querySelector('#timer-view').hidden"), true, 'Only the stopwatch is visible');
        assert.equal(await evaluate("document.activeElement.id"), 'stopwatch-heading', 'Opening moves focus to the heading');
        assert.equal(await readout(), '00:00.0');
        assert.deepEqual(await controls(), { primary: 'Start', action: 'start', primaryDisabled: false, stopDisabled: true, resetDisabled: true }, 'At zero Stop and Reset are disabled');
        assert.equal(await evaluate("document.querySelector('#stopwatch-no-laps').hidden"), false);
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
        await wait("document.querySelectorAll('#stopwatch-lap-list li').length===1");
        assert.deepEqual(await laps(), ['Lap 100:12.3']);
        await advance(7_700);
        await press('primary');
        await wait("document.querySelectorAll('#stopwatch-lap-list li').length===2");
        assert.deepEqual(await laps(), ['Lap 200:07.7', 'Lap 100:12.3'], 'Newest first, each duration since the previous lap');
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
        await wait("document.querySelectorAll('#stopwatch-lap-list li').length===3");
        assert.deepEqual(await laps(), ['Lap 300:02.0', 'Lap 200:07.7', 'Lap 100:12.3'], 'The first lap after resuming measures only running time');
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
        assert.deepEqual(await laps(), ['Lap 300:02.0', 'Lap 200:07.7', 'Lap 100:12.3']);

        // --- New tab of the same profile: handoff, then live synchronization ----------------------------------------
        await press('primary');
        await advance(1_000);
        await evaluate("Boolean(window.swSecond=window.open('/','stopwatch-second'))");
        await wait("Boolean(swSecond.document.querySelector('#home-stopwatch'))&&swSecond.document.querySelector('main:not([aria-busy])')!==null", 'second tab loads');
        await evaluate("swSecond.Date.now=()=>window.swNow;swSecond.confirm=()=>true");
        assert.equal(await evaluate("swSecond.document.querySelector('#home-stopwatch-note').hidden"), false, 'Home shows that a measurement exists');
        assert.equal(await evaluate("swSecond.document.querySelector('#home-stopwatch-note').textContent"), 'Running');
        await evaluate("swSecond.document.querySelector('#home-stopwatch').click()");
        await wait("!swSecond.document.querySelector('#stopwatch-view').hidden");
        await wait("swSecond.document.querySelector('#stopwatch-time').textContent==='00:28.0'", 'second tab continues the measurement');
        assert.equal(await evaluate("swSecond.document.querySelectorAll('#stopwatch-lap-list li').length"), 3);
        await advance(4_000);
        await evaluate("swSecond.document.querySelector('#stopwatch-primary').click()");
        await wait("document.querySelectorAll('#stopwatch-lap-list li').length===4", 'lap recorded in the second tab reaches the first tab');
        assert.equal((await laps())[0], 'Lap 400:10.0');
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
        await wait(`document.querySelectorAll('#stopwatch-lap-list li').length===${lapsBefore + 1}`, 'the unsaved lap is shown');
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
        await wait(`document.querySelectorAll('#stopwatch-lap-list li').length===${lapsBefore + 2}`);
        await wait("document.querySelector('#stopwatch-notice').hidden", 'warning clears after a successful write');
        assert.equal((await stored()).laps.length, lapsBefore + 2, 'Pending and new lap are both stored now');
        await press('stop');
        await wait("document.querySelector('#stopwatch-primary').dataset.action==='start'");

        // --- Reset ---------------------------------------------------------------------------------------------
        await press('reset');
        await clockIs('00:00.0');
        assert.deepEqual(await controls(), { primary: 'Start', action: 'start', primaryDisabled: false, stopDisabled: true, resetDisabled: true });
        assert.deepEqual(await laps(), []);
        assert.equal(await evaluate("document.querySelector('#stopwatch-no-laps').hidden"), false);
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
        await evaluate("document.querySelector('[data-information=about]').click()");
        await wait(`performance.timeOrigin!==${originBefore}&&Boolean(document.querySelector('.info-return'))`, 'information page');
        assert.equal(await evaluate("document.querySelector('.info-return').textContent.trim()"), 'Back to Stopwatch');
        const infoOrigin = await evaluate('performance.timeOrigin');
        await evaluate("document.querySelector('.info-return').click()");
        await wait(`performance.timeOrigin!==${infoOrigin}&&document.body?.dataset.mode&&document.querySelector('main:not([aria-busy])')`);
        await wait("!document.querySelector('#stopwatch-view').hidden", 'return link opens the stopwatch');
        // Information-page menu entry
        await reload();
        await evaluate("document.querySelector('#menu-toggle').click()");
        const menuOrigin = await evaluate('performance.timeOrigin');
        await evaluate("document.querySelector('[data-information=faq]').click()");
        await wait(`performance.timeOrigin!==${menuOrigin}&&Boolean(document.querySelector('.info-return'))`);
        await evaluate("document.querySelector('#menu-toggle').click()");
        const faqOrigin = await evaluate('performance.timeOrigin');
        await evaluate("document.querySelector('#open-stopwatch').click()");
        await wait(`performance.timeOrigin!==${faqOrigin}&&Boolean(document.body?.dataset.mode)`);
        await wait("!document.querySelector('#stopwatch-view').hidden", 'information-page menu opens the stopwatch');
        await press('reset');

        // --- Languages and a narrow viewport ---------------------------------------------------------------------------
        await cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 640, deviceScaleFactor: 1, mobile: true });
        await press('primary');
        for (let lap = 0; lap < 4; lap++) { await advance(1_000 + lap); await press('primary'); await wait(`document.querySelectorAll('#stopwatch-lap-list li').length===${lap + 1}`); }
        await advance(3_600_000);
        await wait("document.querySelector('#stopwatch-time').dataset.long==='true'", 'hour format');
        const geometry = () => evaluate(`(() => {
            const rects = ['#stopwatch-time', '#stopwatch-primary', '#stopwatch-stop', '#stopwatch-reset', '#stopwatch-lap-list'].map(s => document.querySelector(s).getBoundingClientRect());
            return { overflow: document.documentElement.scrollWidth - innerWidth, inside: rects.every(r => r.left >= 0 && r.right <= innerWidth),
                tall: ['#stopwatch-primary', '#stopwatch-stop', '#stopwatch-reset'].every(s => document.querySelector(s).getBoundingClientRect().height >= 44) };
        })()`);
        for (const language of ['en', 'de', 'en']) {
            await menuClick(`[data-language="${language}"]`);
            await evaluate('if(!document.querySelector("#preferences").hidden)document.querySelector("#menu-toggle").click()');
            const copy = language === 'de'
                ? { heading: 'Stoppuhr', lap: 'Runde', stop: 'Stoppen', reset: 'Zurücksetzen', laps: 'Runden', row: 'Runde 4', menu: 'Stoppuhr' }
                : { heading: 'Stopwatch', lap: 'Lap', stop: 'Stop', reset: 'Reset', laps: 'Laps', row: 'Lap 4', menu: 'Stopwatch' };
            await wait(`document.querySelector('#stopwatch-heading').textContent===${JSON.stringify(copy.heading)}`, `heading ${language}`);
            assert.equal(await q('#stopwatch-primary .action-label'), copy.lap);
            assert.equal(await q('#stopwatch-stop .action-label'), copy.stop);
            assert.equal(await q('#stopwatch-reset .action-label'), copy.reset);
            assert.equal(await q('#stopwatch-laps-heading'), copy.laps);
            assert.equal((await laps())[0].startsWith(copy.row), true, `lap rows are localized (${language})`);
            assert.equal(await evaluate("document.querySelector('#open-stopwatch [data-copy=stopwatch]').textContent"), copy.menu);
            assert.deepEqual(await geometry(), { overflow: 0, inside: true, tall: true }, `320 px layout (${language}, hour readout, four laps)`);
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
