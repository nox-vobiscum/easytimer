// Real-browser acceptance for the Facilitator Panel (EDITOR-001) and Nano View (NANO-001).
// Standalone on purpose: it needs a headed browser for native Document Picture-in-Picture.
//
//   EASYTIMER_BROWSER=/usr/bin/google-chrome EASYTIMER_HEADED=1 \
//   EASYTIMER_SCREENSHOT_DIR=review-packages/<dir>/screenshots node tests/facilitator-nano-browser.mjs
//
// EASYTIMER_WINDOW_SIZE=W,H passes --window-size (default: none when headed, 1280,800 headless).
//
// Without EASYTIMER_HEADED the Panel checks run headless and the Nano checks report
// whether the browser exposes Document Picture-in-Picture at all.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import {
    EDITOR_STORAGE_KEY, activatePlannedExecutionInRecord, insertTemplateInRecord,
    planExecutionFromTemplateInRecord, startReadyExecutionInRecord,
} from '../src/js/editor-storage.mjs';

const root = resolve(process.env.EASYTIMER_WEB_ROOT || 'src');
const headed = process.env.EASYTIMER_HEADED === '1';
const shots = process.env.EASYTIMER_SCREENSHOT_DIR ? resolve(process.env.EASYTIMER_SCREENSHOT_DIR) : null;
// Evidence of one run must not mix with an earlier one: require a new or empty directory.
if (shots && (await readdir(shots).catch(() => [])).length) {
    console.error(`EASYTIMER_SCREENSHOT_DIR is not empty: ${shots}\nUse a new directory for each run.`);
    process.exit(2);
}
const results = [];
const output = [];
const record = (status, message) => { results.push({ status, message }); output.push(`${status}: ${message}`); console.log(`${status}: ${message}`); };
const pass = message => record('PASS', message);
const note = message => record('INFO', message);
// A native observation that differs from the expectation without being a product assertion.
const warn = message => record('WARN', message);
const NANO_REQUESTED = { width: 320, height: 180 };

const plan = {
    name: 'Panel acceptance workshop', category: 'uncategorized', transitionMode: 'manual',
    preparedInformation: 'Room 4.12\nBring markers and sticky notes.',
    phases: [
        { id: 'warmup', title: 'Warm-up', durationSeconds: 600, category: 'uncategorized', notes: 'Round of names.\nKeep it short.', resources: [{ label: 'Check-in board', url: 'https://example.com/board' }] },
        { id: 'work', title: 'Group work with a deliberately long phase title to test wrapping in the panel', durationSeconds: 900, category: 'uncategorized', notes: '', resources: [] },
        { id: 'close', title: 'Close', durationSeconds: 300, category: 'uncategorized', notes: '', resources: [] },
    ],
};
function startedRecord(startedAt) {
    let record = { schemaVersion: 1, revision: 0, templates: [], executions: [], activeRuntime: null };
    record = insertTemplateInRecord(record, { template: { schemaVersion: 2, kind: 'template', id: 'panel-template', revision: 1, plan }, expectedAggregateRevision: 0 });
    record = planExecutionFromTemplateInRecord(record, { templateId: 'panel-template', executionId: 'panel-execution', expectedAggregateRevision: 1 });
    record = activatePlannedExecutionInRecord(record, { executionId: 'panel-execution', expectedAggregateRevision: 2, expectedExecutionRevision: 1, expectedRuntimeRevision: 0, runtimeRunId: 'panel-run', savedAt: startedAt });
    return startReadyExecutionInRecord(record, { executionId: 'panel-execution', expectedAggregateRevision: 3, expectedExecutionRevision: 2, expectedRuntimeRevision: 1, attemptId: 'panel-attempt', startedAt });
}

