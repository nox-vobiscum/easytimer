// Real packaged public downloads and file imports across two disposable browser
// profiles. Both profiles cache the same artifact before the HTTP server stops.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, extname } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { packageProduction, verifyArtifact } from '../tools/release/package.mjs';
import { parseEditorPortability, individualExportFilename } from '../src/js/editor-portability.mjs';
import { timeBudget } from '../src/js/timer.mjs';

const work = await mkdtemp(join(tmpdir(), 'easytimer-portability-'));
const artifact = await packageProduction(); await verifyArtifact(artifact.directory);
const server = createServer(async (req, res) => {
    try {
        const path = new URL(req.url, 'http://localhost').pathname;
        const relative = path === '/' ? 'index.html' : decodeURIComponent(path.slice(1));
        assert(artifact.inventory.files.some(file => file.path === 'src/' + relative));
        const body = await readFile(resolve(artifact.webRoot, relative));
        res.writeHead(200, { 'Content-Type': ({'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json'})[extname(relative)] || 'application/octet-stream' });
        res.end(body);
    } catch { res.writeHead(404); res.end(); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const key = 'easyTimerEditor.v1';
const source = await browser('source');
let destination;
try {
    destination = await browser('destination');
    const fixtures = await source.evaluate(`(async () => {
        const d=await import('/js/editor-domain.mjs'),s=await import('/js/editor-storage.mjs');
        const empty=()=>({schemaVersion:1,revision:0,templates:[],executions:[],activeRuntime:null});
        const template=d.validateTemplate({schemaVersion:2,kind:'template',id:'foreign-template',revision:7,plan:{
            name:'Z Retrospektive',category:'workshop',transitionMode:'automatic',preparedInformation:'Prepared **information**',
            phases:[{id:'opening',title:'Opening',durationSeconds:60,category:'presentation',notes:'Prepared notes',resources:[{label:'Board',url:'https://example.test/board'}]},
                {id:'discussion',title:'Discussion',durationSeconds:120,category:'discussion',notes:'Discuss',resources:[]},
                {id:'closing',title:'Closing',durationSeconds:60,category:'breakout',notes:'Reflect',resources:[]}]}});
        const bind=r=>{const e=r.executions[0].execution;return {executionId:e.id,expectedAggregateRevision:r.revision,expectedExecutionRevision:e.revision,
            expectedRuntimeRevision:e.runtimeRevision,expectedAttemptId:e.attempt?.id??null,expectedRunId:r.activeRuntime?.run.runId??e.attempt?.runtimeRunId??null};};
        const active=(id,started,mode='automatic')=>{
            const t=structuredClone(template);t.plan.transitionMode=mode;t.plan.name='Z '+id;
            let r={...empty(),templates:[t],executions:[{execution:d.createPlannedExecution(t,id),suspendedCheckpoint:null}]};
            r=s.activatePlannedExecutionInRecord(r,{...bind(r),runtimeRunId:'run-'+id,savedAt:1000});
            if(started) r=s.startReadyExecutionInRecord(r,{...bind(r),attemptId:'attempt-'+id,startedAt:1000});
            r.executions[0].execution.currentPlan.preparedInformation='Current configured information';
            r.executions[0].execution.workshopNotes={rundown:'Workshop notes',phases:[{phaseId:'opening',text:'Observed'}]};
            return s.validateEditorStoreRecord(r);
        };
        const planned={...empty(),templates:[template],executions:[{execution:d.createPlannedExecution(template,'planned'),suspendedCheckpoint:null}]};
        planned.executions[0].execution.currentPlan.name='Z Planned';
        let completed=active('completed',true);
        completed=s.completeExecutionInRecord(completed,{...bind(completed),expectedLifecycle:'active',completedAt:91000,
            workshopNotes:completed.executions[0].execution.workshopNotes});
        completed.executions[0].execution.reflection='Historical reflection';
        completed.executions[0].execution.currentPlan.phases.splice(1,1);
        let busy=active('destination-active',true);
        busy=s.applyStartedSessionActionInRecord(busy,{...bind(busy),actionType:'PAUSE',occurredAt:11000});
        const result={template:{...empty(),templates:[template]},planned,ready:active('ready',false),started:active('started',true),
            overtime:active('overtime',true,'manual'),between:active('between',true,'manual'),completed:s.validateEditorStoreRecord(completed),busy};
        result.between=s.applyStartedSessionActionInRecord(result.between,{...bind(result.between),actionType:'NEXT',occurredAt:21000});
        return result;
    })()`);
    // Both independent profiles have a complete precache; HTTP cache is disabled.
    await source.wait('Boolean(navigator.serviceWorker.controller)');
    await destination.wait('Boolean(navigator.serviceWorker.controller)');
    await Promise.all([source.cdp('Network.setCacheDisabled',{cacheDisabled:true}),destination.cdp('Network.setCacheDisabled',{cacheDisabled:true})]);
    await new Promise(done => server.close(done));
    const evidence=[];
    for (const variant of ['template','planned','ready','started','completed','overtime','between']) {
        const isTemplate=variant==='template';
        const now=variant==='ready'?11000:variant==='overtime'?66000:variant==='between'?22000:91000;
        await source.install(fixtures[variant],now);
        if (['ready','started','overtime','between'].includes(variant)) {
            await source.wait('document.body.dataset.mode==="session" && !document.querySelector("#primary").disabled');
            await source.click('#stop'); await source.wait('document.querySelector("#native-lifecycle-dialog").open');
            await source.pointer('#native-suspend');
            await source.wait(`JSON.parse(localStorage.getItem('${key}')).activeRuntime===null`);
        }
        await source.library();
        const sourceBefore=await source.record();
        const entity=isTemplate?sourceBefore.templates[0]:sourceBefore.executions[0].execution;
        const sourceEntry=sourceBefore.executions[0];
        const plan=isTemplate?entity.plan:entity.currentPlan;
        const selector=`#planner [data-native-record-id="${entity.id}"]`;
        if(!isTemplate) {
            await source.click('#planner [data-library-tab=events]');
            if(entity.lifecycle==='completed') await source.click('#planner [data-library-disclosure=completed]');
        }
        await source.pointer(selector+' .native-entry-overflow');
        await source.wait('Boolean(document.querySelector("#planner .native-entry-menu:popover-open"))');
        if(entity.lifecycle==='suspended') assert.equal(await source.evaluate(`document.querySelector('${selector} .native-menu-explanation').checkVisibility()`),true);
        await source.pointer(selector+' [data-library-action=export]');
        const filename=individualExportFilename(isTemplate?'template':'event',plan.name);
        const path=join(source.downloads,filename);
        let text;
        for(let i=0;i<100;i++){try{text=await readFile(path,'utf8');parseEditorPortability(text);break;}catch{await delay(50);}}
        assert.equal(typeof text,'string','browser completed actual individual download');
        const doc=parseEditorPortability(text);
        assert.deepEqual(isTemplate?doc.template:doc.entry,isTemplate?entity:sourceEntry);
        await source.wait(`document.activeElement.matches('${selector} .native-entry-overflow')`);
        assert.deepEqual(await source.record(),sourceBefore,'public export is read-only');
        if(process.env.EASYTIMER_EXPORT_DIR) { await mkdir(process.env.EASYTIMER_EXPORT_DIR,{recursive:true});await writeFile(join(process.env.EASYTIMER_EXPORT_DIR,filename),text); }
        // Destination has colliding identities/names and an unrelated active paused
        // Session. Each profile has its own localStorage and runtime lock domain.
        const dest=structuredClone(fixtures.busy);
        dest.templates=Array.from({length:27},(_,i)=>({...structuredClone(fixtures.template.templates[0]),id:i===0?'foreign-template':'dest-'+i,
            plan:{...structuredClone(fixtures.template.templates[0].plan),name:i===0?plan.name:'A '+i}}));
        const local=structuredClone(fixtures.planned.executions[0]);
        local.execution.id=entity.id;local.execution.currentPlan.name=plan.name;
        local.execution.currentPlan.preparedInformation='Unrelated local content';
        const archive=structuredClone(fixtures.completed.executions[0]);archive.execution.id='destination-archive';
        dest.executions.push(local,archive);
        await destination.install(dest,1000000); await destination.library();
        assert.notDeepEqual(await destination.record(),sourceBefore,'independent storage profiles');
        for(let repeat=1;repeat<=2;repeat++) {
            const before=await destination.record();
            const candidate=await destination.importFile(path,isTemplate?'events':'templates');
            const after=await destination.record();
            const imported=isTemplate?after.templates.at(-1):after.executions.at(-1).execution;
            const expected=structuredClone(isTemplate?entity:sourceEntry);
            if(isTemplate) Object.assign(expected,{id:imported.id,revision:1});
            else {
                Object.assign(expected.execution,{id:imported.id,revision:1,runtimeRevision:0});
                if(expected.suspendedCheckpoint) Object.assign(expected.suspendedCheckpoint,{executionId:imported.id,runtimeRevision:0});
            }
            (isTemplate?expected.plan:expected.execution.currentPlan).name=plan.name+' ('+repeat+')';
            assert.deepEqual(isTemplate?imported:after.executions.at(-1),expected,'all applicable history, resources, notes and checkpoint preserved');
            assert.notEqual(imported.id,entity.id);
            assert.equal(candidate,plan.name+' ('+repeat+')');
            assert.equal(after.revision,before.revision+1);
            assert.deepEqual(after.activeRuntime,before.activeRuntime);
            assert.deepEqual(after.templates.slice(0,before.templates.length),before.templates);
            assert.deepEqual(after.executions.slice(0,before.executions.length),before.executions);
            assert.equal(await destination.evaluate(`document.activeElement.closest('[data-native-record-id]')?.dataset.nativeRecordId`),imported.id);
            assert.equal(await destination.evaluate(`document.querySelector('#planner [aria-selected=true]').dataset.libraryTab`),isTemplate?'templates':'events');
            assert.equal(await destination.evaluate('document.body.classList.contains("planner-open")'),true);
            if(isTemplate) assert.match(await destination.evaluate(`document.querySelector('#planner [data-library-page-info]').textContent`),/Page 6 of 6/);
            if(!isTemplate) assert.equal(imported.lifecycle,entity.lifecycle);
            assert.deepEqual(await source.record(),sourceBefore,'imports never change source');
        }
        if(entity.lifecycle==='suspended') {
            // A separate fresh destination scenario removes the active-runtime
            // precondition without altering any imported/source records implicitly.
            const empty={schemaVersion:1,revision:0,templates:[],executions:[],activeRuntime:null};
            await destination.install(empty,1000000); await destination.library();
            await destination.importFile(path,'templates');
            const before=await destination.record(),copy=before.executions[0],id=copy.execution.id;
            const row=`#planner [data-native-record-id="${id}"] .native-entry-actions button`;
            for(const language of ['de','en']) {
                await destination.click(`[data-language=${language}]`);
                await destination.evaluate('window.portabilityNow=0');
                await destination.pointer(row);
                if(copy.execution.attempt) {
                    await destination.wait(`document.querySelector('#planner').textContent.includes('${language==='de'?'Gerätezeit':'device clock'}')`);
                    assert.deepEqual(await destination.record(),before,'incompatible clock preserves imported progress');
                } else {
                    // READY suspension has no historical checkpoint clock to reject.
                    await destination.wait('!document.body.classList.contains("planner-open")');
                    break;
                }
            }
            if(copy.execution.attempt) {
                await destination.evaluate('window.portabilityNow=1000000');
                await destination.pointer(row);
                await destination.wait('!document.body.classList.contains("planner-open") && document.body.dataset.mode==="session"');
            }
            let resumed=await destination.record();
            if(copy.suspendedCheckpoint) {
                assert.deepEqual(resumed.activeRuntime.clock,copy.suspendedCheckpoint.clock,'transfer/wait interval excluded');
                assert.deepEqual(resumed.activeRuntime.run,copy.suspendedCheckpoint.run);
                const continued=resumed.executions[0].execution;
                for(const field of ['attempt','currentPlan','workshopNotes','phaseOutcomes']) assert.deepEqual(continued[field],copy.execution[field],field);
                if(resumed.activeRuntime.clock.status!=='READY') {
                    await destination.evaluate('window.portabilityNow=1500000'); await destination.pointer('#primary');
                    await destination.wait(`['RUNNING','FINISHED'].includes(JSON.parse(localStorage.getItem('${key}')).activeRuntime.clock.status)`);
                    await destination.evaluate('window.portabilityNow=1505000'); await destination.pointer('#primary');
                    await destination.wait(`['PAUSED','OVERTIME_PAUSED','OVERTIME_STOPPED'].includes(JSON.parse(localStorage.getItem('${key}')).activeRuntime.clock.status)`);
                    resumed=await destination.record();
                    assert.equal(timeBudget(resumed.activeRuntime.clock).elapsedMs-timeBudget(copy.suspendedCheckpoint.clock).elapsedMs,5000);
                }
            } else {
                assert.equal(resumed.executions[0].execution.attempt,null);assert.equal(resumed.activeRuntime.clock.status,'READY');
            }
            assert.deepEqual(await source.record(),sourceBefore,'destination continuation remains independent');
        }
        evidence.push({variant,filename,kind:doc.kind,lifecycle:isTemplate?null:entity.lifecycle,sourceUnchanged:true,repeatedImports:2,
            activeDestinationPreserved:true,offline:true,continuation:entity.lifecycle==='suspended'});
        console.log('PASS: offline public Export → native file → independent-profile Import'+(entity.lifecycle==='suspended'?' → regular Resume':'')+'; '+variant);
    }
    await writeFile(join(work,'integrated-results.json'),JSON.stringify(evidence,null,2)+'\n');
    console.log('PASS: two isolated browser profiles, seven public native documents/five supported variants, repeated collisions, complete content/history/checkpoints, active destination/archive protection, actual downloads and native picker, regular suspended continuation and clock rejection; HTTP server stopped/cache disabled.');
    console.log('Evidence: '+work+'\nArtifact: '+artifact.directory);
} finally { await destination?.close(); await source.close(); server.close(); }

async function browser(label) {
    const profile=join(work,label);const downloads=join(profile,'downloads');await mkdir(downloads,{recursive:true});
    const process=spawn(globalThis.process.env.EASYTIMER_BROWSER || '/usr/bin/google-chrome',
        ['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-allow-origins=*','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore'});
    let launchError;process.on('error',e=>{launchError=e;});
    let port;
    for(let i=0;i<100;i++){if(launchError)throw launchError;try{port=Number((await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);break;}catch{await delay(100);}}
    assert(port,'browser debugging port');
    const targets=await(await fetch(`http://127.0.0.1:${port}/json`)).json();
    const socket=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
    await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
    let sequence=0;const pending=new Map(),errors=[];
    socket.onmessage=({data})=>{const m=JSON.parse(data),p=pending.get(m.id);
        if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails);
        if(p){clearTimeout(p.timer);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}};
    const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++sequence,timer=setTimeout(()=>reject(Error(method+' timeout')),15000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
    const evaluate=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});assert(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value;};
    const wait=async expression=>{for(let i=0;i<150;i++){if(await evaluate(expression))return;await delay(50);}assert.fail(label+' timeout '+expression);};
    const click=selector=>evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
    const pointer=async selector=>{await evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center'})`);await delay(40);
        const p=await evaluate(`(()=>{const b=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2};})()`);
        await cdp('Input.dispatchMouseEvent',{type:'mousePressed',...p,button:'left',clickCount:1});await cdp('Input.dispatchMouseEvent',{type:'mouseReleased',...p,button:'left',clickCount:1});};
    const record=()=>evaluate(`JSON.parse(localStorage.getItem('${key}'))`);
    await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');
    await cdp('Page.addScriptToEvaluateOnNewDocument',{source:'window.portabilityNow=1000000;Date.now=()=>window.portabilityNow;'});
    await cdp('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:downloads});
    await cdp('Page.navigate',{url:origin+'/'});await wait('document.body?.dataset.mode==="home" && Boolean(document.querySelector("#home-quick:enabled"))');
    const install=async(record,now)=>{
        const script=await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.clear();sessionStorage.clear();sessionStorage.setItem('easyTimerEventTab.v1','1');localStorage.setItem('easyTimerLanguage','en');localStorage.setItem('${key}',${JSON.stringify(JSON.stringify(record))});window.portabilityNow=${now};`});
        const old=await evaluate('performance.timeOrigin');await cdp('Page.reload');
        await wait(`performance.timeOrigin!==${old} && Boolean(document.querySelector('main:not([aria-busy]) #home-quick:enabled')) && Boolean(document.querySelector('#primary')?.title || document.body.dataset.mode==='home')`);
        await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});
    };
    const library=async()=>{if(await evaluate('document.querySelector("#preferences").hidden'))await click('#menu-toggle');await click('#open-planner');await wait('Boolean(document.querySelector("#planner [data-library-tab=templates]:enabled"))');};
    const importFile=async(path,tab)=>{
        await click(`#planner [data-library-tab=${tab}]`);
        await cdp('Page.setInterceptFileChooserDialog',{enabled:true});
        const next=await evaluate('Boolean(document.querySelector("#planner [data-import-next]"))');
        await pointer(next?'#planner [data-import-next]':`#planner [data-library-panel=${tab}] [data-import-entry]`);
        const dom=await cdp('DOM.getDocument'),input=await cdp('DOM.querySelector',{nodeId:dom.root.nodeId,selector:'#planner [data-native-import-file]'});
        await cdp('DOM.setFileInputFiles',{nodeId:input.nodeId,files:[path]});await wait('Boolean(document.querySelector("#planner [data-action=confirm-import]:enabled"))');
        const name=await evaluate('document.querySelector("#planner [data-import-preview] h3").textContent');
        const before=await record();await pointer('#planner [data-action=confirm-import]');
        await wait(`Boolean(document.querySelector('#planner [data-import-next]')) && JSON.parse(localStorage.getItem('${key}')).revision===${before.revision+1}`);
        await cdp('Page.setInterceptFileChooserDialog',{enabled:false});return name;
    };
    return {cdp,evaluate,wait,click,pointer,record,install,library,importFile,downloads,async close(){try{assert.deepEqual(errors,[]);await cdp('Browser.close');}finally{socket.close();process.kill();}}};
}
