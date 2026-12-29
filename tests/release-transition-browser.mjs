// Consolidated Owner verification before Staging: the accepted v94 Production artifact upgrading to the
// current candidate, plus native Nano View with the Quick Timer. Headed Chrome/Edge only (native
// Document Picture-in-Picture); no viewport emulation and no --window-size.
//
//   EASYTIMER_BROWSER=/usr/bin/google-chrome \
//   EASYTIMER_EVIDENCE_DIR=review-packages/<dir>/final-owner-run node tests/release-transition-browser.mjs
//
// Part A  v94 -> candidate on one origin and one profile: the v94 files are taken from the release commit and
//         must match the accepted inventory byte for byte; candidate is the packaged candidate. A running native
//         Event with saved notes is created by the v94 modules, survives the deployment, its notes appear in
//         the candidate Panel, a new Panel note is saved, then the browser is closed, the server stopped and the
//         app cold-started from the service worker with the HTTP cache cleared and disabled.
// Part B  Quick Timer driven from the native Nano window: Start, countdown, Pause, close/reopen, Resume,
//         overtime, close/reopen, with the one runtime record as the only timer state.
//
// The server sends no Cache-Control and a Last-Modified per generation (plain static host defaults);
// the production header policy is not part of the v94 evidence. service-worker.js is always revalidated
// by the browser itself (updateViaCache 'imports').
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { packageProduction, verifyArtifact } from '../tools/release/package.mjs';
import { configureQuickTimebox } from './quick-timebox.mjs';

const RELEASE_SHA = '2bf9ad7cfbdae89091684d2a2d08f9dd6e38bc8f';
const ACCEPTED_INVENTORY = 'docs/evidence/production-v94/inventory-v94.json';
const ACCEPTED_INVENTORY_SHA256 = '1cba7de48775cfb619f84ea5378b439be117bf5a12e4b0a4c17baf579d4b585f';
const STORE_KEY = 'easyTimerEditor.v1';
const PHASE_ONE_SECONDS = 1800;

const evidenceDir = process.env.EASYTIMER_EVIDENCE_DIR ? resolve(process.env.EASYTIMER_EVIDENCE_DIR) : null;
if (evidenceDir && (await readdir(evidenceDir).catch(() => [])).length) {
    console.error(`EASYTIMER_EVIDENCE_DIR is not empty: ${evidenceDir}\nUse a new directory for each run.`);
    process.exit(2);
}
if (evidenceDir) await mkdir(evidenceDir, { recursive: true });
const browserPath = process.env.EASYTIMER_BROWSER || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const results = [], output = [], dialogs = [], exceptions = [];
const record = (status, message) => { results.push({ status, message }); output.push(`${status}: ${message}`); console.log(`${status}: ${message}`); };
const pass = message => record('PASS', message);
const note = message => record('INFO', message);
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const transition = { releaseSha: RELEASE_SHA, acceptedInventory: ACCEPTED_INVENTORY, stages: [], requests: [], pageResponses: [], firstLoadAfterDeployment: null };
let stage = 'setup';
const quick = { samples: [], screenshots: [] };
const browsers = [], servers = [];
let completion = 'incomplete', failure = null;

const mime = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png',
    '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };
function serve(generations, state) {
    const server = createServer((req, res) => {
        const pathname = new URL(req.url, 'http://localhost').pathname;
        const relative = pathname === '/' ? 'index.html' : decodeURIComponent(pathname.slice(1));
        const generation = generations[state.generation];
        transition.requests.push({ stage, generation: state.generation, url: req.url, serviceWorkerInstall: req.headers['cache-control'] === 'no-cache' });
        const body = generation.files.get(relative);
        if (!body) { res.writeHead(404); res.end(); return; }
        res.writeHead(200, { 'Content-Type': mime[extname(relative)] || 'application/octet-stream', 'Last-Modified': generation.lastModified });
        res.end(body);
    });
    servers.push(server);
    return new Promise(done => server.listen(state.port ?? 0, '127.0.0.1', () => done(server)));
}
const closeServer = server => new Promise(done => server.close(() => done()));