const server = createServer(async (req, res) => {
    try {
        const pathname = new URL(req.url, 'http://localhost').pathname;
        const path = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
        if (!path.startsWith(root)) throw new Error('path');
        const mime = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
        const body = await readFile(path);
        res.writeHead(200, { 'Content-Type': mime[extname(path)] || 'text/plain' }); res.end(body);
    } catch { res.writeHead(404); res.end(); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const profile = await mkdtemp(join(tmpdir(), 'easytimer-panel-'));
// Headed runs do not force a window size by default: Chrome may apply --window-size to every new
// window, including Document Picture-in-Picture (V-001). EASYTIMER_WINDOW_SIZE=1280,800 restores it for comparison.
const windowSize = process.env.EASYTIMER_WINDOW_SIZE ?? (headed ? '' : '1280,800');
const launchArgs = [
    ...(headed ? [] : ['--headless=new']), ...(windowSize ? [`--window-size=${windowSize}`] : []), '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows', '--no-first-run', '--no-default-browser-check', '--remote-allow-origins=*',
    '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
];
const browser = spawn(process.env.EASYTIMER_BROWSER || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', launchArgs, { windowsHide: true, stdio: 'ignore' });
let launchError; browser.on('error', error => { launchError = error; });
let socket;
let browserSocket;
let completion = 'incomplete';
let failure = null;
const exceptions = [];
let dialogPolicy = null;
const dialogs = [];
try {
    let port;
    for (let i = 0; i < 150 && !port; i++) {
        if (launchError) throw launchError;
        try { port = Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); }
        catch { await delay(100); }
    }
    assert.ok(port, 'Browser must expose a debugging port');
    const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    const mainTarget = targets.find(target => target.type === 'page');
    socket = new WebSocket(mainTarget.webSocketDebuggerUrl);
    await new Promise((done, reject) => { socket.onopen = done; socket.onerror = reject; });
    let nextId = 0; const pending = new Map();
    const cdp = (method, params = {}) => new Promise((resolveCall, reject) => {
        const id = ++nextId;
        const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 15000);
        pending.set(id, { resolve: resolveCall, reject, timeout });
        socket.send(JSON.stringify({ id, method, params }));
    });
    socket.onmessage = ({ data }) => {
        const message = JSON.parse(data);
        if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails);
        if (message.method === 'Page.javascriptDialogOpening') {
            dialogs.push({ type: message.params.type, message: message.params.message });
            if (dialogPolicy !== null) void cdp('Page.handleJavaScriptDialog', { accept: dialogPolicy });
        }
        const request = pending.get(message.id);
        if (request) { clearTimeout(request.timeout); pending.delete(message.id); message.error ? request.reject(new Error(JSON.stringify(message.error))) : request.resolve(message.result); }
    };
    const evaluate = async expression => {
        const result = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
        assert.ok(!result.exceptionDetails, JSON.stringify(result.exceptionDetails));
        return result.result.value;
    };
    const wait = async (expression, label = expression) => {
        for (let i = 0; i < 120; i++) { if (await evaluate(expression)) return; await delay(50); }
        assert.fail(`Timeout: ${label}`);
    };
    const click = selector => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
    const stored = () => evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(EDITOR_STORAGE_KEY)}))`);
    const execution = async () => (await stored()).executions.find(entry => entry.execution.id === 'panel-execution').execution;
    const typeInto = (selector, value) => evaluate(`(()=>{const f=document.querySelector(${JSON.stringify(selector)});f.focus();f.value=${JSON.stringify(value)};f.dispatchEvent(new Event('input',{bubbles:true}));})()`);
    const phaseSelector = (id, inner) => `.facilitator-phase[data-phase-id="${id}"] ${inner}`;
    const screenshot = async name => {
        if (!shots) return;
        await mkdir(shots, { recursive: true });
        const shot = await cdp('Page.captureScreenshot', { format: 'png' });
        await writeFile(join(shots, `${name}.png`), Buffer.from(shot.data, 'base64'));
    };
    const viewport = (width, height, mobile = false) => cdp('Emulation.setDeviceMetricsOverride', {
        width, height, deviceScaleFactor: 1, mobile, ...(mobile ? { screenWidth: Math.min(width, height) === width ? width : height, screenHeight: Math.max(width, height) } : {}),
    });
    // Browser-level CDP connection: native window bounds and a separate capture of the Nano document.
    const version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
    browserSocket = new WebSocket(version.webSocketDebuggerUrl);
    await new Promise((done, reject) => { browserSocket.onopen = done; browserSocket.onerror = reject; });
    let browserId = 0; const browserPending = new Map();
    browserSocket.onmessage = ({ data }) => {
        const message = JSON.parse(data);
        const request = browserPending.get(message.id);
        if (request) { clearTimeout(request.timeout); browserPending.delete(message.id); message.error ? request.reject(new Error(JSON.stringify(message.error))) : request.resolve(message.result); }
    };
    const browserCdp = (method, params = {}, sessionId) => new Promise((resolveCall, reject) => {
        const id = ++browserId;
        const timeout = setTimeout(() => { browserPending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 15000);
        browserPending.set(id, { resolve: resolveCall, reject, timeout });
        browserSocket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
    // Measures the open Nano window from the opener, from its own target and from the native window bounds.
    async function nanoNative(label) {
        const page = await evaluate(`(()=>{const w=documentPictureInPicture.window;return {innerWidth:w.innerWidth,innerHeight:w.innerHeight,outerWidth:w.outerWidth,outerHeight:w.outerHeight,devicePixelRatio:w.devicePixelRatio,openerInner:{width:innerWidth,height:innerHeight}};})()`);
        const { targetInfos } = await browserCdp('Target.getTargets');
        let target = null; let windowBounds = null; let windowId = null; let screenshotFile = null; let ownViewport = null;
        for (const info of targetInfos.filter(entry => entry.targetId !== mainTarget.id && ['page', 'other'].includes(entry.type))) {
            try {
                const { sessionId } = await browserCdp('Target.attachToTarget', { targetId: info.targetId, flatten: true });
                const probe = await browserCdp('Runtime.evaluate', { expression: `Boolean(document.querySelector('.nano-time'))`, returnByValue: true }, sessionId);
                if (probe.result?.value === true) { target = { ...info, sessionId }; break; }
                await browserCdp('Target.detachFromTarget', { sessionId }).catch(() => {});
            } catch { /* target is not attachable */ }
        }
        if (target) {
            ownViewport = (await browserCdp('Runtime.evaluate', { expression: `({innerWidth,innerHeight})`, returnByValue: true }, target.sessionId)).result?.value ?? null;
            try { ({ bounds: windowBounds, windowId } = await browserCdp('Browser.getWindowForTarget', { targetId: target.targetId })); }
            catch (error) { windowBounds = { error: error.message }; }
            if (shots) {
                await mkdir(shots, { recursive: true });
                const shot = await browserCdp('Page.captureScreenshot', { format: 'png' }, target.sessionId);
                screenshotFile = `12-nano-window-${label}.png`;
                await writeFile(join(shots, screenshotFile), Buffer.from(shot.data, 'base64'));
            }
            await browserCdp('Target.detachFromTarget', { sessionId: target.sessionId }).catch(() => {});
        }
        if (shots) await writeFile(join(shots, `12-nano-document-${label}.html`), await evaluate(`documentPictureInPicture.window.document.documentElement.outerHTML`));
        return { label, requested: NANO_REQUESTED, page, target: target ? { type: target.type, url: target.url } : null, ownViewport, windowId, windowBounds, screenshot: screenshotFile };
    }
    // Countdown readout ("mm:ss", phases here are shorter than one hour) in seconds.
    const seconds = text => { const [minutes, secs] = text.trim().split(':').slice(-2).map(Number); return minutes * 60 + secs; };

    async function install(record) {
        await cdp('Page.navigate', { url: origin + '/' });
        await wait(`document.readyState==='complete'`);
        await evaluate(`(()=>{localStorage.clear();sessionStorage.clear();sessionStorage.setItem('easyTimerEventTab.v1','1');localStorage.setItem('easyTimerLanguage','en');localStorage.setItem(${JSON.stringify(EDITOR_STORAGE_KEY)},${JSON.stringify(JSON.stringify(record))});})()`);
        dialogPolicy = true;
        await cdp('Page.reload');
        await wait(`document.body?.dataset.mode==='session'&&Boolean(document.querySelector('#primary')?.title)&&!document.querySelector('#facilitator-tab').hidden`, 'active Event adopted with Panel tab');
        dialogPolicy = null;
    }

    await cdp('Runtime.enable'); await cdp('Page.enable');
    note(`browser ${version.Browser}; ${headed ? 'headed' : 'headless'}; --window-size ${windowSize || 'not passed'}`);
    await viewport(1280, 800);

    // ---- Panel: presentation and information structure ----
    await install(startedRecord(Date.now()));
    const before = await stored();
    assert.equal(await evaluate(`document.querySelector('#facilitator-panel').hidden`), true);
    assert.equal(await evaluate(`document.querySelector('#status').textContent`), 'Running');
    pass('Panel tab is offered for the active Event; the Panel is closed by default and adoption stays read-only');
    await screenshot('01-desktop-tab-closed');

    await click('#facilitator-tab');
    await wait(`!document.querySelector('#facilitator-panel').hidden`);
    assert.equal(await evaluate(`document.body.dataset.facilitator`), 'side');
    assert.equal(await evaluate(`parseFloat(getComputedStyle(document.body).paddingRight)>250`), true, 'side layout reserves width for the Panel');
    assert.equal(await evaluate(`document.activeElement.id`), 'facilitator-title');
    assert.equal(await evaluate(`document.querySelectorAll('.facilitator-phase').length`), 3, 'all phases are listed, including empty ones');
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('.facilitator-phase-toggle')].map(b=>b.getAttribute('aria-expanded'))`), ['true', 'false', 'false'], 'only the current phase starts expanded');
    assert.equal(await evaluate(`document.querySelector('.facilitator-event .facilitator-disclosure').getAttribute('aria-expanded')`), 'false', 'the Event area starts collapsed');
    assert.equal(await evaluate(`document.querySelector('.facilitator-phase-current').dataset.phaseId`), 'warmup');
    assert.equal(await evaluate(`document.querySelector('.facilitator-phase-current .facilitator-phase-toggle').getAttribute('aria-current')`), 'step');
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('.facilitator-resources a')].map(a=>[a.href,a.target,a.rel])`), [['https://example.com/board', '_blank', 'noopener noreferrer']]);
    // The collapsed Event section precedes the phase list in DOM order, so prepared text is scoped per section.
    assert.equal(await evaluate(`document.querySelectorAll('.facilitator-prepared').length`), 2, 'only non-empty prepared sections are rendered');
    assert.equal(await evaluate(`document.querySelector('.facilitator-event .facilitator-prepared').textContent`), 'Room 4.12\nBring markers and sticky notes.', 'Event information is shown in full');
    assert.equal(await evaluate(`document.querySelector(${JSON.stringify(phaseSelector('warmup', '.facilitator-prepared'))}).textContent`), 'Round of names.\nKeep it short.', 'phase information is shown in full');
    assert.equal(await evaluate(`getComputedStyle(document.querySelector(${JSON.stringify(phaseSelector('warmup', '.facilitator-prepared'))})).whiteSpace`), 'pre-wrap');
    assert.deepEqual(await stored(), before, 'opening the Panel writes nothing');
    pass('Panel opens side-by-side: full phase list, current phase expanded and marked, safe links, full prepared text, no write');
    await screenshot('02-desktop-panel-open');

    // ---- Notes: save, timer independence ----
    const runtimeBefore = JSON.stringify(before.activeRuntime);
    await click(phaseSelector('warmup', '.facilitator-note-add'));
    await typeInto(phaseSelector('warmup', 'textarea'), 'Ask about room temperature.\nSecond line.');
    await click(phaseSelector('warmup', '[data-note-action="save"]'));
    await wait(`Boolean(document.querySelector(${JSON.stringify(phaseSelector('warmup', '.facilitator-note-text'))}))`);
    let current = await execution();
    assert.deepEqual(current.workshopNotes.phases, [{ phaseId: 'warmup', text: 'Ask about room temperature.\nSecond line.' }]);
    assert.equal(JSON.stringify((await stored()).activeRuntime), runtimeBefore, 'a note write leaves the runtime untouched');
    assert.equal(await evaluate(`document.querySelector('#status').textContent`), 'Running');
    pass('Phase Note Save persists only the note; timer keeps running and runtime binding is unchanged');

    // ---- Multiple drafts survive phase transitions without view changes ----
    await click('.facilitator-event .facilitator-disclosure');
    await click('.facilitator-event .facilitator-note-add');
    await typeInto('.facilitator-event textarea', 'Event draft');
    await click(phaseSelector('close', '.facilitator-phase-toggle'));
    await click(phaseSelector('close', '.facilitator-note-add'));
    await typeInto(phaseSelector('close', 'textarea'), 'Close draft');
    const viewBefore = await evaluate(`JSON.stringify({expanded:[...document.querySelectorAll('.facilitator-disclosure')].map(b=>b.getAttribute('aria-expanded')),scroll:document.querySelector('.facilitator-scroll').scrollTop})`);
    await evaluate(`document.querySelector(${JSON.stringify(phaseSelector('close', 'textarea'))}).focus()`);
    // A timer-side transition that does not originate in the Panel.
    await evaluate(`document.querySelector('#next').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
    await wait(`document.querySelector('.facilitator-phase-current')?.dataset.phaseId==='work'`);
    assert.equal(await evaluate(`JSON.stringify({expanded:[...document.querySelectorAll('.facilitator-disclosure')].map(b=>b.getAttribute('aria-expanded')),scroll:document.querySelector('.facilitator-scroll').scrollTop})`), viewBefore,
        'a phase transition changes no disclosure or scroll position');
    assert.deepEqual(await evaluate(`[document.querySelector('.facilitator-event textarea').value,document.querySelector(${JSON.stringify(phaseSelector('close', 'textarea'))}).value]`), ['Event draft', 'Close draft']);
    assert.equal((await execution()).workshopNotes.rundown, '', 'drafts are not autosaved');
    pass('Multiple simultaneous drafts survive a phase transition; marker moves, disclosure/scroll unchanged, no autosave');

    // ---- Jump to current phase ----
    await click('.facilitator-jump');
    await wait(`document.activeElement?.closest('.facilitator-phase')?.dataset.phaseId==='work'`);
    assert.equal(await evaluate(`document.querySelector(${JSON.stringify(phaseSelector('work', '.facilitator-phase-toggle'))}).getAttribute('aria-expanded')`), 'true');
    pass('"Jump to current phase" expands and focuses the current phase');
    await screenshot('03-desktop-drafts-after-transition');

    // ---- Failed write keeps the draft ----
    await evaluate(`window.__setItem=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===${JSON.stringify(EDITOR_STORAGE_KEY)})throw new DOMException('quota','QuotaExceededError');return __setItem.call(this,k,v);}`);
    await click('.facilitator-event [data-note-action="save"]');
    await wait(`!document.querySelector('.facilitator-event .facilitator-note-error').hidden`);
    assert.equal(await evaluate(`document.querySelector('.facilitator-event textarea').value`), 'Event draft');
    assert.equal((await execution()).workshopNotes.rundown, '');
    await evaluate(`Storage.prototype.setItem=window.__setItem`);
    note(`failed write message: ${await evaluate(`document.querySelector('.facilitator-event .facilitator-note-error').textContent`)}`);
    note(`runtime after failed write: blocked=${await evaluate(`document.querySelector('#primary').disabled`)} recoveryShown=${await evaluate(`!document.querySelector('#runtime-recovery').hidden`)}`);
    pass('A failed note write shows an error and keeps the draft');
    await screenshot('04-desktop-save-failed');

    // A blocked runtime (uncertain storage) is a deliberate stop; continue on a fresh adoption.
    if (await evaluate(`document.querySelector('#primary').disabled`)) {
        note('the failed write blocked further runtime writes in this tab (fail-closed); reloading to continue');
        dialogPolicy = true; await cdp('Page.reload');
        await wait(`document.body?.dataset.mode==='session'&&!document.querySelector('#facilitator-tab').hidden`);
        dialogPolicy = null;
        await click('#facilitator-tab'); await wait(`!document.querySelector('#facilitator-panel').hidden`);
        await click('.facilitator-event .facilitator-disclosure');
        await click('.facilitator-event .facilitator-note-add');
        await typeInto('.facilitator-event textarea', 'Event draft');
        await click(phaseSelector('close', '.facilitator-phase-toggle'));
        await click(phaseSelector('close', '.facilitator-note-add'));
        await typeInto(phaseSelector('close', 'textarea'), 'Close draft');
    }

    // ---- beforeunload guard with drafts ----
    dialogPolicy = false;
    const unloadCount = dialogs.filter(d => d.type === 'beforeunload').length;
    await cdp('Page.reload').catch(() => {});
    await delay(500);
    assert.equal(dialogs.filter(d => d.type === 'beforeunload').length, unloadCount + 1, 'unsaved drafts trigger the unload warning');
    dialogPolicy = null;
    assert.equal(await evaluate(`document.querySelector('.facilitator-event textarea').value`), 'Event draft');
    pass('Leaving with unsaved drafts triggers the beforeunload warning; staying keeps the drafts');

    // ---- Close = Save & Close for all drafts in one write ----
    const revisionBeforeClose = (await stored()).revision;
    await click('.facilitator-close');
    await wait(`document.querySelector('#facilitator-panel').hidden`);
    current = await execution();
    assert.equal(current.workshopNotes.rundown, 'Event draft');
    assert.deepEqual(current.workshopNotes.phases.map(entry => entry.phaseId), ['warmup', 'close']);
    assert.equal((await stored()).revision, revisionBeforeClose + 1, 'all drafts are saved in one write');
    assert.equal(await evaluate(`document.activeElement.id`), 'facilitator-tab');
    pass('Closing the Panel saves all changed drafts in one write and returns focus to the tab');

    // ---- Reopen retains view; collapse = Save & Close; delete confirms ----
    await click('#facilitator-tab');
    await wait(`!document.querySelector('#facilitator-panel').hidden`);
    assert.equal(await evaluate(`document.querySelector('.facilitator-event .facilitator-disclosure').getAttribute('aria-expanded')`), 'true', 'disclosure state is retained');
    await click(phaseSelector('close', '.facilitator-note-edit'));
    await typeInto(phaseSelector('close', 'textarea'), 'Close draft, edited');
    await click(phaseSelector('close', '.facilitator-phase-toggle'));
    await wait(`document.querySelector(${JSON.stringify(phaseSelector('close', '.facilitator-phase-toggle'))}).getAttribute('aria-expanded')==='false'`);
    assert.equal((await execution()).workshopNotes.phases.find(entry => entry.phaseId === 'close').text, 'Close draft, edited');
    pass('Collapsing a section with a changed draft saves and closes that note');
    await click(phaseSelector('warmup', '.facilitator-note-edit'));
    dialogPolicy = false;
    await click(phaseSelector('warmup', '[data-note-action="delete"]'));
    assert.equal((await execution()).workshopNotes.phases.some(entry => entry.phaseId === 'warmup'), true, 'cancelled delete keeps the note');
    dialogPolicy = true;
    await click(phaseSelector('warmup', '[data-note-action="delete"]'));
    await wait(`Boolean(document.querySelector(${JSON.stringify(phaseSelector('warmup', '.facilitator-note-add'))}))`);
    dialogPolicy = null;
    assert.equal((await execution()).workshopNotes.phases.some(entry => entry.phaseId === 'warmup'), false);
    await click(phaseSelector('close', '.facilitator-phase-toggle'));
    await click(phaseSelector('close', '.facilitator-note-edit'));
    await typeInto(phaseSelector('close', 'textarea'), 'Discard me');
    await click(phaseSelector('close', '[data-note-action="discard"]'));
    assert.equal(await evaluate(`document.querySelector(${JSON.stringify(phaseSelector('close', '.facilitator-note-text'))}).textContent`), 'Close draft, edited');
    pass('Delete asks for confirmation (cancel keeps, confirm removes); Discard restores the saved text');

    // ---- Width, Escape, fullscreen tab fade ----
    await click('.facilitator-width');
    assert.equal(await evaluate(`document.body.dataset.facilitatorWidth`), 'wide');
    await screenshot('05-desktop-panel-wide');
    await click('.facilitator-width');
    await evaluate(`document.querySelector('.facilitator-title').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`);
    await wait(`document.querySelector('#facilitator-panel').hidden`);
    pass('Width toggle switches narrow/wide; Escape closes the Panel');
    // Closing returns focus to the tab; a focused (:focus-visible) tab stays visible by design, so the
    // fade is observed with focus elsewhere. Fading is only specified for hover-capable fine pointers.
    assert.equal(await evaluate(`document.activeElement.id`), 'facilitator-tab');
    await evaluate(`document.activeElement.blur()`);
    await click('#fullscreen');
    await wait(`document.body.classList.contains('presentation')`);
    await delay(3600);
    await wait(`document.querySelector('#facilitator-tab').classList.contains('facilitator-tab-idle')`, 'tab is marked idle after the idle period');
    const fadeCapable = await evaluate(`matchMedia('(hover:hover) and (pointer:fine)').matches`);
    const idleState = () => evaluate(`(()=>{const t=document.querySelector('#facilitator-tab');return {idle:t.classList.contains('facilitator-tab-idle'),opacity:getComputedStyle(t).opacity,hover:t.matches(':hover'),focusVisible:t.matches(':focus-visible'),hoverHover:matchMedia('(hover:hover)').matches,pointerFine:matchMedia('(pointer:fine)').matches};})()`);
    if (fadeCapable) {
        await wait(`getComputedStyle(document.querySelector('#facilitator-tab')).opacity==='0'`, 'idle tab fades out with a fine hover-capable pointer');
        note(`fullscreen idle state: ${JSON.stringify(await idleState())}`);
        await screenshot('06-fullscreen-tab-idle');
        // A real pointer movement through the browser input pipeline wakes the tab.
        await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 200, y: 300 });
        await wait(`!document.querySelector('#facilitator-tab').classList.contains('facilitator-tab-idle')&&getComputedStyle(document.querySelector('#facilitator-tab')).opacity==='1'`, 'pointer movement shows the tab again');
        pass('Fullscreen idle fade verified: the idle tab fades to opacity 0 and a real pointer movement shows it again');
    } else {
        note(`fullscreen idle state: ${JSON.stringify(await idleState())}`);
        await screenshot('06-fullscreen-tab-idle');
        note('Fullscreen idle FADE NOT VERIFIED: this browser does not report (hover:hover) and (pointer:fine), where fading is specified; only the idle marking was observed');
    }
    await click('#facilitator-tab');
    await wait(`!document.querySelector('#facilitator-panel').hidden`);
    await screenshot('07-fullscreen-panel-open');
    await click('.facilitator-close'); await wait(`document.querySelector('#facilitator-panel').hidden`);
    await click('#fullscreen');
    await wait(`!document.body.classList.contains('presentation')`);
    pass('Fullscreen/expanded presentation keeps the tab and Panel available');

    // ---- Mobile overlay ----
    await cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
    await viewport(390, 844, true);
    await delay(200);
    await click('#facilitator-tab');
    await wait(`!document.querySelector('#facilitator-panel').hidden`);
    assert.equal(await evaluate(`document.body.dataset.facilitator`), 'overlay');
    assert.equal(await evaluate(`document.querySelector('main').inert&&document.querySelector('.bottom-dock').inert`), true, 'covered content is inert');
    assert.equal(await evaluate(`getComputedStyle(document.querySelector('.facilitator-readout')).display`), 'flex');
    assert.equal(await evaluate(`document.querySelector('.facilitator-readout-time').textContent===document.querySelector('#time').textContent`), true);
    assert.equal(await evaluate(`document.querySelector('#nano-view').hidden`), true, 'no Nano affordance on smartphones');
    pass('Smartphone: full-viewport Panel with sticky time/status readout; covered content inert; no Nano button');
    await screenshot('08-mobile-panel-overlay');
    await click('.facilitator-close'); await wait(`document.querySelector('#facilitator-panel').hidden`);
    assert.equal(await evaluate(`document.querySelector('main').inert`), false);
    const tabGeometry = await evaluate(`(()=>{const r=document.createRange();r.selectNodeContents(document.querySelector('#time'));const clock=r.getBoundingClientRect();const tab=document.querySelector('#facilitator-tab').getBoundingClientRect();return {clockLeft:clock.left,clockRight:clock.right,clockTop:clock.top,clockBottom:clock.bottom,tabLeft:tab.left,tabWidth:tab.width,tabHeight:tab.height,viewport:innerWidth};})()`);
    note(`mobile tab geometry: ${JSON.stringify(tabGeometry)}`);
    assert.ok(tabGeometry.clockRight <= tabGeometry.tabLeft, 'the edge tab does not cover the clock readout');
    assert.ok(tabGeometry.tabWidth >= 44 && tabGeometry.tabHeight >= 44, 'the tab keeps a 44px touch target');
    assert.ok(Math.abs((tabGeometry.clockLeft + tabGeometry.clockRight) / 2 - tabGeometry.viewport / 2) <= 2, 'the clock stays centred');
    pass('Smartphone: the edge tab stays reachable without covering the clock readout');
    await screenshot('09-mobile-tab');
    await cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
    await viewport(1280, 800);
    await delay(200);

    // ---- Dark theme render ----
    await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
    await click('#facilitator-tab'); await wait(`!document.querySelector('#facilitator-panel').hidden`);
    await screenshot('10-desktop-panel-dark');
    await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });

    // ---- Nano View ----
    const supported = await evaluate(`typeof documentPictureInPicture?.requestWindow==='function'&&isSecureContext`);
    if (!supported) {
        assert.equal(await evaluate(`document.querySelector('#nano-view').hidden`), true);
        note('Document Picture-in-Picture is not exposed by this browser/mode; verified that no Nano affordance is shown. Rerun with EASYTIMER_HEADED=1 in Chrome/Edge for native DPiP.');
    } else {
        assert.equal(await evaluate(`document.querySelector('#nano-view').hidden`), false);
        const rawBefore = await evaluate(`localStorage.getItem(${JSON.stringify(EDITOR_STORAGE_KEY)})`);
        const statusBefore = await evaluate(`document.querySelector('#status').textContent`);
        // Manual transition mode: the earlier Next left phase 2 READY; it is not started implicitly.
        assert.equal(statusBefore, 'Ready', 'the manual phase transition leaves the next phase READY');
        const pip = expression => evaluate(`(()=>{const d=documentPictureInPicture.window.document;return ${expression};})()`);
        const nanoOpened = `Boolean(documentPictureInPicture.window?.document.querySelector('.nano-time'))`;
        const nanoClosed = `document.querySelector('#nano-view').getAttribute('aria-pressed')==='false'`;

        // V-001: native size, measured once under the CDP viewport override used above and once
        // in the plain headed window, so an emulation effect is distinguishable from the browser's sizing.
        const nanoDimensions = [];
        await click('#nano-view'); await wait(nanoOpened, 'Nano window opens (viewport override active)');
        nanoDimensions.push(await nanoNative('with-viewport-override'));
        await evaluate(`documentPictureInPicture.window.close()`); await wait(nanoClosed);
        await cdp('Emulation.clearDeviceMetricsOverride');
        await delay(300);
        await click('#nano-view'); await wait(nanoOpened, 'Nano window opens (no emulation)');
        await wait(`documentPictureInPicture.window.document.querySelector('.nano-time').textContent===document.querySelector('#time').textContent`);
        assert.equal(await evaluate(`localStorage.getItem(${JSON.stringify(EDITOR_STORAGE_KEY)})`), rawBefore, 'opening Nano writes nothing');
        assert.equal(await evaluate(`document.querySelector('#status').textContent`), statusBefore, 'opening Nano does not change the timer');
        assert.equal(await evaluate(`document.querySelector('#nano-view').getAttribute('aria-pressed')`), 'true');
        assert.equal(await pip(`d.querySelector('.nano-status').textContent`), statusBefore);
        nanoDimensions.push(await nanoNative('native'));
        for (const entry of nanoDimensions) {
            note(`Nano window (${entry.label}): inner ${entry.page.innerWidth}x${entry.page.innerHeight}, outer ${entry.page.outerWidth}x${entry.page.outerHeight}, `
                + `native bounds ${entry.windowBounds && !entry.windowBounds.error ? `${entry.windowBounds.width}x${entry.windowBounds.height} (${entry.windowBounds.windowState})` : JSON.stringify(entry.windowBounds)}, `
                + `own target ${entry.target ? `${entry.target.type} ${JSON.stringify(entry.ownViewport)}` : 'not exposed via CDP'}, opener ${entry.page.openerInner.width}x${entry.page.openerInner.height}`);
        }
        const native = nanoDimensions.at(-1).page;
        const nearRequest = Math.abs(native.innerWidth - NANO_REQUESTED.width) <= NANO_REQUESTED.width / 4
            && Math.abs(native.innerHeight - NANO_REQUESTED.height) <= NANO_REQUESTED.height / 4;
        if (nearRequest) pass(`Native Nano window (no emulation) has about the requested ${NANO_REQUESTED.width}x${NANO_REQUESTED.height} size`);
        else warn(`Native Nano window (no emulation) is ${native.innerWidth}x${native.innerHeight}, not about the requested ${NANO_REQUESTED.width}x${NANO_REQUESTED.height}; see nano-dimensions.json`);
        note(`Nano context: ${JSON.stringify(await pip(`d.querySelector('.nano-context').textContent`))}`);
        pass('Nano opens a native Document Picture-in-Picture window mirroring time and status without writing');

        // V-001: the Nano document at realistic compact sizes. The harness (not the product) resizes the
        // native PiP window through the browser; each size is measured and captured from the Nano target.
        const nanoLayout = () => pip(`(()=>{const w=documentPictureInPicture.window;const inside=e=>{if(!e||e.hidden||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return r.left>=-0.5&&r.top>=-0.5&&r.right<=w.innerWidth+0.5&&r.bottom<=w.innerHeight+0.5;};const buttons=[...d.querySelectorAll('.nano-controls button')].filter(b=>!b.hidden&&b.getClientRects().length);return {inner:[w.innerWidth,w.innerHeight],overflow:d.documentElement.scrollWidth>w.innerWidth||d.documentElement.scrollHeight>w.innerHeight,time:d.querySelector('.nano-time').textContent,mainTime:document.querySelector('#time').textContent,timeFont:parseFloat(w.getComputedStyle(d.querySelector('.nano-time')).fontSize),timeInside:inside(d.querySelector('.nano-time')),context:inside(d.querySelector('.nano-context')),status:inside(d.querySelector('.nano-status')),controls:buttons.map(b=>{const r=b.getBoundingClientRect();return {name:b.getAttribute('aria-label')||b.textContent.trim(),inside:inside(b),width:Math.round(r.width),height:Math.round(r.height)};})};})()`);
        const compact = [];
        const nanoWindowId = nanoDimensions.at(-1).windowId;
        const frame = { width: native.outerWidth - native.innerWidth, height: native.outerHeight - native.innerHeight };
        if (nanoWindowId == null) {
            note('Nano compact sizes NOT VERIFIED: the Nano window is not exposed via CDP; use the manual procedure');
        } else {
            for (const [width, height] of [[480, 270], [240, 135], [NANO_REQUESTED.width, NANO_REQUESTED.height]]) {
                let resizeError = null;
                try { await browserCdp('Browser.setWindowBounds', { windowId: nanoWindowId, bounds: { width: width + frame.width, height: height + frame.height } }); }
                catch (error) { resizeError = error.message; }
                for (let i = 0; i < 40 && !resizeError; i++) {
                    if (await evaluate(`Math.abs(documentPictureInPicture.window.innerWidth-${width})<=8&&Math.abs(documentPictureInPicture.window.innerHeight-${height})<=8`)) break;
                    await delay(50);
                }
                await delay(200);
                const layout = await nanoLayout();
                const capture = await nanoNative(`compact-${width}x${height}`);
                compact.push({ requested: [width, height], resizeError, layout, screenshot: capture.screenshot, windowBounds: capture.windowBounds });
                note(`Nano at ${width}x${height}: ${resizeError ? `resize refused (${resizeError}); ` : ''}${JSON.stringify(layout)}`);
                if (resizeError) continue;
                assert.equal(layout.overflow, false, `Nano at ${layout.inner.join('x')} has no scroll overflow`);
                assert.equal(layout.timeInside, true, `Nano time fits at ${layout.inner.join('x')}`);
                assert.equal(layout.time, layout.mainTime, 'Nano shows the main readout');
                assert.ok(layout.timeFont >= 24, `Nano time stays readable at ${layout.inner.join('x')} (${layout.timeFont}px)`);
                assert.equal(layout.controls.length, 2, `Start and Next are offered at ${layout.inner.join('x')}`);
                assert.ok(layout.controls.every(control => control.inside && control.height >= 40), `Nano controls fit with 40px targets at ${layout.inner.join('x')}`);
            }
            if (compact.every(entry => entry.resizeError)) note('Nano compact sizes NOT VERIFIED: the browser refused to resize the Nano window via CDP; use the manual procedure');
            else pass(`Nano stays readable with reachable controls at ${compact.filter(entry => !entry.resizeError).map(entry => entry.layout.inner.join('x')).join(', ')} (native window resized, captured separately)`);
        }
        if (shots) await writeFile(join(shots, 'nano-dimensions.json'), JSON.stringify({ requested: NANO_REQUESTED, windowSizeArgument: windowSize || null, initial: nanoDimensions, compact }, null, 2));

        // F-001: Nano follows the one timer while a note is edited in the Panel.
        const readouts = () => evaluate(`(()=>{const d=documentPictureInPicture.window.document;return {main:document.querySelector('#time').textContent,nano:d.querySelector('.nano-time').textContent,mainStatus:document.querySelector('#status').textContent,nanoStatus:d.querySelector('.nano-status').textContent};})()`);
        const syncedReadouts = async () => {
            await wait(`document.querySelector('#time').textContent===documentPictureInPicture.window.document.querySelector('.nano-time').textContent`, 'main and Nano readouts agree');
            return readouts();
        };
        await click(phaseSelector('close', '.facilitator-note-edit'));
        await typeInto(phaseSelector('close', 'textarea'), 'Typing while Nano runs');
        const ready1 = await syncedReadouts(); await delay(2200); const ready2 = await syncedReadouts();
        assert.deepEqual([ready1.mainStatus, ready1.nanoStatus, ready2.mainStatus, ready2.nanoStatus], ['Ready', 'Ready', 'Ready', 'Ready']);
        assert.equal(ready2.main, ready1.main, 'a READY countdown does not advance (main)');
        assert.equal(ready2.nano, ready1.nano, 'a READY countdown does not advance (Nano)');
        pass(`READY after the manual transition: main and Nano countdowns stay at ${ready1.main} while a note is edited`);
        // Start through the existing main Start control; a script click does not move focus.
        await click('#primary');
        await wait(`document.querySelector('#status').textContent==='Running'`, 'main readout is RUNNING');
        await wait(`documentPictureInPicture.window.document.querySelector('.nano-status').textContent==='Running'`, 'Nano readout is RUNNING');
        const run1 = await syncedReadouts(); await delay(2200); const run2 = await syncedReadouts();
        assert.deepEqual([run1.mainStatus, run1.nanoStatus, run2.mainStatus, run2.nanoStatus], ['Running', 'Running', 'Running', 'Running']);
        assert.ok(seconds(run2.main) < seconds(run1.main), `main countdown advances (${run1.main} -> ${run2.main})`);
        assert.ok(seconds(run2.nano) < seconds(run1.nano), `Nano countdown advances (${run1.nano} -> ${run2.nano})`);
        assert.equal(await evaluate(`document.activeElement.tagName`), 'TEXTAREA', 'timer and Nano updates do not steal focus');
        assert.equal(await evaluate(`document.querySelector(${JSON.stringify(phaseSelector('close', 'textarea'))}).value`), 'Typing while Nano runs');
        pass(`RUNNING after Start: main and Nano countdowns advance together (${run1.main} -> ${run2.main}) while a note is edited; focus and draft untouched`);
        // Command from Nano updates the main view and the Panel draft survives.
        await pip(`d.querySelector('.nano-primary').click()`);
        await wait(`document.querySelector('#status').textContent==='Paused'`);
        await wait(`documentPictureInPicture.window.document.querySelector('.nano-status').textContent==='Paused'`);
        assert.equal((await stored()).activeRuntime.run.runId, 'panel-run');
        assert.equal(await evaluate(`document.querySelector(${JSON.stringify(phaseSelector('close', 'textarea'))}).value`), 'Typing while Nano runs');
        await pip(`d.querySelector('.nano-primary').click()`);
        await wait(`document.querySelector('#status').textContent==='Running'`);
        const phaseBefore = await evaluate(`document.querySelector('.facilitator-phase-current').dataset.phaseId`);
        await pip(`d.querySelector('.nano-next').click()`);
        await wait(`document.querySelector('.facilitator-phase-current').dataset.phaseId!==${JSON.stringify(phaseBefore)}`);
        assert.equal(await evaluate(`document.activeElement.tagName`), 'TEXTAREA', 'Nano Next does not move focus in the main window');
        pass('Nano Pause/Resume/Next drive the one timer; main view and Panel follow; drafts and focus are untouched');
        // F-003: Nano control eligibility follows a modal dialog immediately in READY, RUNNING and PAUSED,
        // through the real cancel paths, without a timer change, a write or a note change.
        const nanoControls = `(()=>{const d=documentPictureInPicture.window.document;return {group:d.querySelector('.nano-controls').hidden,primary:d.querySelector('.nano-primary').hidden,next:d.querySelector('.nano-next').hidden};})()`;
        const closeDraft = `document.querySelector(${JSON.stringify(phaseSelector('close', 'textarea'))}).value`;
        const observable = () => evaluate(`({raw:localStorage.getItem(${JSON.stringify(EDITOR_STORAGE_KEY)}),status:document.querySelector('#status').textContent,draft:${closeDraft}})`);
        async function dialogCycle(expectedStatus, closeWith) {
            assert.equal(await evaluate(`document.querySelector('#status').textContent`), expectedStatus);
            const before = await observable();
            const offered = await evaluate(nanoControls);
            assert.equal(offered.group, false, `${expectedStatus}: Nano offers its controls before the dialog`);
            // Read in the same task as the click (after microtasks only), so no timer tick can be the cause.
            const opened = await evaluate(`(async()=>{document.querySelector('#stop').click();await Promise.resolve();return {open:document.querySelector('#native-lifecycle-dialog').open,controls:${nanoControls}};})()`);
            assert.equal(opened.open, true);
            assert.equal(opened.controls.group, true, `${expectedStatus}: Nano controls are withdrawn immediately when the dialog opens`);
            if (expectedStatus === 'Ready') { await screenshot('11-desktop-with-nano-dialog'); await nanoNative('dialog-open-ready'); }
            let closed;
            if (closeWith === 'cancel') {
                closed = await evaluate(`(async()=>{document.querySelector('#native-lifecycle-cancel').click();await Promise.resolve();return {open:document.querySelector('#native-lifecycle-dialog').open,controls:${nanoControls}};})()`);
            } else {
                await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
                await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
                // PAUSED has no running tick, so a restored Nano here can only come from the dialog close itself.
                await wait(`!document.querySelector('#native-lifecycle-dialog').open`, `${expectedStatus}: Escape closes the dialog`);
                closed = await evaluate(`({open:document.querySelector('#native-lifecycle-dialog').open,controls:${nanoControls}})`);
            }
            assert.equal(closed.open, false, `${expectedStatus}: ${closeWith} closes the dialog`);
            assert.deepEqual(closed.controls, offered, `${expectedStatus}: Nano controls are restored immediately after ${closeWith}`);
            const after = await observable();
            assert.equal(after.status, before.status, `${expectedStatus}: the dialog round trip does not change the timer`);
            assert.equal(after.raw, before.raw, `${expectedStatus}: the dialog round trip writes nothing`);
            assert.equal(after.draft, before.draft, `${expectedStatus}: the open note draft is kept`);
        }
        await dialogCycle('Ready', 'cancel');
        await click('#primary'); await wait(`document.querySelector('#status').textContent==='Running'`);
        await dialogCycle('Running', 'cancel');
        await click('#primary'); await wait(`document.querySelector('#status').textContent==='Paused'`);
        await dialogCycle('Paused', 'Escape');
        assert.equal(await evaluate(closeDraft), 'Typing while Nano runs');
        pass('Nano controls are withdrawn and restored immediately with the modal dialog in READY (cancel), RUNNING (cancel) and PAUSED (Escape); no timer change, no write, draft kept');
        await screenshot('11-desktop-with-nano');
        const statusOpen = await evaluate(`document.querySelector('#status').textContent`);
        await evaluate(`documentPictureInPicture.window.close()`);
        await wait(`document.querySelector('#nano-view').getAttribute('aria-pressed')==='false'`);
        assert.equal(await evaluate(`document.querySelector('#status').textContent`), statusOpen, 'closing Nano does not change the timer');
        pass('Closing the Nano window leaves the timer unchanged and resets the toggle');
    }

    // ---- Suspend keeps open drafts in the lifecycle snapshot ----
    if (await evaluate(`document.querySelector('#facilitator-panel').hidden`)) { await click('#facilitator-tab'); await wait(`!document.querySelector('#facilitator-panel').hidden`); }
    if (!(await evaluate(`Boolean(document.querySelector(${JSON.stringify(phaseSelector('close', 'textarea'))}))`))) {
        if (await evaluate(`document.querySelector(${JSON.stringify(phaseSelector('close', '.facilitator-phase-toggle'))}).getAttribute('aria-expanded')!=='true'`)) await click(phaseSelector('close', '.facilitator-phase-toggle'));
        await click(phaseSelector('close', '.facilitator-note-edit'));
    }
    await typeInto(phaseSelector('close', 'textarea'), 'Unsaved at suspend');
    await click('#stop');
    await wait(`document.querySelector('#native-lifecycle-dialog').open`);
    await click('#native-suspend');
    await wait(`document.body.dataset.mode==='home'`, 'suspend returns home');
    current = await execution();
    assert.equal(current.lifecycle, 'suspended');
    assert.equal(current.workshopNotes.phases.find(entry => entry.phaseId === 'close').text, 'Unsaved at suspend');
    assert.equal(await evaluate(`document.querySelector('#facilitator-tab').hidden&&document.querySelector('#facilitator-panel').hidden`), true);
    pass('Suspend persists open drafts in the single lifecycle write; Panel is reset on exit');

    assert.deepEqual(exceptions, [], 'no uncaught page exceptions');
    pass('No uncaught page exceptions');
    completion = 'completed';
} catch (error) {
    failure = error;
    completion = 'failed';
    record('FAIL', `${error.message}${error.actual !== undefined ? ` (actual ${JSON.stringify(error.actual)}, expected ${JSON.stringify(error.expected)})` : ''}`);
} finally {
    socket?.close(); browserSocket?.close(); browser.kill(); server.close();
    const count = status => results.filter(entry => entry.status === status).length;
    const summary = `${completion.toUpperCase()}: ${count('PASS')} PASS, ${count('FAIL')} FAIL, ${count('WARN')} WARN, ${count('INFO')} INFO`;
    output.push('', summary);
    if (failure?.stack) output.push('', failure.stack);
    console.log(`\n${summary}`);
    if (shots) {
        const finishedAt = new Date().toISOString();
        await mkdir(shots, { recursive: true }).catch(() => {});
        await writeFile(join(shots, 'results.json'), JSON.stringify({ completion, finishedAt, headed, browser: process.env.EASYTIMER_BROWSER ?? 'default', launchArgs: launchArgs.filter(arg => !arg.startsWith('--user-data-dir=')), node: process.version, failure: failure ? { message: failure.message, stack: failure.stack } : null, results, dialogs, exceptions }, null, 2)).catch(() => {});
        await writeFile(join(shots, 'run-output.txt'), `${output.join('\n')}\n`).catch(() => {});
    }
}
if (failure) { console.error(failure); process.exitCode = 1; }
