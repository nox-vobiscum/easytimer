import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { packageProduction, verifyArtifact } from '../tools/release/package.mjs';

// Upgrade of a previously released artifact (rebuilt from its source commit) to the current candidate on one origin and one browser
// profile. The baseline artifact is packaged from its own commit with its own release tooling (a newer
// allowlist would not describe it), then served first; the candidate replaces it, and the candidate is
// finally cold-started offline. Default baseline: the PWA v99 source that is on Staging.
//
//   EASYTIMER_BROWSER=/usr/bin/google-chrome node tests/release-upgrade-browser.mjs
//   EASYTIMER_BASELINE_REF=<commit> overrides the baseline; the baseline version must be older than the candidate.
const baselineRef = process.env.EASYTIMER_BASELINE_REF || 'ed54082';
assert.match(baselineRef, /^[0-9a-f]{7,40}$/, 'EASYTIMER_BASELINE_REF must be a commit hash');
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
const work = await mkdtemp(join(tmpdir(), 'easytimer-upgrade-'));
const profile = join(work, 'profile');

async function artifactFiles(artifact) {
    return new Map(await Promise.all(artifact.inventory.files.map(async file =>
        [file.path.slice(4), await readFile(join(artifact.directory, 'ftp', file.path))])));
}
// --- Baseline: package the old commit with the old tooling ---------------------------------------------------------------
const tarball = join(work, 'baseline.tar');
execFileSync('git', ['archive', '--format=tar', '--output', tarball, baselineRef, 'src', 'tools/release']);
const baselineTree = join(work, 'baseline');
execFileSync('mkdir', ['-p', baselineTree]);
execFileSync('tar', ['-xf', tarball, '-C', baselineTree]);
const baselineOutput = join(work, 'baseline-artifact');
execFileSync(process.execPath, [join(baselineTree, 'tools/release/package.mjs'), '--output', baselineOutput], { stdio: 'ignore' });
// The baseline is verified by the baseline's own tooling; the current allowlist does not describe it.
execFileSync(process.execPath, [join(baselineTree, 'tools/release/package.mjs'), '--verify', baselineOutput], { stdio: 'ignore' });
const baseline = JSON.parse(await readFile(join(baselineOutput, 'inventory.json'), 'utf8'));
const baselineFiles = new Map(await Promise.all(baseline.files.map(async file => [file.path.slice(4), await readFile(join(baselineOutput, 'ftp', file.path))])));
// --- Candidate: the current checkout -----------------------------------------------------------------------------------------
const candidate = await packageProduction({ source: process.env.EASYTIMER_WEB_ROOT });
await verifyArtifact(candidate.directory);
const candidateFiles = await artifactFiles(candidate);
const OLD = baseline.pwaVersion, NEW = candidate.inventory.pwaVersion;
assert.ok(NEW > OLD, `candidate v${NEW} must be newer than the baseline v${OLD}`);
const pass = message => console.log(`PASS: ${message}`);
pass(`Baseline v${OLD} (${baselineRef}): ${baselineFiles.size} files packaged and verified with its own tooling; candidate v${NEW}: ${candidateFiles.size} files`);