async function launch(profile, label) {
    await rm(join(profile, 'DevToolsActivePort'), { force: true });
    const args = ['--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--no-first-run', '--no-default-browser-check',
        '--remote-allow-origins=*', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'];
    const child = spawn(browserPath, args, { windowsHide: true, stdio: 'ignore' });
    let launchError; child.on('error', error => { launchError = error; });
    let port;
    for (let i = 0; i < 150 && !port; i++) {
        if (launchError) throw launchError;
        try { port = Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); } catch { await delay(100); }
    }
    if (!port) { child.kill(); assert.fail('Browser must expose a debugging port'); }
    const connect = async url => {
        const socket = new WebSocket(url);
        await new Promise((done, reject) => { socket.onopen = done; socket.onerror = reject; });
        let id = 0; const pending = new Map(), listeners = [];
        socket.onmessage = ({ data }) => {
            const message = JSON.parse(data);
            for (const listener of listeners) listener(message);
            const request = pending.get(message.id);
            if (request) { clearTimeout(request.timeout); pending.delete(message.id); message.error ? request.reject(new Error(JSON.stringify(message.error))) : request.resolve(message.result); }
        };
        const send = (method, params = {}, sessionId) => new Promise((resolveCall, reject) => {
            const call = ++id;
            const timeout = setTimeout(() => { pending.delete(call); reject(new Error(`CDP timeout: ${method}`)); }, 20000);
            pending.set(call, { resolve: resolveCall, reject, timeout });
            socket.send(JSON.stringify({ id: call, method, params, ...(sessionId ? { sessionId } : {}) }));
        });
        return { socket, send, listeners };
    };
    const version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
    const mainTarget = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(target => target.type === 'page');
    const page = await connect(mainTarget.webSocketDebuggerUrl);
    const browserLevel = await connect(version.webSocketDebuggerUrl);
    const cdp = page.send;
    page.listeners.push(message => {
        if (message.method === 'Runtime.exceptionThrown') exceptions.push({ label, text: message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text });
        if (message.method === 'Page.javascriptDialogOpening') {
            dialogs.push({ label, type: message.params.type, message: message.params.message });
            void cdp('Page.handleJavaScriptDialog', { accept: true });
        }
        // Where each page resource came from: network, HTTP cache or a named service-worker cache.
        if (message.method === 'Network.responseReceived' && /^http:\/\/127\.0\.0\.1:/.test(message.params.response.url)) {
            const { response } = message.params;
            transition.pageResponses.push({ stage, browser: label, url: new URL(response.url).pathname + new URL(response.url).search, status: response.status,
                fromServiceWorker: Boolean(response.fromServiceWorker), source: response.serviceWorkerResponseSource ?? null,
                cacheName: response.cacheStorageCacheName ?? null, fromDiskCache: Boolean(response.fromDiskCache) });
        }
    });
    const evaluate = async expression => {
        const result = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
        assert.ok(!result.exceptionDetails, JSON.stringify(result.exceptionDetails));
        return result.result.value;
    };
    const wait = async (expression, what = expression, timeoutMs = 8000) => {
        for (const end = Date.now() + timeoutMs; Date.now() < end;) { if (await evaluate(expression)) return; await delay(50); }
        assert.fail(`Timeout: ${what}`);
    };
    await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Network.enable');
    const browser = {
        label, version: version.Browser, args: args.filter(arg => !arg.startsWith('--user-data-dir=')), cdp, evaluate, wait, mainTarget,
        browserCdp: browserLevel.send,
        async reload() {
            const before = await evaluate('performance.timeOrigin');
            await cdp('Page.reload');
            await wait(`performance.timeOrigin!==${before}&&document.readyState==='complete'`, 'reload');
        },
        async screenshot(name) {
            if (!evidenceDir) return;
            const shot = await cdp('Page.captureScreenshot', { format: 'png' });
            await writeFile(join(evidenceDir, `${name}.png`), Buffer.from(shot.data, 'base64'));
        },
        async close() {
            await cdp('Browser.close').catch(() => {});
            page.socket.close(); browserLevel.socket.close();
            for (let i = 0; i < 50 && child.exitCode === null; i++) await delay(100);
            if (child.exitCode === null) child.kill();
        },
    };
    browsers.push(browser);
    return browser;
}

// Every precache entry of one cache, hashed in the page, compared with an artifact inventory.
async function inspectCache(browser, cacheName, files, stage) {
    const entries = await browser.evaluate(`(async()=>{const c=await caches.open(${JSON.stringify(cacheName)});return Promise.all((await c.keys()).map(async r=>{
        const bytes=await (await c.match(r)).arrayBuffer();const hash=await crypto.subtle.digest('SHA-256',bytes);const u=new URL(r.url);
        return {path:u.pathname+u.search,sha256:Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')};}));})()`);
    const shell = files.get('service-worker.js').toString().match(/const APP_SHELL = (\[[\s\S]*?\]);/)[1];
    const expectedKeys = [...shell.matchAll(/'([^']+)'/g)].map(match => match[1].replace(/^\.\//, '/'));
    assert.deepEqual(entries.map(entry => entry.path).sort(), expectedKeys.sort(), `${stage}: exact precache key set`);
    const checked = entries.map(entry => ({ ...entry, expected: sha256(files.get(entry.path.split('?')[0].slice(1) || 'index.html')) }));
    const mismatches = checked.filter(entry => entry.sha256 !== entry.expected);
    transition.stages.push({ stage, cacheName, entries: checked.length, mismatches });
    assert.deepEqual(mismatches, [], `${stage}: every cached response matches the artifact`);
    return checked.length;
}

