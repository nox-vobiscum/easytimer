// Real-browser acceptance for the signals (SIGNAL-001) and the Audience View (PRES-001).
//
//   EASYTIMER_BROWSER=/usr/bin/google-chrome node tests/signals-audience-browser.mjs
//
// Uses short real timers, because two windows must share one clock.
// Optional EASYTIMER_SCREENSHOT_DIR receives screenshots.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import {
    EDITOR_STORAGE_KEY, activatePlannedExecutionInRecord, insertTemplateInRecord,
    planExecutionFromTemplateInRecord, startReadyExecutionInRecord,
} from '../src/js/editor-storage.mjs';
import { configureQuickTimebox } from './quick-timebox.mjs';

const root = resolve(process.env.EASYTIMER_WEB_ROOT || 'src');
const shots = process.env.EASYTIMER_SCREENSHOT_DIR ? resolve(process.env.EASYTIMER_SCREENSHOT_DIR) : null;
if (shots) await mkdir(shots, { recursive: true });
const pass = message => console.log(`PASS: ${message}`);
const server = createServer(async (req, res) => {
    try {
        const pathname = new URL(req.url, 'http://localhost').pathname;
        const path = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
        if (!path.startsWith(root)) throw new Error('path');
        const mime = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
        const body = await readFile(path);
        res.writeHead(200, { 'Content-Type': mime[extname(path)] || 'text/plain' }); res.end(body);
    } catch { res.writeHead(404); res.end(); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const profile = await mkdtemp(join(tmpdir(), 'easytimer-signals-'));
const browser = spawn(process.env.EASYTIMER_BROWSER || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', [
    '--headless', '--window-size=1280,800', '--disable-gpu', '--mute-audio', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows',
    '--no-first-run', '--no-default-browser-check', '--remote-allow-origins=*', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
], { windowsHide: true, stdio: 'ignore' });
let launchError; browser.on('error', error => { launchError = error; });
const exceptions = [], sockets = [];

async function attach(target) {
    const socket = new WebSocket(target.webSocketDebuggerUrl); sockets.push(socket);
    await new Promise((done, reject) => { socket.onopen = done; socket.onerror = reject; });
    let nextId = 0; const pending = new Map();
    const cdp = (method, params = {}) => new Promise((done, reject) => {
        const id = ++nextId, timeout = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 15000);
        pending.set(id, { resolve: done, reject, timeout }); socket.send(JSON.stringify({ id, method, params }));
    });
    socket.onmessage = ({ data }) => {
        const message = JSON.parse(data);
        if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails);
        if (message.method === 'Page.javascriptDialogOpening') void cdp('Page.handleJavaScriptDialog', { accept: true });
        const request = pending.get(message.id);
        if (request) { clearTimeout(request.timeout); pending.delete(message.id); message.error ? request.reject(new Error(JSON.stringify(message.error))) : request.resolve(message.result); }
    };
    const evaluate = async (expression, userGesture = true) => {
        const result = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture });
        assert.ok(!result.exceptionDetails, JSON.stringify(result.exceptionDetails));
        return result.result.value;
    };
    const wait = async (expression, label = expression, tries = 200) => {
        for (let i = 0; i < tries; i++) { if (await evaluate(expression, false).catch(() => false)) return; await delay(50); }
        assert.fail(`Timeout: ${label}`);
    };
    const page = {
        cdp, evaluate, wait,
        click: selector => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`),
        text: selector => evaluate(`document.querySelector(${JSON.stringify(selector)}).textContent`),
        shown: selector => evaluate(`Boolean(document.querySelector(${JSON.stringify(selector)}).getClientRects().length)`),
        size: (width, height, mobile = false) => cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile, screenWidth: width, screenHeight: height }),
        async capture(name) {
            if (!shots) return;
            const shot = await cdp('Page.captureScreenshot', { format: 'png' });
            await writeFile(join(shots, `${name}.png`), Buffer.from(shot.data, 'base64'));
        },
        async load() {
            const before = await evaluate('performance.timeOrigin');
            await cdp('Page.navigate', { url: `${origin}/` });
            await wait(`performance.timeOrigin!==${before}&&Boolean(document.querySelector('#open-quick'))&&!document.querySelector('main').hasAttribute('aria-busy')`, 'application loaded');
        },
    };
    await cdp('Page.enable'); await cdp('Runtime.enable');
    return page;
}

try {
    let port;
    for (let i = 0; i < 150 && !port; i++) {
        if (launchError) throw launchError;
        try { port = Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); } catch { await delay(100); }
    }
    assert.ok(port, 'Browser must expose a debugging port');
    const targets = async () => (await fetch(`http://127.0.0.1:${port}/json`)).json();
    const findAudience = async () => (await targets()).find(target => target.type === 'page' && target.url.includes('/audience.html'));
    const attachAudience = async () => {
        for (let i = 0; i < 100; i++) { const target = await findAudience(); if (target) return attach(target); await delay(50); }
        assert.fail('The Audience View window must open');
    };
    const app = await attach((await targets()).find(target => target.type === 'page'));
    await app.size(1280, 800);
    await app.load();
    await app.click('[data-language="en"]'); await app.click('[data-theme="light"]'); await app.click('#open-quick');

    // --- Signals ---
    await app.evaluate(`(()=>{globalThis.tones=0;const p=AudioContext.prototype,o=p.createOscillator;p.createOscillator=function(){globalThis.tones++;return o.call(this);};})()`);
    const run = async ms => { await configureQuickTimebox(app.evaluate, ms); await app.click('#primary'); };
    const ended = () => app.wait(`document.querySelector('#time').dataset.visualState==='EXPIRED'`);
    const frame = () => app.evaluate(`document.querySelector('#signal').classList.contains('sig-on')`);
    await run(1000); await ended();
    assert.equal(await frame(), false); assert.equal(await app.evaluate('tones'), 0);
    assert.equal(await app.text('#status'), 'Time’s up');
    pass('without a choice nothing changes: no frame, no sound, only the text');

    await app.click('#stop');
    await app.click('#menu-toggle');
    assert.equal(await app.text('#signals-summary'), 'Visual off · Sound off');
    await app.capture('menu');
    await app.click('#open-signals');
    assert.equal(await app.evaluate(`document.querySelector('#signals-dialog').open&&document.querySelector('#preferences').hidden`), true);
    assert.equal(await app.evaluate(`document.querySelector('.signals-events').disabled`), true);
    assert.equal(await app.shown('.signals-sound'), false);
    await app.capture('dialog-off');
    await app.click('[data-signal-switch="visual:on"]');
    await app.click('[data-signal-switch="audio:on"]');
    assert.equal(await app.shown('.signals-sound'), true);
    assert.ok(await app.evaluate('tones') > 0, 'Turning sound on plays it once');
    await app.capture('dialog-on');
    for (const [width, height] of [[320, 568], [568, 320]]) {
        await app.size(width, height, true);
        assert.equal(await app.evaluate(`(()=>{const d=document.querySelector('#signals-dialog'),r=d.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&d.scrollWidth<=d.clientWidth;})()`), true, `The dialog fits ${width}x${height}`);
        await app.capture(`dialog-${width}`);
    }
    await app.size(1280, 800);
    await app.click('[data-signal-sound="wood"]');
    await app.evaluate(`(()=>{const r=document.querySelector('.signals-volume input');r.value=30;r.dispatchEvent(new Event('input'));})()`);
    await app.click('#signals-dialog button[value="close"]');
    assert.deepEqual(JSON.parse(await app.evaluate(`localStorage.getItem('easyTimerSignals')`)), { visual: true, audio: true, sound: 'wood', volume: 30, quick: true, phase: true, event: true });
    pass('the menu opens the settings; sound is previewed and everything is remembered');

    await app.evaluate('tones=0');
    await run(1000); await ended();
    assert.equal(await frame(), true); assert.equal(await app.evaluate('tones'), 4, 'The wooden sound has four tones and plays once');
    assert.equal(await app.evaluate(`document.querySelector('#status').classList.contains('sig-text')`), true);
    await delay(900); await app.capture('signal-quick');
    await delay(4000);
    assert.equal(await frame(), false, 'The frame disappears by itself'); assert.equal(await app.evaluate('tones'), 4);
    await app.click('#stop'); await run(1000); await ended(); assert.equal(await frame(), true);
    await app.click('[data-adjustment="60000"]');
    assert.equal(await frame(), false, 'A click on the timer ends the signal');
    await app.click('#stop');
    pass('the frame and the sound come once at expiry; a click ends them');

    await run(60000);
    const marker = await app.evaluate('performance.timeOrigin');
    await app.cdp('Page.reload');
    await app.wait(`performance.timeOrigin!==${marker}&&document.querySelector('#status')?.textContent==='Running'`);
    assert.equal(await app.shown('#sound-unlock'), true, 'After a reload the browser needs a click for sound');
    await app.capture('sound-unlock');
    await app.click('#sound-unlock');
    await app.wait(`!document.querySelector('#sound-unlock').getClientRects().length`, 'one click is enough');
    pass('a running timer asks once for the click that sound needs after a reload');

    // --- Audience View with the Quick Timer ---
    assert.equal(await app.evaluate(`document.querySelector('#audience-view').getAttribute('aria-label')`), 'Open Audience View');
    const lefts = await app.evaluate(`['audience-view','time-view','fullscreen'].map(id=>document.getElementById(id).getBoundingClientRect().left)`);
    assert.ok(lefts[0] < lefts[1] && lefts[1] < lefts[2]);
    await app.click('#audience-view');
    const room = await attachAudience();
    await room.size(1100, 680);
    await room.wait(`!document.querySelector('#audience-main').hidden`);
    await app.wait(`document.querySelector('#audience-view').getAttribute('aria-pressed')==='true'`);
    assert.equal(await app.shown('#audience-chip'), true);
    const same = async () => {
        for (let i = 0; i < 20; i++) { if (await app.text('#time') === await room.text('#audience-time')) return; await delay(60); }
        assert.fail(`Laptop ${await app.text('#time')}, projector ${await room.text('#audience-time')}`);
    };
    await same();
    assert.equal(await room.shown('#audience-hint'), true); assert.equal(await room.shown('#audience-foot'), false);
    await room.capture('audience-opened');
    await app.click('#primary'); await room.wait(`document.querySelector('#audience-status-text').textContent==='Paused'`);
    await same(); await room.capture('audience-paused');
    await app.click('[data-adjustment="60000"]'); await same();
    await app.click('#time-view'); await room.wait(`document.body.classList.contains('audience-disc')`);
    await app.click('[data-theme="dark"]'); await room.wait(`document.documentElement.dataset.theme==='dark'`);
    await app.click('[data-language="de"]'); await room.wait(`document.querySelector('#audience-status-text').textContent==='Pausiert'`);
    await room.capture('audience-disc-dark');
    // The projector draws the same scale as the laptop, including hours and the surplus ring.
    const roomScale = () => room.evaluate(`(()=>{const d=document.querySelector('.audience-face .disc');return d.dataset.scale+'|'+[...d.querySelectorAll('.disc-ring')].filter(g=>getComputedStyle(g).display!=='none').length;})()`);
    for (const [hours, name] of [[2, 'audience-hours-dark'], [3, 'audience-surplus-dark']]) {
        for (let i = 0; i < hours; i++) await app.click('[data-adjustment="3600000"]');
        await same(); await delay(1300); await room.capture(name);
    }
    assert.equal(await roomScale(), 'hour|3');
    await app.click('[data-language="en"]'); await app.click('[data-theme="light"]'); await app.click('#time-view');
    pass('the projector follows time, pause, added time, disc, colours and language of the laptop');

    await app.click('#stop'); await run(2000);
    await room.wait(`document.querySelector('#audience-time').dataset.visualState==='EXPIRED'`);
    assert.equal(await room.evaluate(`document.querySelector('#signal').classList.contains('sig-on')`), true, 'The visual signal appears on the projector too');
    await room.capture('audience-signal');
    await app.click('#stop');
    await configureQuickTimebox(app.evaluate, 0); await room.wait(`!document.querySelector('#audience-idle').hidden`);
    await room.capture('audience-idle');
    pass('the visual signal reaches the projector; an empty timebox shows the neutral picture');

    // --- Event, notes and reloads ---
    const plan = { name: 'Team retrospective', category: 'uncategorized', transitionMode: 'automatic', preparedInformation: 'TOP-SECRET information', phases: [
        { id: 'a', title: 'Collect ideas', durationSeconds: 60, category: 'uncategorized', notes: 'TOP-SECRET note', resources: [] },
        { id: 'b', title: 'Discuss the ideas in groups and agree on the two most important ones', durationSeconds: 60, category: 'uncategorized', notes: '', resources: [] },
        { id: 'c', title: 'Close', durationSeconds: 60, category: 'uncategorized', notes: '', resources: [] }] };
    // Phases last at least a minute, so the start lies in the past instead of the test waiting for it.
    const startedRecord = startedAt => {
        let record = { schemaVersion: 1, revision: 0, templates: [], executions: [], activeRuntime: null };
        record = insertTemplateInRecord(record, { template: { schemaVersion: 2, kind: 'template', id: 'aud-template', revision: 1, plan }, expectedAggregateRevision: 0 });
        record = planExecutionFromTemplateInRecord(record, { templateId: 'aud-template', executionId: 'aud-execution', expectedAggregateRevision: 1 });
        record = activatePlannedExecutionInRecord(record, { executionId: 'aud-execution', expectedAggregateRevision: 2, expectedExecutionRevision: 1, expectedRuntimeRevision: 0, runtimeRunId: 'aud-run', savedAt: startedAt });
        record = startReadyExecutionInRecord(record, { executionId: 'aud-execution', expectedAggregateRevision: 3, expectedExecutionRevision: 2, expectedRuntimeRevision: 1, attemptId: 'aud-attempt', startedAt });
        return `localStorage.setItem(${JSON.stringify(EDITOR_STORAGE_KEY)},${JSON.stringify(JSON.stringify(record))})`;
    };
    await room.evaluate(`(()=>{globalThis.heard='';const c=new BroadcastChannel('easytimer-audience.v1');c.onmessage=e=>{globalThis.heard+=JSON.stringify(e.data);};})()`);
    await app.evaluate(`${startedRecord(Date.now() - 45000)};sessionStorage.setItem('easyTimerEventTab.v1','1');sessionStorage.setItem('easyTimerView.v1','session')`);
    await app.load();
    await app.wait(`document.body.dataset.mode==='session'`);
    await room.wait(`document.querySelector('#audience-title').textContent==='Collect ideas'`, 'the projector reconnects after a reload');
    await same();
    assert.equal(await room.text('#audience-next'), plan.phases[1].title);
    assert.equal(await room.text('#audience-count'), 'Phase 1 of 3');
    const roomFits = async label => {
        const bad = await room.evaluate(`(()=>{
            const boxes=['#audience-title','#audience-time','#audience-status-text','#audience-foot p:first-child','#audience-count','#audience-bar'].map(s=>[s,document.querySelector(s)])
                .filter(([s,e])=>e.getClientRects().length&&(e.textContent!==''||s==='#audience-bar')).map(([s,e])=>[s,e.getBoundingClientRect()]);
            const bad=boxes.filter(([,r])=>r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5).map(([s])=>s);
            boxes.forEach(([s,a],i)=>boxes.slice(i+1).forEach(([q,b])=>{if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)bad.push(s+' '+q);}));
            return bad;})()`);
        assert.deepEqual(bad, [], label);
    };
    for (const [width, height] of [[1920, 1080], [1440, 1080], [1024, 768], [640, 400]]) {
        await room.size(width, height); await delay(150); await roomFits(`projector ${width}x${height}`); await room.capture(`audience-event-${width}`);
    }
    await app.capture('laptop-event');
    // The laptop closes its page; the projector keeps the time and changes the phase by itself.
    const open = await app.evaluate('performance.timeOrigin');
    await app.cdp('Page.navigate', { url: 'about:blank' });
    await app.wait(`performance.timeOrigin!==${open}`);
    await room.size(1920, 1080);
    await room.wait(`document.querySelector('#audience-title').textContent.startsWith('Discuss')`, 'automatic change without the laptop', 400);
    assert.equal(await room.evaluate(`document.querySelector('#signal').dataset.signal`), 'phase-next');
    await roomFits('long phase title'); await room.capture('audience-phase-change');
    await room.evaluate(startedRecord(Date.now() - 173000));
    await app.load();
    await app.wait(`document.body.dataset.mode==='session'`);
    await app.wait(`document.querySelector('#audience-view').getAttribute('aria-pressed')==='true'`, 'the laptop finds the projector again');
    await same();
    await room.wait(`!document.querySelector('#audience-done').hidden`, 'the finished event', 400);
    assert.equal(await room.text('#audience-done-title'), 'Event finished');
    await app.wait(`document.querySelector('#time').textContent.startsWith('+')`, 'overtime counts on the laptop only');
    await room.capture('audience-done');
    assert.match(await room.evaluate('heard'), /Collect ideas/);
    assert.doesNotMatch(await room.evaluate('heard'), /TOP-SECRET/);
    pass('an Event survives reload and closing of the laptop page; notes never reach the projector; the end is calm');

    // A second tab does not take the projector over by itself.
    const { targetId } = await app.cdp('Target.createTarget', { url: `${origin}/` });
    const other = await attach((await targets()).find(target => target.id === targetId));
    await other.size(1280, 800);
    await other.wait(`Boolean(document.querySelector('#open-quick'))&&!document.querySelector('main').hasAttribute('aria-busy')`);
    await other.click('#open-quick'); await configureQuickTimebox(other.evaluate, 600000); await other.click('#primary');
    await delay(2500);
    assert.equal(await room.shown('#audience-done'), true);
    assert.equal(await other.evaluate(`document.querySelector('#audience-view').getAttribute('aria-pressed')`), 'false');
    await other.click('#audience-view');
    await room.wait(`!document.querySelector('#audience-main').hidden&&document.querySelector('#audience-time').textContent.startsWith('09:5')`, 'an explicit click brings the other timer onto the projector');
    await app.wait(`document.querySelector('#audience-view').getAttribute('aria-pressed')==='false'`);
    await other.click('#audience-view');
    for (let i = 0; i < 60 && await findAudience(); i++) await delay(50);
    assert.equal(await findAudience(), undefined, 'The button closes the window');
    await other.wait(`document.querySelector('#audience-view').getAttribute('aria-pressed')==='false'&&document.querySelector('#audience-chip').hidden`);
    pass('other tabs never take over by themselves; the button moves and closes the Audience View');

    await other.evaluate(`window.open=()=>null`);
    await other.click('#audience-view');
    assert.match(await other.text('#help'), /pop-ups/);
    pass('a blocked window is explained');
    assert.deepEqual(exceptions, []);
} finally {
    sockets.forEach(socket => socket.close());
    browser.kill();
    server.close();
}
