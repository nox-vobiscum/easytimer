// Real Chromium HTTP-cache + CacheStorage upgrade regression. No cache disabling,
// clearing, SW unregistering or hard reload; every scenario keeps one profile.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, extname } from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { packageProduction, verifyArtifact } from '../tools/release/package.mjs';

const artifact = await packageProduction({ source: process.env.EASYTIMER_WEB_ROOT });
await verifyArtifact(artifact.directory);
const files = new Map(await Promise.all(artifact.inventory.files.map(async file =>
    [file.path.slice(4), await readFile(join(artifact.directory, 'ftp', file.path))])));
const worker = files.get('service-worker.js').toString();
const originalInstall = 'cache.addAll(APP_SHELL)';
const correctedInstall = "cache.addAll(APP_SHELL.map(url => new Request(url, { cache: 'reload' })))";
assert(worker.includes(originalInstall) || worker.includes(correctedInstall), 'Review changed install syntax in this gate');
const originalWorker = worker.replace(correctedInstall, originalInstall);
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const homeReady = `document.body?.dataset.mode === 'home' && Boolean(document.querySelector('main:not([aria-busy]) #home-view:not([hidden]) #home-quick:enabled'))`;

// A coherent previous-generation fixture derived solely from the packaged app.
// Rename one old API and both its old consumers; the new artifact expects the
// real API. Keep the provider HTTP-fresh, while the two consumers are no-store
// (representing previously uncached/new consumers). This deterministically
// reproduces the observed missing-export failure without historical artifacts.
const previous = new Map([...files].map(([path, bytes]) => {
    if (/\.(?:html|css|js|mjs)$/.test(path)) {
        let text = bytes.toString().replaceAll(`?v=${artifact.inventory.pwaVersion}`, '?v=previous');
        if (['js/editor-template-import.mjs', 'js/editor-native-import.mjs', 'js/editor-execution-import.mjs'].includes(path)) {
            text = text.replaceAll('createNativeImportOperations', 'createPreviousImportOperations');
        }
        bytes = Buffer.from(text);
    }
    return [path, bytes];
}));
const report = [];
await scenario('original-negative-and-recovery', true);
await scenario('candidate-normal-upgrade', false);
console.log(JSON.stringify({ artifact: artifact.directory, pwaVersion: artifact.inventory.pwaVersion, report }, null, 2));

