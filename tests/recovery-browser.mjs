import assert from 'node:assert/strict';
import { configureQuickTimebox } from './quick-timebox.mjs';
import { setTimeout as delay } from 'node:timers/promises';

// Runs only inside the harness's disposable browser profile, never owner storage.
export async function checkRecovery({ evaluate, click, text, cdp, configure }) {
    let bootScript;
    const ready = async expression => {
        for (let i = 0; i < 100; i++) {
            if (await evaluate(expression)) return;
            await delay(50);
        }
        assert.fail('Recovery browser did not reach expected state: ' + expression);
    };
    const reload = async (now, holdRecovery = false, view = 'timer') => {
        if (bootScript) await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: bootScript });
        const gate = holdRecovery ? `const originalRequest=navigator.locks.request.bind(navigator.locks);let release;const gate=new Promise(done=>release=done);navigator.locks.request=(...args)=>gate.then(()=>originalRequest(...args));globalThis.releaseRecoveryTest=release;` : '';
        bootScript = (await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `Date.now=()=>${now};${gate}` })).identifier;
        const origin = await evaluate('performance.timeOrigin');
        await cdp('Page.reload');
        if (holdRecovery) {
            await ready(`performance.timeOrigin!==${origin}&&Boolean(document.querySelector('#time'))&&Boolean(window.releaseRecoveryTest)`);
            assert.equal(await text('#time'), '', 'No incorrect default value is present before recovery resolves');
            assert.equal(await evaluate(`getComputedStyle(document.querySelector('#timer-view')).visibility==='hidden'&&document.querySelector('main').getAttribute('aria-busy')==='true'`), true);
            await evaluate('window.releaseRecoveryTest()');
        }
        await ready(`performance.timeOrigin!==${origin}&&Boolean(${view === 'home' ? `document.querySelector('main:not([aria-busy]) #home-view:not([hidden])')` : `document.querySelector('#primary')?.title`})`);
    };
    const now = await evaluate('Date.now()');
    try {
        await click('[data-language="en"]');
        await configure(0, 1, 0); await click('#primary');
        await click('[data-adjustment="30000"]');
        const deadline = await evaluate(`JSON.parse(localStorage.getItem('easyTimerRuntime.v1.'+sessionStorage.getItem('easyTimerRuntimeContext.v1'))).clock.deadlineMs`);
        await reload(deadline - 80000, true);
        assert.equal(await text('#time'), '01:20'); assert.equal(await text('#status'), 'Running');
        assert.equal(await evaluate(`document.querySelector('#runtime-recovery').hidden`), true);
        await click('#primary');
        await reload(deadline + 3600000);
        assert.equal(await text('#time'), '01:20'); assert.equal(await text('#status'), 'Paused');
        await click('#primary');
        await reload(deadline + 3680000);
        assert.equal(await text('#time'), '+00:00');
        await reload(deadline + 3690000);
        assert.equal(await text('#time'), '+00:10');
        await click('[data-adjustment="30000"]'); assert.equal(await text('#time'), '00:20');
        await click('#stop'); await reload(deadline + 3700000);
        assert.equal(await text('#time'), '01:00'); assert.equal(await text('#status'), 'Ready');

        // A real second window inherits sessionStorage from its opener: it opens Home and announces the owner.
        await click('#primary'); await click('#primary');
        await evaluate(`Boolean(window.recoveryChild=window.open('/','recovery-duplicate'))`);
        await ready(`Boolean(window.recoveryChild?.document.querySelector('#home-view:not([hidden])'))&&!recoveryChild.document.querySelector('main').hasAttribute('aria-busy')`);
        assert.deepEqual(await evaluate(`(d=>[d.querySelector('#home-quick-note').textContent,d.querySelector('#home-quick-open').hidden,d.querySelector('#runtime-recovery').hidden])(recoveryChild.document)`),
            ['Paused in another tab', true, true]);
        assert.equal(await evaluate(`sessionStorage.getItem('easyTimerRuntimeContext.v1')!==recoveryChild.sessionStorage.getItem('easyTimerRuntimeContext.v1')`), true, 'Duplicated tab association receives a distinct exclusive owner');
        await evaluate(`recoveryChild.document.querySelector('#home-quick').click()`);
        await configureQuickTimebox(evaluate, 900000, 'recoveryChild');
        await evaluate(`(button=>{button.click();button.click()})(recoveryChild.document.querySelector('#primary'))`);
        assert.equal(await text('#time'), '01:00', 'Second window cannot change the original clock');
        assert.equal(await evaluate(`JSON.parse(localStorage.getItem('easyTimerRuntime.v1.'+sessionStorage.getItem('easyTimerRuntimeContext.v1'))).clock.durationMs`), 60000);
        // Closing both tabs and starting over leaves two timers to choose from, without a default.
        await evaluate(`recoveryChild.close();sessionStorage.clear()`);
        await delay(100);
        await reload(deadline + 3710000, false, 'home');
        assert.equal(await text('#home-quick-note'), '2 open');
        await click('#home-quick-open');
        for (const language of ['de', 'en']) for (const theme of ['light', 'dark']) {
            await click(`[data-language="${language}"]`); await click(`[data-theme="${theme}"]`);
            await cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 800, mobile: true, deviceScaleFactor: 1 });
            assert.equal(await evaluate(`document.documentElement.scrollWidth<=innerWidth`), true, 'The list fits 320px');
            assert.equal(await evaluate(`[...document.querySelectorAll('#saved-timers-list button')].length===4&&[...document.querySelectorAll('#saved-timers-list button')].every(button=>button.getBoundingClientRect().height>=44)`), true);
            assert.equal(await evaluate(`[...document.querySelectorAll('#saved-timers-list li > div')].every(node=>{const box=node.getBoundingClientRect();return node.textContent.includes('Timebox ')&&box.left>=0&&box.right<=innerWidth})`), true, 'Full identification stays readable at 320px');
        }
        // Open the 15-minute timer; the old one-minute timer stays available.
        await evaluate(`[...document.querySelectorAll('#saved-timers-list li')].find(item=>item.textContent.includes('15:00')).querySelector('[data-saved-action=open]').click()`);
        await ready(`document.querySelector('#time').textContent==='15:00'`);
        assert.equal(await text('#status'), 'Paused');
        assert.equal(await evaluate(`document.querySelector('#saved-timers-dialog').open`), false);
        await reload(deadline + 3720000); assert.equal(await text('#time'), '15:00');
        assert.equal(await evaluate(`document.querySelector('#runtime-recovery').hidden`), true);
        console.log('PASS: durable Quick reload, pause/budget/expiry/overtime/Stop, real duplicated-context isolation, other-tab hint, explicit restart selection on Home, DE/EN/themes/320px.');
    } finally {
        await evaluate(`window.recoveryChild?.close()`);
        if (bootScript) await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: bootScript });
        // Remove only this disposable profile's runtime fixtures, not saved Rundowns.
        await evaluate(`(()=>{for(const key of Object.keys(localStorage))if(key.startsWith('easyTimerRuntime.v1.'))localStorage.removeItem(key);sessionStorage.removeItem('easyTimerRuntimeContext.v1');sessionStorage.setItem('easyTimerView.v1','quick')})()`);
        const origin = await evaluate('performance.timeOrigin'); await cdp('Page.reload');
        await ready(`performance.timeOrigin!==${origin}&&Boolean(document.querySelector('#primary')?.title)`);
        await cdp('Emulation.clearDeviceMetricsOverride');
    }
}

