import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import {
    EDITOR_STORAGE_KEY,
    activatePlannedExecutionInRecord,
    insertTemplateInRecord,
    planExecutionFromTemplateInRecord,
    startReadyExecutionInRecord,
} from '../src/js/editor-storage.mjs';

const PREFIX = 'easyTimerRuntime.v1.';
const HOUR = 3600000;
const template = (id, name) => ({ schemaVersion: 2, kind: 'template', id, revision: 1, plan: {
    name, category: 'uncategorized', transitionMode: 'manual', preparedInformation: '',
    phases: ['first', 'second'].map(phase => ({ id: `${id}-${phase}`, title: `${name} ${phase}`, durationSeconds: 600, category: 'uncategorized', notes: '', resources: [] })),
} });
function openedEvent(savedAt) {
    let record = { schemaVersion: 1, revision: 0, templates: [], executions: [], activeRuntime: null };
    record = insertTemplateInRecord(record, { template: template('home-one', 'Home one'), expectedAggregateRevision: 0 });
    record = insertTemplateInRecord(record, { template: template('home-two', 'Home two'), expectedAggregateRevision: 1 });
    record = planExecutionFromTemplateInRecord(record, { templateId: 'home-one', executionId: 'home-execution', expectedAggregateRevision: 2 });
    return activatePlannedExecutionInRecord(record, { executionId: 'home-execution', expectedAggregateRevision: 3,
        expectedExecutionRevision: 1, expectedRuntimeRevision: 0, runtimeRunId: 'home-run', savedAt });
}
const startedEvent = startedAt => startReadyExecutionInRecord(openedEvent(startedAt - 1000), { executionId: 'home-execution',
    expectedAggregateRevision: 4, expectedExecutionRevision: 2, expectedRuntimeRevision: 1, attemptId: 'home-attempt', startedAt });
const paused = (contextId, savedAt, durationMs = 600000) => ({ schemaVersion: 1, contextId, savedAt, mode: 'quick', startedAt: savedAt - 60000,
    clock: { status: 'PAUSED', durationMs, adjustmentMs: 0, remainingMs: durationMs - 60000, deadlineMs: null, overtimeMs: 0 } });
const running = (contextId, startedAt, durationMs = 600000) => ({ schemaVersion: 1, contextId, savedAt: startedAt, mode: 'quick', startedAt,
    clock: { status: 'RUNNING', durationMs, adjustmentMs: 0, remainingMs: durationMs, deadlineMs: startedAt + durationMs, overtimeMs: 0 } });