async function scenario(label, negative) {
    let generation = 'previous';
    const cacheName = () => `easytimer-shell-v${artifact.inventory.pwaVersion}-upgrade-${generation}`;
    const requests = [], evidence = { label, stages: [] };
    const server = createServer((req, res) => {
        const path = new URL(req.url, 'http://localhost').pathname;
        const relative = path === '/' ? 'index.html' : path.slice(1);
        requests.push({ generation, url: req.url });
        const source = generation === 'previous' ? previous : files;
        let body = source.get(relative);
        if (!body) { res.writeHead(404); res.end(); return; }
        if (relative === 'service-worker.js') {
            const definition = generation === 'previous' ? previous.get(relative).toString().replace(correctedInstall, originalInstall)
                : generation === 'broken' ? originalWorker : worker;
            body = Buffer.from(definition.replace(/const CACHE_NAME = '[^']+';/, `const CACHE_NAME = '${cacheName()}';`));
        }
        const noStore = relative === 'service-worker.js' || (generation === 'previous'
            && ['js/editor-native-import.mjs', 'js/editor-execution-import.mjs'].includes(relative));
        res.writeHead(200, {
            'Content-Type': ({ '.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.webmanifest':'application/manifest+json' })[extname(relative)] || 'application/octet-stream',
            'Cache-Control': noStore ? 'no-store' : 'public, max-age=31536000, immutable',
        });
        res.end(body);
    });
    await new Promise(done => server.listen(0, '127.0.0.1', done));
    const origin = `http://127.0.0.1:${server.address().port}`;
    const browser = await openBrowser();
    const { cdp, evaluate, wait, errors } = browser;
    evidence.profile = browser.profile;
    try {
        await cdp('Page.navigate', { url: origin + '/' });
        await wait(homeReady);
        await wait('Boolean(navigator.serviceWorker.controller)');
        const stored = await evaluate(`(async () => {
            const d = await import('/js/editor-domain.mjs'), s = await import('/js/editor-storage.mjs');
            const template = d.validateTemplate({schemaVersion:2,kind:'template',id:'upgrade-template',revision:7,plan:{
                name:'Preserved upgrade data',category:'workshop',transitionMode:'automatic',preparedInformation:'Prepared information',
                phases:[{id:'opening',title:'Opening',durationSeconds:60,category:'presentation',notes:'Notes',resources:[]}]}});
            const record = s.validateEditorStoreRecord({schemaVersion:1,revision:8,templates:[template],
                executions:[{execution:d.createPlannedExecution(template,'upgrade-planned'),suspendedCheckpoint:null}],activeRuntime:null});
            const raw = JSON.stringify(record); localStorage.setItem('easyTimerEditor.v1',raw); return raw;
        })()`);
        assert.deepEqual(errors, [], 'Previous-generation app starts');
        await inspect('previous', previous, true);
        assert(requests.some(r => r.generation === 'previous' && r.url === '/js/editor-template-import.mjs'), 'Provider fetched into ordinary HTTP cache');
        console.log(`PASS ${label}: previous app installed, native data seeded; HTTP cache enabled and CacheStorage populated.`);

        if (negative) {
            await update('broken');
            const stale = await inspect('broken', files, false);
            assert(stale.some(item => item.path === '/js/editor-template-import.mjs'
                && item.actual === digest(previous.get('js/editor-template-import.mjs'))));
            assert(!requests.some(r => r.generation === 'broken' && r.url === '/js/editor-template-import.mjs'),
                'Default precache reused fresh ordinary HTTP-cache provider without an origin request');
            await reload();
            await wait(`document.readyState === 'complete'`);
            // Wait for the specific module-link failure, not a generic startup timeout.
            for (let n = 0; n < 100 && !errors.some(e => e.includes('createNativeImportOperations')); n++) await delay(50);
            assert(errors.some(e => e.includes('createNativeImportOperations') && e.includes('export')), JSON.stringify(errors));
            assert.equal(await evaluate(homeReady), false, 'Mixed cache prevents actual app startup');
            assert.equal(await evaluate(`localStorage.getItem('easyTimerEditor.v1')`), stored);
            evidence.failure = [...errors];
            console.log('PASS negative control: original addAll reused old HTTP bytes, mixed cache and missing-export startup failure reproduced.');
            errors.length = 0;
        }
        await update(negative ? 'recovery' : 'candidate');
        await inspect(generation, files, true);
        assert(requests.some(r => r.generation === generation && r.url === '/js/editor-template-import.mjs'),
            'Candidate install must retrieve the changed provider from the origin');
        await reload();
        await wait(homeReady);
        assert.equal(await evaluate(`localStorage.getItem('easyTimerEditor.v1')`), stored);
        assert.deepEqual(errors, [], 'Candidate starts without module exceptions');
        // Actual server shutdown, ordinary HTTP cache still enabled. Inspecting all
        // cache bytes above prevents HTTP-cache fallback from concealing poisoning.
        await new Promise(done => server.close(done));
        await assert.rejects(fetch(origin + '/'));
        await reload();
        await wait(homeReady);
        assert.equal(await evaluate(`localStorage.getItem('easyTimerEditor.v1')`), stored);
        await evaluate(`document.querySelector('#menu-toggle').click(); document.querySelector('#open-planner').click()`);
        await wait(`Boolean(document.querySelector('#planner [data-native-record-id="upgrade-template"]'))`);
        await evaluate(`document.querySelector('#planner [data-library-tab="events"]').click()`);
        await wait(`Boolean(document.querySelector('#planner [data-native-record-id="upgrade-planned"]'))`);
        await inspect(generation + '-offline', files, true);
        assert.deepEqual(errors, [], 'Offline app and native Library remain operational');
        console.log(`PASS ${label}: exact candidate cache bytes, startup, actual offline reload and byte-identical native data.`);
        evidence.requests = requests;
        report.push(evidence);

        async function reload() {
            const before = await evaluate('performance.timeOrigin');
            await cdp('Page.reload');
            await wait(`performance.timeOrigin !== ${before}`);
        }
        async function update(next) {
            generation = next;
            await evaluate(`(async()=>{const r=await navigator.serviceWorker.getRegistration(); await r.update();})()`);
            await wait(`(async()=>{const keys=await caches.keys();return keys.length===1 && keys[0]===${JSON.stringify(cacheName())}
                && Boolean(navigator.serviceWorker.controller)})()`);
            // Cache pruning occurs before clients.claim(); wait for activation too.
            await wait(`(async()=>{const r=await navigator.serviceWorker.getRegistration();return r.active?.state==='activated' && !r.installing})()`);
        }
        async function inspect(stage, expected, coherent) {
            const entries = await evaluate(`(async()=>{const c=await caches.open(${JSON.stringify(cacheName())});return Promise.all((await c.keys()).map(async r=>{
                const response=await c.match(r);const bytes=await response.arrayBuffer();
                const hash=await crypto.subtle.digest('SHA-256',bytes);
                return {path:new URL(r.url).pathname+new URL(r.url).search,actual:Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')};}));})()`);
            const shell = worker.match(/const APP_SHELL = (\[[\s\S]*?\]);/)[1];
            const expectedURLs = [...shell.matchAll(/'([^']+)'/g)].map(m => new URL(generation === 'previous'
                ? m[1].replaceAll(`?v=${artifact.inventory.pwaVersion}`, '?v=previous') : m[1], origin + '/')).map(u => u.pathname + u.search);
            assert.deepEqual(entries.map(e=>e.path).sort(), expectedURLs.sort(), 'Exact complete precache key inventory');
            const checked = entries.map(entry => ({ ...entry, expected: digest(expected.get(entry.path.split('?')[0].slice(1) || 'index.html')) }));
            const mismatches = checked.filter(entry => entry.actual !== entry.expected);
            evidence.stages.push({stage, entries:checked, mismatches:mismatches.length});
            if (coherent) assert.deepEqual(mismatches, [], `Every ${stage} response matches the artifact/fixture`);
            else assert(mismatches.length > 0, 'Original handler must reproduce stale bytes');
            return mismatches;
        }
    } finally {
        await browser.close(); server.close();
    }
}