export async function checkRecoveryCorrections({ evaluate, click, text, cdp, configure }) {
    const wait = async expression => {
        for (let i = 0; i < 100; i++) { if (await evaluate(expression)) return; await delay(50); }
        assert.fail('Three-tab recovery check timed out: ' + expression);
    };
    const homeReady = scope => `Boolean(${scope}.document.querySelector('main:not([aria-busy]) #home-view:not([hidden])'))`;
    try {
        await click('[data-language="en"]'); await configure(0, 1, 0); await click('#primary');
        await click('[data-adjustment="30000"]');
        await evaluate(`Boolean(window.recoveryB=window.open('/','recovery-owner-b'))`);
        await wait(homeReady('recoveryB'));
        await evaluate(`recoveryB.document.querySelector('#home-quick').click()`);
        await configureQuickTimebox(evaluate, 900000, 'recoveryB');
        await evaluate(`recoveryB.document.querySelector('#primary').click()`);
        await evaluate(`Boolean(window.recoveryC=window.open('/','recovery-chooser-c'))`);
        await wait(homeReady('recoveryC'));
        const ownerIds = await evaluate(`({a:sessionStorage.getItem('easyTimerRuntimeContext.v1'),b:recoveryB.sessionStorage.getItem('easyTimerRuntimeContext.v1')})`);
        const readOwners = () => evaluate(`(${JSON.stringify(Object.values(ownerIds))}).map(id=>JSON.parse(localStorage.getItem('easyTimerRuntime.v1.'+id)).clock.deadlineMs)`);
        const deadlines = await readOwners();
        const strip = () => evaluate(`(d=>[d.querySelector('#home-quick-note').textContent,d.querySelector('#home-quick-open').hidden])(recoveryC.document)`);
        assert.deepEqual(await strip(), ['2 in other tabs', true], 'Timers of open tabs are announced without an action');
        // A closed tab becomes visible when the visitor returns to Home.
        await evaluate('recoveryB.close()'); await delay(100);
        await evaluate(`recoveryC.dispatchEvent(new recoveryC.Event('focus'))`);
        await wait(`!recoveryC.document.querySelector('#home-quick-open').hidden`);
        assert.deepEqual(await strip(), ['2 running', false]);
        await evaluate(`recoveryC.document.querySelector('#home-quick-open').click()`);
        const labels = () => evaluate(`[...recoveryC.document.querySelectorAll('#saved-timers-list li')].map(item=>[item.querySelector('strong').textContent,item.querySelector('span').textContent,item.querySelectorAll('button').length])`);
        const listed = await labels();
        assert.equal(listed.length, 2); assert.ok(listed.every(([, detail]) => detail.startsWith('Start ')));
        assert.ok(listed.some(([state, detail, buttons]) => state === 'Running in another tab' && detail.includes('Timebox 01:30') && buttons === 0));
        assert.ok(listed.some(([state, detail, buttons]) => state === 'Running' && detail.includes('Timebox 15:00') && buttons === 2));
        await delay(150); assert.deepEqual(await labels(), listed, 'Identification labels do not simulate a live countdown');
        // Another tab may take the timer after the list was drawn: the lock decides, never the list.
        for (const language of ['de', 'en']) {
            await evaluate(`recoveryC.document.querySelector('[data-language="${language}"]').click()`);
            await evaluate(`new Promise(held=>navigator.locks.request('easyTimerRuntime.v1.'+${JSON.stringify(ownerIds.b)},()=>new Promise(done=>{window.releaseOwner=done;held(true)})))`);
            await evaluate(`recoveryC.document.querySelector('[data-saved-action=open]').click()`);
            await wait(`recoveryC.document.querySelector('#saved-timers-message').textContent.includes(${JSON.stringify(language === 'de' ? 'Wechsle dorthin' : 'Switch to that tab')})`);
            assert.equal(await evaluate(`recoveryC.document.querySelector('#home-view').hidden`), false, 'A refusal stays on Home');
            assert.deepEqual(await readOwners(), deadlines, 'A refused opening preserves both running originals');
            await evaluate('releaseOwner()'); await delay(50);
            await evaluate(`recoveryC.document.querySelector('#saved-timers-close').click();recoveryC.dispatchEvent(new recoveryC.Event('focus'))`);
            await wait(`!recoveryC.document.querySelector('#home-quick-open').hidden`);
            await evaluate(`recoveryC.document.querySelector('#home-quick-open').click()`);
        }
        await evaluate(`recoveryC.document.querySelector('[data-saved-action=open]').click()`);
        await wait(`recoveryC.document.querySelector('#status').textContent==='Running'`);
        assert.equal(await evaluate(`recoveryC.sessionStorage.getItem('easyTimerRuntimeContext.v1')`), ownerIds.b);
        assert.equal((await readOwners())[1], deadlines[1], 'Opening retains the original deadline');
        console.log('PASS: two live timers announced in a third tab, actual starts/extended budgets, stable labels, DE/EN refusal while owned, unchanged originals and opening after the owner closed.');
    } finally {
        await evaluate('window.recoveryB?.close();window.recoveryC?.close()');
        await evaluate(`(()=>{for(const key of Object.keys(localStorage))if(key.startsWith('easyTimerRuntime.v1.'))localStorage.removeItem(key);sessionStorage.removeItem('easyTimerRuntimeContext.v1');sessionStorage.setItem('easyTimerView.v1','quick')})()`);
        const origin = await evaluate('performance.timeOrigin'); await cdp('Page.reload');
        await wait(`performance.timeOrigin!==${origin}&&Boolean(document.querySelector('#primary')?.title)`);
    }
}
