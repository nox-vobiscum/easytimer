import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseEditorPortability } from '../src/js/editor-portability.mjs';

export async function checkLibraryContextMenus({ evaluate, cdp, waitForBrowserState }) {
    const state = expression => evaluate(`(() => { const f=libraryFixture, root=f.root; return ${expression}; })()`);
    const wait = expression => waitForBrowserState(`(() => { const root=libraryFixture.root; return ${expression}; })()`, 'Context menu did not settle');
    const click = selector => state(`root.querySelector(${JSON.stringify(selector)}).click()`);
    const frames = () => state('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
    const press = async (key, code, virtualKey) => {
        await cdp('Input.dispatchKeyEvent', { type:'keyDown',key,code,windowsVirtualKeyCode:virtualKey,...(key==='Enter'?{text:'\r'}:{}) });
        await cdp('Input.dispatchKeyEvent', { type:'keyUp',key,code,windowsVirtualKeyCode:virtualKey });
    };
    const pointer = async selector => {
        await state(`root.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center'})`); await frames();
        const point = await state(`(() => {const b=root.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2};})()`);
        await cdp('Input.dispatchMouseEvent', { type:'mouseMoved',...point });
        await cdp('Input.dispatchMouseEvent', { type:'mousePressed',...point,button:'left',clickCount:1 });
        await cdp('Input.dispatchMouseEvent', { type:'mouseReleased',...point,button:'left',clickCount:1 });
    };
    await state('(async()=>{await f.reset(f.cardSeed);f.contextRaw=f.raw;f.contextWrites=f.writes;})()');
    const matrix = [
        ['card-0','templates',['Start Event','Plan Event'],true,['Export (JSON)','Delete']],
        ['card-1','templates',['Edit','Plan Event'],false,['Export (JSON)','Delete']],
        ['card-2','templates',['Edit','Plan Event'],false,['Export (JSON)','Delete']],
        ['planned-old','events',['Start Event','Edit'],false,['Export (JSON)']],
        ['planned-new','events',['Edit'],false,['Export (JSON)']],
        ['planned-zero','events',['Edit'],false,['Export (JSON)']],
        ['active','events',['Back to Timer'],false,[]],
        ['suspended-old','events',['Resume in Timer'],false,['Export (JSON)','Keep Rundown and reset progress','Discard Event']],
        ['suspended-new','events',['Resume in Timer','Complete Event'],false,['Export (JSON)','Keep Rundown and reset progress','Discard Event']],
        ['completed-new','events',['View archive'],false,['Export (JSON)']],
    ];
    await click('[data-library-tab=events]'); await click('[data-library-disclosure=completed]');
    for (const [id,tab,direct,pencil,extra] of matrix) {
        await click(`[data-library-tab=${tab}]`);
        assert.deepEqual(await state(`(() => {const c=root.querySelector('[data-native-record-id=${id}]');return [
            [...c.querySelector('.native-entry-actions').children].map(n=>n.textContent),Boolean(c.querySelector('.native-entry-edit')),
            [...c.querySelectorAll('.native-entry-menu button')].map(n=>n.textContent),c.querySelector('.native-entry-overflow').disabled];})()`),
            [direct,pencil,extra,false], id+' exact matrix and always usable overflow');
        const selector=`[data-native-record-id=${id}] .native-entry-overflow`;
        assert.equal(await state(`root.querySelector('[data-native-record-id=${id}] .native-entry-menu').checkVisibility()`),false,'closed menu stays hidden despite shared category styles');
        await pointer(selector); await frames();
        assert.equal(await state(`root.querySelector('${selector}').getAttribute('aria-expanded')`),'true');
        if (!extra.length) assert.deepEqual(await state(`(() => {const p=root.querySelector('.native-entry-menu:popover-open');return [p.textContent,p.querySelectorAll('button').length,document.activeElement===p];})()`),
            ['No additional actions currently available.',0,true], 'empty menu is informative and keyboard reachable');
        else assert.equal(await state(`document.activeElement===root.querySelector('.native-entry-menu:popover-open button')`),true,'menu focuses first option');
        await press('Escape','Escape',27);
        assert.equal(await state(`document.activeElement.matches('${selector}') && !root.querySelector(':popover-open')`),true);
    }
    // Native repeated pointer activation, outside dismissal, arrows/Home/End, Tab exit and mutual exclusion with Info.
    await click('[data-library-tab=templates]');
    const trigger='[data-native-record-id=card-0] .native-entry-overflow';
    await pointer(trigger);await frames();await pointer(trigger);await wait(`!root.querySelector(':popover-open')`);
    await state(`root.querySelector('${trigger}').focus()`);await press('ArrowUp','ArrowUp',38);await frames();
    assert.equal(await state('document.activeElement.dataset.libraryAction'),'delete');
    await press('Home','Home',36);assert.equal(await state('document.activeElement.dataset.libraryAction'),'export');
    await press('ArrowUp','ArrowUp',38);assert.equal(await state('document.activeElement.dataset.libraryAction'),'delete');
    await press('End','End',35);assert.equal(await state('document.activeElement.dataset.libraryAction'),'delete');
    await press('Tab','Tab',9);assert.equal(await state(`!root.querySelector(':popover-open')`),true);
    await pointer(trigger);await frames();await click('[data-native-record-id=card-0] .native-entry-info');await frames();
    assert.equal(await state(`root.querySelectorAll(':popover-open').length===1 && Boolean(root.querySelector('.native-entry-info[aria-expanded=true]'))`),true);
    await pointer(trigger);await frames();assert.equal(await state(`!root.querySelector('.native-entry-info[aria-expanded=true]')`),true);
    await cdp('Input.dispatchMouseEvent',{type:'mousePressed',x:2,y:2,button:'left',clickCount:1});
    await cdp('Input.dispatchMouseEvent',{type:'mouseReleased',x:2,y:2,button:'left',clickCount:1});
    await wait(`!root.querySelector(':popover-open')`);
    // Destructive requests retain safe initial focus, Escape/cancel and the visible overflow invoker.
    await pointer(trigger);await frames();await pointer('[data-native-record-id=card-0] [data-library-action=delete]');
    assert.equal(await state('document.activeElement.textContent'),'Keep Event Template');
    await press('Escape','Escape',27);assert.equal(await state(`document.activeElement.matches('${trigger}')`),true);
    await click('[data-library-tab=events]');
    for (const key of ['retain','discard']) {
        const selector='[data-native-record-id=suspended-new] .native-entry-overflow';
        await pointer(selector);await frames();await pointer(`[data-native-record-id=suspended-new] [data-library-action=${key}]`);
        assert.equal(await state('document.activeElement.dataset.action'),'keep');
        await press('Escape','Escape',27);assert.equal(await state(`document.activeElement.matches('${selector}')`),true);
    }
    // Existing strict serializer round-trips the complete archive and issues one download without an authoritative write.
    const downloadCount=await state('f.downloads.length');
    await pointer('[data-native-record-id=completed-new] .native-entry-overflow');await frames();
    await pointer('[data-native-record-id=completed-new] [data-library-action=export]');
    await wait('libraryFixture.downloads.length > '+downloadCount);
    const file=await state('f.downloads.at(-1)');
    assert.equal(await state('f.downloads.length'),downloadCount+1);
    assert.equal(file.name,await state(`import('/js/editor-portability.mjs').then(m=>m.individualExportFilename('event',f.cardSeed.executions.find(e=>e.execution.id==='completed-new').execution.currentPlan.name))`));
    assert.deepEqual(parseEditorPortability(file.text).entry,await state(`f.cardSeed.executions.find(e=>e.execution.id==='completed-new')`));
    // A Card may be stale: download only the current validated record, or fail closed.
    await click('[data-library-tab=templates]');
    const downloadsBeforeFresh=await state('f.downloads.length');
    await state(`(() => {const r=JSON.parse(f.raw);r.revision++;r.templates[0].revision++;r.templates[0].plan.name='Current source name';f.raw=JSON.stringify(r);})()`);
    const currentRaw=await state('f.raw');
    await pointer('[data-native-record-id=card-0] .native-entry-overflow');await frames();
    await pointer('[data-native-record-id=card-0] [data-library-action=export]');
    await wait('libraryFixture.downloads.length === '+(downloadsBeforeFresh+1));
    assert.equal(parseEditorPortability((await state('f.downloads.at(-1)')).text).template.plan.name,'Current source name');
    assert.equal(await state('f.downloads.at(-1).name'),'easytimer-template-current-source-name.json');
    assert.equal(await state('f.raw'),currentRaw);
    for (const fault of ['removed','active','read']) {
        await state('f.reset(f.cardSeed)');await click('[data-library-tab=events]');
        await pointer('[data-native-record-id=suspended-new] .native-entry-overflow');await frames();
        const count=await state('f.downloads.length');
        await state(`(async () => {
            if ('${fault}'==='read') {f.failStoreRead=true;return;}
            let r=JSON.parse(f.raw);
            if ('${fault}'==='removed') r.executions=r.executions.filter(e=>e.execution.id!=='suspended-new');
            else {
                r.executions=r.executions.filter(e=>e.execution.lifecycle!=='active');r.activeRuntime=null;
                const s=await import('/js/editor-storage.mjs'),e=r.executions.find(e=>e.execution.id==='suspended-new').execution;
                r=s.resumeSuspendedExecutionInRecord(r,{executionId:e.id,expectedAggregateRevision:r.revision,expectedExecutionRevision:e.revision,
                    expectedRuntimeRevision:e.runtimeRevision,expectedAttemptId:e.attempt.id,expectedRunId:e.attempt.runtimeRunId,resumedAt:1796285800000});
            }
            f.raw=JSON.stringify(r);
        })()`);
        const raw=await state('f.raw');
        await pointer('[data-native-record-id=suspended-new] [data-library-action=export]');
        await wait(`Boolean(root.querySelector('.planner-feedback')) && !root.querySelector('[data-native-record-id=suspended-new] .native-entry-overflow').disabled`);
        assert.equal(await state('f.downloads.length'),count,'ineligible/missing/unreadable source does not download');
        assert.equal(await state('f.raw'),raw);
        await state('f.failStoreRead=false');
    }
    await state('f.reset(f.cardSeed)');
    await click('[data-library-tab=events]');await click('[data-library-disclosure=completed]');
    // The shared controller also keeps an actual open menu within a pinched visual viewport.
    await click('[data-library-tab=templates]');
    await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:740,mobile:true,deviceScaleFactor:1});
    await pointer(trigger);await frames();
    await cdp('Emulation.setPageScaleFactor',{pageScaleFactor:1.75});
    const zoomBounds=`(() => {const b=root.querySelector('.native-entry-menu:popover-open').getBoundingClientRect(),v=visualViewport;
        return v.scale>1.7 && b.left>=v.offsetLeft+7 && b.right<=v.offsetLeft+v.width-7 && b.top>=v.offsetTop+7 && b.bottom<=v.offsetTop+v.height-7;})()`;
    await wait(zoomBounds);await state('scrollBy(0,80)');await wait(zoomBounds);
    await press('Escape','Escape',27);await cdp('Emulation.setPageScaleFactor',{pageScaleFactor:1});
    const metrics=[];
    for (const language of ['de','en']) {
        await state(`f.workspace.setLanguage('${language}')`);
        // Reopen the existing collapsed Completed disclosure after language changes without changing semantics.
        for (const theme of ['light','dark']) {
            await evaluate(`document.querySelector('#preferences [data-theme=${theme}]').click()`);
            for (const width of [1440,1024,390,320]) {
                await cdp('Emulation.setDeviceMetricsOverride',{width,height:width<500?740:900,mobile:false,deviceScaleFactor:1});
                for (const [id,tab] of matrix) {
                    await click(`[data-library-tab=${tab}]`);
                    const selector=`[data-native-record-id=${id}] .native-entry-overflow`;
                    assert.equal(await state(`getComputedStyle(root.querySelector('[data-native-record-id=${id}] .native-entry-summary > span:nth-child(2)'), '::before').content`),'"·"','duration/phase divider, including zero phases');
                    if(width===1440) assert.equal(await state(`(() => {const c=root.querySelector('[data-native-record-id=${id}]');
                        const controls=[...c.querySelectorAll('.native-entry-info,.native-entry-edit,.native-entry-overflow')];
                        return controls.every(n=>Math.abs(n.getBoundingClientRect().top-controls[0].getBoundingClientRect().top)<1);})()`),true,'wide management controls share the header row');
                    await pointer(selector);await frames();
                    const bounds=await state(`(() => {const p=root.querySelector('.native-entry-menu:popover-open'),b=p.getBoundingClientRect(),v=visualViewport;
                        return {inside:b.left>=v.offsetLeft+7&&b.right<=v.offsetLeft+v.width-7&&b.top>=v.offsetTop+7&&b.bottom<=v.offsetTop+v.height-7,
                            targets:[...p.querySelectorAll('button')].every(n=>{const b=n.getBoundingClientRect();return b.width>=44&&b.height>=44&&n.scrollWidth<=n.clientWidth;}),
                            overflow:document.documentElement.scrollWidth>innerWidth};})()`);
                    assert.deepEqual(bounds,{inside:true,targets:true,overflow:false},`${language}/${theme}/${width}/${id}`);
                    if (id.startsWith('suspended-')) {
                        const description=await state(`(() => {const p=root.querySelector('.native-entry-menu:popover-open'),d=p.querySelector('.native-menu-explanation'),b=d.getBoundingClientRect(),menu=p.getBoundingClientRect();return {text:d.textContent,visible:d.checkVisibility()&&b.top>=menu.top&&b.bottom<=menu.bottom,wrap:d.scrollWidth<=d.clientWidth,linked:p.querySelector('[data-library-action=export]').getAttribute('aria-describedby')===d.id};})()`);
                        assert.equal(description.visible,true,'explanation readable before Export'); assert.equal(description.wrap,true); assert.equal(description.linked,true);
                        assert.equal(description.text,language==='de'?'Du kannst das Event auf einem anderen Gerät fortsetzen, jedoch nicht gleichzeitig auf mehreren Geräten synchronisiert durchführen. Änderungen auf dem anderen Gerät haben keinen Einfluss auf das ursprüngliche Event.':'You can continue the Event on another device, but this does not synchronize simultaneous use across devices. Changes on the other device do not affect the original Event.');
                        assert.equal(await state(`root.querySelector('.native-entry-menu:popover-open [data-library-action=export]').textContent`),language==='de'?'Exportieren (JSON)':'Export (JSON)');
                    }
                    if (id==='active') assert.equal(await state(`root.querySelector('.native-entry-menu:popover-open').textContent`),language==='de'?'Aktuell sind keine weiteren Aktionen verfügbar.':'No additional actions currently available.');
                    metrics.push({language,theme,width,id,...bounds});
                    if(process.env.EASYTIMER_SCREENSHOT_DIR && [1440,320].includes(width)) {
                        const shot=await cdp('Page.captureScreenshot',{format:'png'});
                        await writeFile(join(process.env.EASYTIMER_SCREENSHOT_DIR,`context-${id}-${language}-${theme}-${width}.png`),Buffer.from(shot.data,'base64'));
                    }
                    await press('Escape','Escape',27);
                }
            }
        }
    }
    assert.equal(await state('f.raw'),await state('f.contextRaw'));
    assert.equal(await state('f.writes'),await state('f.contextWrites'));
    if(process.env.EASYTIMER_SCREENSHOT_DIR) {
        await writeFile(join(process.env.EASYTIMER_SCREENSHOT_DIR,'context-metrics.json'),JSON.stringify(metrics,null,2)+'\n');
        await writeFile(join(process.env.EASYTIMER_SCREENSHOT_DIR,'context-fixture.json'),JSON.stringify(await state('f.cardSeed'))+'\n');
    }
    console.log('PASS: exact lifecycle matrix with Slice 4 suspended exports, direct pencil/no duplicates, always-visible overflow and localized informative empty menu; native pointer/repeat/outside, arrow/Home/End/Tab/Escape, mutual exclusion and visible confirmation focus return; completed JSON exact round-trip with one download and no Store writes; DE/EN Light/Dark 320/390/1024/1440 viewport/target checks.');
}