try {
    // ================= Artifacts =================
    const acceptedBytes = await readFile(ACCEPTED_INVENTORY);
    assert.equal(sha256(acceptedBytes), ACCEPTED_INVENTORY_SHA256, 'accepted v94 inventory is the one verified live in Production');
    const accepted = JSON.parse(acceptedBytes);
    assert.equal(accepted.pwaVersion, 94);
    const v94Files = new Map();
    for (const file of accepted.files) {
        const bytes = execFileSync('git', ['show', `${RELEASE_SHA}:${file.path}`], { maxBuffer: 64 * 1024 * 1024 });
        assert.ok(bytes.length === file.bytes && sha256(bytes) === file.sha256, `v94 file differs from the accepted inventory: ${file.path}`);
        v94Files.set(file.path.slice(4), bytes);
    }
    pass(`Genuine v94: all ${v94Files.size} files of release ${RELEASE_SHA.slice(0, 7)} match the accepted Production inventory (SHA-256 ${ACCEPTED_INVENTORY_SHA256.slice(0, 12)}…) byte for byte`);
    const candidate = await packageProduction({ source: process.env.EASYTIMER_WEB_ROOT });
    await verifyArtifact(candidate.directory);
    const candidateInventory = await readFile(join(candidate.directory, 'inventory.json'));
    const candidateFiles = new Map(await Promise.all(candidate.inventory.files.map(async file => [file.path.slice(4), await readFile(join(candidate.directory, 'ftp', file.path))])));
    // The target generation comes from the verified package metadata; the shipped files and, later, the
    // loaded asset URLs and cache names are checked against it.
    const V = candidate.inventory.pwaVersion;
    assert.ok(Number.isInteger(V) && V > 94, 'candidate metadata carries a PWA version newer than the accepted v94');
    const cacheName = `easytimer-shell-v${V}`;
    assert.match(candidateFiles.get('service-worker.js').toString(), new RegExp(`CACHE_NAME = '${cacheName}'`), 'candidate worker names the metadata cache');
    for (const page of ['index.html', 'about.html']) assert.match(candidateFiles.get(page).toString(), new RegExp(`js/(?:app|info)\\.js\\?v=${V}"`), `${page} loads the metadata asset version`);
    transition.v94 = { files: v94Files.size, inventorySha256: ACCEPTED_INVENTORY_SHA256 };
    transition.candidate = { files: candidateFiles.size, inventorySha256: sha256(candidateInventory), artifact: candidate.directory };
    pass(`candidate packaged and verified: ${candidateFiles.size} files, inventory SHA-256 ${transition.candidate.inventorySha256}`);

    // ================= Part A: v94 -> candidate =================
    const generations = {
        v94: { files: v94Files, lastModified: new Date(Date.now() - 6 * 3600e3).toUTCString() },
        candidate: { files: candidateFiles, lastModified: null },
    };
    const state = { generation: 'v94' };
    stage = 'v94-install';
    let server = await serve(generations, state);
    state.port = server.address().port;
    const origin = `http://127.0.0.1:${state.port}`;
    const profile = await mkdtemp(join(tmpdir(), 'easytimer-transition-'));
    let browser = await launch(profile, 'transition');
    note(`browser ${browser.version}; headed; --window-size not passed; origin ${origin}`);
    // Helpers follow the current browser process (it is restarted for the cold start).
    const evaluate = expression => browser.evaluate(expression);
    const raw = () => evaluate(`localStorage.getItem(${JSON.stringify(STORE_KEY)})`);
    const status = () => evaluate(`document.querySelector('#status').textContent`);
    const activeSession = `document.body?.dataset.mode==='session'&&Boolean(document.querySelector('#primary')?.title)&&document.querySelector('#status').textContent==='Running'`;
    const candidateSession = `${activeSession}&&Boolean(document.querySelector('#facilitator-tab'))&&!document.querySelector('#facilitator-tab').hidden`;
    const swSettled = name => `(async()=>{const keys=await caches.keys();const r=await navigator.serviceWorker.getRegistration();
        return keys.length===1&&keys[0]===${JSON.stringify(name)}&&Boolean(navigator.serviceWorker.controller)&&r?.active?.state==='activated'&&!r.installing&&!r.waiting;})()`;
    const swState = () => evaluate(`(async()=>({caches:await caches.keys(),controller:Boolean(navigator.serviceWorker.controller),appScript:document.querySelector('script[src*="app.js"]')?.getAttribute('src')??null}))()`);
    // Running phase 1 must reflect elapsed wall-clock time since the v94 start, across every load.
    let startedAt;
    async function assertContinuity(stage) {
        const { time, status: label, now } = await evaluate(`({time:document.querySelector('#time').textContent,status:document.querySelector('#status').textContent,now:Date.now()})`);
        const [minutes, seconds] = time.split(':').map(Number);
        const expected = PHASE_ONE_SECONDS - (now - startedAt) / 1000;
        const deviation = Math.abs(minutes * 60 + seconds - expected);
        transition.stages.push({ stage, readout: time, status: label, expectedRemainingSeconds: Math.round(expected), deviationSeconds: Number(deviation.toFixed(1)) });
        assert.equal(label, 'Running', `${stage}: Event still RUNNING`);
        assert.ok(deviation <= 3, `${stage}: countdown ${time} must match elapsed time since start (expected ~${Math.round(expected)} s)`);
        return time;
    }
    const panelNotes = () => evaluate(`(()=>({event:document.querySelector('.facilitator-event .facilitator-note-text')?.textContent??null,
        phases:Object.fromEntries([...document.querySelectorAll('.facilitator-phase')].map(p=>[p.dataset.phaseId,p.querySelector('.facilitator-note-text')?.textContent??null]))}))()`);

    await browser.cdp('Page.navigate', { url: origin + '/' });
    await browser.wait(`document.body?.dataset.mode==='home'&&Boolean(document.querySelector('main:not([aria-busy]) #home-quick:enabled'))`, 'v94 home');
    await browser.wait(swSettled('easytimer-shell-v94'), 'v94 service worker installed', 30000);
    const v94Entries = await inspectCache(browser, 'easytimer-shell-v94', v94Files, 'v94-installed');
    pass(`v94 installed from the genuine artifact: service worker active, all ${v94Entries} precache entries byte-identical to the accepted inventory`);

    // The running Event and its saved notes are written by the genuine v94 storage module (served by v94).
    stage = 'v94-seed';
    const seeded = await evaluate(`(async()=>{
        const s=await import('/js/editor-storage.mjs');
        const plan={name:'Upgrade continuity workshop',category:'uncategorized',transitionMode:'manual',preparedInformation:'Saved before the upgrade.',
            phases:[{id:'opening',title:'Opening',durationSeconds:${PHASE_ONE_SECONDS},category:'uncategorized',notes:'',resources:[]},
                    {id:'closing',title:'Closing',durationSeconds:600,category:'uncategorized',notes:'',resources:[]}]};
        const startedAt=Date.now();
        let r={schemaVersion:1,revision:0,templates:[],executions:[],activeRuntime:null};
        r=s.insertTemplateInRecord(r,{template:{schemaVersion:2,kind:'template',id:'upgrade-template',revision:1,plan},expectedAggregateRevision:0});
        r=s.planExecutionFromTemplateInRecord(r,{templateId:'upgrade-template',executionId:'upgrade-event',expectedAggregateRevision:1});
        r=s.activatePlannedExecutionInRecord(r,{executionId:'upgrade-event',expectedAggregateRevision:2,expectedExecutionRevision:1,expectedRuntimeRevision:0,runtimeRunId:'upgrade-run',savedAt:startedAt});
        r=s.startReadyExecutionInRecord(r,{executionId:'upgrade-event',expectedAggregateRevision:3,expectedExecutionRevision:2,expectedRuntimeRevision:1,attemptId:'upgrade-attempt',startedAt});
        const e=r.executions[0].execution;
        r=s.updateExecutionWorkshopNotesInRecord(r,{executionId:'upgrade-event',expectedLifecycle:e.lifecycle,expectedAggregateRevision:r.revision,
            expectedExecutionRevision:e.revision,expectedRuntimeRevision:r.activeRuntime.runtimeRevision,expectedAttemptId:e.attempt.id,
            expectedRunId:r.activeRuntime.run.runId,workshopNotes:{rundown:'Event note saved in v94.',phases:[{phaseId:'opening',text:'Phase note saved in v94.\\nSecond line.'}]}});
        localStorage.setItem('easyTimerLanguage','en');
        localStorage.setItem(${JSON.stringify(STORE_KEY)},JSON.stringify(r));
        return {startedAt,raw:localStorage.getItem(${JSON.stringify(STORE_KEY)})};
    })()`);
    startedAt = seeded.startedAt;
    await browser.reload();
    await browser.wait(activeSession, 'v94 adopts the running Event');
    assert.equal(await evaluate(`document.querySelector('#facilitator-tab')===null&&document.querySelector('#nano-view')===null`), true, 'the running document is v94 (no Panel, no Nano)');
    assert.match((await swState()).appScript, /app\.js\?v=94$/);
    const rawV94 = await raw();
    note(`v94 adoption ${rawV94 === seeded.raw ? 'left the seeded Store byte-identical' : 'rewrote the seeded Store'}; Store SHA-256 ${sha256(rawV94)}`);
    await assertContinuity('v94-running');
    pass('v94 runs the native Event (RUNNING, phase 1) with an Event note and a Phase Note saved by the v94 storage module');
    await browser.screenshot('A1-v94-running');

    // ---- Deployment: the same origin now serves candidate ----
    state.generation = 'candidate'; stage = 'first-load-after-deployment';
    generations.candidate.lastModified = new Date().toUTCString();
    await browser.reload();
    await browser.wait(activeSession, 'first load after deployment starts with the Event RUNNING', 15000);
    // Navigation is network-first, modules cache-first: report which generation served each module.
    const firstResponses = transition.pageResponses.filter(entry => entry.stage === 'first-load-after-deployment');
    const origin_ = response => response?.cacheName ?? (response?.fromServiceWorker ? `service worker (${response.source})` : response?.fromDiskCache ? 'HTTP cache' : response ? 'network' : 'not observed');
    const firstLoad = { ...(await swState()), document: await evaluate(`document.querySelector('#facilitator-tab')?'candidate':'v94'`), responses: firstResponses };
    firstLoad.workspaceModule = origin_(firstResponses.find(entry => entry.url === '/js/editor-workspace.mjs'));
    firstLoad.appModule = origin_(firstResponses.find(entry => entry.url.startsWith('/js/app.js')));
    transition.firstLoadAfterDeployment = firstLoad;
    note(`first load after deployment: ${firstLoad.document} document, ${firstLoad.appScript} from ${firstLoad.appModule}, editor-workspace.mjs from ${firstLoad.workspaceModule}; caches now ${JSON.stringify(firstLoad.caches)}`);
    await assertContinuity('first-load-after-deployment');
    assert.equal(await raw(), rawV94, 'first load after deployment writes nothing');
    stage = 'candidate-activation';
    await browser.wait(swSettled(cacheName), 'candidate service worker replaces v94 (one cache, controller, activated)', 30000);
    stage = 'candidate-reload';
    await browser.reload();
    await browser.wait(candidateSession, 'candidate document with the Event RUNNING and the Panel tab', 15000);
    assert.match((await swState()).appScript, new RegExp(`app\\.js\\?v=${V}$`));
    const candidateEntries = await inspectCache(browser, cacheName, candidateFiles, 'candidate-activated');
    assert.equal(await raw(), rawV94, 'the upgrade leaves the Store byte-identical');
    await assertContinuity('candidate-running');
    assert.deepEqual(exceptions, [], 'no page exceptions during the upgrade');
    pass(`Upgrade v94 -> candidate: one candidate cache with all ${candidateEntries} entries byte-identical to the candidate, v94 cache removed; the Event stays RUNNING with the same identity and wall-clock countdown; Store byte-identical`);

    await evaluate(`document.querySelector('#facilitator-tab').click()`);
    await browser.wait(`!document.querySelector('#facilitator-panel').hidden`, 'Panel opens');
    assert.deepEqual(await panelNotes(), { event: 'Event note saved in v94.', phases: { opening: 'Phase note saved in v94.\nSecond line.', closing: null } });
    assert.equal(await raw(), rawV94, 'opening the Panel writes nothing');
    pass('Notes saved under v94 are shown in the candidate Facilitator Panel (Event note and Phase Note, line breaks kept) without a write');
    await browser.screenshot('A2-candidate-panel-v94-notes');

    const runtimeBefore = JSON.stringify(JSON.parse(rawV94).activeRuntime);
    const closing = inner => `.facilitator-phase[data-phase-id="closing"] ${inner}`;
    await evaluate(`document.querySelector(${JSON.stringify(closing('.facilitator-phase-toggle'))}).click()`);
    await evaluate(`document.querySelector(${JSON.stringify(closing('.facilitator-note-add'))}).click()`);
    await evaluate(`(()=>{const f=document.querySelector(${JSON.stringify(closing('textarea'))});f.focus();f.value='Phase note saved in candidate.';f.dispatchEvent(new Event('input',{bubbles:true}));})()`);
    await evaluate(`document.querySelector(${JSON.stringify(closing('[data-note-action="save"]'))}).click()`);
    await browser.wait(`Boolean(document.querySelector(${JSON.stringify(closing('.facilitator-note-text'))}))`, 'candidate Phase Note saved');
    const rawSaved = await raw();
    const savedRecord = JSON.parse(rawSaved);
    assert.deepEqual(savedRecord.executions[0].execution.workshopNotes, { rundown: 'Event note saved in v94.', phases: [
        { phaseId: 'opening', text: 'Phase note saved in v94.\nSecond line.' }, { phaseId: 'closing', text: 'Phase note saved in candidate.' }] });
    assert.equal(JSON.stringify(savedRecord.activeRuntime), runtimeBefore, 'the note write leaves the runtime untouched');
    assert.equal(await status(), 'Running');
    pass('A Phase Note saved in the candidate Panel is added to the v94 notes in one write; the runtime is untouched and the Event keeps RUNNING');
    await browser.screenshot('A3-candidate-panel-note-saved');

    // ---- Offline cold start: browser closed, server stopped, HTTP cache cleared and disabled ----
    stage = 'offline-cold-start';
    await browser.close();
    await closeServer(server);
    await assert.rejects(fetch(origin + '/'), 'the server is really stopped');
    browser = await launch(profile, 'cold-start');
    await browser.cdp('Network.clearBrowserCache');
    await browser.cdp('Network.setCacheDisabled', { cacheDisabled: true });
    await browser.cdp('Page.navigate', { url: origin + '/' });
    // A restarted browser opens a new tab: Home announces the running Event, one click opens it.
    await browser.wait(`document.querySelector('#home-session-note')?.textContent==='Running'&&!document.querySelector('#home-session-open').hidden`, 'offline cold start announces the RUNNING Event on Home', 20000);
    assert.equal(await raw(), rawSaved, 'announcing the Event writes nothing');
    await evaluate(`document.querySelector('#home-session-open').click()`);
    await browser.wait(candidateSession, 'the announced Event opens in candidate', 20000);
    assert.match((await swState()).appScript, new RegExp(`app\\.js\\?v=${V}$`));
    assert.deepEqual((await swState()).caches, [cacheName]);
    assert.equal(await raw(), rawSaved, 'cold start leaves the Store byte-identical');
    await assertContinuity('offline-cold-start');
    await evaluate(`document.querySelector('#facilitator-tab').click()`);
    await browser.wait(`!document.querySelector('#facilitator-panel').hidden`, 'Panel opens offline');
    assert.deepEqual(await panelNotes(), { event: 'Event note saved in v94.', phases: { opening: 'Phase note saved in v94.\nSecond line.', closing: 'Phase note saved in candidate.' } });
    assert.equal(await raw(), rawSaved, 'opening the Panel offline writes nothing');
    assert.deepEqual(exceptions, [], 'no page exceptions offline');
    pass('Offline cold start (browser restarted, server stopped, HTTP cache cleared and disabled): candidate starts from the service worker, the Event is still RUNNING on the wall-clock countdown, all saved notes are recovered, Store byte-identical');
    await browser.screenshot('A4-offline-cold-start-panel');
    await browser.close();

    // ================= Part B: Nano View with the Quick Timer =================
    const quickState = { generation: 'candidate' };
    stage = 'nano-quick';
    server = await serve(generations, quickState);
    const quickOrigin = `http://127.0.0.1:${server.address().port}`;
    browser = await launch(await mkdtemp(join(tmpdir(), 'easytimer-nano-quick-')), 'nano-quick');
    const q = browser;
    await q.cdp('Page.navigate', { url: quickOrigin + '/' });
    await q.wait(`document.readyState==='complete'`);
    await q.evaluate(`localStorage.setItem('easyTimerLanguage','en')`);
    await q.reload();
    await q.wait(`document.body?.dataset.mode==='home'&&Boolean(document.querySelector('main:not([aria-busy]) #home-quick:enabled'))`, 'home');
    await q.evaluate(`document.querySelector('#home-quick').click()`);
    await q.wait(`document.body.dataset.mode==='quick'&&document.querySelector('#status').textContent==='Ready'`, 'Quick Timer READY');
    await configureQuickTimebox(q.evaluate, 15000);
    await q.wait(`document.querySelector('#time').textContent==='00:15'`, 'Quick Timer set to 15 s');
    assert.equal(await q.evaluate(`typeof documentPictureInPicture?.requestWindow==='function'&&!document.querySelector('#nano-view').hidden`), true,
        'native Document Picture-in-Picture and the Nano button are available (headed Chrome/Edge)');

    // The one authoritative timer state of the Quick Timer.
    const runtime = () => q.evaluate(`(()=>{const keys=Object.keys(localStorage).filter(k=>k.startsWith('easyTimerRuntime.v1.'));
        const own='easyTimerRuntime.v1.'+sessionStorage.getItem('easyTimerRuntimeContext.v1');return {keys,raw:localStorage.getItem(own)};})()`);
    const both = () => q.evaluate(`(()=>{const d=documentPictureInPicture.window?.document;return {main:document.querySelector('#time').textContent,
        nano:d?.querySelector('.nano-time').textContent??null,mainStatus:document.querySelector('#status').textContent,nanoStatus:d?.querySelector('.nano-status').textContent??null,
        mainPrimary:document.querySelector('#primary-label').textContent,nanoPrimary:d?.querySelector('.nano-primary').textContent??null,nanoPrimaryHidden:d?.querySelector('.nano-primary').hidden??null,
        mainVisual:document.querySelector('#time').dataset.visualState,nanoVisual:d?.querySelector('.nano-time').dataset.visualState??null,
        nanoScripts:d?d.querySelectorAll('script').length:null,at:Date.now()};})()`);
    async function sample(label) {
        // Agreement is read in one evaluation; a tick between the two reads is retried.
        let value;
        for (let i = 0; i < 20; i++) { value = await both(); if (value.main === value.nano && value.mainStatus === value.nanoStatus && value.mainVisual === value.nanoVisual) break; await delay(50); }
        const { keys, raw: clock } = await runtime();
        quick.samples.push({ label, ...value, runtimeKeys: keys.length, clockStatus: clock ? JSON.parse(clock).clock?.status ?? null : null });
        assert.equal(value.nano, value.main, `${label}: Nano time equals the main time`);
        assert.equal(value.nanoStatus, value.mainStatus, `${label}: Nano status equals the main status`);
        assert.equal(value.nanoVisual, value.mainVisual, `${label}: Nano visual state equals the main visual state`);
        assert.equal(value.nanoScripts, 0, `${label}: the Nano document contains no script element`);
        assert.equal(keys.length, 1, `${label}: exactly one runtime record`);
        return value;
    }
    const nanoOpened = `Boolean(documentPictureInPicture.window?.document.querySelector('.nano-time'))&&document.querySelector('#nano-view').getAttribute('aria-pressed')==='true'`;
    const nanoClosed = `!documentPictureInPicture.window&&document.querySelector('#nano-view').getAttribute('aria-pressed')==='false'`;
    const nanoClick = selector => q.evaluate(`documentPictureInPicture.window.document.querySelector(${JSON.stringify(selector)}).click()`);
    const secondsOf = text => { const [m, s] = text.replace(/^[+−-]/, '').split(':').map(Number); return m * 60 + s; };
    async function nanoShot(name) {
        if (!evidenceDir) return;
        const { targetInfos } = await q.browserCdp('Target.getTargets');
        for (const info of targetInfos.filter(entry => entry.targetId !== q.mainTarget.id && ['page', 'other'].includes(entry.type))) {
            try {
                const { sessionId } = await q.browserCdp('Target.attachToTarget', { targetId: info.targetId, flatten: true });
                const probe = await q.browserCdp('Runtime.evaluate', { expression: `Boolean(document.querySelector('.nano-time'))`, returnByValue: true }, sessionId);
                if (probe.result?.value === true) {
                    const shot = await q.browserCdp('Page.captureScreenshot', { format: 'png' }, sessionId);
                    await writeFile(join(evidenceDir, `${name}.png`), Buffer.from(shot.data, 'base64'));
                    quick.screenshots.push(`${name}.png`);
                }
                await q.browserCdp('Target.detachFromTarget', { sessionId }).catch(() => {});
            } catch { /* not attachable */ }
        }
    }
    async function closeNano(label) {
        const before = (await runtime()).raw, shown = await both();
        await q.evaluate(`documentPictureInPicture.window.close()`);
        await q.wait(nanoClosed, `${label}: Nano closes`);
        assert.equal((await runtime()).raw, before, `${label}: closing Nano leaves the runtime record unchanged`);
        assert.equal(await q.evaluate(`document.querySelector('#status').textContent`), shown.mainStatus, `${label}: closing Nano leaves the timer status unchanged`);
    }
    async function openNano(label) {
        const before = (await runtime()).raw;
        await q.evaluate(`document.querySelector('#nano-view').click()`);
        await q.wait(nanoOpened, `${label}: Nano opens`);
        assert.equal((await runtime()).raw, before, `${label}: opening Nano leaves the runtime record unchanged`);
    }

    await openNano('ready');
    let s = await sample('ready');
    assert.deepEqual([s.main, s.mainStatus, s.nanoPrimary], ['00:15', 'Ready', s.mainPrimary]);
    const { innerWidth, innerHeight } = await q.evaluate(`({innerWidth:documentPictureInPicture.window.innerWidth,innerHeight:documentPictureInPicture.window.innerHeight})`);
    note(`Nano window for the Quick Timer: inner ${innerWidth}x${innerHeight}`);
    await nanoShot('B1-nano-quick-ready');

    await nanoClick('.nano-primary');
    await q.wait(`document.querySelector('#status').textContent==='Running'`, 'Nano Start runs the Quick Timer');
    const run1 = await sample('running-1');
    await delay(2200);
    const run2 = await sample('running-2');
    assert.ok(secondsOf(run2.main) < secondsOf(run1.main), `countdown advances (${run1.main} -> ${run2.main})`);
    assert.equal(quick.samples.at(-1).clockStatus, 'RUNNING');
    pass(`Nano Start runs the one Quick Timer; main and Nano count down together (${run1.main} -> ${run2.main})`);
    await nanoShot('B2-nano-quick-running');

    await nanoClick('.nano-primary');
    await q.wait(`document.querySelector('#status').textContent==='Paused'`, 'Nano Pause');
    const paused1 = await sample('paused-1');
    await delay(1500);
    const paused2 = await sample('paused-2');
    assert.equal(paused2.main, paused1.main, 'the paused readout stands still');
    assert.equal(quick.samples.at(-1).clockStatus, 'PAUSED');
    await nanoShot('B3-nano-quick-paused');
    await closeNano('paused');
    assert.equal(await q.evaluate(`document.querySelector('#time').textContent`), paused1.main, 'closing Nano keeps the paused time');
    await openNano('paused');
    s = await sample('paused-reopened');
    assert.deepEqual([s.main, s.nanoPrimary], [paused1.main, s.mainPrimary]);
    pass(`Nano Pause holds the one timer at ${paused1.main}; closing and reopening Nano changes nothing and shows the same paused state`);

    await nanoClick('.nano-primary');
    await q.wait(`document.querySelector('#status').textContent==='Running'`, 'Nano Resume');
    const resumed1 = await sample('resumed-1');
    assert.ok(secondsOf(resumed1.main) <= secondsOf(paused1.main), 'Resume continues from the paused value, not from the start');
    await delay(1200);
    const resumed2 = await sample('resumed-2');
    assert.ok(secondsOf(resumed2.main) < secondsOf(resumed1.main), 'the resumed countdown advances');
    pass(`Nano Resume continues the same countdown from the paused value (${paused1.main} -> ${resumed2.main})`);

    await q.wait(`document.querySelector('#status').textContent!=='Running'`, 'Quick Timer reaches overtime', 20000);
    const over1 = await sample('overtime-1');
    assert.equal(quick.samples.at(-1).clockStatus, 'FINISHED');
    await delay(2200);
    const over2 = await sample('overtime-2');
    assert.notEqual(over2.main, over1.main, 'the overtime readout keeps counting');
    assert.equal(over2.nanoPrimary, over2.mainPrimary, 'Nano offers the same primary action as the main view');
    await nanoShot('B4-nano-quick-overtime');
    await closeNano('overtime');
    await delay(1200);
    await openNano('overtime');
    const over3 = await sample('overtime-reopened');
    assert.notEqual(over3.main, over2.main, 'overtime continued while Nano was closed');
    pass(`Overtime: main and Nano show the same overtime (${over1.main} -> ${over2.main} -> ${over3.main}, status "${over3.mainStatus}"); closing and reopening Nano keeps it running unchanged`);
    await q.screenshot('B5-main-quick-overtime-with-nano');
    await closeNano('final');
    const allKeys = quick.samples.map(entry => entry.runtimeKeys);
    assert.ok(allKeys.every(count => count === 1));
    assert.deepEqual(exceptions, [], 'no uncaught page exceptions');
    pass(`Single authoritative timer: ${quick.samples.length} samples, Nano always equals the main view, one runtime record throughout, no script element in the Nano document; Start, Pause and Resume from Nano acted on that record`);
    await q.close();
    pass('No uncaught page exceptions');
    completion = 'completed';
} catch (error) {
    failure = error;
    completion = 'failed';
    record('FAIL', `${error.message}${error.actual !== undefined ? ` (actual ${JSON.stringify(error.actual)}, expected ${JSON.stringify(error.expected)})` : ''}`);
} finally {
    for (const browser of browsers) await browser.close().catch(() => {});
    for (const server of servers) server.close();
    const count = status => results.filter(entry => entry.status === status).length;
    const summary = `${completion.toUpperCase()}: ${count('PASS')} PASS, ${count('FAIL')} FAIL, ${count('WARN')} WARN, ${count('INFO')} INFO`;
    output.push('', summary);
    if (failure?.stack) output.push('', failure.stack);
    console.log(`\n${summary}`);
    if (evidenceDir) {
        await mkdir(evidenceDir, { recursive: true }).catch(() => {});
        const finishedAt = new Date().toISOString();
        await writeFile(join(evidenceDir, 'results.json'), JSON.stringify({ completion, finishedAt, browser: browserPath, browserVersion: browsers[0]?.version ?? null,
            launchArgs: browsers[0]?.args ?? null, node: process.version, failure: failure ? { message: failure.message, stack: failure.stack } : null, results, dialogs, exceptions }, null, 2)).catch(() => {});
        await writeFile(join(evidenceDir, 'transition.json'), JSON.stringify(transition, null, 2)).catch(() => {});
        await writeFile(join(evidenceDir, 'nano-quick.json'), JSON.stringify(quick, null, 2)).catch(() => {});
        await writeFile(join(evidenceDir, 'run-output.txt'), `${output.join('\n')}\n`).catch(() => {});
    }
}
if (failure) { console.error(failure); process.exitCode = 1; }