async function openBrowser() {
    const profile = await mkdtemp(join(tmpdir(), 'easytimer-upgrade-browser-'));
    const child = spawn(process.env.EASYTIMER_BROWSER || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        ['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-allow-origins=*','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],
        {windowsHide:true,stdio:'ignore'});
    let launchError, socket; child.on('error', error => {launchError=error;});
    try {
        let port;
        for (let n=0;n<100;n++) { if(launchError) throw launchError;
            try {port=Number((await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);break;} catch {await delay(100);} }
        assert(port,'Browser debugging port');
        const targets=await (await fetch(`http://127.0.0.1:${port}/json`)).json();
        socket=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
        await new Promise((done,reject)=>{socket.onopen=done;socket.onerror=reject;});
        let sequence=0; const pending=new Map(),errors=[];
        socket.onmessage=({data})=>{const message=JSON.parse(data);
            if(message.method==='Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
            const p=pending.get(message.id);if(p){clearTimeout(p.timer);pending.delete(message.id);message.error?p.reject(Error(JSON.stringify(message.error))):p.resolve(message.result);}};
        const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++sequence;
            const timer=setTimeout(()=>{pending.delete(id);reject(Error(`CDP timeout: ${method}`));},15000);
            pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
        const evaluate=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});
            assert(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value;};
        const wait=async expression=>{for(let n=0;n<200;n++){if(await evaluate(expression))return;await delay(50);}assert.fail(`Timed out: ${expression}`);};
        await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');
        return {cdp,evaluate,wait,errors,profile,close:async()=>{await cdp('Browser.close').catch(()=>{});socket.close();child.kill();}};
    } catch(error) {socket?.close();child.kill();throw error;}
}
