// Real-browser acceptance for the disc view (VIS-001) in the timer, fullscreen layout and Nano View.
//
//   EASYTIMER_BROWSER=/usr/bin/google-chrome node tests/disc-view-browser.mjs
//
// Optional EASYTIMER_SCREENSHOT_DIR receives screenshots of every checked layout.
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
import { createVirtualClock } from './virtual-clock.mjs';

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
const profile = await mkdtemp(join(tmpdir(), 'easytimer-disc-'));
const browser = spawn(process.env.EASYTIMER_BROWSER || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', [
    '--headless', '--window-size=1280,800', '--disable-gpu', '--disable-renderer-backgrounding', '--no-first-run', '--no-default-browser-check',
    '--remote-allow-origins=*', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
], { windowsHide: true, stdio: 'ignore' });
let launchError; browser.on('error', error => { launchError = error; });
const exceptions = [];
let socket;
try {
    let port;
    for (let i = 0; i < 150 && !port; i++) {
        if (launchError) throw launchError;
        try { port = Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); }
        catch { await delay(100); }
    }
    assert.ok(port, 'Browser must expose a debugging port');
    const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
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
    const capture = async name => {
        if (!shots) return;
        const shot = await cdp('Page.captureScreenshot', { format: 'png' });
        await writeFile(join(shots, `${name}.png`), Buffer.from(shot.data, 'base64'));
    };
    const viewport = async (width, height, phone = false) => {
        await cdp('Emulation.setTouchEmulationEnabled', { enabled: phone });
        await cdp('Emulation.setDeviceMetricsOverride', {
            width, height, deviceScaleFactor: 1, mobile: phone, ...(phone ? { screenWidth: Math.min(width, height), screenHeight: Math.max(width, height) } : { screenWidth: width, screenHeight: height }),
            screenOrientation: { type: width > height ? 'landscapePrimary' : 'portraitPrimary', angle: width > height ? 90 : 0 },
        });
        await cdp('Page.captureScreenshot', { format: 'png' });
        await delay(60);
    };
    const load = async () => {
        const before = await evaluate('performance.timeOrigin');
        await cdp('Page.navigate', { url: `${origin}/` });
        await wait(`performance.timeOrigin!==${before}&&Boolean(document.querySelector('#home-quick,#open-quick'))&&!document.querySelector('main').hasAttribute('aria-busy')`, 'application loaded');
    };
    const disc = () => evaluate(`(()=>{const d=document.querySelector('.clock-face .disc');return d&&getComputedStyle(d).display!=='none'?{overtime:d.dataset.overtime,paused:d.dataset.paused,area:d.querySelector('.disc-area').getAttribute('d')}:null;})()`);
    // Disc, digits and every visible view button stay inside the viewport and do not cover each other.
    const layout = async label => {
        const actual = await evaluate(`(()=>{
            const box=e=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom};};
            const seen=['.clock-face .disc','#time','#status','#audience-view','#time-view','#nano-view','#fullscreen','#menu-toggle','#primary','#facilitator-tab','#workshop-name','#current-phase','#phase-number'].map(s=>[s,document.querySelector(s)]).filter(([,e])=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
            const text=(s,e)=>{if(!s.startsWith('#workshop')&&!s.startsWith('#current')&&!s.startsWith('#phase')&&s!=='#status'&&s!=='#time')return box(e);const g=document.createRange();g.selectNodeContents(e);return {...box(e),l:box(g).l,r:box(g).r};};
            const boxes=seen.map(([s,e])=>[s,text(s,e)]);
            const outside=boxes.filter(([,b])=>b.l<-.5||b.t<-.5||b.r>innerWidth+.5||b.b>innerHeight+.5).map(([s])=>s);
            const covered=[];
            boxes.forEach(([s,a],i)=>boxes.slice(i+1).forEach(([q,b])=>{if(Math.min(a.r,b.r)-Math.max(a.l,b.l)>1&&Math.min(a.b,b.b)-Math.max(a.t,b.t)>1)covered.push(s+' '+q);}));
            return {outside,covered,overflow:document.documentElement.scrollWidth>innerWidth,disc:Math.round(document.querySelector('.clock-face .disc').getBoundingClientRect().height),digits:Math.round(parseFloat(getComputedStyle(document.querySelector('#time')).fontSize))};
        })()`);
        console.log(`INFO: ${label}: disc ${actual.disc}px, digits ${actual.digits}px`);
        assert.deepEqual({ outside: actual.outside, covered: actual.covered, overflow: actual.overflow }, { outside: [], covered: [], overflow: false }, label);
        return actual;
    };

    await cdp('Page.enable'); await cdp('Runtime.enable');
    await viewport(1280, 800);
    await load();
    await click('[data-language="en"]'); await click('[data-theme="light"]');
    await click('#open-quick');
    const clock = createVirtualClock(evaluate);
    await clock.install(await evaluate('Date.now()'));
    await configureQuickTimebox(evaluate, 300000);
    assert.equal(await disc(), null, 'Digits remain the default');
    assert.equal(await evaluate(`document.querySelector('#time-view').getAttribute('aria-label')`), 'Show time as a disc');
    const stored = await evaluate(`JSON.stringify(Object.entries(localStorage).filter(([k])=>k!=='easyTimerTimeView').sort())`);
    await click('#time-view');
    assert.equal(await evaluate(`localStorage.getItem('easyTimerTimeView')`), 'disc');
    assert.equal(await evaluate(`JSON.stringify(Object.entries(localStorage).filter(([k])=>k!=='easyTimerTimeView').sort())`), stored, 'Switching writes no timer data');
    assert.equal(await evaluate(`document.querySelector('#time-view').title`), 'Show digits only');
    assert.equal(await evaluate(`document.querySelector('.clock-face .disc').dataset.scale`), 'hour');
    assert.equal(await evaluate(`document.querySelectorAll('[data-disc-scale]').length`), 0, 'The scale is fixed');
    assert.match((await disc()).area, /A79 79 0 0 1 100\.00 21\.00Z$/, 'Five minutes are a narrow sector up to the top');
    await capture('desktop-light-default-5min');
    await click('[data-language="de"]');
    assert.equal(await evaluate(`document.querySelector('#time-view').getAttribute('aria-label')`), 'Nur Ziffern anzeigen');
    await click('[data-language="en"]');
    pass('digits are the default; the button left of Nano View switches to the disc and is remembered without touching timer data');

    await configureQuickTimebox(evaluate, 3600000);
    const full = await disc();
    assert.match(full.area, /^M100 21/, 'READY shows the full circle');
    await capture('desktop-light-ready');
    await click('#primary'); await clock.advance('15m');
    await wait(`document.querySelector('#time').textContent==='45:00'`);
    const quarter = await disc();
    assert.match(quarter.area, /^M100 100L179\.00 100\.00/, 'A quarter of the hour is gone after 15 minutes');
    assert.equal(await evaluate(`document.querySelector('#time').getAttribute('role')`), 'timer');
    await capture('desktop-light-running');
    await click('#primary');
    assert.equal((await disc()).paused, 'true');
    const frozen = await disc(); await clock.advance('30s'); assert.deepEqual(await disc(), frozen, 'Pause freezes the disc');
    await capture('desktop-light-paused');
    await click('#primary');

    const views = [['desktop', 1280, 800, false], ['small-window', 700, 600, false], ['tablet', 768, 1024, false], ['phone', 390, 844, true], ['phone-small', 320, 568, true], ['phone-landscape', 844, 390, true], ['phone-landscape-small', 568, 320, true]];
    const everywhere = async state => {
        for (const [name, width, height, phone] of views) {
            await viewport(width, height, phone);
            await layout(`${state} ${name}`);
            await capture(`${name}-${state}`);
        }
        await viewport(1280, 800);
    };
    await everywhere('running');
    await clock.advance('46m');
    await wait(`document.querySelector('#time').dataset.visualState==='EXPIRED'`);
    const grown = await disc();
    assert.equal(grown.overtime, 'true');
    await everywhere('overtime');
    await clock.advance('1h');
    assert.match((await disc()).area, /^M100 21/, 'Overtime of an hour or more fills the circle');
    await everywhere('long-overtime');
    pass('running, paused and expired states follow the clock; disc, digits and buttons fit desktop, tablet and phone');

    await click('#stop'); await configureQuickTimebox(evaluate, 7200000);
    await everywhere('two-hours');
    await configureQuickTimebox(evaluate, 300000); await click('#primary'); await clock.advance('6m');
    for (const theme of ['light', 'dark']) {
        await click(`[data-theme="${theme}"]`);
        await capture(`desktop-${theme}-overtime`);
    }
    // The expanded layout stands in for the Fullscreen API, which headless browsers may refuse.
    await evaluate(`document.documentElement.requestFullscreen=()=>Promise.reject(new Error('test'))`);
    await click('#fullscreen'); await wait(`document.body.classList.contains('room-presentation')`);
    for (const [width, height] of [[1280, 720], [1920, 1080], [800, 600]]) { await viewport(width, height); await layout(`fullscreen ${width}`); await capture(`fullscreen-${width}-overtime`); }
    await viewport(1280, 720);
    await click('#fullscreen');
    pass('fullscreen keeps disc, digits and all view controls apart');

    await viewport(844, 390, true);
    await click('#clock-view-toggle');
    assert.equal(await evaluate(`document.body.classList.contains('clock-only')&&!document.querySelector('#time-view').getClientRects().length`), true);
    await layout('clock-only'); await capture('phone-clock-only');
    await click('#clock-view-toggle');
    await viewport(1280, 800);
    pass('the phone clock-only view shows the disc without its button');

    await click('[data-theme="light"]');
    // An iframe stands in for the Document Picture-in-Picture window, so its size can be set in every browser.
    // tests/facilitator-nano-browser.mjs covers the native window.
    await evaluate(`(()=>{const pip={window:null,async requestWindow({width,height}){const f=document.createElement('iframe');f.id='nano-stand-in';f.style.cssText='position:fixed;z-index:99;left:0;top:0;border:0;background:var(--bg);width:'+width+'px;height:'+height+'px';document.body.append(f);pip.window=f.contentWindow;return pip.window;}};Object.defineProperty(window,'documentPictureInPicture',{configurable:true,value:pip});})()`);
    await clock.advance('1s');
    await wait(`!document.querySelector('#nano-view').hidden`, 'Nano View is offered');
    await layout('desktop with Nano button');
    const lefts = await evaluate(`['time-view','nano-view','fullscreen'].map(id=>document.getElementById(id).getBoundingClientRect().left)`);
    assert.ok(lefts[0] < lefts[1] && lefts[1] < lefts[2], 'The disc button sits directly left of Nano View');
    assert.equal(lefts[1] - lefts[0], lefts[2] - lefts[1], 'The three view buttons are evenly spaced');
    await capture('desktop-view-buttons');
    await click('#nano-view');
    await wait(`Boolean(documentPictureInPicture.window?.document.querySelector('.nano-time'))`, 'Nano View opens');
    const nano = expression => evaluate(`(()=>{const w=documentPictureInPicture.window,d=w.document;return ${expression};})()`);
    assert.equal(await nano(`d.querySelector('.nano-root').dataset.view`), 'disc');
    assert.equal(await nano(`d.querySelector('.disc').dataset.overtime`), 'true');
    for (const [width, height] of [[320, 180], [480, 270], [240, 135]]) {
        await evaluate(`Object.assign(document.querySelector('#nano-stand-in').style,{width:'${width}px',height:'${height}px'})`);
        await delay(100);
        const size = await nano(`({fits:['.disc','.nano-time','.nano-primary','.nano-extend'].every(s=>{const r=d.querySelector(s).getBoundingClientRect();return r.width>0&&r.left>=-.5&&r.top>=-.5&&r.right<=w.innerWidth+.5&&r.bottom<=w.innerHeight+.5;}),disc:Math.round(d.querySelector('.disc').getBoundingClientRect().height),digits:Math.round(parseFloat(w.getComputedStyle(d.querySelector('.nano-time')).fontSize))})`);
        console.log(`INFO: Nano ${width}x${height}: disc ${size.disc}px, digits ${size.digits}px`);
        assert.equal(size.fits, true, `Disc, digits and control fit Nano at ${width}x${height}`);
        assert.ok(size.digits >= 24, 'Nano digits stay readable');
        await capture(`nano-${width}`);
    }
    await nano(`(w.keep=d.querySelector('.nano-primary').firstChild,true)`);
    await clock.advance('200ms'); await delay(400);
    assert.equal(await nano(`w.keep===d.querySelector('.nano-primary').firstChild`), true, 'Disc updates do not rebuild the Nano controls');
    // "+1 min": same adjustment as the main control, for started Quick Timers only.
    const add = () => nano(`(d.querySelector('.nano-extend').click(),true)`);
    const shown = () => evaluate(`document.querySelector('#time').textContent`);
    const hidden = () => nano(`d.querySelector('.nano-extend').hidden`);
    await click('#stop');
    assert.equal(await hidden(), true, 'A ready timer offers no extension in Nano');
    await configureQuickTimebox(evaluate, 300000); await click('#primary'); await clock.advance('60s');
    assert.equal(await nano(`d.querySelector('.nano-extend').textContent+'|'+d.querySelector('.nano-extend').getAttribute('aria-label')`), '+1 min|Add 60 seconds');
    await add(); assert.equal(await shown(), '05:00', 'Running: one more minute');
    await nano(`(d.querySelector('.nano-primary').click(),true)`);
    await add(); assert.equal(await shown(), '06:00', 'Paused: one more minute');
    assert.equal(await evaluate(`document.querySelector('#status').textContent`), 'Paused');
    await nano(`(d.querySelector('.nano-primary').click(),true)`);
    // The time runs out between the last rendered frame and the click: the minute still counts, once.
    await evaluate(`globalThis.__easyTimerTestClock.now+=360500`);
    await add(); assert.equal(await shown(), '01:00'); assert.equal(await evaluate(`document.querySelector('#status').textContent`), 'Running');
    await clock.advance('3m'); assert.equal(await shown(), '+02:00');
    await add(); assert.equal(await shown(), '+01:00', 'More than a minute over time: the overtime shrinks');
    await click('[data-language="de"]');
    for (const [width, height] of [[320, 180], [240, 135]]) {
        await evaluate(`Object.assign(document.querySelector('#nano-stand-in').style,{width:'${width}px',height:'${height}px'})`);
        await delay(100);
        assert.equal(await nano(`[...d.querySelectorAll('.nano-controls button:not([hidden])')].every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=w.innerWidth&&r.bottom<=w.innerHeight+.5&&r.height>=40;})`), true, `German controls fit Nano at ${width}x${height}`);
        await capture(`nano-extend-${width}-de`);
    }
    await click('[data-language="en"]');
    // At the limit of 99:59:59 the control is disabled instead of failing silently.
    await click('#stop'); await configureQuickTimebox(evaluate, 359999000); await click('#primary');
    assert.equal(await nano(`d.querySelector('.nano-extend').disabled`), true);
    await click('#stop'); await configureQuickTimebox(evaluate, 300000); await click('#primary');
    pass('Nano "+1 min" extends a running, paused, expired and overdue Quick Timer like the main control, and respects the limit');
    await click('#time-view');
    await wait(`documentPictureInPicture.window.document.querySelector('.nano-root').dataset.view==='digits'`);
    assert.equal(await nano(`d.querySelector('.disc').getClientRects().length`), 0);
    await click('#time-view');
    pass('the disc button is directly left of Nano View; Nano follows the chosen view and keeps its controls stable');

    // Further hours are rings; above three hours a thin ring counts down the rest.
    const hourDisc = (source = `document.querySelector('.clock-face .disc')`) => evaluate(`(()=>{const d=${source};return {scale:d.dataset.scale,disc:Number(d.querySelector('.disc-face').getAttribute('r')),rings:[...d.querySelectorAll('.disc-ring')].filter(g=>getComputedStyle(g).display!=='none').length};})()`);
    const settle = () => delay(1300);
    const nanoSize = (width, height) => evaluate(`Object.assign(document.querySelector('#nano-stand-in').style,{width:'${width}px',height:'${height}px'})`);
    await click('#stop');
    await nanoSize(1, 1);
    await configureQuickTimebox(evaluate, 900000); await settle();
    assert.match((await disc()).area, /^M100 100L21\.00 100\.00/, '15 minutes fill a quarter of the hour');
    await everywhere('hour-15min');

    await configureQuickTimebox(evaluate, 9000000); await settle();
    assert.deepEqual(await hourDisc(), { scale: 'hour', disc: 50, rings: 2 });
    await click('#primary'); await clock.advance('20m'); await everywhere('hour-2h10');
    await clock.advance('598s'); await settle();
    assert.equal((await hourDisc()).rings, 2);
    await clock.advance('3s'); await delay(350);
    const growing = await hourDisc();
    assert.ok(growing.disc > 50 && growing.disc < 61, `The disc grows into the empty ring (${growing.disc})`);
    await settle();
    assert.deepEqual(await hourDisc(), { scale: 'hour', disc: 61, rings: 1 });
    await click('#primary'); await capture('hour-paused'); await click('#primary');
    await clock.advance('1h'); await settle();
    assert.deepEqual(await hourDisc(), { scale: 'hour', disc: 80, rings: 0 }, 'The last hour is the full-size disc');
    await click('[data-adjustment="3600000"]'); await settle();
    assert.equal((await hourDisc()).rings, 1, 'Added time brings the ring back');
    await clock.advance('2h'); await clock.advance('15m'); await settle();
    assert.equal((await disc()).overtime, 'true');
    assert.equal((await hourDisc()).rings, 0);
    await everywhere('hour-overtime');

    await click('#stop'); await configureQuickTimebox(evaluate, 86400000); await settle();
    assert.deepEqual(await hourDisc(), { scale: 'hour', disc: 43.75, rings: 3 });
    await click('#primary'); await clock.advance('6h'); await clock.advance('30m'); await everywhere('hour-24h');
    await click('[data-theme="dark"]'); await capture('desktop-dark-hour-24h'); await click('[data-theme="light"]');
    for (const [width, height] of [[480, 270], [320, 180], [240, 135]]) { await nanoSize(width, height); await delay(100); await capture(`nano-hour-24h-${width}`); }
    assert.deepEqual(await hourDisc(`documentPictureInPicture.window.document.querySelector('.disc')`), { scale: 'hour', disc: 48, rings: 3 }, 'Nano shows the same rings');
    await clock.advance('14h'); await clock.advance('30m'); await settle();
    assert.deepEqual(await hourDisc(), { scale: 'hour', disc: 50, rings: 2 }, 'At three hours the surplus ring is gone');
    await clock.advance('20m'); await settle();
    for (const [width, height] of [[480, 270], [320, 180], [240, 135]]) { await nanoSize(width, height); await delay(100); await capture(`nano-hour-2h40-${width}`); }
    await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await clock.advance('41m'); await delay(60);
    assert.equal((await hourDisc()).disc, 61, 'Reduced motion changes the size at once');
    await cdp('Emulation.setEmulatedMedia', { features: [] });
    await click('#stop'); await configureQuickTimebox(evaluate, 300000);
    pass('the hour scale shows real minutes, one ring per further hour, a surplus ring above three hours and a growing disc, also in Nano');

    await clock.restore();
    const now = await evaluate('Date.now()');
    const plan = { name: 'Quarterly planning workshop with a deliberately long name', category: 'uncategorized', transitionMode: 'manual', preparedInformation: '', phases: [
        { id: 'a', title: 'Group work with a deliberately long phase title', durationSeconds: 900, category: 'uncategorized', notes: '', resources: [] },
        { id: 'b', title: 'Close', durationSeconds: 300, category: 'uncategorized', notes: '', resources: [] }] };
    let record = { schemaVersion: 1, revision: 0, templates: [], executions: [], activeRuntime: null };
    record = insertTemplateInRecord(record, { template: { schemaVersion: 2, kind: 'template', id: 'disc-template', revision: 1, plan }, expectedAggregateRevision: 0 });
    record = planExecutionFromTemplateInRecord(record, { templateId: 'disc-template', executionId: 'disc-execution', expectedAggregateRevision: 1 });
    record = activatePlannedExecutionInRecord(record, { executionId: 'disc-execution', expectedAggregateRevision: 2, expectedExecutionRevision: 1, expectedRuntimeRevision: 0, runtimeRunId: 'disc-run', savedAt: now - 300000 });
    record = startReadyExecutionInRecord(record, { executionId: 'disc-execution', expectedAggregateRevision: 3, expectedExecutionRevision: 2, expectedRuntimeRevision: 1, attemptId: 'disc-attempt', startedAt: now - 300000 });
    await evaluate(`sessionStorage.clear();localStorage.setItem(${JSON.stringify(EDITOR_STORAGE_KEY)},${JSON.stringify(JSON.stringify(record))})`);
    await load();
    if (await evaluate(`document.body.dataset.mode==='home'`)) await evaluate(`[...document.querySelectorAll('.home-actions button, .home-actions a, main button')].find(b=>b.getClientRects().length&&/^Open/.test(b.textContent.trim()))?.click()`);
    await wait(`document.body.dataset.mode==='session'&&Boolean(document.querySelector('#time').textContent)&&!document.querySelector('#timer-view').hidden`, 'the running Event opens');
    assert.ok(await disc(), 'The disc is still chosen after a reload');
    await everywhere('event');
    await evaluate(`document.documentElement.requestFullscreen=()=>Promise.reject(new Error('test'))`);
    await click('#fullscreen'); await wait(`document.body.classList.contains('room-presentation')`);
    for (const [width, height] of [[1280, 720], [800, 600]]) { await viewport(width, height); await layout(`event fullscreen ${width}`); await capture(`fullscreen-${width}-event`); }
    pass('the Event Timer shows the disc of the current phase after a reload');

    assert.deepEqual(exceptions, []);
} finally {
    socket?.close();
    browser.kill();
    server.close();
}
