import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdtemp, rm, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, extname } from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

// SW-001: a full browser restart (process exit and a new process on the same user-data-dir) must
// continue the stopwatch with its laps. The browser profile and the served origin are disposable;
// the stopwatch runs on the real clock because no page script is allowed to survive the restart.
const root = resolve(process.env.EASYTIMER_WEB_ROOT || 'src');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (req, res) => {
    try {
        const pathname = new URL(req.url, 'http://localhost').pathname;
        const path = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
        if (!path.startsWith(root + '/')) throw new Error('Invalid path');
        res.writeHead(200, { 'Content-Type': mime[extname(path)] || 'text/plain' });
        res.end(await readFile(path));
    } catch { res.writeHead(404); res.end(); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
// The origin, including its port, stays the same across restarts: storage belongs to the origin.
const origin = `http://127.0.0.1:${server.address().port}/`;
const profile = await mkdtemp(join(tmpdir(), 'easytimer-restart-'));
const KEY = 'easyTimerStopwatch.v1';

async function launch() {
    await unlink(join(profile, 'DevToolsActivePort')).catch(() => {});
    const browser = spawn(process.env.EASYTIMER_BROWSER || 'google-chrome',
        ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-allow-origins=*', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'],
        { stdio: 'ignore' });
    const exited = new Promise(done => browser.once('exit', done));
    let port;
    for (let attempt = 0; attempt < 100 && !port; attempt++) {
        try { port = Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); } catch { await delay(100); }
    }
    assert.ok(port, 'Browser must expose a debugging port');
    const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    const socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
    await new Promise((done, reject) => { socket.onopen = done; socket.onerror = reject; });
    let nextId = 0;
    let quit = false;
    const pending = new Map();
    socket.onmessage = ({ data }) => {
        const message = JSON.parse(data);
        const request = pending.get(message.id);
        if (request) { pending.delete(message.id); message.error ? request.reject(new Error(JSON.stringify(message.error))) : request.resolve(message.result); }
    };
    const cdp = (method, params = {}) => new Promise((resolve, reject) => {
        const id = ++nextId;
        pending.set(id, { resolve, reject });
        socket.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async expression => {
        const { result, exceptionDetails } = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
        return result.value;
    };
    const wait = async (expression, label = expression) => {
        for (let attempt = 0; attempt < 120; attempt++) { if (await evaluate(expression)) return; await delay(50); }
        assert.fail(`Restart test timeout: ${label}`);
    };
    await cdp('Page.enable');
    await cdp('Page.navigate', { url: origin });
    await wait("document.body?.dataset.mode&&document.querySelector('main:not([aria-busy])')!==null", 'application ready');
    return {
        evaluate, wait,
        // Graceful quit, as a user closing the whole browser: the process must end before the restart.
        async quit() {
            if (quit) return;
            quit = true;
            await Promise.race([cdp('Browser.close').catch(() => {}), delay(3000)]);
            socket.close();
            const timeout = delay(10000).then(() => 'timeout');
            if (await Promise.race([exited, timeout]) === 'timeout') { browser.kill('SIGKILL'); assert.fail('Browser did not quit'); }
        },
    };
}

const readout = page => page.evaluate("document.querySelector('#stopwatch-time').textContent");
const laps = page => page.evaluate("[...document.querySelectorAll('#stopwatch-lap-list tr')].map(li => li.textContent)");
const parseReadout = text => { const [minutes, rest] = text.split(':'); return Number(minutes) * 60 + Number(rest); };
let current;
try {
    // --- Session 1: start, record two laps, leave the stopwatch RUNNING and quit the browser. ----------------------------
    current = await launch();
    assert.equal(await current.evaluate("document.body.dataset.mode"), 'home', 'A fresh browser session opens Home');
    assert.equal(await current.evaluate("document.querySelector('#home-stopwatch-strip').hidden"), true, 'No measurement yet');
    await current.evaluate("document.querySelector('#home-stopwatch').click()");
    await current.wait("!document.querySelector('#stopwatch-view').hidden");
    await current.evaluate("document.querySelector('#stopwatch-primary').click()");
    await current.wait("document.querySelector('#stopwatch-primary').dataset.action==='lap'");
    await delay(800);
    await current.evaluate("document.querySelector('#stopwatch-primary').click()");
    await delay(500);
    await current.evaluate("document.querySelector('#stopwatch-primary').click()");
    await current.wait("document.querySelectorAll('#stopwatch-lap-list tr').length===2");
    const firstSessionLaps = await laps(current);
    const savedAtQuit = JSON.parse(await current.evaluate(`localStorage.getItem(${JSON.stringify(KEY)})`));
    assert.equal(savedAtQuit.status, 'RUNNING');
    assert.equal(savedAtQuit.laps.length, 2);
    // Give the browser a moment to flush local storage to disk, then quit it completely.
    await delay(1500);
    const quitAt = Date.now();
    await current.quit();
    await delay(1500);

    // --- Session 2: same profile, new browser process. The running measurement kept running. -----------------------------
    current = await launch();
    assert.equal(await current.evaluate("document.body.dataset.mode"), 'home', 'A restarted browser opens Home, not a stale view');
    assert.equal(await current.evaluate("document.querySelector('#home-stopwatch-strip').hidden"), false);
    assert.equal(await current.evaluate("document.querySelector('#home-stopwatch-note').textContent"), 'Running');
    await current.evaluate("document.querySelector('#home-stopwatch').click()");
    await current.wait("!document.querySelector('#stopwatch-view').hidden");
    assert.deepEqual(await laps(current), firstSessionLaps, 'Saved laps survive the restart');
    assert.equal(await current.evaluate("document.querySelector('#stopwatch-primary').dataset.action"), 'lap', 'Still running');
    const restoredAt = Date.now();
    const elapsed = parseReadout(await readout(current));
    // Time that passed while the browser was closed counts: the measurement is timestamp based.
    const expected = (restoredAt - savedAtQuit.startedAtMs) / 1000;
    assert.ok(Math.abs(elapsed - expected) < 1.5, `Running measurement continued across the restart (${elapsed}s, expected about ${expected}s)`);
    assert.ok(elapsed > 3, 'The time while the browser was closed is included');
    await delay(700);
    assert.ok(parseReadout(await readout(current)) > elapsed, 'The restored stopwatch keeps counting');
    await current.evaluate("document.querySelector('#stopwatch-primary').click()");
    await current.wait("document.querySelectorAll('#stopwatch-lap-list tr').length===3");
    await current.evaluate("document.querySelector('#stopwatch-stop').click()");
    await current.wait("document.querySelector('#stopwatch-primary').dataset.action==='start'");
    const frozen = await readout(current);
    const stoppedLaps = await laps(current);
    assert.equal(stoppedLaps.length, 3);
    await delay(1500);
    await current.quit();
    await delay(1500);

    // --- Session 3: the STOPPED measurement is frozen and keeps its laps. ----------------------------------------------------
    current = await launch();
    assert.equal(await current.evaluate("document.querySelector('#home-stopwatch-note').textContent"), 'Stopped');
    await current.evaluate("document.querySelector('#home-stopwatch').click()");
    await current.wait("!document.querySelector('#stopwatch-view').hidden");
    assert.equal(await readout(current), frozen, 'Stopped time is exactly what it was');
    assert.deepEqual(await laps(current), stoppedLaps);
    assert.deepEqual(await current.evaluate("(() => { const d = id => document.querySelector('#stopwatch-' + id); return [d('primary').dataset.action, d('stop').disabled, d('reset').disabled]; })()"), ['start', true, false]);
    await delay(1200);
    assert.equal(await readout(current), frozen, 'A stopped measurement does not advance after a restart either');
    await current.evaluate("document.querySelector('#stopwatch-reset').click()");
    await current.wait("document.querySelector('#stopwatch-time').textContent==='00:00.0'");
    await current.quit();
    console.log('PASS: Stopwatch survives full browser restarts on the same profile: running (laps, continued time) and stopped (frozen time, laps).');
} finally {
    await current?.quit().catch(() => {});
    server.close();
    await delay(300);
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
    // Idle DevTools keep-alive sockets would otherwise hold the process open after the browser is gone.
    setTimeout(() => process.exit(process.exitCode ?? 0), 100);
}