// The Home tiles announce started timers of other tabs and earlier visits. A new tab never opens anything else.
export async function checkHomeTimers({ evaluate, click, text, cdp }) {
    const wait = async (expression, scope = 'window') => {
        for (let i = 0; i < 100; i++) {
            // A reload replaces the document while this polls; only that one error is expected.
            try { if (await evaluate(`(w=>Boolean(${expression}))(${scope})`)) return; }
            catch (error) { if (!/navigated or closed|context was destroyed/i.test(error.message)) throw error; }
            await delay(50);
        }
        assert.fail(`Home timer check timed out: ${expression} / ${JSON.stringify(await evaluate('({mode:document.body.dataset.mode,dialog:document.querySelector("#saved-timers-dialog").innerText})'))}`);
    };
    const ready = `w.document?.querySelector('main')&&!w.document.querySelector('main').hasAttribute('aria-busy')&&w.document.body.dataset.mode`;
    const strips = (scope = 'window') => evaluate(`(w=>['quick','session','stopwatch'].map(tile=>{
        const get=part=>w.document.getElementById('home-'+tile+'-'+part),button=get('open');
        return get('strip').hidden?null:[get('strip').dataset.tone,get('note').textContent,button&&!button.hidden?button.textContent:null];
    }))(${scope})`);
    const confirmScript = (await cdp('Page.addScriptToEvaluateOnNewDocument', { source:
        'window.homeConfirms=[];window.homeAnswer=true;window.confirm=message=>{homeConfirms.push(message);return homeAnswer}' })).identifier;
    const reload = async () => {
        const origin = await evaluate('performance.timeOrigin');
        await cdp('Page.reload');
        await wait(`performance.timeOrigin!==${origin}&&${ready}`);
    };
    // An empty sessionStorage is exactly what a new tab starts with.
    const newTab = async () => { await evaluate('sessionStorage.clear()'); await reload(); };
    const store = (key, value) => evaluate(`localStorage.setItem(${JSON.stringify(key)},${JSON.stringify(typeof value === 'string' ? value : JSON.stringify(value))})`);
    const stored = key => evaluate(`localStorage.getItem(${JSON.stringify(key)})`);
    const quick = record => store(PREFIX + record.contextId, record);
    const clear = () => evaluate(`Object.keys(localStorage).filter(key=>key.startsWith('${PREFIX}')||key==='${EDITOR_STORAGE_KEY}').forEach(key=>localStorage.removeItem(key))`);
    const onHome = async message => assert.deepEqual(await evaluate(`['#home-view','#timer-view','#session-picker','#planner','#stopwatch-view','#runtime-recovery']
        .filter(selector=>!document.querySelector(selector).hidden)`), ['#home-view'], message);
    const baseline = await evaluate(`({editor:localStorage.getItem('${EDITOR_STORAGE_KEY}'),language:localStorage.getItem('easyTimerLanguage'),session:{...sessionStorage}})`);
    let failed = true;
    try {
        await clear(); await store('easyTimerLanguage', 'en');
        const now = Date.now();

        // --- Quick: one, several, expiry, old and damaged records
        await quick(paused('home-a', now));
        await newTab(); await onHome('A new tab opens Home');
        assert.deepEqual(await strips(), [['idle', 'Paused', 'Open'], null, null]);
        await click('#home-quick-open'); await wait(`w.document.body.dataset.mode==='quick'`);
        assert.deepEqual([await text('#time'), await text('#status')], ['09:00', 'Paused']);
        await reload();
        assert.deepEqual([await text('#time'), await text('#status')], ['09:00', 'Paused'], 'A reload stays with the opened timer');

        await clear(); await quick(running('home-a', now, 5000)); await quick(paused('home-b', now)); await quick(paused('home-c', now));
        await quick({ ...paused('home-ready', now), startedAt: null, clock: { ...paused('x', now).clock, status: 'READY', remainingMs: 600000 } });
        await newTab();
        assert.deepEqual((await strips())[0], ['running', '1 running · 2 more', 'Open'], 'A timer that was never started is not counted');
        await wait(`w.document.querySelector('#home-quick-note').textContent==='3 open'`);
        assert.equal((await strips())[0][0], 'idle', 'An expiry on Home updates the strip by itself');
        await click('#home-quick-open'); await wait(`w.document.querySelector('#saved-timers-dialog').open`);
        assert.equal(await evaluate(`document.querySelectorAll('#saved-timers-list li').length`), 3);
        assert.equal(await evaluate(`document.activeElement.dataset.savedAction`), 'open', 'Keyboard users start on the first timer');
        await evaluate('window.homeAnswer=false'); await click('[data-saved-id="home-b"][data-saved-action="discard"]');
        assert.notEqual(await stored(PREFIX + 'home-b'), null, 'A declined question keeps the timer');
        await evaluate('window.homeAnswer=true'); await click('[data-saved-id="home-b"][data-saved-action="discard"]');
        await wait(`w.document.querySelectorAll('#saved-timers-list li').length===2`);
        assert.equal(await stored(PREFIX + 'home-b'), null);
        assert.equal(await evaluate(`document.querySelector('#saved-timers-dialog').contains(document.activeElement)`), true, 'Focus stays in the dialog');
        await click('#saved-timers-close');
        assert.equal((await strips())[0][1], '2 open');

        await clear();
        await quick(paused('home-old', now - 73 * HOUR)); await quick(paused('home-kept', now - 71 * HOUR)); await store(PREFIX + 'home-damaged', '{');
        await newTab();
        assert.notEqual(await stored(PREFIX + 'home-kept'), null);
        assert.deepEqual((await strips())[0], ['idle', 'Paused', 'Open'], 'A usable timer is announced even next to damaged data');
        await click('#home-quick-open'); await wait(`w.document.querySelector('#saved-timers-dialog').open`);
        assert.match(await text('#saved-timers-message'), /cannot be read/);
        assert.equal(await evaluate(`document.querySelectorAll('#saved-timers-list li').length`), 1, 'An expired timer is hidden at once');
        for (let i = 0; i < 260 && await stored(PREFIX + 'home-old') !== null; i++) await delay(50);
        assert.equal(await stored(PREFIX + 'home-old'), null, 'Quick Timers are removed after 72 hours and a short grace period');
        // Another tab used the timer after this list was drawn: the old confirmation must not remove it.
        await store(PREFIX + 'home-kept', paused('home-kept', now, 900000));
        await click('[data-saved-id="home-kept"][data-saved-action="discard"]');
        await wait(`w.document.querySelector('#saved-timers-message').textContent.includes('used in the meantime')`);
        assert.equal(JSON.parse(await stored(PREFIX + 'home-kept')).clock.durationMs, 900000);
        assert.match(await text('#saved-timers-list'), /Timebox 15:00/, 'The list shows the newer state');
        await click('[data-saved-id="home-kept"][data-saved-action="discard"]');
        await wait(`w.document.querySelector('#saved-timers-list').hidden`);
        await click('#saved-timers-close');
        assert.deepEqual((await strips())[0], ['warning', 'Check recovery', 'Details']);
        await click('#home-quick-open'); await click('#saved-timers-unreadable');
        await wait(`w.document.querySelector('#saved-timers-unreadable').hidden`);
        assert.equal(await stored(PREFIX + 'home-damaged'), null);
        await click('#saved-timers-close'); assert.equal((await strips())[0], null);
        await quick(running('home-future', now + 24 * HOUR)); await newTab(); await onHome('A changed device clock never blocks Home');
        assert.deepEqual((await strips())[0], ['warning', 'Check recovery', 'Details']);
        assert.notEqual(await stored(PREFIX + 'home-future'), null);

        // --- A long pause survives a slow reload while another tab cleans up
        // The second round is a tab that never notes its use, as every tab did before v107.
        for (const noted of [true, false]) {
        await clear(); await quick(paused('home-long', now)); await newTab(); await click('#home-quick-open');
        await wait(`w.document.body.dataset.mode==='quick'`);
        await store(PREFIX + 'home-long', paused('home-long', now - 73 * HOUR));
        if (!noted) await evaluate(`{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(!key.startsWith('${PREFIX}'))set.call(this,key,value)}}`);
        await evaluate(`Boolean(window.homeCopy=window.open('/','home-timer-copy'))`);
        await wait(ready, 'window.homeCopy'); await wait(`w.document.querySelector('#home-quick-note').textContent==='Paused in another tab'`, 'window.homeCopy');
        const gate = (await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `{const request=navigator.locks.request.bind(navigator.locks);
            const gate=new Promise(done=>window.releaseHomeGate=done);if(!window.opener)navigator.locks.request=(...args)=>gate.then(()=>request(...args))}` })).identifier;
        const slow = await evaluate('performance.timeOrigin'); await cdp('Page.reload');
        await wait(`performance.timeOrigin!==${slow}&&w.releaseHomeGate&&w.document.querySelector('main')`);
        await evaluate(`(async()=>{const other=window.open('','home-timer-copy'),real=other.Date.now.bind(other.Date);
            for(const later of [0,20000,40000]){other.Date.now=()=>real()+later;other.dispatchEvent(new other.Event('focus'));await new Promise(done=>setTimeout(done,150))}
            other.Date.now=real})()`);
        const kept = JSON.parse(await stored(PREFIX + 'home-long'));
        assert.notEqual(kept, null, 'The other tab keeps a timer whose tab is reloading');
        assert.equal(kept.savedAt > now - HOUR, noted, `Only the noting tab renewed its record (noted: ${noted}, age: ${(now - kept.savedAt) / HOUR} h)`);
        await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: gate });
        await evaluate('releaseHomeGate()'); await wait(ready);
        assert.deepEqual([await text('#time'), await text('#status')], ['09:00', 'Paused']);
        await evaluate(`window.open('','home-timer-copy').close()`);
        }

        // --- Event: opened only, started, elsewhere, reload, copied tab
        await clear(); await store(EDITOR_STORAGE_KEY, openedEvent(now - 5000)); await newTab();
        await onHome('An event that was only opened does not take over a new tab');
        assert.deepEqual(await strips(), [null, null, null], 'Only started events are announced');
        const started = JSON.stringify(startedEvent(now - 4000));
        await store(EDITOR_STORAGE_KEY, started); await newTab(); await onHome('A running event does not take over a new tab');
        assert.deepEqual(await strips(), [null, ['running', 'Running', 'Open'], null]);
        assert.equal(await stored(EDITOR_STORAGE_KEY), started, 'Looking at Home writes nothing');
        await click('#home-session-open'); await wait(`w.document.body.dataset.mode==='session'`);
        assert.equal(await text('#status'), 'Running');
        await reload(); assert.equal(await text('#status'), 'Running', 'A reload stays in the event');
        assert.equal(await stored(EDITOR_STORAGE_KEY), started, 'Opening a running event changes no time');
        await evaluate(`Boolean(window.homeCopy=window.open('/','home-timer-copy'))`);
        await wait(ready, 'window.homeCopy'); await wait(`!w.document.querySelector('#home-view').hidden`, 'window.homeCopy');
        assert.deepEqual((await strips('window.homeCopy'))[1], ['running', 'Running in another tab', null], 'A copied tab shows Home and leaves the event alone');
        assert.equal(await text('#status'), 'Running');
        await click('#primary'); await wait(`w.document.querySelector('#status').textContent==='Paused'`);
        await wait(`w.document.querySelector('#home-session-note').textContent==='Paused in another tab'`, 'window.homeCopy');
        await evaluate('homeCopy.close()');

        // --- Starting another event: ask, keep the progress, never lose the open one
        await newTab();
        const before = await stored(EDITOR_STORAGE_KEY);
        const chooseSecond = async () => {
            await click('#home-session');
            await wait(`[...w.document.querySelector('#session-template').options].some(option=>option.value==='template:home-two')`);
            await evaluate(`(()=>{const select=document.querySelector('#session-template');select.value='template:home-two';select.dispatchEvent(new Event('change',{bubbles:true}))})()`);
            await click('#prepare-session');
        };
        await evaluate('window.homeAnswer=false'); await chooseSecond();
        await wait('w.homeConfirms.length===1'); await delay(100);
        assert.match(await evaluate('homeConfirms[0]'), /Home one.*still open.*suspended with its progress/);
        assert.equal(await stored(EDITOR_STORAGE_KEY), before, 'A declined replacement writes nothing');
        await newTab(); await chooseSecond();
        await wait(`w.document.body.dataset.mode==='session'&&w.document.querySelector('#session-picker').hidden`);
        const replaced = JSON.parse(await stored(EDITOR_STORAGE_KEY));
        assert.equal(replaced.activeRuntime.run.name, 'Home two');
        const first = replaced.executions.find(entry => entry.execution.id === 'home-execution');
        assert.equal(first.execution.lifecycle, 'suspended');
        assert.equal(JSON.stringify(first).includes('home-attempt'), true, 'The replaced event keeps its attempt');
        assert.equal(await text('#status'), 'Ready');

        // --- Damaged event store
        await store(EDITOR_STORAGE_KEY, '{broken'); await newTab(); await onHome('Damaged event data never blocks Home');
        assert.deepEqual((await strips())[1], ['warning', 'Check recovery', 'Details']);
        await click('#home-session-open'); assert.match(await text('#saved-timers-message'), /not overwritten/);
        assert.equal(await stored(EDITOR_STORAGE_KEY), '{broken'); await click('#saved-timers-close');

        // --- Reload keeps every view
        await clear(); await newTab(); await click('#home-stopwatch'); await reload();
        assert.equal(await evaluate(`document.querySelector('#stopwatch-view').hidden`), false);
        await newTab(); await click('#home-session'); await wait(`!w.document.querySelector('#session-picker').hidden`); await reload();
        assert.equal(await evaluate(`document.querySelector('#session-picker').hidden`), false);
        await newTab(); await click('#home-editor'); await wait(`!w.document.querySelector('#planner').hidden`); await reload();
        assert.equal(await evaluate(`document.querySelector('#planner').hidden`), false);
        await newTab(); await click('#home-quick'); await reload();
        assert.equal(await evaluate('document.body.dataset.mode'), 'quick');

        // --- The logo leads Home under the same rules as the menu entry
        await clear(); await newTab(); await click('#home-stopwatch'); await click('header .brand');
        await wait(`!w.document.querySelector('#home-view').hidden`);
        assert.equal(await evaluate(`document.querySelector('header .brand').getAttribute('aria-label')`), 'easyTimer – Home');
        await click('#home-quick'); await click('[data-preset="60000"]'); await click('#primary');
        await evaluate('window.homeAnswer=false'); await click('header .brand'); await delay(100);
        assert.deepEqual([await evaluate('homeConfirms.length'), await text('#status')], [1, 'Running'], 'A declined question keeps the running timer');
        await evaluate('window.homeAnswer=true'); await click('header .brand'); await wait(`!w.document.querySelector('#home-view').hidden`);
        await store(EDITOR_STORAGE_KEY, started); await newTab(); await click('#home-session-open'); await wait(`w.document.body.dataset.mode==='session'`);
        const activeDocument = await evaluate('performance.timeOrigin');
        assert.equal(await evaluate(`document.querySelector('header .brand').hasAttribute('href')||!document.querySelector('#open-home').disabled`), false, 'An open event disables both ways Home');
        await click('header .brand'); await delay(100);
        assert.deepEqual([await evaluate('performance.timeOrigin'), await text('#status')], [activeDocument, 'Running']);
        await clear(); await newTab();
        const beforeInformation = await evaluate('performance.timeOrigin');
        await evaluate(`location.assign('about.html')`);
        await wait(`performance.timeOrigin!==${beforeInformation}&&w.document.querySelector('header .brand')`);
        const informationDocument = await evaluate('performance.timeOrigin');
        await click('header .brand');
        await wait(`performance.timeOrigin!==${informationDocument}&&${ready}`); await onHome('The logo leads Home from an information page');

        // --- Layout in both languages
        await quick(running('home-a', now)); await quick(paused('home-b', now)); await quick(paused('home-c', now));
        await store(EDITOR_STORAGE_KEY, started); await newTab();
        for (const language of ['de', 'en']) for (const theme of ['light', 'dark']) for (const width of [1280, 390, 320]) {
            await click(`[data-language="${language}"]`); await click(`[data-theme="${theme}"]`);
            await cdp('Emulation.setDeviceMetricsOverride', { width, height: 800, mobile: width < 600, deviceScaleFactor: 1 });
            assert.deepEqual(await strips(), language === 'de'
                ? [['running', '1 läuft · 2 weitere', 'Öffnen'], ['running', 'Läuft', 'Öffnen'], null]
                : [['running', '1 running · 2 more', 'Open'], ['running', 'Running', 'Open'], null]);
            const fits = `document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.home-strip:not([hidden]) button,#saved-timers-dialog[open] button:not([hidden])')]
                .every(button=>{const box=button.getBoundingClientRect();return box.height>=44&&box.left>=0&&box.right<=innerWidth&&button.scrollWidth<=button.clientWidth})`;
            assert.equal(await evaluate(fits), true, `Strips fit at ${width}px in ${language}/${theme}`);
            assert.equal(await evaluate(`(()=>{const tile=document.querySelector('#home-quick').getBoundingClientRect(),strip=document.querySelector('#home-quick-strip').getBoundingClientRect();
                return Math.abs(tile.bottom-strip.top)<1&&Math.abs(tile.width-strip.width)<1})()`), true, 'The strip is attached to its tile');
            await click('#home-quick-open'); assert.equal(await evaluate(fits), true, `The list fits at ${width}px in ${language}/${theme}`);
            await click('#saved-timers-close');
        }
        failed = false;
        console.log('PASS: new tabs always open Home; tiles announce started Quick/Event timers with state, count and other-tab ownership; chooser, 72-hour cleanup with a safe reload, changed timers, damaged data, clock change, copied tab, confirmed event replacement, reload in every view, logo link, DE/EN/themes/320px.');
    } finally {
        const restore = async () => {
            await evaluate('window.homeCopy?.close()');
            await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: confirmScript });
            await cdp('Emulation.clearDeviceMetricsOverride');
            await clear();
            await evaluate(`(baseline=>{
                for(const [key,value] of [['${EDITOR_STORAGE_KEY}',baseline.editor],['easyTimerLanguage',baseline.language]]) if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value);
                sessionStorage.clear();for(const [key,value] of Object.entries(baseline.session))sessionStorage.setItem(key,value);
            })(${JSON.stringify(baseline)})`);
            await evaluate(`sessionStorage.setItem('easyTimerView.v1','quick')`);
            await reload();
        };
        if (failed) await restore().catch(() => {}); else await restore();
    }
}
