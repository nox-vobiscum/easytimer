import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Uses the established real Writer/Workspace fixture, disposable records and
// native browser file input. Faults affect only the fixture's storage adapter.
export async function checkNativeImportUx({ evaluate, cdp, waitForBrowserState }) {
    const state = expression => evaluate(`(async () => { const f = libraryFixture, root = f.root; return ${expression}; })()`);
    const wait = expression => waitForBrowserState(`(() => { const f = libraryFixture, root = f.root; return ${expression}; })()`, 'Import UX did not settle');
    const click = selector => state(`root.querySelector(${JSON.stringify(selector)}).click()`);
    const pick = (text, name = 'selected.json', overrides = '') => state(`(() => {
        const input = root.querySelector('[data-native-import-file]');
        const file = new File([${JSON.stringify(text)}], ${JSON.stringify(name)}, { type: 'application/json' });
        ${overrides}
        const transfer = new DataTransfer(); transfer.items.add(file); input.files = transfer.files;
        input.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    const prepared = () => wait(`Boolean(root.querySelector('[data-import-preview]')) && !root.querySelector('[data-action=confirm-import]').disabled`);
    const cancel = async () => { await click('[data-import-cancel]'); await wait(`Boolean(root.querySelector('[role=tablist]'))`); };
    const screenshot = async name => {
        if (!process.env.EASYTIMER_SCREENSHOT_DIR) return;
        const { data } = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
        await writeFile(join(process.env.EASYTIMER_SCREENSHOT_DIR, `import-${name}.png`), Buffer.from(data, 'base64'));
    };
    const pointer = async selector => {
        const { x, y } = await state(`(() => { const node = root.querySelector(${JSON.stringify(selector)}); node.scrollIntoView({block:'center'});
            const box = node.getBoundingClientRect(); return { x: box.x + box.width/2, y: box.y + box.height/2 }; })()`);
        await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
        await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    };
    const press = async (key, code) => {
        await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key, windowsVirtualKeyCode: code, ...(key === 'Enter' ? {text:'\r'} : {}) });
        await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key, windowsVirtualKeyCode: code });
    };
    const originalId = await state('f.id');
    const originalTheme = await evaluate('document.documentElement.dataset.theme');
    const initialMode = await evaluate('document.body.dataset.mode');
    await cdp('Page.setInterceptFileChooserDialog', { enabled: true });
    try {
        await evaluate(`(async () => {
            const f = libraryFixture;
            const portability = await import('/js/editor-portability.mjs');
            f.importDocuments = { template: portability.serializeEditorTemplate(f.cardSeed.templates[0]) };
            for (const [variant, id] of [['planned','planned-zero'], ['ready','suspended-old'], ['started','suspended-new'], ['completed','completed-new'], ['active','active']]) {
                const item = f.cardSeed.executions.find(item => item.execution.id === id);
                f.importDocuments[variant] = portability.serializeEditorExecution(item, variant === 'active' ? f.cardSeed.activeRuntime : null);
            }
            f.importDocuments.backup = portability.serializeEditorBackup(f.seed);
            await f.reset(f.empty);
        })()`);
        for (const populated of [false, true]) {
            if (populated) await state('f.reset(f.seed)');
            for (const tab of ['templates','events']) {
                await click(`[data-library-tab=${tab}]`);
                const before = await state('f.raw');
                await state(`(() => { const input = root.querySelector('[data-native-import-file]'); f.pickerClicks = 0;
                    input.onclick = () => f.pickerClicks++; })()`);
                await pointer(`[data-library-panel=${tab}] [data-import-entry]`);
                assert.equal(await state('f.pickerClicks'), 1, 'direct native input activation from each tab and collection state');
                assert.equal(await state(`root.querySelector('[data-native-import-file]').hidden`), true);
                await state(`root.querySelector('[data-native-import-file]').dispatchEvent(new Event('cancel'))`);
                assert.equal(await state('f.raw'), before);
                assert.equal(await state(`document.activeElement.matches('[data-import-entry]')`), true);
                assert.equal(await state(`Boolean(root.querySelector('.native-library-empty'))`), !populated);
                if (!populated) await screenshot(`empty-${tab}`);
            }
        }
        for (const variant of ['template','planned','ready','started','completed']) {
            await state('f.reset(f.cardSeed)');
            await click(`[data-library-tab=${variant === 'template' ? 'events' : 'templates'}]`);
            const before = JSON.parse(await state('f.raw'));
            const text = await state(`f.importDocuments.${variant}`);
            await pick(text, 'unrelated-filename.txt'); await prepared();
            const candidate = await state('f.importPreparation.candidate');
            const template = candidate.template;
            const entity = template ?? candidate.entry.execution;
            const plan = template?.plan ?? entity.currentPlan;
            assert.equal(await state(`root.querySelector('[data-import-preview] h3').textContent`), plan.name);
            assert.equal(await state(`root.querySelectorAll('[data-library-action], .native-entry-actions, .native-phase-row, form').length`), 0);
            assert.equal(await state(`root.textContent.includes('unrelated-filename.txt')`), true);
            assert.equal(await state(`Boolean(root.querySelector('[data-import-collision]'))`), true);
            assert.equal(await state(`root.querySelector('[data-action=confirm-import]').textContent`), 'Import as a copy');
            assert.equal(await state(`document.activeElement.matches('[data-action=confirm-import]')`), true);
            assert.equal(await state('f.raw'), JSON.stringify(before), 'preparation is not persistence');
            await screenshot(`${variant}-preview`);
            if (variant === 'planned') assert.equal(await state(`root.querySelector('.native-entry-summary').textContent`), '0 min0 phases');
            if (variant === 'template') await press('Enter',13);
            else if (variant === 'started') await pointer('[data-action=confirm-import]');
            else await click('[data-action=confirm-import]');
            await wait(`Boolean(root.querySelector('[data-import-next]')) && !root.querySelector('[data-import-review]')`);
            const after = JSON.parse(await state('f.raw'));
            assert.deepEqual(after.activeRuntime, before.activeRuntime);
            assert.deepEqual(after.executions.slice(0, before.executions.length), before.executions);
            assert.deepEqual(after.templates.slice(0, before.templates.length), before.templates);
            assert.deepEqual(await state('f.importConfirmedCandidate'), candidate, 'confirmation binds exact candidate identity/name/revision');
            assert.equal(await state(`root.querySelector('[aria-selected=true]').dataset.libraryTab`), template ? 'templates' : 'events');
            assert.equal(await state(`document.activeElement.closest('[data-native-record-id]')?.dataset.nativeRecordId`), entity.id);
            assert.equal(await state(`document.activeElement.getBoundingClientRect().top >= 0 && document.activeElement.getBoundingClientRect().bottom <= innerHeight`), true);
            if (!template) {
                assert.equal(after.executions.at(-1).execution.lifecycle, entity.lifecycle);
                assert.equal(await state(`root.querySelector('[data-library-disclosure=${entity.lifecycle}]').getAttribute('aria-expanded')`), 'true');
            }
            assert.equal(await evaluate('document.body.dataset.mode'), initialMode);
            await screenshot(`${variant}-success`);
            const raw = await state('f.raw');
            await pointer('[data-import-next]');
            await state(`root.querySelector('[data-native-import-file]').dispatchEvent(new Event('cancel'))`);
            assert.equal(await state('f.raw'), raw);
            assert.equal(await state(`document.activeElement.matches('[data-import-next]')`), true);
        }
        // The review survives native cancellation, and selecting the same file
        // again is a deliberate new preparation, never a hidden confirmation rebase.
        await state('f.reset(f.seed)');
        await pick(await state('f.importDocuments.template')); await prepared();
        const firstCandidate = await state('f.importPreparation.candidate');
        const unchanged = await state('f.raw');
        await pointer('[data-import-file-change]');
        assert.equal(await state(`root.querySelector('[data-native-import-file]').value`), '');
        await state(`root.querySelector('[data-native-import-file]').dispatchEvent(new Event('cancel'))`);
        assert.deepEqual(await state('f.importPreparation.candidate'),firstCandidate);
        assert.equal(await state(`document.activeElement.matches('[data-import-file-change]')`),true);
        await state(`(() => { f.pickerClicks=0; root.querySelector('[data-native-import-file]').onclick=()=>f.pickerClicks++; })()`);
        await press('Enter',13);
        assert.equal(await state('f.pickerClicks'),1,'keyboard directly activates the same native picker');
        await pick(await state('f.importDocuments.template')); await prepared();
        assert.notEqual(await state('f.importPreparation.candidate.template.id'),firstCandidate.template.id);
        assert.equal(await state('f.raw'),unchanged);
        await cancel();

        // Full namespace and identity-based destination beyond the first page.
        await state(`(async () => { const record = structuredClone(f.cardSeed); record.templates = Array.from({length:27}, (_,i) =>
            ({...structuredClone(record.templates[0]),id:'page-'+i,plan:{...structuredClone(record.templates[0].plan),name:'A '+i}}));
            await f.reset(record); })()`);
        const pageDocument = JSON.parse(await state('f.importDocuments.template'));
        pageDocument.template.plan.name = 'Z Pagination import';
        await pick(JSON.stringify(pageDocument)); await prepared();
        const pageId = await state('f.importPreparation.candidate.template.id');
        await click('[data-action=confirm-import]'); await wait(`Boolean(root.querySelector('[data-import-next]'))`);
        assert.equal(await state(`document.activeElement.closest('[data-native-record-id]').dataset.nativeRecordId`), pageId);
        assert.match(await state(`root.querySelector('[data-library-page-info]').textContent`), /Page 6 of 6/);
        const names = await state(`JSON.parse(f.raw).templates.map(item=>item.plan.name)`);
        assert.equal(names.at(-1), pageDocument.template.plan.name, 'Store insertion retains creation order; display uses regular sorting');

        await state('f.reset(f.seed)');
        for (const [key, expected] of [['bad','valid native JSON'], ['backup','not supported'], ['active','Active Events cannot']]) {
            await pick(key === 'bad' ? '{broken' : await state(`f.importDocuments.${key}`));
            await wait(`Boolean(root.querySelector('[data-import-feedback]')) && !root.textContent.includes('Reading file')`);
            assert.match(await state(`root.querySelector('[data-import-feedback]').textContent`), new RegExp(expected));
            assert.equal(await state(`Boolean(root.querySelector('[data-action=confirm-import]'))`), false);
            await screenshot(`feedback-${key}`);
        }
        await pick('{}', 'large.json', "Object.defineProperty(file,'size',{value:10485761});");
        await wait(`root.textContent.includes('too large')`);
        await pick('{}', 'unreadable.json', "file.text = async () => {throw Error('private exception')};");
        await wait(`root.textContent.includes('could not be read')`);
        assert.equal(await state(`root.textContent.includes('private exception')`), false);
        await cancel();
        assert.equal(await state(`document.activeElement.matches('[data-import-entry]')`), true);

        // Cancellation while a read is outstanding cannot restore stale content.
        await pick('{}', 'slow.json', "file.text = () => new Promise(resolve => { f.releaseFileRead = resolve; });");
        await wait(`root.textContent.includes('Reading file')`); await cancel();
        await state(`f.releaseFileRead('{}')`);
        assert.equal(await state(`Boolean(root.querySelector('[data-import-review]'))`), false);

        await pick(await state('f.importDocuments.template')); await prepared();
        const fixed = await state('f.importPreparation.candidate');
        await state(`(() => { const record = JSON.parse(f.raw); record.revision++; f.raw = JSON.stringify(record); })()`);
        await click('[data-action=confirm-import]'); await wait(`root.textContent.includes('changed after preparation')`);
        assert.equal(await state(`root.querySelector('[data-action=confirm-import]').disabled`), true);
        assert.deepEqual(await state('f.importConfirmedCandidate'), fixed);
        await cancel();

        await pick(await state('f.importDocuments.template')); await prepared();
        await state('f.failImportWrite = true'); await click('[data-action=confirm-import]');
        await wait(`root.textContent.includes('could not be saved')`);
        assert.equal(await state(`Boolean(root.querySelector('[data-import-preview]'))`), true);
        await state('f.failImportWrite = false'); await cancel();

        await pick(await state('f.importDocuments.template')); await prepared();
        const confirmations = await state('f.importConfirmations');
        await state(`(() => { f.importGate = new Promise(resolve => { f.releaseImport = resolve; }); })()`);
        await click('[data-action=confirm-import]'); await click('[data-action=confirm-import]');
        assert.equal(await state('f.importConfirmations'), confirmations + 1);
        assert.equal(await state(`root.querySelector('[data-import-cancel]').disabled`), true);
        await state('(() => { f.uncertainImport = true; f.releaseImport(); f.importGate = null; })()');
        await wait(`Boolean(root.querySelector('[data-native-recheck]:enabled'))`);
        await screenshot('uncertain');
        const writes = await state('f.writes');
        const ticket = await state('f.importTicket');
        await state(`(() => { const other=JSON.parse(f.raw); other.revision++; f.raw=JSON.stringify(other); })()`);
        await click('[data-native-recheck]'); await wait(`root.textContent.includes('import remains pending')`);
        assert.equal(await state(`root.querySelector('[data-import-cancel]').disabled`), true);
        await state(`f.raw = JSON.stringify(f.importTicket.source)`);
        await click('[data-native-recheck]'); await wait(`root.textContent.includes('import was not saved')`);
        assert.equal(await state('f.writes'), writes, 'all reconciliation is read-only');
        await state(`f.uncertainImport = true`); await click('[data-action=confirm-import]');
        await wait(`Boolean(root.querySelector('[data-native-recheck]:enabled'))`);
        assert.deepEqual(await state('f.importTicket.candidate'), ticket.candidate);
        await click('[data-native-recheck]'); await wait(`Boolean(root.querySelector('[data-import-next]'))`);
        assert.equal(await state('f.writes'), writes + 1, 'only explicit new confirmation performs another write');

        // Clock guards remain unchanged; only the regular Library feedback is localized.
        for (const language of ['en','de']) {
            await state('f.reset(f.cardSeed)');
            await state(`(() => { f.workspace.setLanguage('${language}'); f.onRequest = () => ({status:'error',error:{code:'CLOCK_ANOMALY'}}); })()`);
            await click('[data-library-tab=events]');
            await click('[data-native-record-id=suspended-new] .native-entry-actions button');
            await wait(`root.textContent.includes(${JSON.stringify(language === 'en' ? 'device clock' : 'Gerätezeit')})`);
            assert.equal(await state('f.raw'), JSON.stringify(await state('f.cardSeed')));
            await click('[data-native-record-id=suspended-new] .native-entry-actions button:nth-child(2)');
            await click('[data-native-lifecycle-dialog] .confirm-stop');
            await wait(`root.textContent.includes(${JSON.stringify(language === 'en' ? 'device clock' : 'Gerätezeit')})`);
        }

        // Preview, Info, responsive targets and parity with long titles/zero phases.
        for (const language of ['de','en']) for (const [width,theme] of [[1280,'light'],[1280,'dark'],[390,'dark'],[320,'light']]) {
            await state('f.reset(f.cardSeed)'); await state(`f.workspace.setLanguage('${language}')`);
            await evaluate(`document.querySelector('#preferences [data-theme=${theme}]').click()`);
            await cdp('Emulation.setDeviceMetricsOverride', { width, height: 900, mobile: false, deviceScaleFactor: 1 });
            await pick(await state(`f.importDocuments.${width === 320 ? 'planned' : 'template'}`), 'easytimer-review.json'); await prepared();
            await pointer('[data-import-preview] .native-entry-info');
            await wait(`Boolean(root.querySelector(':popover-open'))`);
            assert.equal(await state(`document.documentElement.scrollWidth <= innerWidth`), true);
            assert.equal(await state(`[...root.querySelectorAll('button')].filter(n => n.checkVisibility()).every(n => {const b=n.getBoundingClientRect(); return b.width>=44 && b.height>=44;})`), true);
            assert.equal(await state(`(() => { const b=root.querySelector(':popover-open').getBoundingClientRect(); return b.left>=0 && b.right<=innerWidth && b.top>=0 && b.bottom<=innerHeight; })()`), true);
            await screenshot(`${language}-${theme}-${width}-info`);
            await press('Escape',27);
            assert.equal(await state(`document.activeElement.matches('.native-entry-info')`), true);
            await screenshot(`${language}-${theme}-${width}-preview`);
            await cancel();
        }
        console.log('PASS: shared Import UX — all five variants, both tabs/collection states, native pointer picker/cancel, preview/Info/collision, exact confirmation, identity tab/group/page/focus, no activation, errors, revision conflict, duplicate prevention, uncertain read-only reconciliation, DE/EN responsive themes and clock feedback.');
    } finally {
        await cdp('Page.setInterceptFileChooserDialog', { enabled: false });
        await cdp('Emulation.clearDeviceMetricsOverride');
        await evaluate(`libraryFixture.onRequest = null; libraryFixture.workspace.setLanguage('en'); document.querySelector('#preferences [data-theme=${originalTheme}]').click()`);
        await state('f.reset(f.seed)');
        await state(`f.id = ${originalId}`);
    }
}