let generation = 'old';
const generations = { old: { files: baselineFiles, modified: new Date(Date.now() - 6 * 3600e3).toUTCString() }, new: { files: candidateFiles, modified: new Date().toUTCString() } };
const server = createServer((request, response) => {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    const { files, modified } = generations[generation];
    const served = pathname === '/' ? 'index.html' : pathname.slice(1);
    const bytes = files.get(served);
    if (!bytes) { response.writeHead(404); return response.end(); }
    // A plain static host: no Cache-Control, only Last-Modified per generation.
    response.writeHead(200, { 'Content-Type': mime[extname(served)] || 'text/plain', 'Last-Modified': modified });
    response.end(bytes);
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}/`;

const browserProcess = spawn(process.env.EASYTIMER_BROWSER || 'google-chrome',
    ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-allow-origins=*', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
let socket;
try {
    let port;
    for (let attempt = 0; attempt < 100 && !port; attempt++) {
        try { port = Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); } catch { await delay(100); }
    }
    assert.ok(port, 'Browser must expose a debugging port');
    const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
    await new Promise((done, reject) => { socket.onopen = done; socket.onerror = reject; });
    let nextId = 0;
    const pending = new Map();
    const exceptions = [];
    socket.onmessage = ({ data }) => {
        const message = JSON.parse(data);
        if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
        const request = pending.get(message.id);
        if (request) { pending.delete(message.id); message.error ? request.reject(new Error(JSON.stringify(message.error))) : request.resolve(message.result); }
    };
    const cdp = (method, params = {}) => new Promise((resolve, reject) => {
        const id = ++nextId; pending.set(id, { resolve, reject });
        socket.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async expression => {
        const { result, exceptionDetails } = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
        return result.value;
    };
    const wait = async (expression, label = expression, attempts = 200) => {
        for (let attempt = 0; attempt < attempts; attempt++) { if (await evaluate(expression)) return; await delay(50); }
        assert.fail(`Upgrade test timeout: ${label}${exceptions.length ? ` (page exceptions: ${exceptions.join(' | ')})` : ''}`);
    };
    const ready = `document.body?.dataset.mode&&document.querySelector('main:not([aria-busy])')!==null`;
    const load = async () => {
        const before = await evaluate('performance.timeOrigin').catch(() => 0);
        await cdp('Page.reload');
        await wait(`performance.timeOrigin!==${before}&&${ready}`, 'application ready');
    };
    // Compares every entry of a named cache with the expected bytes of the artifact.
    const inspectCache = (name, files) => evaluate(`(async () => {
        const expected = ${JSON.stringify(Object.fromEntries([...files].map(([path, bytes]) => [path, sha256(bytes)])))};
        const cache = await caches.open(${JSON.stringify(name)});
        const bad = [], seen = [];
        for (const request of await cache.keys()) {
            const url = new URL(request.url);
            const path = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
            const bytes = await (await cache.match(request)).arrayBuffer();
            const digest = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(b => b.toString(16).padStart(2, '0')).join('');
            seen.push(path);
            if (expected[path] !== digest) bad.push(path);
        }
        return { entries: seen.length, bad };
    })()`);
    const settled = name => `caches.keys().then(keys => JSON.stringify(keys) === JSON.stringify([${JSON.stringify(name)}])).then(async only => only && (await navigator.serviceWorker.getRegistration())?.active?.state === 'activated')`;

    await cdp('Page.enable');
    await cdp('Network.enable');
    await cdp('Page.navigate', { url: origin });
    await wait(ready, `v${OLD} ready`);
    await wait(settled(`easytimer-shell-v${OLD}`), `v${OLD} service worker installed`, 400);
    let cache = await inspectCache(`easytimer-shell-v${OLD}`, baselineFiles);
    assert.deepEqual(cache.bad, [], 'baseline cache entries are byte-identical to the baseline artifact');
    pass(`v${OLD} installed from the artifact packaged at ${baselineRef}: service worker active, ${cache.entries} precache entries byte-identical`);

    // --- State written by the old version: language, theme and a stopped stopwatch with three saved laps. ---------------------
    await evaluate("localStorage.setItem('easyTimerLanguage','de');localStorage.setItem('easyTimerTheme','dark')");
    await load();
    await evaluate("document.querySelector('#menu-toggle').click();document.querySelector('#open-stopwatch').click()");
    await wait("!document.querySelector('#stopwatch-view').hidden", `v${OLD} stopwatch opens`);
    await evaluate("document.querySelector('#stopwatch-primary').click()");
    await wait("document.querySelector('#stopwatch-primary').dataset.action==='lap'");
    for (let lap = 1; lap <= 3; lap++) {
        await delay(350);
        await evaluate("document.querySelector('#stopwatch-primary').click()");
        await wait(`document.querySelectorAll('#stopwatch-lap-list > *').length===${lap}`);
    }
    await evaluate("document.querySelector('#stopwatch-stop').click()");
    await wait("document.querySelector('#stopwatch-primary').dataset.action==='start'");
    const savedKey = 'easyTimerStopwatch.v1';
    const oldRaw = await evaluate(`localStorage.getItem('${savedKey}')`);
    const oldRecord = JSON.parse(oldRaw);
    assert.equal(oldRecord.status, 'STOPPED');
    assert.equal(oldRecord.laps.length, 3);
    assert.equal(await evaluate("document.querySelector('script[type=module]').getAttribute('src')"), `js/app.js?v=${OLD}`);
    const rows = () => evaluate("[...document.querySelectorAll('#stopwatch-lap-list tr')].map(row => [...row.children].map(cell => cell.textContent).join('|'))");
    assert.equal(await evaluate("document.querySelector('#stopwatch-col-delta')?.textContent"), 'Delta', `v${OLD} shows the old Lap/Total/Delta columns`);
    const oldRows = await rows();
    assert.equal(oldRows.length, 3);
    pass(`v${OLD} holds a stopped stopwatch with 3 saved laps in German/dark; that record is the state that must survive`);

    // --- Deployment of the candidate. ------------------------------------------------------------------------------------------
    generation = 'new';
    await evaluate("navigator.serviceWorker.getRegistration().then(registration => registration.update())");
    await wait(settled(`easytimer-shell-v${NEW}`), `v${NEW} service worker activated and v${OLD} cache removed`, 400);
    cache = await inspectCache(`easytimer-shell-v${NEW}`, candidateFiles);
    assert.deepEqual(cache.bad, [], 'candidate cache entries are byte-identical to the candidate artifact');
    pass(`service worker upgraded: only easytimer-shell-v${NEW} remains, ${cache.entries} precache entries byte-identical to the candidate`);
    await evaluate("sessionStorage.removeItem('easyTimerStopwatchLaps.v1')");
    await load();
    assert.equal(await evaluate("document.querySelector('script[type=module]').getAttribute('src')"), `js/app.js?v=${NEW}`);
    assert.equal(await evaluate("document.querySelector('link[rel=stylesheet]').getAttribute('href')"), `css/styles.css?v=${NEW}`);
    assert.equal(await evaluate("localStorage.getItem('easyTimerLanguage')+'/'+localStorage.getItem('easyTimerTheme')"), 'de/dark', 'Preferences survive');
    await wait("!document.querySelector('#stopwatch-view').hidden", 'stopwatch view restored after the upgrade');
    const format = ms => { const tenths = Math.floor(ms / 100), t = Math.floor(tenths / 10);
        return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}.${tenths % 10}`; };
    const expectedRows = oldRecord.laps.map((lap, index) => `${index + 1}|${format(lap.elapsedMs - (index ? oldRecord.laps[index - 1].elapsedMs : 0))}|${format(lap.elapsedMs)}`).reverse();
    assert.deepEqual(await rows(), expectedRows, 'saved v99 laps are shown with derived lap time and total time');
    assert.equal(await evaluate("document.querySelector('#stopwatch-laps-panel').dataset.open"), 'true', 'the lap panel shows the restored laps');
    // The same laps, reordered: v99 rows were number|total|lap time, the candidate shows number|lap time|total time.
    assert.deepEqual(oldRows.map(row => { const [n, total, lapTime] = row.split('|'); return `${n}|${lapTime}|${total}`; }), await rows(), 'the candidate shows the v99 values with lap time before total time');
    assert.equal(await evaluate("document.querySelector('#stopwatch-col-delta')"), null, 'no Delta column in the candidate');
    assert.equal(await evaluate("document.querySelector('#stopwatch-col-total').textContent"), 'Gesamtzeit', 'German column header');
    assert.equal(await evaluate(`localStorage.getItem('${savedKey}')`), oldRaw, 'The saved v99 record is byte-identical after the upgrade');
    pass(`candidate v${NEW} loaded (app.js?v=${NEW}); the saved stopwatch with 3 laps is shown as Lap number/Lap time/Total time, its record is byte-identical, preferences survived`);

    // --- The stopwatch continues on the upgraded profile. -----------------------------------------------------------------------
    await evaluate("document.querySelector('#stopwatch-primary').click()");
    await wait("document.querySelector('#stopwatch-primary').dataset.action==='lap'");
    await delay(600);
    await evaluate("document.querySelector('#stopwatch-primary').click()");
    await wait("document.querySelectorAll('#stopwatch-lap-list tr').length===4");
    await evaluate("document.querySelector('#stopwatch-stop').click()");
    await wait("document.querySelector('#stopwatch-primary').dataset.action==='start'");
    const frozen = await evaluate("document.querySelector('#stopwatch-time').textContent");
    const frozenRows = await rows();
    assert.deepEqual(frozenRows.slice(1), expectedRows, 'the earlier laps are unchanged below the new lap');
    pass(`stopwatch continues on the upgraded profile: Start, Lap, Stop (${frozen}, 4 laps)`);

    // --- Offline cold start of the candidate: server gone, HTTP cache disabled. ------------------------------------------------
    await cdp('Network.setCacheDisabled', { cacheDisabled: true });
    server.closeAllConnections();
    await new Promise(done => server.close(done));
    await load();
    await wait("!document.querySelector('#stopwatch-view').hidden", 'offline: stopwatch view restored');
    assert.equal(await evaluate("document.querySelector('#stopwatch-time').textContent"), frozen, 'offline start shows the saved stopwatch');
    assert.deepEqual(await rows(), frozenRows, 'offline start shows all four saved laps');
    assert.equal(await evaluate("document.querySelector('script[type=module]').getAttribute('src')"), `js/app.js?v=${NEW}`);
    assert.notEqual(await evaluate("fetch('/offline-probe-' + Date.now(), { cache: 'no-store' }).then(response => response.status, () => 'failed')"), 200, 'the origin server is really gone');
    pass(`candidate cold-started offline from the service worker: stopwatch, saved laps and v${NEW} assets available`);
    assert.deepEqual(exceptions, [], 'no uncaught page exceptions');
    pass('No uncaught page exceptions');
    console.log(JSON.stringify({ baseline: { ref: baselineRef, version: OLD, files: baselineFiles.size, inventory: baseline.files.length }, candidate: { version: NEW, files: candidateFiles.size, inventorySha256: sha256(await readFile(join(candidate.directory, 'inventory.json'))) } }));
} finally {
    socket?.close();
    browserProcess.kill();
    server.close();
    await delay(300);
    await rm(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
    setTimeout(() => process.exit(process.exitCode ?? 0), 100);
}
