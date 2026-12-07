import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { checkLibraryPagination } from './editor-library-pagination-browser.mjs';
import { checkNativeImportUx } from './editor-import-browser.mjs';
import { checkLibraryCards } from './editor-library-cards-browser.mjs';

export async function checkLibraryPresentation({ evaluate, cdp, acceptExpectedConfirm, waitForBrowserState }) {
    const root = '#library-fixture';
    const click = selector => evaluate(`(() => {
        const node = document.querySelector(${JSON.stringify(root + ' ' + selector)});
        if (!node?.getClientRects().length || node.disabled) throw Error('Library control must be visible and enabled: ' + ${JSON.stringify(selector)});
        node.click();
    })()`);
    const state = expression => evaluate(`(() => { const f = libraryFixture, root = f.root; return ${expression}; })()`);
    const tab = key => click(`[data-library-tab="${key}"]`);
    const selected = () => state(`root.querySelector('[aria-selected=true]').dataset.libraryTab`);
    const recoveryHeading = async (restorable, language) => {
        const expected = restorable
            ? { de: 'Mach weiter, wo du aufgehört hast', en: 'Pick up where you left off' }
            : { de: 'Lokale Entwürfe prüfen', en: 'Review local drafts' };
        assert.equal(await state(`root.querySelector('[data-recovery-heading]').textContent`), expected[language]);
        assert.equal(await state(`Boolean(root.querySelector('[data-template-recoveries] > .planner-hint'))`), restorable);
    };
    const press = async (key, virtualKey) => {
        const code = key === ' ' ? 'Space' : key;
        await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: virtualKey,
            ...(key === 'Enter' ? { text: '\r' } : {}) });
        await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: virtualKey });
    };
    const wait = expression => waitForBrowserState(`(() => { const f = libraryFixture, root = f.root; return ${expression}; })()`, 'Library state did not settle');
    const recoveryMetrics = {};
    const screenshot = async name => {
        if (!process.env.EASYTIMER_SCREENSHOT_DIR) return;
        await evaluate('new Promise(resolve => { scrollTo(0,0); requestAnimationFrame(() => requestAnimationFrame(resolve)); })');
        const result = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
        await writeFile(join(process.env.EASYTIMER_SCREENSHOT_DIR, `library-${name}.png`), Buffer.from(result.data, 'base64'));
        if (name.startsWith('recovery-')) {
            recoveryMetrics[name] = await state(`({ width: innerWidth,
                heading: root.querySelector('[data-recovery-heading]').textContent,
                cards: [...root.querySelectorAll('[data-recovery-id]')].map(row => ({
                    status: row.dataset.recoveryStatus, height: row.getBoundingClientRect().height,
                })) })`);
            await writeFile(join(process.env.EASYTIMER_SCREENSHOT_DIR, 'library-recovery-metrics.json'), JSON.stringify(recoveryMetrics, null, 2) + '\n');
        }
    };
    const geometry = async () => {
        assert.deepEqual(await state(`(() => {
            const violations = [];
            if (document.documentElement.scrollWidth > innerWidth) violations.push('page overflow');
            for (const node of root.querySelectorAll('button, input, textarea, summary')) {
                if (!node.checkVisibility() || node.closest('[hidden]')) continue;
                const details = node.closest('details:not([open])');
                if (details && node !== details.querySelector('summary')) continue;
                const box = node.getBoundingClientRect();
                if (box.width < 44 || box.height < 44 || box.left < 0 || box.right > innerWidth + .5
                    || (node.matches('button') && node.scrollWidth > node.clientWidth))
                    violations.push({ label: node.textContent, width: box.width, height: box.height, left: box.left, right: box.right });
            }
            return violations;
        })()`), []);
    };
    await evaluate(`(async () => {
        const [ui, domain, storage, lock, integration, planner, importer, launch, runtime, recoveryStore, recoveryService] = await Promise.all([
            import('/js/editor-workspace.mjs'), import('/js/editor-domain.mjs'), import('/js/editor-storage.mjs'),
            import('/js/editor-storage-lock.mjs'), import('/js/editor-template-integration.mjs'), import('/js/editor-planner-service.mjs'),
            import('/js/editor-native-import.mjs'), import('/js/editor-launch-service.mjs'), import('/js/execution-runtime.mjs'),
            import('/js/editor-draft-recovery.mjs'), import('/js/editor-template-draft-recovery-service.mjs'),
        ]);
        const f = window.libraryFixture = { downloads: [], writes: 0, id: 0, recoveryId: 0, failList: false, recoveryValues: new Map() };
        f.originalClass = document.body.className;
        f.originalTheme = document.documentElement.dataset.theme;
        f.primaryViews = [...document.querySelector('main').children].map(node => [node, node.getAttribute('style')]);
        f.primaryViews.forEach(([node]) => { node.style.display = 'none'; }); document.body.classList.add('planner-open');
        f.root = document.createElement('section'); f.root.id = 'library-fixture'; document.querySelector('main').append(f.root);
        const plan = name => ({ name, category: 'workshop', transitionMode: 'manual', preparedInformation: '',
            phases: [{ id: 'phase', title: 'Opening', durationSeconds: 60, category: 'presentation', notes: '', resources: [] }] });
        const template = (id, name) => domain.validateTemplate({ schemaVersion: 2, kind: 'template', id, revision: 1, plan: plan(name) });
        const source = template('source', 'Zulu');
        f.empty = { schemaVersion: 1, revision: 0, templates: [], executions: [], activeRuntime: null };
        const event = (id, lifecycle) => {
            let execution = domain.createPlannedExecution(source, id);
            execution.currentPlan.name = id;
            if (lifecycle !== 'planned') execution = domain.activatePlannedExecution(execution);
            if (lifecycle === 'suspended') execution = domain.suspendReadyExecution(execution);
            if (lifecycle === 'completed') execution = domain.completeStartedExecution(
                domain.startActiveExecution(execution, id + '-attempt', 1000, id + '-run'),
                { completedAt: 1000, workshopOvertimeMs: 0, workshopNotes: { rundown: '', phases: [] } });
            return { execution, suspendedCheckpoint: null };
        };
        const executions = [event('planned-old', 'planned'), event('completed-old', 'completed'),
            event('suspended-old', 'suspended'), event('active', 'active'), event('planned-new', 'planned'),
            event('suspended-new', 'suspended'), event('completed-new', 'completed')];
        f.seed = storage.validateEditorStoreRecord({ schemaVersion: 1, revision: 1,
            templates: [source, template('tie-b', 'alpha'), template('accent', 'Ähre'), template('tie-a', 'Alpha')],
            executions, activeRuntime: runtime.prepareReadyExecutionRuntime(executions[3].execution, 'active-run', 1000) });
        f.raw = JSON.stringify(f.seed);
        const data = { getItem: () => {
            if (f.ackReadFailures > 0) { f.ackReadFailures--; throw Error('Readback unavailable'); }
            if (f.failStoreRead) throw Error('Read unavailable');
            return f.raw;
        }, setItem(key, value) {
            if (f.failImportWrite) throw Error('Write rejected');
            f.raw = value; f.writes++;
            if (f.uncertainImport) { f.uncertainImport = false; f.ackReadFailures = 1; }
        } };
        f.writer = lock.createEditorStoreWriter({ getStorage: () => data, locks: navigator.locks });
        const nativeIntegration = integration.createNativeEditorTemplateIntegration({ writer: f.writer });
        f.planner = planner.createNativePlannerService({ integration: nativeIntegration, createId: () => 'new-template-' + (++f.id) });
        f.planned = planner.createNativePlannedExecutionService({ writer: f.writer, createId: () => 'new-event-' + (++f.id) });
        f.recoveryStore = recoveryStore.createEditorDraftRecoveryStore({
            get length() { return f.recoveryValues.size; }, key: i => [...f.recoveryValues.keys()][i] ?? null,
            getItem: key => {
                if (f.recoveryReadsToFail > 0) { f.recoveryReadsToFail--; throw Error('Read unavailable'); }
                return f.recoveryValues.get(key) ?? null;
            },
            setItem: (key, value) => f.recoveryValues.set(key, value),
            removeItem: key => {
                f.recoveryValues.delete(key);
                if (f.failRemoveConfirmation) f.recoveryReadsToFail = 2;
            },
        });
        const options = { store: f.recoveryStore, createId: kind => kind + '-' + (++f.recoveryId), now: () => 1796113800000 };
        f.templateRecovery = recoveryService.createNativeTemplateDraftRecoveryService(options);
        f.eventRecovery = recoveryService.createNativeEventDraftRecoveryService(options);
        f.createWorkspace = () => ui.createNativeEditorWorkspace({ root: f.root, plannerService: f.planner,
            plannedExecutionService: f.planned,
            launchService: launch.createNativeSessionLaunchService({ writer: f.writer,
                runtimeBridge: { activatePlanned() {}, reconcilePendingActivation() {} } }),
            importService: (() => {
                const service = importer.createNativeImportService({ writer: f.writer, createId: () => 'import-' + (++f.id) });
                return {
                    prepareImport(...args) { const result = service.prepareImport(...args); f.importPreparation = structuredClone(result); return result; },
                    async persistImport(candidate) {
                        f.importConfirmations = (f.importConfirmations ?? 0) + 1;
                        f.importConfirmedCandidate = structuredClone(candidate);
                        if (f.importGate) await f.importGate;
                        const result = await service.persistImport(candidate);
                        if (result.reconciliation) f.importTicket = result.reconciliation;
                        return result;
                    },
                    reconcileImport: ticket => service.reconcileImport(ticket),
                };
            })(),
            templateRecovery: { ...f.templateRecovery, list: record => f.failList
                ? { status: 'error', error: 'storageRead' } : f.templateRecovery.list(record) },
            eventRecovery: { ...f.eventRecovery, list: record => f.failEventList
                ? { status: 'error', error: 'storageRead' } : f.eventRecovery.list(record) },
            downloadTemplate: file => f.downloads.push(file), createPhaseId: () => 'phase-' + (++f.id),
            onRequest: request => f.onRequest ? f.onRequest(request) : { status: 'error' },
        });
        f.reset = async record => {
            if (!f.workspace.close()) throw Error('Fixture reset cannot discard protected work');
            f.raw = JSON.stringify(record); f.recoveryValues.clear(); f.workspace = f.createWorkspace(); await f.workspace.open();
        };
        f.workspace = f.createWorkspace();
        await f.workspace.open();
    })()`);
    try {
        await checkLibraryCards({ evaluate, cdp, waitForBrowserState });
        await checkNativeImportUx({ evaluate, cdp, waitForBrowserState });
        assert.equal(await selected(), 'templates');
        assert.equal(await state(`[...root.querySelectorAll('[role=tab]')].every(control => {
            const panel = document.getElementById(control.getAttribute('aria-controls'));
            return panel?.getAttribute('role') === 'tabpanel' && panel.getAttribute('aria-labelledby') === control.id
                && panel.hidden === (control.getAttribute('aria-selected') !== 'true');
        })`), true);
        assert.deepEqual(await state(`[...root.querySelectorAll('[data-library-panel=templates] [data-native-record-id]')].map(row => row.dataset.nativeRecordId)`),
            ['accent', 'tie-a', 'tie-b', 'source']);
        assert.equal(await state(`Boolean(root.querySelector('[data-template-recoveries]'))`), false);
        await tab('events');
        assert.deepEqual(await state(`[...root.querySelectorAll('[data-library-group]')].map(group => [group.dataset.libraryGroup,
            group.querySelector('button').getAttribute('aria-expanded'), group.querySelector('.native-library-count').textContent,
            [...group.querySelectorAll('[data-native-record-id]')].map(row => row.dataset.nativeRecordId)])`), [
            ['planned', 'true', '2', ['planned-new', 'planned-old']], ['active', 'true', '1', ['active']],
            ['suspended', 'true', '2', ['suspended-new', 'suspended-old']], ['completed', 'false', '2', ['completed-new', 'completed-old']],
        ]);
        await click('[data-library-disclosure=planned]'); await click('[data-library-disclosure=completed]');
        await evaluate(`libraryFixture.workspace.setLanguage('de'); libraryFixture.workspace.setLanguage('en')`);
        assert.deepEqual(await state(`[...root.querySelectorAll('[data-library-disclosure]')].map(node => node.getAttribute('aria-expanded'))`),
            ['false', 'true', 'true', 'true']);
        assert.equal(await selected(), 'events');
        await tab('templates'); await click('[data-native-record-id=source] .native-entry-edit');
        await wait(`Boolean(root.querySelector('[data-native-save-back]'))`);
        await click('[data-native-save-back]');
        await wait(`Boolean(root.querySelector('[role=tablist]'))`);
        assert.equal(await selected(), 'templates');
        assert.equal(await state(`document.activeElement.closest('[data-native-record-id]')?.dataset.nativeRecordId`), 'source');
        await tab('events');
        assert.equal(await state(`root.querySelector('[data-library-disclosure=planned]').getAttribute('aria-expanded')`), 'false');

        const beforeNavigation = await state('f.writes');
        await evaluate(`libraryFixture.workspace.open({ edit: { kind: 'planned', id: 'planned-old' } })`);
        await click('[data-native-save-back]');
        await wait(`Boolean(root.querySelector('[role=tablist]'))`);
        assert.equal(await selected(), 'events');
        assert.equal(await state(`root.querySelector('[data-library-disclosure=planned]').getAttribute('aria-expanded')`), 'true');
        assert.equal(await state('f.writes'), beforeNavigation);
        assert.equal(await state(`document.activeElement.closest('[data-native-record-id]')?.dataset.nativeRecordId`), 'planned-old');
        await evaluate(`libraryFixture.workspace.open({ archiveId: 'completed-old' })`);
        await click('.planner-back');
        assert.equal(await selected(), 'events');
        assert.equal(await state(`document.activeElement.closest('[data-native-record-id]')?.dataset.nativeRecordId`), 'completed-old');
        await evaluate(`libraryFixture.workspace.open({ edit: { kind: 'planned', id: 'planned-old' } })`);
        await evaluate(`(() => { const field = libraryFixture.root.querySelector('[data-field=name]'); field.value = 'Updated oldest'; field.dispatchEvent(new Event('input')); })()`);
        await click('[data-native-save-back]');
        await wait(`Boolean(root.querySelector('[role=tablist]'))`);
        assert.equal(await selected(), 'events');
        assert.equal(await state('f.writes'), beforeNavigation + 1);
        assert.deepEqual(await state(`JSON.parse(f.raw).executions.map(entry => entry.execution.id)`),
            ['planned-old', 'completed-old', 'suspended-old', 'active', 'planned-new', 'suspended-new', 'completed-new']);
        await evaluate(`libraryFixture.workspace.open({ edit: { kind: 'planned', id: 'planned-old' } })`);
        await evaluate(`(() => { const field = libraryFixture.root.querySelector('[data-field=name]'); field.value = 'Discarded'; field.dispatchEvent(new Event('input')); })()`);
        const discarded = await acceptExpectedConfirm(['Discard this unsaved draft?'], () => click('[data-native-discard]'));
        await wait(`Boolean(root.querySelector('[role=tablist]'))`);
        assert.equal(discarded.handled, true); assert.equal(await selected(), 'events');
        assert.equal(await state('f.writes'), beforeNavigation + 1);
        assert.equal(await state(`document.activeElement.closest('[data-native-record-id]')?.dataset.nativeRecordId`), 'planned-old');
        await click('[data-library-panel=events] .native-library-actions button');
        await evaluate(`(() => { const field = libraryFixture.root.querySelector('[data-field=name]'); field.value = 'New from Events'; field.dispatchEvent(new Event('input')); })()`);
        await click('[data-native-save-back]'); await wait(`Boolean(root.querySelector('[role=tablist]'))`);
        assert.equal(await selected(), 'templates');
        assert.equal(await state(`document.activeElement.closest('[data-native-record-id]')?.dataset.nativeRecordId`), 'new-template-1');
        await tab('events'); await click('[data-library-panel=events] .native-library-actions button');
        await evaluate(`(() => { const field = libraryFixture.root.querySelector('[data-field=name]'); field.value = 'Discard new Template'; field.dispatchEvent(new Event('input')); })()`);
        const newDiscard = await acceptExpectedConfirm(['Discard this unsaved draft and its local recovery copy? This cannot be undone.'], () => click('[data-native-discard]'));
        await wait(`Boolean(root.querySelector('[role=tablist]'))`);
        assert.equal(newDiscard.handled, true); assert.equal(await selected(), 'events');
        assert.equal(await state('f.writes'), beforeNavigation + 2);
        await click('[data-library-disclosure=planned]');
        const disclosures = () => state(`[...root.querySelectorAll('[data-library-disclosure]')].map(node => node.getAttribute('aria-expanded'))`);
        const deliberate = await disclosures();
        await tab('templates'); await click('[data-native-record-id=new-template-1] .native-entry-overflow');
        await click('[data-native-record-id=new-template-1] [data-library-action=delete]');
        await click('[data-native-dialog] .confirm-stop');
        await wait(`!root.querySelector('[data-native-record-id=new-template-1]')`);
        await tab('events'); assert.deepEqual(await disclosures(), deliberate);
        await click('[data-library-panel=events] .native-library-actions button:nth-child(2)');
        await evaluate(`(() => {
            const input = libraryFixture.root.querySelector('[data-native-import-file]'); const files = new DataTransfer();
            files.items.add(new File([JSON.stringify({ formatVersion: 1, kind: 'editor-template', template: libraryFixture.seed.templates[0] })], 'template.json', { type: 'application/json' }));
            input.files = files.files; input.dispatchEvent(new Event('change', { bubbles: true }));
        })()`);
        await wait(`Boolean(root.querySelector('[data-action=confirm-import]'))`);
        await click('[data-action=confirm-import]');
        await wait(`!root.querySelector('[data-action=confirm-import]') && JSON.parse(f.raw).templates.length === 5`);
        assert.equal(await selected(), 'templates', 'confirmed content type determines destination tab');
        await tab('events'); assert.deepEqual(await disclosures(), deliberate);
        console.log('PASS: Library tabs, localized A–Z, newest-created order, all group counts/defaults, independent disclosures, rerender retention and identity-based clean/Save/discard/archive returns.');

        await evaluate(`(async () => { libraryFixture.workspace.close(); await libraryFixture.workspace.open(); })()`);
        assert.equal(await selected(), 'templates');
        await evaluate(`libraryFixture.root.querySelector('[data-library-tab=templates]').focus()`);
        await press('ArrowRight', 39); assert.equal(await selected(), 'events');
        await press('Home', 36); assert.equal(await selected(), 'templates');
        await press('End', 35); assert.equal(await selected(), 'events');
        await press('ArrowRight', 39); assert.equal(await selected(), 'templates');
        await press('ArrowLeft', 37); assert.equal(await selected(), 'events');
        await press('Tab', 9);
        assert.equal(await state(`document.activeElement.getAttribute('role')`), 'tabpanel');
        await evaluate(`libraryFixture.root.querySelector('[data-library-disclosure=completed]').focus()`);
        await press(' ', 32);
        assert.equal(await state(`root.querySelector('[data-library-disclosure=completed]').getAttribute('aria-expanded')`), 'true');
        await press('Enter', 13);
        assert.equal(await state(`root.querySelector('[data-library-disclosure=completed]').getAttribute('aria-expanded')`), 'false');
        assert.equal(await state(`getComputedStyle(document.activeElement).outlineStyle !== 'none'`), true);
        for (const language of ['de', 'en']) for (const theme of ['light', 'dark', 'system']) {
            await evaluate(`libraryFixture.workspace.setLanguage('${language}'); document.querySelector('#preferences [data-theme=${theme}]').click()`);
            for (const [width, height] of [[320, 640], [768, 900], [1280, 900]]) {
                await cdp('Emulation.setDeviceMetricsOverride', { width, height, mobile: false, deviceScaleFactor: 1 });
                for (const key of ['templates', 'events']) {
                    await tab(key); await geometry();
                    assert.equal(await state('document.documentElement.dataset.theme'), theme);
                    if (key === 'templates' && theme !== 'system' && width !== 768) await screenshot(`populated-templates-${language}-${theme}-${width}`);
                }
                if (theme !== 'system' && width !== 768) await screenshot(`populated-${language}-${theme}-${width}`);
            }
        }
        for (const scheme of ['light', 'dark']) {
            await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
            await evaluate(`document.querySelector('#preferences [data-theme=${scheme}]').click()`);
            const explicit = await state(`getComputedStyle(root).getPropertyValue('--bg')`);
            await evaluate(`document.querySelector('#preferences [data-theme=system]').click()`);
            assert.equal(await state(`getComputedStyle(root).getPropertyValue('--bg')`), explicit);
        }
        await cdp('Emulation.setEmulatedMedia', { features: [] });
        console.log('PASS: tab arrows/Home/End/Tab, disclosure Enter/Space, visible focus; populated DE/EN Light/Dark/System at 320, 768 and 1280px with 44px targets and no horizontal overflow.');

        await evaluate(`libraryFixture.reset(libraryFixture.empty)`);
        for (const language of ['de', 'en']) for (const theme of ['light', 'dark', 'system']) {
            await evaluate(`libraryFixture.workspace.setLanguage('${language}'); document.querySelector('#preferences [data-theme=${theme}]').click()`);
            await cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 800, mobile: false, deviceScaleFactor: 1 });
            for (const key of ['templates', 'events']) {
                await tab(key); await geometry();
                assert.equal(await state(`root.querySelector('[data-library-panel=${key}] .native-library-empty') !== null`), true);
                assert.equal(await state(`root.querySelectorAll('[data-library-tab]').length`), 2);
                if (theme !== 'system') await screenshot(`empty-${key}-${language}-${theme}-320`);
            }
        }
        assert.equal(await state(`root.querySelectorAll('[data-library-group]').length`), 0);
        await tab('templates'); await click('[data-library-panel=templates] .native-library-actions button:nth-child(2)');
        assert.equal(await state(`root.querySelector('[data-native-import-file]').hidden && !root.querySelector('[data-import-review]')`), true);
        await state(`root.querySelector('[data-native-import-file]').dispatchEvent(new Event('cancel'))`);
        assert.equal(await state(`document.activeElement.matches('[data-import-entry]')`), true);
        await evaluate(`libraryFixture.workspace.setLanguage('de')`);
        assert.equal(await state(`root.querySelector('[data-native-import-file]').hidden`), true);
        await evaluate(`libraryFixture.workspace.setLanguage('en')`);
        const beforeExport = await state('f.writes');
        await click('#data-backup > button');
        assert.deepEqual(await state('JSON.parse(f.downloads.at(-1).text).record.executions'), []);
        assert.equal(await state('f.writes'), beforeExport);
        console.log('PASS: both empty tabs, returning empty experience, direct Import entry/cancel focus, complete local-data export without a Store write.');

        await checkLibraryPagination({ evaluate, cdp, acceptExpectedConfirm, waitForBrowserState,
            click, state, tab, press, geometry, screenshot });

        await evaluate(`(async () => {
            const f = libraryFixture; await f.reset(f.seed);
            const draft = f.planner.prepareNewDraft({ revision: f.seed.revision, templates: f.seed.templates }).draft;
            draft.template.name = 'Sprint planning — unsaved ideas';
            f.templateRecovery.begin(draft);
            const existing = f.planned.prepareDraft(f.seed, 'planned-old').draft;
            f.eventRecovery.begin(existing, 'execution'); existing.template.name = 'My event draft'; f.eventRecovery.checkpoint(existing);
            f.recoveryValues.set('easyTimerEditorDraftRecovery.v1.corrupt', '{bad-json');
            f.templateRecovery.deactivate(); f.eventRecovery.deactivate();
            f.workspace.close(); await f.workspace.open();
        })()`);
        for (const key of ['templates', 'events']) {
            await tab(key);
            assert.equal(await state(`root.querySelector('[data-template-recoveries]').compareDocumentPosition(root.querySelector('[data-library-panel=${key}]')) & Node.DOCUMENT_POSITION_FOLLOWING`), 4);
            assert.equal(await state(`root.querySelectorAll('[data-recovery-status=restorable] .native-recovery-continue').length`), 2);
            assert.equal(await state(`root.querySelector('[data-recovery-status=restorable] textarea').checkVisibility()`), false);
            assert.equal(await state(`[...root.querySelectorAll('[data-recovery-status=restorable]')].every(row =>
                !row.querySelector('[data-recovery-options]').open && row.querySelector('h3').textContent.trim()
                && row.querySelector('time').textContent.trim() && row.querySelector('.native-recovery-continue').checkVisibility()
                && [...row.querySelectorAll('.native-recovery-secondary button')].every(control => !control.checkVisibility()))`), true);
        }
        const recoveryBeforePresentation = await state(`({ raw: f.raw, values: [...f.recoveryValues] })`);
        for (const language of ['de', 'en']) for (const theme of ['light', 'dark', 'system']) {
            await evaluate(`libraryFixture.workspace.setLanguage('${language}'); document.querySelector('#preferences [data-theme=${theme}]').click()`);
            await recoveryHeading(true, language);
            for (const width of [320, 1280]) {
                await cdp('Emulation.setDeviceMetricsOverride', { width, height: 1100, mobile: false, deviceScaleFactor: 1 });
                await geometry(); if (theme !== 'system') await screenshot(`recovery-${language}-${theme}-${width}`);
            }
        }
        await evaluate(`libraryFixture.workspace.setLanguage('en')`);
        await cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 1100, mobile: false, deviceScaleFactor: 1 });
        const collapsedHeight = await state(`[...root.querySelectorAll('[data-recovery-status=restorable]')].reduce((sum, row) => sum + row.getBoundingClientRect().height, 0)`);
        // Opening diagnostics in the same task must not race the native deferred toggle event.
        await evaluate(`(() => {
            const row = libraryFixture.root.querySelector('[data-recovery-status=restorable]');
            row.querySelector('[data-recovery-options] > summary').click();
            row.querySelector('[data-recovery-review]').click();
        })()`);
        assert.equal(await state(`root.querySelector('[data-recovery-options]').open
            && root.querySelector('[data-recovery-status=restorable] textarea').checkVisibility()
            && document.activeElement.matches('textarea')`), true);
        await click('[data-recovery-status=restorable] [data-recovery-review]');
        await click('[data-recovery-options] > summary');
        await wait(`!root.querySelector('[data-recovery-options]').open`);
        await evaluate(`libraryFixture.root.querySelector('[data-recovery-options] > summary').focus()`);
        await press(' ', 32); await wait(`root.querySelector('[data-recovery-options]').open`);
        assert.equal(await state(`getComputedStyle(document.activeElement).outlineStyle !== 'none'
            && document.activeElement.getAttribute('aria-label').includes(root.querySelector('[data-recovery-id] h3').textContent)`), true);
        await press('Tab', 9);
        assert.equal(await state(`document.activeElement.matches('[data-recovery-review]')`), true);
        await press('Enter', 13);
        assert.deepEqual(await state(`(() => {
            const row = root.querySelector('[data-recovery-status=restorable]'), json = row.querySelector('textarea');
            return [json.readOnly, json.checkVisibility(), document.activeElement.tagName,
                row.querySelector('[data-recovery-options]').open, row.querySelector('[data-recovery-review]').getAttribute('aria-expanded')];
        })()`), [true, true, 'TEXTAREA', true, 'true']);
        await click('[data-recovery-status=restorable] [data-recovery-review]');
        assert.equal(await state(`document.activeElement.matches('[data-recovery-review]')
            && document.activeElement.getAttribute('aria-expanded') === 'false'
            && root.querySelector('#' + CSS.escape(document.activeElement.getAttribute('aria-controls'))).hidden`), true);
        await click('[data-recovery-status=restorable]:nth-child(2) [data-recovery-options] > summary');
        await wait(`[...root.querySelectorAll('[data-recovery-options]')].every(node => node.open)`);
        await tab('templates'); await evaluate(`libraryFixture.workspace.setLanguage('de')`);
        assert.equal(await state(`[...root.querySelectorAll('[data-recovery-options]')].every(node =>
            node.open && node.querySelector('summary').textContent === 'Weitere Optionen' && !node.querySelector('textarea').checkVisibility())`), true);
        await evaluate(`libraryFixture.workspace.setLanguage('en')`);
        const expandedHeight = await state(`[...root.querySelectorAll('[data-recovery-status=restorable]')].reduce((sum, row) => sum + row.getBoundingClientRect().height, 0)`);
        assert.ok(collapsedHeight < expandedHeight * .8, 'Collapsed secondary actions save at least 20% height for two ordinary cards at 320px');
        await geometry(); await screenshot('recovery-options-open-en-system-320');
        await evaluate(`libraryFixture.root.querySelector('[data-recovery-options] > summary').focus()`);
        await press('Enter', 13); await wait(`!root.querySelector('[data-recovery-options]').open`);
        assert.equal(await state(`root.querySelectorAll('[data-recovery-options]')[1].open`), true);
        await press(' ', 32); await wait(`root.querySelector('[data-recovery-options]').open`);
        await click('[data-recovery-status=restorable] .native-recovery-secondary button:nth-child(2)');
        assert.equal(await state(`JSON.parse(f.downloads.at(-1).text).recoveryId === root.querySelector('[data-recovery-status=restorable]').dataset.recoveryId`), true);
        const cancelledDiscard = await acceptExpectedConfirm(['Discard the local recovery copy for “Sprint planning — unsaved ideas”? This cannot be undone.'],
            () => click('[data-recovery-status=restorable] .native-recovery-secondary button:last-child'), { accept: false });
        assert.equal(cancelledDiscard.handled, true);
        assert.deepEqual(await state(`({ raw: f.raw, values: [...f.recoveryValues] })`), recoveryBeforePresentation);
        for (const failure of ['failList', 'failEventList']) {
            await evaluate(`(async () => { libraryFixture.${failure} = true; libraryFixture.workspace.close(); await libraryFixture.workspace.open(); })()`);
            for (const language of ['de', 'en']) {
                await evaluate(`libraryFixture.workspace.setLanguage('${language}')`);
                await recoveryHeading(false, language);
                assert.equal(await state(`root.querySelector('[data-template-recoveries] [role=alert]').checkVisibility()
                    && root.querySelector('[data-template-recoveries] button').checkVisibility()`), true);
            }
            assert.equal(await state(`root.querySelector('[data-template-recoveries] [role=alert]').textContent.includes('could not be read')`), true);
            await evaluate(`libraryFixture.${failure} = false`); await click('[data-template-recoveries] button');
            assert.equal(await state(`root.querySelectorAll('[data-recovery-id]').length`), 2);
            assert.equal(await state(`[...root.querySelectorAll('[data-recovery-options]')].every(node => !node.open)`), true);
        }

        // Make one old draft conflict, retain another as pending through the real service/codec.
        await evaluate(`(async () => {
            const f = libraryFixture;
            const draft = f.planned.prepareDraft(f.seed, 'planned-new').draft;
            f.eventRecovery.begin(draft, 'execution'); draft.template.name = 'Pending Event changes'; f.eventRecovery.checkpoint(draft);
            await f.planned.saveDraft(draft, { beforeWrite: ticket => f.eventRecovery.checkpointPending({ kind: 'executionSave', ticket }) });
            f.eventRecovery.deactivate();
            f.workspace.close(); await f.workspace.open();
        })()`);
        assert.equal(await state(`root.querySelectorAll('[data-recovery-status=conflict]').length`), 2);
        assert.equal(await state(`root.querySelector('[data-recovery-status=conflict] .native-recovery-continue')`), null);
        assert.equal(await state(`root.querySelector('[data-recovery-status=pending] .native-recovery-continue').textContent`), 'Review pending save');
        assert.equal(await state(`[...root.querySelector('[data-recovery-status=pending]').querySelectorAll('button')].some(node => node.textContent === 'Discard local draft')`), false);
        assert.equal(await state(`root.querySelector('[data-recovery-options]')`), null);
        for (const language of ['de', 'en']) {
            await evaluate(`libraryFixture.workspace.setLanguage('${language}')`);
            await recoveryHeading(false, language);
            for (const width of [320, 1280]) {
                await cdp('Emulation.setDeviceMetricsOverride', { width, height: 1100, mobile: false, deviceScaleFactor: 1 });
                await geometry(); await screenshot(`recovery-blocked-${language}-system-${width}`);
            }
        }
        await evaluate(`(() => { const f = libraryFixture;
            f.blockedValues = [...f.recoveryValues];
            f.blockedIds = Object.fromEntries([...f.root.querySelectorAll('[data-recovery-id]')].map(row => [row.dataset.recoveryId, row.dataset.recoveryStatus]));
        })()`);
        for (const status of ['conflict', 'pending', 'corrupt']) {
            await evaluate(`(async () => { const f = libraryFixture;
                f.recoveryValues = new Map(f.blockedValues.filter(([key, raw]) => {
                    try { return f.blockedIds[JSON.parse(raw).recoveryId] === '${status}'; } catch { return '${status}' === 'corrupt'; }
                }));
                f.workspace.close(); await f.workspace.open();
            })()`);
            for (const language of ['de', 'en']) {
                await evaluate(`libraryFixture.workspace.setLanguage('${language}')`);
                await recoveryHeading(false, language);
                assert.equal(await state(`root.querySelector('[data-recovery-options]')`), null);
                assert.equal(await state(`[...root.querySelectorAll('textarea')].every(node => !node.checkVisibility())`), true);
                if (status === 'pending') assert.equal(await state(`root.querySelector('.native-recovery-continue').checkVisibility()`), true);
                else if (status === 'corrupt') assert.equal(await state(`root.querySelector('[data-template-recoveries] [role=alert]').checkVisibility()`), true);
                else assert.equal(await state(`root.querySelector('[data-recovery-review]').checkVisibility()`), true);
                await geometry();
            }
        }
        await evaluate(`(async () => { const f = libraryFixture; f.recoveryValues = new Map(f.blockedValues); f.workspace.close(); await f.workspace.open(); })()`);
        const writesBeforeRecheck = await state('f.writes');
        await click('[data-recovery-status=pending] .native-recovery-continue');
        await wait(`Boolean(root.querySelector('[data-native-recheck]'))`);
        assert.equal(await state(`root.querySelector('[data-native-save]').disabled && root.querySelector('[data-native-discard]').disabled`), true);
        await click('[data-native-recheck]'); await wait(`root.querySelector('[data-native-draft-status]')?.textContent === 'Saved'`);
        assert.equal(await state('f.writes'), writesBeforeRecheck);
        await click('[data-native-save-back]');
        await wait(`Boolean(root.querySelector('[role=tablist]'))`);
        console.log('PASS: shared Recovery in both tabs; localized restorable Template/Event names/types/time/actions, deliberate diagnostics/export, corrupt entry, list failure/retry, conflicts and pending Event no-discard/read-only recheck boundaries.');
        console.log('PASS: R-001 ordinary secondary actions use independent, keyboard-operable More options disclosures retained through rerenders; diagnostics stay deliberately closed, export and cancel preserve exact data; >=20% two-card height saving at 320px. R-002 neutral DE/EN headings for pending-only, conflict-only, corrupt-only and failed reads, including partial candidate reads; warnings and pending review stay visible.');

        await evaluate(`(async () => {
            const f = libraryFixture; await f.reset(f.empty);
            const draft = f.planner.prepareNewDraft({ revision: 0, templates: [] }).draft;
            draft.template.name = 'My first Event Template'; f.templateRecovery.begin(draft); f.templateRecovery.deactivate();
            f.workspace.close(); await f.workspace.open();
        })()`);
        for (const language of ['de', 'en']) {
            await evaluate(`libraryFixture.workspace.setLanguage('${language}')`);
            for (const key of ['templates', 'events']) {
                await tab(key);
                assert.equal(await state(`root.querySelector('[data-library-panel=${key}] .native-library-empty').checkVisibility()`), true);
                assert.equal(await state(`root.querySelector('[data-recovery-status=restorable] .native-recovery-continue').checkVisibility()`), true);
                await geometry();
            }
        }
        await screenshot('recovery-empty-en-system-1280');
        await click('[data-recovery-status=restorable] .native-recovery-continue');
        await wait(`root.querySelector('[data-field=name]')?.value === 'My first Event Template'`);
        await evaluate(`(() => { const field = libraryFixture.root.querySelector('[data-field=name]'); field.value += ' continued'; field.dispatchEvent(new Event('input')); })()`);
        const firstDiscard = await acceptExpectedConfirm(['Discard this unsaved draft and its local recovery copy? This cannot be undone.'], () => click('[data-native-discard]'));
        assert.equal(firstDiscard.handled, true);
        await wait(`Boolean(root.querySelector('[role=tablist]'))`);
        assert.equal(await state(`Boolean(root.querySelector('[data-template-recoveries]'))`), false);
        console.log('PASS: ordinary Recovery coexists with both genuinely empty tabs in DE/EN, continues the named draft and disappears after confirmed discard.');

        // The existing reader accepts safe integers beyond JavaScript Date's range.
        await evaluate(`(async () => {
            const f = libraryFixture; const draft = f.planner.prepareNewDraft({ revision: 0, templates: [] }).draft;
            f.templateRecovery.begin(draft); f.templateRecovery.deactivate();
            for (const [key, raw] of f.recoveryValues) {
                const record = JSON.parse(raw); record.savedAt = Number.MAX_SAFE_INTEGER;
                f.recoveryValues.set(key, JSON.stringify(record));
            }
            f.workspace.close(); await f.workspace.open();
        })()`);
        for (const [language, message] of [['de', 'Zeitpunkt nicht darstellbar'], ['en', 'Time unavailable']]) {
            await evaluate(`libraryFixture.workspace.setLanguage('${language}')`);
            assert.equal(await state(`root.querySelector('[data-recovery-id]').textContent.includes('${message}')`), true);
            assert.equal(await state(`root.querySelector('[data-recovery-id] time')`), null);
        }
        await click('[data-recovery-status=restorable] [data-recovery-options] > summary');
        await click('[data-recovery-status=restorable] .native-recovery-secondary button:nth-child(2)');
        assert.equal(await state(`JSON.parse(f.downloads.at(-1).text).savedAt === Number.MAX_SAFE_INTEGER`), true);
        console.log('PASS: reader-valid out-of-Date-range checkpoints remain visible/exportable with localized fallback and unchanged eligibility/raw recovery data.');

        const beforeNotice = await state('f.raw');
        await evaluate(`libraryFixture.failRemoveConfirmation = true`);
        const noticeDiscard = await acceptExpectedConfirm(['Discard the local recovery copy for “Unnamed draft”? This cannot be undone.'],
            () => click('[data-recovery-status=restorable] .native-recovery-secondary button:last-child'));
        assert.equal(noticeDiscard.handled, true);
        assert.equal(await state(`root.querySelectorAll('[data-recovery-id]').length`), 0);
        for (const language of ['de', 'en']) {
            await evaluate(`libraryFixture.workspace.setLanguage('${language}')`);
            await recoveryHeading(false, language);
            assert.equal(await state(`root.querySelector('[data-template-recoveries] [role=alert]').checkVisibility()`), true);
        }
        assert.equal(await state('f.raw'), beforeNotice);
        await evaluate(`libraryFixture.failRemoveConfirmation = false`);
        console.log('PASS: R-002 a notice-only Recovery area keeps its actionable alert and neutral DE/EN heading after unconfirmed removal, without an authoritative write.');

        // A conflict discovered only on Continue must report the block without opening JSON.
        await evaluate(`(async () => {
            const f = libraryFixture; await f.reset(f.empty);
            const draft = f.planner.prepareNewDraft({ revision: 0, templates: [] }).draft;
            f.templateRecovery.begin(draft); f.templateRecovery.deactivate();
            f.workspace.close(); await f.workspace.open();
            f.raw = JSON.stringify({ ...f.empty, revision: 1 });
        })()`);
        const beforeConflict = await state(`({ raw: f.raw, values: [...f.recoveryValues], writes: f.writes })`);
        await click('[data-recovery-status=restorable] .native-recovery-continue');
        await wait(`Boolean(root.querySelector('[data-recovery-status=conflict]'))`);
        await recoveryHeading(false, 'en');
        assert.equal(await state(`root.querySelector('[data-template-recoveries] [role=alert]').checkVisibility()
            && !root.querySelector('[data-recovery-status=conflict] textarea').checkVisibility()
            && root.querySelector('[data-recovery-review]').getAttribute('aria-expanded') === 'false'`), true);
        assert.equal(await state(`root.querySelector('[data-recovery-status=conflict] .native-recovery-continue')`), null);
        assert.deepEqual(await state(`({ raw: f.raw, values: [...f.recoveryValues], writes: f.writes })`), beforeConflict);
        await click('[data-recovery-review]');
        assert.equal(await state(`root.querySelector('[data-recovery-status=conflict] textarea').checkVisibility()
            && document.activeElement.matches('textarea')`), true);
        console.log('PASS: R-001/R-002 late adoption conflict keeps the warning and diagnostics action visible, opens JSON only on request, uses the neutral heading and changes no persisted data.');

        await evaluate(`libraryFixture.reset({ ...libraryFixture.empty, revision: 1, templates: libraryFixture.seed.templates })`);
        await tab('events'); assert.equal(await state(`root.querySelector('.native-library-empty') !== null`), true);
        await evaluate(`libraryFixture.reset({ ...libraryFixture.seed, templates: [] })`);
        assert.equal(await selected(), 'templates');
        assert.equal(await state(`root.querySelector('[data-library-panel=templates] .native-library-empty') !== null`), true);
        await tab('events'); assert.equal(await state(`root.querySelectorAll('[data-library-group]').length`), 4);
        console.log('PASS: tab-specific emptiness when only the other entity type exists; fresh open resets selection and disclosure defaults.');
    } finally {
        await evaluate(`(() => { const f = libraryFixture;
            if (!f.workspace.close()) throw Error('Library fixture cleanup cannot bypass protected work');
            f.root.remove(); f.primaryViews.forEach(([node, style]) => {
                if (style === null) node.removeAttribute('style'); else node.setAttribute('style', style);
            });
            document.body.className = f.originalClass;
            document.querySelector('#preferences [data-theme=' + f.originalTheme + ']').click();
        })()`);
        await cdp('Emulation.clearDeviceMetricsOverride');
        await cdp('Emulation.setEmulatedMedia', { features: [] });
    }
}
