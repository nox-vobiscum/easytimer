import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, extname } from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { packageProduction, verifyArtifact } from '../tools/release/package.mjs';
import { checkInformation, checkInformationContinuity, checkHeaderIntents } from './information-browser.mjs';

const homeReady = `document.body?.dataset.mode === 'home'
    && Boolean(document.querySelector('main:not([aria-busy]) #home-view:not([hidden]) #home-quick:enabled'))`;

const artifact = await packageProduction();
await verifyArtifact(artifact.directory);
for (const negativeControl of [false, true]) await checkOffline(negativeControl);
console.log(`Artifact: ${artifact.directory}`);

async function checkOffline(negativeControl) {
    const server = createServer(async (req, res) => {
        try {
            const url = new URL(req.url, 'http://localhost');
            const relative = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
            // Serve only the generated artifact, never the repository or tools.
            assert(artifact.inventory.files.some(file => file.path === 'src/' + relative));
            const path = resolve(artifact.webRoot, relative), body = await readFile(path);
            res.writeHead(200, { 'Content-Type': ({ '.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.webmanifest':'application/manifest+json', '.png':'image/png', '.ico':'image/x-icon', '.txt':'text/plain' })[extname(path)] });
            res.end(body);
        } catch { res.writeHead(404); res.end(); }
    });
    await new Promise(done => server.listen(0, '127.0.0.1', done));
    const origin = `http://127.0.0.1:${server.address().port}`;
    const profile = await mkdtemp(join(tmpdir(), 'easytimer-artifact-browser-'));
    const browser = spawn(process.env.EASYTIMER_BROWSER || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-allow-origins=*', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'],
        { windowsHide: true, stdio: 'ignore' });
    let socket, launchError; browser.on('error', error => { launchError = error; });
    try {
        let port;
        for (let n = 0; n < 100; n++) {
            if (launchError) throw launchError;
            try { port = Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); break; } catch { await delay(100); }
        }
        assert(port, 'Browser debugging port must be available');
        const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
        socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
        await new Promise((done, reject) => { socket.onopen = done; socket.onerror = reject; });
        let sequence = 0; const pending = new Map(), external = [], exceptions = [], dialogs = [];
        let acceptConfirmation = true;
        socket.onmessage = ({ data }) => {
            const message = JSON.parse(data);
            if (message.method === 'Network.requestWillBeSent' && !message.params.request.url.startsWith(origin + '/')) external.push(message.params.request.url);
            if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails.text);
            if (message.method === 'Page.javascriptDialogOpening') {
                dialogs.push(message.params.type);
                cdp('Page.handleJavaScriptDialog', { accept: message.params.type !== 'beforeunload' && acceptConfirmation });
            }
            const request = pending.get(message.id);
            if (request) { clearTimeout(request.timeout); pending.delete(message.id); message.error ? request.reject(Error(JSON.stringify(message.error))) : request.resolve(message.result); }
        };
        const cdp = (method, params = {}) => new Promise((resolve, reject) => {
            const id = ++sequence, timeout = setTimeout(() => reject(Error(`CDP timeout: ${method}`)), 10000);
            pending.set(id, { resolve, reject, timeout }); socket.send(JSON.stringify({ id, method, params }));
        });
        const evaluate = async expression => {
            const result = await cdp('Runtime.evaluate', { expression, returnByValue:true, awaitPromise:true, userGesture:true });
            assert(!result.exceptionDetails, JSON.stringify(result.exceptionDetails)); return result.result.value;
        };
        const wait = async expression => {
            for (let n = 0; n < 100; n++) { if (await evaluate(expression)) return; await delay(50); }
            assert.fail(`Timed out: ${expression}`);
        };
        const click = selector => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
        await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Network.enable');
        await cdp('Page.navigate', { url: origin + '/' });
        await wait(homeReady);
        await wait('Boolean(navigator.serviceWorker.controller)');
        await click('#home-quick');
        await wait('document.body.dataset.mode === "quick" && !document.getElementById("timer-view").hidden && document.getElementById("primary").dataset.action === "start"');
        assert.equal(await evaluate('document.getElementById("time").textContent'), '00:00');
        assert.deepEqual(await evaluate('Promise.all(["/tools/app-sync/account.mjs","/tools/sync-poc/index.html","/tests/browser-check.mjs","/docs/backlog.md"].map(url=>fetch(url).then(r=>r.status)))'), [404,404,404,404]);
        assert.equal(await evaluate('document.querySelectorAll("#account-toggle,#account-menu-entry,.development-sync").length'), 0);
        assert.equal(await evaluate('typeof globalThis.easyTimerDevelopment'), 'undefined');
        if (!negativeControl) {
            await click('#menu-toggle');
            await click('#open-home');
            await wait(homeReady);
            await checkInformation({ cdp, evaluate, wait, origin, screenshots:profile });
            await checkInformationContinuity({ cdp, evaluate, wait });
            await checkHeaderIntents({ cdp, evaluate, wait, setConfirmation: value => { acceptConfirmation = value; }, confirmations: () => dialogs.filter(type => type === 'confirm').length });
            await click('#menu-toggle');
            assert.equal(await evaluate('document.querySelectorAll(".menu-information a").length'), 4);
            await click('#open-planner');
            await wait('Boolean(document.querySelector("#planner #data-backup button")?.getClientRects().length)');
            assert.equal(await evaluate(`[...document.querySelectorAll('#planner #data-backup button')]
                .some(button => button.textContent === 'Export all local data' && !button.disabled && button.getClientRects().length > 0)`),
            true, 'The native Editor offers a usable full-data export');
            assert.match(await evaluate('document.querySelector("#data-backup").textContent'), /Full backup restore is not yet supported/);
            await evaluate('Array.from(document.querySelectorAll("#planner button")).find(b=>b.textContent==="New Event Template").click()');
            await evaluate('const name=document.querySelector("#planner [data-field=name]");name.value="Unsaved information test";name.dispatchEvent(new Event("input",{bubbles:true}))');
            // A real pointer gesture activates native beforeunload protection.
            await click('#menu-toggle');
            const point = await evaluate('(()=>{const r=document.querySelector("[data-information=about]").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()');
            await cdp('Input.dispatchMouseEvent', { type:'mousePressed', button:'left', clickCount:1, ...point });
            await cdp('Input.dispatchMouseEvent', { type:'mouseReleased', button:'left', clickCount:1, ...point });
            await wait('document.querySelector("#planner [data-field=name]")?.value === "Unsaved information test"');
            await delay(200);
            assert(dialogs.includes('beforeunload'), 'Native draft warning is preserved for information links');
            assert.equal(await evaluate('location.pathname'), '/');
            await click('#menu-toggle');
            await click('#planner [data-native-discard]');
            await click('.planner-back');
        }
        const urls = await evaluate('(async()=>{const cache=await caches.open("easytimer-shell-v' + artifact.inventory.pwaVersion + '");return (await cache.keys()).map(r=>new URL(r.url).pathname+new URL(r.url).search)})()');
        for (const file of artifact.inventory.files.filter(file => file.path !== 'src/service-worker.js')) assert(urls.some(url => url.split('?')[0] === '/' + file.path.slice(4)), `Precached file: ${file.path}`);
        if (negativeControl) {
            await evaluate('(async()=>{const cache=await caches.open("easytimer-shell-v' + artifact.inventory.pwaVersion + '");await cache.delete("./js/templates.mjs?v=37")})()');
        }
        await cdp('Network.clearBrowserCache'); await cdp('Network.setCacheDisabled', { cacheDisabled:true });
        await new Promise(done => server.close(done));
        await assert.rejects(fetch(origin + '/'), 'The actual server must be unreachable');
        // Do not rely on CDP offline emulation: a worker can still have network access.
        const before = await evaluate('performance.timeOrigin'); await cdp('Page.reload');
        await wait(`performance.timeOrigin!==${before}&&Boolean(document.getElementById('time'))`);
        if (negativeControl) {
            await delay(1000);
            assert.equal(await evaluate('Boolean(document.getElementById("primary").title)'), false);
            assert.equal(await evaluate('document.getElementById("time").textContent'), '');
            console.log('PASS: negative control with a missing templates cache entry fails actual offline initialization.');
        } else {
            await wait('Boolean(document.getElementById("primary")?.title)');
            await click('[data-language="en"]');
            await click('[data-preset="60000"]');
            await click('#primary'); await wait('document.getElementById("status").textContent==="Running"');
            await click('#primary'); assert.equal(await evaluate('document.getElementById("status").textContent'), 'Paused');
            await click('#stop'); await click('#menu-toggle'); await click('#open-planner');
            await wait('Boolean(document.querySelector("#planner [role=tablist]")) && document.querySelector("#planner [data-library-tab=templates]")?.disabled === false');
            await evaluate('Array.from(document.querySelectorAll("#planner button")).find(b=>b.textContent==="New Event Template").click()');
            await evaluate('Array.from(document.querySelectorAll("#planner button")).find(b=>b.textContent==="Add phase").click()');
            for (const [selector, value] of [['#planner [data-field=name]','Offline artifact'],['#planner [data-field=title]','Opening'],['#planner [data-field=duration]','1']]) {
                await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('input',{bubbles:true}))})()`);
            }
            await evaluate('document.querySelector("#planner form").requestSubmit()');
            await wait('(document.querySelector("#planner").querySelector("[data-native-draft-status]")?.textContent === "Saved")');
            const library = await evaluate('JSON.parse(localStorage.getItem("easyTimerEditor.v1"))');
            assert.equal(library.templates[0].plan.name, 'Offline artifact');
            assert.equal(await evaluate('document.querySelector("#planner [data-native-save]").disabled'), true);
            await click('#planner [data-native-save-back]');
            await wait('Boolean(document.querySelector("#planner [role=tablist]")) && document.querySelector("#planner [data-library-tab=templates]")?.disabled === false');
            // Real packaged app, native files on disk and no reachable HTTP server.
            // Exercise the new transitive import modules from precache, not a fixture service.
            const documents = await evaluate(`(async () => {
                const domain = await import('/js/editor-domain.mjs');
                const store = await import('/js/editor-storage.mjs');
                const portability = await import('/js/editor-portability.mjs');
                const template = JSON.parse(localStorage.getItem('easyTimerEditor.v1')).templates[0];
                const documents = [portability.serializeEditorTemplate(template)];
                for (const variant of ['planned','ready','started','completed']) {
                    const executionId = 'offline-source-' + variant;
                    let record = {schemaVersion:1, revision:0, templates:[], executions:[{
                        execution:domain.createPlannedExecution(template,executionId), suspendedCheckpoint:null}],activeRuntime:null};
                    const binding = () => { const e=record.executions[0].execution; return {executionId,
                        expectedAggregateRevision:record.revision, expectedExecutionRevision:e.revision,
                        expectedRuntimeRevision:e.runtimeRevision, expectedAttemptId:e.attempt?.id ?? null,
                        expectedRunId:e.attempt?.runtimeRunId ?? record.activeRuntime?.run.runId ?? null}; };
                    if (variant !== 'planned') {
                        record = store.activatePlannedExecutionInRecord(record,{...binding(),runtimeRunId:'offline-run',savedAt:1000});
                        if (variant !== 'ready') record = store.startReadyExecutionInRecord(record,{...binding(),attemptId:'offline-attempt',startedAt:1000});
                        record = variant === 'completed'
                            ? store.completeExecutionInRecord(record,{...binding(),expectedLifecycle:'active',completedAt:11000,workshopNotes:{rundown:'Offline history',phases:[]}})
                            : store.suspendActiveExecutionInRecord(record,{...binding(),suspendedAt:11000,workshopNotes:{rundown:'Offline notes',phases:[]}});
                    }
                    documents.push(portability.serializeEditorExecution(record.executions[0]));
                }
                return documents;
            })()`);
            await cdp('Page.setInterceptFileChooserDialog', {enabled:true});
            for (const [index, document] of documents.entries()) {
                const filename = join(profile, 'native-import.json');
                await writeFile(filename, document);
                await click(await evaluate('Boolean(document.querySelector("#planner [data-import-next]"))') ? '#planner [data-import-next]' : '#planner [data-library-panel=templates] [data-import-entry]');
                const {root} = await cdp('DOM.getDocument');
                const {nodeId} = await cdp('DOM.querySelector',{nodeId:root.nodeId,selector:'#planner [data-native-import-file]'});
                await cdp('DOM.setFileInputFiles',{nodeId,files:[filename]});
                await wait('Boolean(document.querySelector("#planner [data-import-preview]"))');
                const beforeImport = JSON.parse(await evaluate('localStorage.getItem("easyTimerEditor.v1")'));
                await click('#planner [data-action=confirm-import]');
                await wait('Boolean(document.querySelector("#planner [data-import-next]"))');
                const afterImport = JSON.parse(await evaluate('localStorage.getItem("easyTimerEditor.v1")'));
                assert.equal(afterImport.revision,beforeImport.revision+1);
                assert.deepEqual(afterImport.templates.slice(0,beforeImport.templates.length),beforeImport.templates);
                assert.deepEqual(afterImport.executions.slice(0,beforeImport.executions.length),beforeImport.executions);
                assert.equal(afterImport.activeRuntime,null,'Import never activates a Timer');
                assert.equal(await evaluate('document.body.classList.contains("planner-open")'),true);
                if (index === 3) {
                    // Real regular Resume/Completion reject a destination clock behind
                    // the imported checkpoint; presentation is localized, data untouched.
                    const id = afterImport.executions.at(-1).execution.id;
                    await evaluate('window.offlineClockOriginal=Date.now; Date.now=()=>10000');
                    try {
                        for (const language of ['de','en']) {
                            await click('[data-language="'+language+'"]');
                            const row = '#planner [data-native-record-id="'+id+'"]';
                            await click(row+' .native-entry-actions button');
                            await wait('document.querySelector("#planner").textContent.includes('+JSON.stringify(language==='de'?'Gerätezeit':'device clock')+')');
                            assert.deepEqual(JSON.parse(await evaluate('localStorage.getItem("easyTimerEditor.v1")')),afterImport);
                            await click(row+' .native-entry-actions button:nth-child(2)');
                            await click('#planner [data-native-lifecycle-dialog] .confirm-stop');
                            await wait('!document.querySelector("#planner [data-native-lifecycle-dialog]") && document.querySelector("#planner").textContent.includes('+JSON.stringify(language==='de'?'Gerätezeit':'device clock')+')');
                            assert.deepEqual(JSON.parse(await evaluate('localStorage.getItem("easyTimerEditor.v1")')),afterImport);
                        }
                    } finally { await evaluate('Date.now=window.offlineClockOriginal; delete window.offlineClockOriginal'); }
                    await click('[data-language="en"]');
                    // Clock feedback replaces success feedback; use the regular entry.
                    await click('#planner [data-library-tab=templates]');
                }
            }
            await cdp('Page.setInterceptFileChooserDialog', {enabled:false});
            console.log('PASS: actual offline public Import of all five variants through native on-disk files, exact additive persistence, identity navigation and no activation; real clock-guard Resume/Completion feedback DE/EN preserves imported progress.');
            await click('#planner [data-library-tab=templates]');
            await evaluate('document.querySelector(".rundown-launch").click()');
            await wait('document.body.dataset.mode === "session"');
            assert.equal(await evaluate('document.body.dataset.mode'), 'session');
            assert.equal(await evaluate('document.getElementById("status").textContent'), 'Ready');
            const storedSession = 'JSON.parse(localStorage.getItem("easyTimerEditor.v1"))';
            const sessionIdentity = ({ activeRuntime, executions }) => [
                activeRuntime.run.runId, activeRuntime.executionId,
                executions.find(entry => entry.execution.id === activeRuntime.executionId).execution.attempt.id,
                activeRuntime.run.currentIndex,
            ];
            await click('#primary');
            await wait(`${storedSession}.activeRuntime.clock.status === "RUNNING" &&
                document.getElementById("status").textContent === "Running" &&
                Boolean(document.querySelector("#primary:enabled")?.getClientRects().length)`);
            const running = await evaluate(storedSession);
            assert.ok(Number.isFinite(running.activeRuntime.clock.deadlineMs), 'RUNNING persists a deadline');
            await click('#primary');
            await wait(`${storedSession}.activeRuntime.clock.status === "PAUSED" &&
                document.getElementById("status").textContent === "Paused"`);
            const run = await evaluate(storedSession);
            assert.equal(run.activeRuntime.clock.status, 'PAUSED');
            assert.deepEqual(sessionIdentity(run), sessionIdentity(running), 'Pause preserves Session identity and phase progress');
            assert.equal(run.activeRuntime.clock.deadlineMs, null, 'Pause clears the running deadline');
            assert.ok(run.activeRuntime.clock.remainingMs > 0 &&
                run.activeRuntime.clock.remainingMs <= running.activeRuntime.clock.remainingMs);
            await click('#menu-toggle'); await click('#open-planner');
            await wait('Boolean(document.querySelector("#planner [data-library-tab=templates]:enabled"))');
            await cdp('Page.setInterceptFileChooserDialog',{enabled:true});
            await click('#planner [data-library-panel=templates] [data-import-entry]');
            const importDom = await cdp('DOM.getDocument');
            const importInput = await cdp('DOM.querySelector',{nodeId:importDom.root.nodeId,selector:'#planner [data-native-import-file]'});
            await writeFile(join(profile,'native-import.json'),documents[1]);
            await cdp('DOM.setFileInputFiles',{nodeId:importInput.nodeId,files:[join(profile,'native-import.json')]});
            await wait('Boolean(document.querySelector("#planner [data-import-preview]"))');
            await click('#planner [data-action=confirm-import]');
            await wait('Boolean(document.querySelector("#planner [data-import-next]"))');
            assert.deepEqual((await evaluate(storedSession)).activeRuntime,run.activeRuntime,'Public offline import preserves the installed active Session and paused clock exactly');
            await click('#planner [data-library-tab=events]');
            await click('#planner [data-native-record-id="'+run.activeRuntime.executionId+'"] .native-entry-actions button');
            await wait('!document.body.classList.contains("planner-open") && document.body.dataset.mode === "session"');
            await cdp('Page.setInterceptFileChooserDialog',{enabled:false});
            console.log('PASS: offline public import while a destination Session owns the runtime preserves its exact identity, phase progress and paused clock; regular Return to Timer remains usable.');
            const pausedOrigin = await evaluate('performance.timeOrigin');
            await cdp('Page.reload'); await wait(`performance.timeOrigin!==${pausedOrigin} && document.body?.dataset.mode==="session" && document.getElementById("status")?.textContent==="Paused"`);
            assert.equal(await evaluate('document.body.dataset.mode'), 'session');
            assert.equal(await evaluate('JSON.parse(localStorage.getItem("easyTimerEditor.v1")).templates[0].id'), library.templates[0].id);
            assert.equal(await evaluate('JSON.parse(localStorage.getItem("easyTimerEditor.v1")).activeRuntime.run.runId'), run.activeRuntime.run.runId);
            const reloaded = await evaluate(storedSession);
            assert.deepEqual(sessionIdentity(reloaded), sessionIdentity(run), 'Reload preserves paused Session identity and phase progress');
            assert.deepEqual(reloaded.activeRuntime.clock, run.activeRuntime.clock, 'Reload preserves the paused clock');
            await checkInformation({ cdp, evaluate, wait, origin, screenshots:profile, offline:true });
            assert.deepEqual(exceptions, []);
            console.log('PASS: packaged production cold-starts with server stopped and HTTP cache disabled; Quick, Editor save, Session READY/pause and reload recovery work offline.');
            console.log(`Information screenshots: ${profile}`);
        }
        assert.deepEqual(external, [], 'No external SDK, API or profile-image request');
        await cdp('Browser.close');
    } finally {
        socket?.close(); browser.kill(); server.close();
    }
}
