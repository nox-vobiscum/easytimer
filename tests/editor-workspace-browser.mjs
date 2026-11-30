import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { EDITOR_DRAFT_RECOVERY_PREFIX, validateEditorDraftRecoveryRecord } from '../src/js/editor-draft-recovery.mjs';
import { EDITOR_STORAGE_KEY, validateEditorStoreRecord } from '../src/js/editor-storage.mjs';

export async function checkNativeDraftReload({ evaluate, cdp, origin }) {
    async function wait(expression) {
        for (let i = 0; i < 100; i++) {
            if (await evaluate(expression)) return;
            await delay(50);
        }
        assert.fail('Draft reload wait failed: ' + expression);
    }
    const click = selector => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
    const action = (label, container = '#planner') => evaluate(`(() => {
        const button = [...document.querySelectorAll(${JSON.stringify(container + ' button')})]
            .find(node => node.getClientRects().length && node.textContent.trim() === ${JSON.stringify(label)});
        if (!button) throw Error('Missing draft action: ' + ${JSON.stringify(label)});
        button.click();
    })()`);
    const leaveEditor = () => evaluate(`(() => {
        const root = document.querySelector('#planner');
        const discard = root.querySelector('[data-native-discard]');
        (discard && !discard.hidden ? discard : root.querySelector('[data-native-save-back]')).click();
    })()`);
    const field = (selector, value) => evaluate(`(() => {
        const input = document.querySelector(${JSON.stringify('#planner ' + selector)});
        input.value = ${JSON.stringify(value)};
        input.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    const readStore = () => evaluate(`localStorage.getItem(${JSON.stringify(EDITOR_STORAGE_KEY)})`);
    const recoveryKeys = () => evaluate(`Object.keys(localStorage).filter(key => key.startsWith(${JSON.stringify(EDITOR_DRAFT_RECOVERY_PREFIX)}))`);
    const readRecovery = async key => validateEditorDraftRecoveryRecord(JSON.parse(
        await evaluate(`localStorage.getItem(${JSON.stringify(key)})`)));
    const phases = '#planner [data-native-phase-id]';
    const phase = index => `.phase-list > li:nth-child(${index})`;
    const reloadLibrary = async () => {
        const previous = await evaluate('performance.timeOrigin');
        await cdp('Page.reload');
        await wait(`performance.timeOrigin !== ${previous} && document.querySelector('main:not([aria-busy])')
            && document.querySelector('body.planner-open #planner .planner-top')`);
        await wait(`Array.from(document.querySelectorAll('#planner button')).some(b => b.textContent === 'New Event Template')`);
    };
    await cdp('Page.navigate', { url: origin + '/' });
    await wait(`location.origin === ${JSON.stringify(origin)} && document.body?.dataset.mode === 'home'
        && document.querySelector('main:not([aria-busy]) #home-view:not([hidden])')`);
    await click('[data-language="en"]');
    assert.deepEqual(await recoveryKeys(), []);
    const initialStore = await readStore();
    const initialRevision = initialStore === null ? 0 : validateEditorStoreRecord(JSON.parse(initialStore)).revision;
    await click('#home-editor');
    await wait(`Array.from(document.querySelectorAll('#planner button')).some(b => b.textContent === 'New Event Template')`);
    await action('New Event Template');
    await field('[data-field="name"]', 'Native draft reload');
    for (const [index, title, duration] of [[1, 'Welcome', '5'], [2, 'Discussion', '12']]) {
        await action('Add phase');
        await field(phase(index) + ' [data-field="title"]', title);
        await field(phase(index) + ' [data-field="duration"]', duration);
    }
    await click('#planner ' + phase(2) + ' [data-action="details"]');
    await field(phase(2) + ' [data-field="notes"]', 'Capture decisions and open questions');
    const keys = await recoveryKeys();
    assert.equal(keys.length, 1);
    const [key] = keys, before = await readRecovery(key);
    const expectedPhases = [['Welcome', 300, ''], ['Discussion', 720, 'Capture decisions and open questions']];
    assert.deepEqual(before.draft.template.phases.map(p => [p.title, p.durationSeconds, p.notes]), expectedPhases);
    assert.equal(before.draft.template.name, 'Native draft reload');
    assert.equal(before.state, 'draft');
    assert.equal(await readStore(), initialStore, 'Draft checkpoint makes no authoritative write');

    await reloadLibrary();
    const row = `#planner [data-recovery-id="${before.recoveryId}"]`;
    await wait(`Boolean(document.querySelector(${JSON.stringify(row)}))`);
    assert.equal(await evaluate(`Boolean(document.querySelector('#planner [data-field="name"]'))`), false);
    assert.deepEqual(await readRecovery(key), before);
    await action('Restore', row);
    await wait(`Boolean(document.querySelector('#planner [data-field="name"]'))`);
    assert.equal(await evaluate(`document.querySelector('#planner [data-field="name"]').value`), before.draft.template.name);
    assert.deepEqual(await evaluate(`[...document.querySelectorAll(${JSON.stringify(phases)})].map(p => [
        p.dataset.nativePhaseId, p.querySelector('[data-field="title"]').value,
        Number(p.querySelector('[data-field="duration"]').value) * 60, p.querySelector('[data-field="notes"]').value
    ])`), before.draft.template.phases.map(p => [p.id, p.title, p.durationSeconds, p.notes]));
    await field('[data-field="name"]', 'Native draft reload, continued');
    const continued = await readRecovery(key);
    assert.deepEqual(await recoveryKeys(), [key]);
    assert.equal(continued.recoveryId, before.recoveryId);
    assert.equal(continued.contextId, before.contextId);
    assert.ok(continued.savedAt > before.savedAt);
    assert.equal(await readStore(), initialStore);
    await action('Save');
    await wait(`(document.querySelector('#planner').querySelector('[data-native-draft-status]')?.textContent === 'Saved') &&
        document.querySelector('#planner [data-native-save]')?.disabled`);
    const savedRaw = await readStore(), saved = validateEditorStoreRecord(JSON.parse(savedRaw));
    assert.equal(saved.revision, initialRevision + 1, 'Exactly one authoritative revision was added');
    assert.equal(saved.templates.length, 1);
    const [template] = saved.templates;
    const { id, ...plan } = continued.draft.template;
    assert.equal(template.id, id);
    assert.equal(template.revision, 1);
    assert.deepEqual(template.plan, plan);
    assert.deepEqual(await recoveryKeys(), []);
    await evaluate("document.querySelector('#planner form').requestSubmit()");
    assert.equal(await readStore(), savedRaw, 'A programmatic repeat of clean Save performs no write');
    await field('[data-field="name"]', '  Native draft second Save  ');
    const [nextKey] = await recoveryKeys();
    assert.ok(nextKey && nextKey !== key);
    const next = await readRecovery(nextKey);
    assert.equal(next.entityId, id);
    assert.equal(next.baseline.mode, 'update');
    assert.equal(next.baseline.expectedTemplateRevision, template.revision);
    assert.equal(next.baseline.expectedAggregateRevision, saved.revision);
    assert.deepEqual(next.baseline.template, { id, ...template.plan });
    // Reproduce a reload where the previous create checkpoint survived the Store commit.
    await evaluate(`localStorage.setItem(${JSON.stringify(key)}, ${JSON.stringify(JSON.stringify(continued))})`);
    await reloadLibrary();
    assert.equal(await evaluate(`[...document.querySelector(${JSON.stringify(row)}).querySelectorAll('button')]
        .some(button => button.textContent === 'Restore')`), false, 'The stale create checkpoint cannot reopen a writable draft');
    assert.equal(await readStore(), savedRaw);
    await action('Restore', `#planner [data-recovery-id="${next.recoveryId}"]`);
    await wait(`document.querySelector('#planner [data-field="name"]')?.value === '  Native draft second Save  '`);
    await action('Save');
    await wait(`document.querySelector('#planner [data-field="name"]')?.value === 'Native draft second Save'
        && document.querySelector('#planner [data-native-save]')?.disabled`);
    const secondRaw = await readStore();
    const second = validateEditorStoreRecord(JSON.parse(secondRaw));
    assert.equal(second.revision, saved.revision + 1);
    assert.deepEqual(second.templates, [{ ...template, revision: 2, plan: { ...template.plan, name: 'Native draft second Save' } }]);
    assert.deepEqual(await recoveryKeys(), [key], 'Only the owned update checkpoint was retired');
    await reloadLibrary();
    await action('Edit');
    await wait(`document.querySelector('#planner [data-field="name"]')?.value === 'Native draft second Save'
        && document.querySelector('#planner [data-native-save]')?.disabled`);
    assert.equal(await readStore(), secondRaw);
    await leaveEditor();
    await action('New Event Template');
    assert.equal(await evaluate(`document.querySelector('#planner [data-native-save]').disabled`), false);
    assert.equal(await evaluate(`(document.querySelector('#planner').querySelector('[data-native-draft-status]')?.textContent === 'Saved')`), false);
    await evaluate(`(() => {
        const confirm = window.confirm;
        window.confirm = () => { throw new Error('Untouched draft asked for dirty confirmation'); };
        try { document.querySelector('#planner [data-native-discard]').click(); }
        finally { window.confirm = confirm; }
    })()`);
    await wait(`!document.querySelector('#planner [data-native-save]')`);
    assert.equal(await readStore(), secondRaw);
    console.log('PASS: reload and confirmed Save preserve one Template identity, canonical baseline and a recoverable first edit; clean Save and stale create recovery write nothing.');

    await action('Plan Event');
    const unchangedKeys = await recoveryKeys();
    const unchangedKey = unchangedKeys.find(item => item !== key);
    const unchanged = await readRecovery(unchangedKey);
    assert.equal(unchanged.editorKind, 'newExecution');
    assert.equal(await evaluate(`document.querySelector('#planner [data-native-save]').disabled`), false);
    await action('Save');
    await wait(`(document.querySelector('#planner').querySelector('[data-native-draft-status]')?.textContent === 'Saved') && document.querySelector('#planner [data-native-save]')?.disabled`);
    const copied = validateEditorStoreRecord(JSON.parse(await readStore()));
    assert.equal(copied.revision, second.revision + 1);
    assert.equal(copied.executions[0].execution.revision, 1);
    assert.deepEqual(copied.executions[0].execution.currentPlan, copied.templates[0].plan);
    await leaveEditor();
    await action('Plan Event');
    await field('[data-field="name"]', '  Event reload  ');
    await field(phase(1) + ' [data-field="duration"]', '1x');
    const eventKey = (await recoveryKeys()).find(item => item !== key);
    const eventDraft = await readRecovery(eventKey);
    assert.equal(eventDraft.editorKind, 'newExecution');
    assert.equal(eventDraft.draft.template.phases[0].durationSeconds, '1x');
    const beforeEventSave = await readStore();
    await reloadLibrary();
    await action('Restore', `#planner [data-recovery-id="${eventDraft.recoveryId}"]`);
    await wait(`document.querySelector('#planner [data-field="name"]')?.value === '  Event reload  '`);
    assert.equal(await evaluate(`document.querySelector('#planner [data-field="duration"]').value`), '1x');
    assert.equal(await readStore(), beforeEventSave);
    await field(phase(1) + ' [data-field="duration"]', '7');
    await action('Save');
    await wait(`(document.querySelector('#planner').querySelector('[data-native-draft-status]')?.textContent === 'Saved') && document.querySelector('#planner [data-native-save]')?.disabled`);
    const eventSaved = validateEditorStoreRecord(JSON.parse(await readStore()));
    const event = eventSaved.executions.find(entry => entry.execution.currentPlan.name === 'Event reload').execution;
    assert.equal(eventSaved.revision, copied.revision + 1, 'First Event Save adds exactly one aggregate revision');
    assert.equal(event.revision, 1);
    assert.deepEqual(event.currentPlan.phases.map(p => p.id), eventDraft.draft.template.phases.map(p => p.id));
    assert.deepEqual(eventSaved.templates, copied.templates);
    await field('[data-field="prepared"]', 'Recovered existing Event edit');
    const persistedKey = (await recoveryKeys()).find(item => item !== key);
    assert.notEqual(persistedKey, eventKey);
    const persistedDraft = await readRecovery(persistedKey);
    assert.equal(persistedDraft.editorKind, 'execution');
    assert.equal(persistedDraft.baseline.executionId, event.id);
    assert.equal(persistedDraft.baseline.expectedExecutionRevision, 1);
    assert.equal(persistedDraft.baseline.expectedAggregateRevision, eventSaved.revision);
    await reloadLibrary();
    await action('Restore', `#planner [data-recovery-id="${persistedDraft.recoveryId}"]`);
    await wait(`document.querySelector('#planner [data-field="prepared"]')?.value === 'Recovered existing Event edit'`);
    await action('Save');
    await wait(`(document.querySelector('#planner').querySelector('[data-native-draft-status]')?.textContent === 'Saved') && document.querySelector('#planner [data-native-save]')?.disabled`);
    const eventUpdated = validateEditorStoreRecord(JSON.parse(await readStore()));
    assert.equal(eventUpdated.revision, eventSaved.revision + 1);
    assert.equal(eventUpdated.executions.find(entry => entry.execution.id === event.id).execution.revision, 2);
    assert.deepEqual(await recoveryKeys(), [key], 'Event rollover retains the unrelated stale Template checkpoint');
    await leaveEditor();
    console.log('PASS: production App localStorage restores new and existing Event drafts across real document reload, preserves invalid text and phase IDs, saves an unchanged copy atomically and updates the same Event.');

    await action('Plan Event');
    await field('[data-field="name"]', 'Event pending reload');
    const injectReadbackFailure = () => evaluate(`(() => {
        const get = Storage.prototype.getItem, set = Storage.prototype.setItem; let fail = false;
        Storage.prototype.setItem = function(key, value) { set.call(this, key, value); if (key === 'easyTimerEditor.v1') fail = true; };
        Storage.prototype.getItem = function(key) {
            if (key === 'easyTimerEditor.v1' && fail) { fail = false; throw Error('One-shot Store readback failure'); }
            return get.call(this, key);
        };
    })()`);
    for (const kind of ['executionCreate', 'executionSave']) {
        if (kind === 'executionSave') await field('[data-field="prepared"]', 'Pending existing Event update');
        await injectReadbackFailure();
        await action('Save & Back');
        await wait(`document.querySelector('#planner').textContent.includes('write acknowledgement is uncertain')`);
        const pendingKey = (await recoveryKeys()).find(item => item !== key);
        const pendingDraft = await readRecovery(pendingKey);
        assert.equal(pendingDraft.pending.kind, kind);
        const committedBeforeReload = await readStore();
        await reloadLibrary();
        await action('Restore', `#planner [data-recovery-id="${pendingDraft.recoveryId}"]`);
        await wait(`Boolean(document.querySelector('#planner [data-native-recheck]'))`);
        assert.equal(await evaluate(`document.querySelector('#planner [data-native-save]').disabled`), true);
        await action('Recheck without writing');
        await wait(`(document.querySelector('#planner').querySelector('[data-native-draft-status]')?.textContent === 'Saved') && document.querySelector('#planner [data-native-save]')?.disabled`);
        assert.equal(await readStore(), committedBeforeReload, 'Restored pending ' + kind + ' reconciles without a write');
        assert.equal(await evaluate(`document.querySelector('#planner [data-native-save-back]').textContent`),
            'Back to Library', 'Real document reload drops Save & Back intent; target Recheck stays in the Editor');
    }
    await leaveEditor();
    console.log('PASS: production App restores durable create/update tickets across real document reload and confirms each exact target with zero authoritative Recheck writes.');
}

export async function checkNativeEditorWorkspace({ evaluate, click, cdp, acceptExpectedConfirm }) {
    const recoveryDiscardConfirm = 'Discard this unsaved draft and its local recovery copy? This cannot be undone.';
    const press = async (key, code, virtualKey) => {
        await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: virtualKey });
        await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: virtualKey });
    };
    const action = (label, within = '#native-editor-workspace-fixture') => evaluate(`(() => {
        const root = document.querySelector(${JSON.stringify(within)});
        const button = [...root.querySelectorAll('button')].find(node =>
            node.getClientRects().length && node.textContent.trim() === ${JSON.stringify(label)});
        if (!button) throw new Error('Missing action: ' + ${JSON.stringify(label)});
        button.click();
    })()`);
    const rowAction = async (heading, label, id = null, waitForEditor = true) => {
        await evaluate(`(() => {
        const id = ${JSON.stringify(id)};
        const row = [...document.querySelectorAll('#native-editor-workspace-fixture .template-library li')]
            .find(node => node.querySelector('h3')?.textContent === ${JSON.stringify(heading)}
                && (id === null || node.querySelector('h3 + p')?.textContent.startsWith('ID: ' + id + ' · ')));
        const button = [...row.querySelectorAll('button')].find(node => node.textContent.trim() === ${JSON.stringify(label)});
        if (!button) throw new Error('Missing row action'); button.click();
    })()`);
        if (label === 'Edit' && waitForEditor) {
            for (let i = 0; i < 100; i++) {
                if (await evaluate("Boolean(nativeWorkspaceFixture.root.querySelector('[data-native-save]'))")) return;
                await delay(20);
            }
            assert.fail('Row Edit did not settle into the current Editor');
        }
    };
    const leaveEditor = () => evaluate(`(() => {
        const root = nativeWorkspaceFixture.root;
        const discard = root.querySelector('[data-native-discard]');
        (discard && !discard.hidden ? discard : root.querySelector('[data-native-save-back]')).click();
    })()`);
    const field = (selector, value, event = 'input') => evaluate(`(() => {
        const input = document.querySelector(${JSON.stringify(`#native-editor-workspace-fixture ${selector}`)});
        input.value = ${JSON.stringify(value)}; input.dispatchEvent(new Event(${JSON.stringify(event)}, { bubbles: true }));
    })()`);
    const recoveryWriteCount = () => evaluate(`nativeWorkspaceFixture.recoveryCalls
        .filter(([operation]) => operation === 'set').length`);
    const recoveryState = () => evaluate(`(() => {
        const f = nativeWorkspaceFixture;
        return {
            writes: f.recoveryCalls.filter(([operation]) => operation === 'set').length,
            record: JSON.parse([...f.recoveryValues.values()].at(-1)),
        };
    })()`);
    const expectRecoveryCheckpoint = async (before, project, expected, message) => {
        const state = await recoveryState();
        assert.equal(state.writes, before + 1, `${message}: one synchronous Recovery write`);
        assert.deepEqual(project(state.record.draft.template), expected, message);
    };
    let recoveryWritesBefore;
    let testFailed = false;
    try {
        await cdp('Emulation.setDeviceMetricsOverride', {
            width: 1280, height: 800, screenWidth: 1280, screenHeight: 800, mobile: false, deviceScaleFactor: 1,
        });
        assert.equal(await evaluate(`document.querySelector('[data-native-editor-workspace]')`), null,
            'public native Workspace remains unmounted until requested');
        await evaluate(`(async () => {
            const [workspaceModule, plannerModule, integrationModule, writerModule, storeModule, importModule,
                launchModule, domain, runtimeModule, recoveryStoreModule, recoveryServiceModule] = await Promise.all([
                import('/js/editor-workspace.mjs'), import('/js/editor-planner-service.mjs'),
                import('/js/editor-template-integration.mjs'), import('/js/editor-storage-lock.mjs'),
                import('/js/editor-storage.mjs'), import('/js/editor-template-import.mjs'), import('/js/editor-launch-service.mjs'),
                import('/js/editor-domain.mjs'), import('/js/execution-runtime.mjs'),
                import('/js/editor-draft-recovery.mjs'), import('/js/editor-template-draft-recovery-service.mjs'),
            ]);
            const f = window.nativeWorkspaceFixture = {
                raw: null, writes: 0, keys: [], uncertainOnSet: false, throwReadback: false,
                downloads: [], closeCalls: [], phase: 0, execution: 0, imported: 0,
                publicState: {
                    mode: document.body.dataset.mode,
                    time: document.querySelector('#time').textContent,
                    plannerOpen: document.body.classList.contains('planner-open'),
                    v1: localStorage.getItem('easyTimerTemplates'),
                },
            };
            const basePlan = {
                name: 'Lifecycle source', category: 'workshop', transitionMode: 'manual',
                preparedInformation: 'Lifecycle information',
                phases: [
                    { id: 'seed-a', title: 'Opening', durationSeconds: 600, category: 'presentation', notes: 'Welcome', resources: [] },
                    { id: 'seed-b', title: 'Work', durationSeconds: 1200, category: 'breakout', notes: '', resources: [] },
                ],
            };
            const template = domain.validateTemplate({ schemaVersion: 2, kind: 'template', id: 'seed-template', revision: 1, plan: basePlan });
            const planned = domain.createPlannedExecution(template, 'planned-seed');
            const active = domain.activatePlannedExecution(domain.createPlannedExecution(template, 'active-seed'));
            const suspended = domain.suspendReadyExecution(domain.activatePlannedExecution(domain.createPlannedExecution(template, 'suspended-seed')));
            const started = domain.startActiveExecution(
                domain.activatePlannedExecution(domain.createPlannedExecution(template, 'completed-seed')),
                'completed-attempt', 1000, 'completed-run',
            );
            const completed = domain.completeStartedExecution(started, {
                completedAt: 1000, workshopOvertimeMs: 0, workshopNotes: { rundown: '', phases: [] },
            });
            f.raw = JSON.stringify(storeModule.validateEditorStoreRecord({
                schemaVersion: 1, revision: 1, templates: [template],
                executions: [
                    { execution: planned, suspendedCheckpoint: null },
                    { execution: active, suspendedCheckpoint: null },
                    { execution: suspended, suspendedCheckpoint: null },
                    { execution: completed, suspendedCheckpoint: null },
                ],
                activeRuntime: runtimeModule.prepareReadyExecutionRuntime(active, 'active-run', 1000),
            }));
            const storage = {
                getItem(key) {
                    if (key !== 'easyTimerEditor.v1') throw new Error('V1 storage access');
                    f.keys.push(key);
                    if (f.throwReadback) { f.throwReadback = false; throw new Error('uncertain'); }
                    return f.raw;
                },
                setItem(key, value) {
                    if (key !== 'easyTimerEditor.v1') throw new Error('V1 storage access');
                    if (f.rejectStoreWrite) { f.rejectStoreWrite = false; throw new Error('Store write rejected'); }
                    f.keys.push(key); f.writes += 1; f.raw = value;
                    if (f.uncertainOnSet) { f.uncertainOnSet = false; f.throwReadback = true; }
                },
            };
            f.writer = writerModule.createEditorStoreWriter({ getStorage: () => storage, locks: navigator.locks });
            f.recoveryValues = new Map(); f.recoveryCalls = []; f.recoveryIdentity = 0;
            const recoveryStorage = {
                get length() { return f.recoveryValues.size; },
                key(index) { return [...f.recoveryValues.keys()][index] ?? null; },
                getItem(key) {
                    f.recoveryCalls.push(['get', key]);
                    if (f.recoveryReadFailures > 0) {
                        f.recoveryReadFailures -= 1; throw new Error('recovery read failure');
                    }
                    if (f.recoveryThrowReadback) { f.recoveryThrowReadback = false; throw new Error('recovery readback failure'); }
                    return f.recoveryValues.get(key) ?? null;
                },
                setItem(key, value) {
                    f.recoveryCalls.push(['set', key]);
                    if (f.recoveryFailSet) { f.recoveryFailSet = false; throw new Error('recovery write failure'); }
                    f.recoveryValues.set(key, value);
                    if (f.recoveryUnconfirmedOnSet) {
                        f.recoveryUnconfirmedOnSet = false; f.recoveryThrowReadback = true;
                    }
                },
                removeItem(key) {
                    f.recoveryCalls.push(['remove', key]);
                    if (f.recoveryFailRemove) { f.recoveryFailRemove = false; throw new Error('recovery remove failure'); }
                    f.recoveryValues.delete(key);
                    if (f.recoveryUnconfirmedRemove) {
                        f.recoveryUnconfirmedRemove = false; f.recoveryReadFailures = 2;
                    }
                },
            };
            f.recoveryErrors = [];
            const baseRecoveryStore = recoveryStoreModule.createEditorDraftRecoveryStore(recoveryStorage);
            f.recoveryStore = baseRecoveryStore;
            f.recoveryServiceFactory = recoveryServiceModule.createNativeTemplateDraftRecoveryService;
            const recoveryStore = {
                create(record) {
                    try { return baseRecoveryStore.create(record); }
                    catch (error) { f.recoveryErrors.push(error.message); throw error; }
                },
                update(record, expectedSavedAt) {
                    try { return baseRecoveryStore.update(record, expectedSavedAt); }
                    catch (error) { f.recoveryErrors.push(error.message); throw error; }
                },
                read(recoveryId) {
                    if (f.recoveryFailServiceReadOnce) {
                        f.recoveryFailServiceReadOnce = false;
                        throw new DOMException('Recovery storage access denied.', 'SecurityError');
                    }
                    return baseRecoveryStore.read(recoveryId);
                },
                list() { return baseRecoveryStore.list(); },
                remove(recoveryId, expectedSavedAt) {
                    try { return baseRecoveryStore.remove(recoveryId, expectedSavedAt); }
                    catch (error) { f.recoveryErrors.push(error.message); throw error; }
                },
            };
            f.templateRecovery = recoveryServiceModule.createNativeTemplateDraftRecoveryService({
                store: recoveryStore,
                createId: kind => kind + '-' + (++f.recoveryIdentity),
                now: () => 1000,
            });
            f.eventRecovery = recoveryServiceModule.createNativeEventDraftRecoveryService({
                store: recoveryStore, createId: kind => kind + '-' + (++f.recoveryIdentity), now: () => 1000,
            });
            const basePlanner = plannerModule.createNativePlannerService({
                integration: integrationModule.createNativeEditorTemplateIntegration({ writer: f.writer }),
                createId: () => 'template-' + (++f.imported),
            });
            const basePlanned = plannerModule.createNativePlannedExecutionService({ writer: f.writer,
                createId: () => 'execution-' + (++f.execution) });
            const baseLaunch = launchModule.createNativeSessionLaunchService({
                writer: f.writer,
                runtimeBridge: { activatePlanned() { throw new Error('runtime side effect'); }, reconcilePendingActivation() { throw new Error('runtime side effect'); } },
                createExecutionId: () => 'execution-' + (++f.execution),
            });
            const baseImporter = importModule.createNativeTemplateImportService({ writer: f.writer, createId: () => 'import-' + (++f.imported) });
            f.calls = { templateSave: 0, templateRecheck: 0, executionSave: 0, executionCreate: 0, plan: 0,
                delete: 0, deleteRecheck: 0, import: 0, importRecheck: 0 };
            f.tickets = {}; f.recheckTickets = {}; f.gates = {};
            f.workspaceReads = 0; f.executionReads = 0; f.installedRecords = []; f.navigationBarrier = Promise.resolve();
            f.hold = name => {
                let release; const promise = new Promise(resolve => { release = resolve; });
                f.gates[name] = { promise, release };
            };
            f.waitForGate = async name => { if (f.gates[name]) await f.gates[name].promise; };
            f.release = name => { f.gates[name]?.release(); delete f.gates[name]; };
            const tracked = (owner, method, name, ticketName = name) => async (...args) => {
                f.calls[name] += 1; await f.waitForGate(name);
                const result = await owner[method](...args);
                if (result.reconciliation) f.tickets[ticketName] = result.reconciliation;
                return result;
            };
            f.planner = {
                ...basePlanner,
                async loadWorkspace() {
                    f.workspaceReads += 1;
                    await f.waitForGate('workspaceLoad');
                    if (f.failWorkspaceLoadOnce) {
                        f.failWorkspaceLoadOnce = false;
                        return { status: 'error', error: { type: 'storage', code: 'storageRead' } };
                    }
                    return basePlanner.loadWorkspace();
                },
                saveDraft: tracked(basePlanner, 'saveDraft', 'templateSave'),
                deleteTemplate: tracked(basePlanner, 'deleteTemplate', 'delete'),
                async reconcileSave(ticket) {
                    f.calls.templateRecheck += 1; f.recheckTickets.template = ticket;
                    return basePlanner.reconcileSave(ticket);
                },
                async reconcileDelete(ticket) {
                    f.calls.deleteRecheck += 1; f.recheckTickets.delete = ticket;
                    return basePlanner.reconcileDelete(ticket);
                },
            };
            f.planned = {
                ...basePlanned,
                async loadDraft(id) {
                    const result = await basePlanned.loadDraft(id);
                    f.executionReads += 1;
                    await f.waitForGate('executionRead-' + id);
                    if (f.failExecutionReadOnce) { f.failExecutionReadOnce = false; throw new Error('read interrupted'); }
                    return result;
                },
                saveNewDraft: tracked(basePlanned, 'saveNewDraft', 'executionCreate'),
                saveDraft: tracked(basePlanned, 'saveDraft', 'executionSave'),
            };
            f.launch = {
                ...baseLaunch,
                planFromTemplate: tracked(baseLaunch, 'planFromTemplate', 'plan'),
            };
            f.importer = {
                ...baseImporter,
                persistImport: tracked(baseImporter, 'persistImport', 'import'),
                async reconcileImport(ticket) {
                    f.calls.importRecheck += 1; f.recheckTickets.import = ticket;
                    return baseImporter.reconcileImport(ticket);
                },
            };
            f.mountWorkspace = async () => {
                f.root = document.createElement('section'); f.root.id = 'native-editor-workspace-fixture';
                document.querySelector('main').append(f.root);
                f.workspace = workspaceModule.createNativeEditorWorkspace({
                    root: f.root, plannerService: f.planner, plannedExecutionService: f.planned,
                    launchService: f.launch, importService: f.importer,
                    templateRecovery: f.templateRecovery, eventRecovery: f.eventRecovery,
                    readNavigationWorkspace(isCurrent) {
                        const read = f.navigationBarrier.then(() => isCurrent() ? f.planner.loadWorkspace() : null);
                        f.navigationBarrier = read.then(() => {}, () => {});
                        return read;
                    },
                    onRecord: record => f.installedRecords.push(record),
                    createPhaseId: () => 'phase-' + (++f.phase),
                    downloadTemplate: file => f.downloads.push(file),
                    onClose: options => f.closeCalls.push(options),
                });
                await f.workspace.open();
            };
            f.reloadWorkspace = async () => { f.root.remove(); f.templateRecovery.deactivate(); f.eventRecovery.deactivate(); await f.mountWorkspace(); };
            await f.mountWorkspace();
        })()`);

        assert.deepEqual(await evaluate(`(() => {
            const root = nativeWorkspaceFixture.root;
            return [root.dataset.nativeEditorWorkspace === '', root.querySelector('h1').textContent,
                [...root.querySelectorAll('h2')].filter(node => !node.closest('dialog:not([open])')).map(node => node.textContent),
                root.textContent.includes('Lifecycle actions are intentionally unavailable'),
                document.querySelector('#open-planner').textContent.includes('Native')];
        })()`), [true, 'Event Editor', ['Event Templates', 'Planned events', 'Active in Timer', 'Suspended', 'Completed'], false, false]);
        assert.deepEqual(await evaluate(`nativeWorkspaceFixture.keys.every(key => key === 'easyTimerEditor.v1')`), true,
            'Workspace reads only native storage');
        assert.equal(await evaluate(`nativeWorkspaceFixture.recoveryValues.size`), 0,
            'opening the library alone creates no draft recovery entry');

        await rowAction('Lifecycle source', 'Edit');
        assert.equal(await evaluate(`nativeWorkspaceFixture.recoveryValues.size`), 0,
            'opening an existing Template without changing it creates no recovery entry');
        await leaveEditor();

        await action('Back');
        assert.deepEqual(await evaluate(`[
            nativeWorkspaceFixture.root.hasAttribute('data-native-editor-workspace'),
            nativeWorkspaceFixture.closeCalls.length,
            nativeWorkspaceFixture.closeCalls[0]?.focus,
        ]`), [false, 1, 'menu'], 'Back from the Library closes through the host callback');
        await evaluate(`(async () => {
            await nativeWorkspaceFixture.workspace.open();
            window.nativeWorkspaceConfirm = window.confirm; window.confirm = () => true;
        })()`);
        await action('New Event Template'); await leaveEditor(); await action('Back');
        assert.deepEqual(await evaluate(`[
            nativeWorkspaceFixture.root.hasAttribute('data-native-editor-workspace'),
            nativeWorkspaceFixture.closeCalls.length,
        ]`), [false, 2], 'Back closes after a cancelled new Template draft');
        await evaluate(`(async () => {
            await nativeWorkspaceFixture.workspace.open();
            window.confirm = window.nativeWorkspaceConfirm;
        })()`);
        await action('New Event Template'); await field('[data-field="name"]', 'Keep this draft');
        await evaluate(`window.nativeWorkspaceConfirm = window.confirm; window.confirm = () => false`);
        await action('Back');
        assert.deepEqual(await evaluate(`[
            nativeWorkspaceFixture.root.querySelector('[data-field="name"]').value,
            nativeWorkspaceFixture.closeCalls.length,
            nativeWorkspaceFixture.root.dataset.nativeEditorWorkspace,
        ]`), ['Keep this draft', 2, ''], 'rejected Back confirmation preserves the complete draft and view');
        await evaluate(`window.confirm = () => true`); await action('Back');
        assert.deepEqual(await evaluate(`[
            nativeWorkspaceFixture.root.hasAttribute('data-native-editor-workspace'),
            nativeWorkspaceFixture.closeCalls.length,
        ]`), [false, 3], 'accepted Back confirmation closes the dirty Workspace');
        await evaluate(`window.confirm = window.nativeWorkspaceConfirm; delete window.nativeWorkspaceConfirm; nativeWorkspaceFixture.workspace.open()`);

        await action('New Event Template');
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            const record = JSON.parse([...f.recoveryValues.values()].at(-1));
            return [f.recoveryValues.size, record.draft.mode, record.draft.template.name,
                record.baseline.template.name, record.state, f.writes];
        })()`), [1, 'create', '', '', 'draft', 0],
        'new Template begin synchronously checkpoints the complete draft without an authoritative write');
        recoveryWritesBefore = await recoveryWriteCount();
        await field('[data-field="name"]', 'Independent workshop');
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.name, 'Independent workshop',
            'name input checkpoints immediately');
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            const record = JSON.parse([...f.recoveryValues.values()].at(-1));
            return [record.draft.template.name, record.baseline.template.name, f.writes];
        })()`), ['Independent workshop', '', 0],
        'each input checkpoint is synchronous, monotone and isolated from the authoritative Store');
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture, input = f.root.querySelector('[data-field="name"]');
            input.focus(); input.renderIdentity = 'unchanged-language';
            f.workspace.setLanguage('en');
            const current = f.root.querySelector('[data-field="name"]');
            return [current === input, current.renderIdentity, current.value, document.activeElement === current];
        })()`), [true, 'unchanged-language', 'Independent workshop', true],
        'unchanged language does not rerender, steal focus or replace the draft input');
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture; f.workspace.setLanguage('de');
            const input = f.root.querySelector('[data-field="name"]');
            const result = [input.value, f.root.querySelector('h1').textContent, document.activeElement === f.root.querySelector('h1')];
            f.workspace.setLanguage('en'); return result;
        })()`), ['Independent workshop', 'Event-Editor', true],
        'a real language change rerenders localized UI while preserving the complete draft');
        recoveryWritesBefore = await recoveryWriteCount();
        await field('.native-workspace-control', 'training', 'change');
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.category, 'training',
            'Rundown category checkpoints immediately');
        recoveryWritesBefore = await recoveryWriteCount();
        await click('[name="native-transition"][value="automatic"]');
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.transitionMode, 'automatic',
            'transition mode checkpoints immediately');
        recoveryWritesBefore = await recoveryWriteCount();
        await field('[data-field="prepared"]', 'Goals and **plain text**');
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.preparedInformation, 'Goals and **plain text**',
            'prepared information checkpoints immediately');
        await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            f.phaseFocusProbe = {
                viewportDescriptor: Object.getOwnPropertyDescriptor(window, 'visualViewport'),
                scrollBy: window.scrollBy,
                bounds: HTMLElement.prototype.getBoundingClientRect,
                scrolls: [], top: 100,
            };
            Object.defineProperty(window, 'visualViewport', { configurable: true, value: undefined });
            window.scrollBy = options => {
                f.phaseFocusProbe.scrolls.push(options);
                f.phaseFocusProbe.top -= options.top;
            };
            HTMLElement.prototype.getBoundingClientRect = function () {
                if (this.matches?.('[data-field="title"]')) {
                    const top = f.phaseFocusProbe.top;
                    return { top, bottom: top + 44, left: 0, right: 200, width: 200, height: 44, x: 0, y: top };
                }
                // Keep the action bar in the same synthetic coordinate system
                // as the mocked title/viewport. Real sticky-bar geometry is
                // asserted separately below, including the new DE/EN status copy.
                if (this.matches?.('.native-workspace-save-actions')) {
                    const bounds = f.phaseFocusProbe.bounds.call(this), viewport = f.phaseFocusProbe.viewport;
                    const top = viewport ? viewport.offsetTop + viewport.height : innerHeight;
                    return { ...bounds.toJSON(), top, bottom: top + bounds.height, y: top };
                }
                return f.phaseFocusProbe.bounds.call(this);
            };
        })()`);
        recoveryWritesBefore = await recoveryWriteCount();
        await action('Add phase');
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.phases.map(phase => phase.id), ['phase-1'],
            'adding a phase checkpoints immediately');
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            return [document.activeElement === f.root.querySelector('[data-native-phase-id="phase-1"] [data-field="title"]'),
                f.phaseFocusProbe.scrolls.length, f.writes];
        })()`), [true, 0, 0], 'visible new title focuses synchronously without scrolling and without persistence');
        await evaluate(`nativeWorkspaceFixture.phaseFocusProbe.top = 900`);
        await action('Add phase');
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture, bounds = f.root
                .querySelector('[data-native-phase-id="phase-2"] [data-field="title"]').getBoundingClientRect();
            return [document.activeElement === f.root.querySelector('[data-native-phase-id="phase-2"] [data-field="title"]'),
                f.phaseFocusProbe.scrolls.length, f.phaseFocusProbe.scrolls[0].top > 0,
                bounds.top >= 0 && bounds.bottom <= innerHeight, f.writes];
        })()`), [true, 1, true, true, 0], 'offscreen new title uses innerHeight fallback and becomes visible without persistence');
        await evaluate(`(() => {
            const f = nativeWorkspaceFixture, viewport = new EventTarget();
            viewport.height = 300; viewport.offsetTop = 100; f.phaseFocusProbe.viewport = viewport;
            f.phaseFocusProbe.top = 500;
            Object.defineProperty(window, 'visualViewport', { configurable: true, value: viewport });
            f.phaseFocusProbe.resizeDuringFocus = event => {
                if (!event.target.matches?.('[data-native-phase-id="phase-3"] [data-field="title"]')) return;
                document.removeEventListener('focusin', f.phaseFocusProbe.resizeDuringFocus);
                viewport.height = 100; viewport.offsetTop = 300; viewport.dispatchEvent(new Event('resize'));
            };
            document.addEventListener('focusin', f.phaseFocusProbe.resizeDuringFocus);
        })()`);
        await action('Add phase');
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture, viewport = f.phaseFocusProbe.viewport, bounds = f.root
                .querySelector('[data-native-phase-id="phase-3"] [data-field="title"]').getBoundingClientRect();
            return [document.activeElement === f.root.querySelector('[data-native-phase-id="phase-3"] [data-field="title"]'),
                f.phaseFocusProbe.scrolls.length, f.phaseFocusProbe.scrolls[1].top > 0,
                bounds.top >= viewport.offsetTop && bounds.bottom <= viewport.offsetTop + viewport.height, f.writes];
        })()`), [true, 2, true, true, 0], 'resize during synchronous focus uses the current visual viewport and does not persist');
        await delay(40);
        await evaluate(`nativeWorkspaceFixture.phaseFocusProbe.viewport.dispatchEvent(new Event('resize'))`);
        await delay(40);
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture, viewport = f.phaseFocusProbe.viewport, bounds = f.root
                .querySelector('[data-native-phase-id="phase-3"] [data-field="title"]').getBoundingClientRect();
            return [f.phaseFocusProbe.scrolls.length,
                bounds.top >= viewport.offsetTop && bounds.bottom <= viewport.offsetTop + viewport.height];
        })()`), [2, true], 'focus-time keyboard resize performs one correction, ignores later resize and restores visibility');
        await click('[data-native-phase-id="phase-3"] [data-action="details"]');
        recoveryWritesBefore = await recoveryWriteCount();
        await action('Remove phase', '[data-native-phase-id="phase-3"]');
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.phases.map(phase => phase.id), ['phase-1', 'phase-2'],
            'removing a phase checkpoints immediately');
        await evaluate(`nativeWorkspaceFixture.phaseFocusProbe.top = 500`);
        await action('Add phase');
        await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            f.workspace.setLanguage('de'); f.workspace.setLanguage('en');
            f.phaseFocusProbe.viewport.dispatchEvent(new Event('resize'));
        })()`);
        await delay(40);
        assert.equal(await evaluate(`nativeWorkspaceFixture.phaseFocusProbe.scrolls.length`), 3,
            'rerender cancels the pending correction for the disconnected title');
        await click('[data-native-phase-id="phase-4"] [data-action="details"]');
        await action('Remove phase', '[data-native-phase-id="phase-4"]');
        await evaluate(`(() => {
            const f = nativeWorkspaceFixture, probe = f.phaseFocusProbe;
            document.removeEventListener('focusin', probe.resizeDuringFocus);
            window.scrollBy = probe.scrollBy; HTMLElement.prototype.getBoundingClientRect = probe.bounds;
            if (probe.viewportDescriptor) Object.defineProperty(window, 'visualViewport', probe.viewportDescriptor);
            else delete window.visualViewport;
            delete f.phaseFocusProbe;
        })()`);
        recoveryWritesBefore = await recoveryWriteCount();
        await field('[data-native-phase-id="phase-1"] [data-field="title"]', 'First phase');
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.phases[0].title, 'First phase',
            'phase title checkpoints immediately');
        recoveryWritesBefore = await recoveryWriteCount();
        await field('[data-native-phase-id="phase-1"] [data-field="duration"]', '1x');
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.phases[0].durationSeconds, '1x',
            'incomplete phase duration checkpoints immediately');
        recoveryWritesBefore = await recoveryWriteCount();
        await field('[data-native-phase-id="phase-1"] [data-field="duration"]', '15');
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.phases[0].durationSeconds, 900,
            'valid phase duration checkpoints immediately');
        recoveryWritesBefore = await recoveryWriteCount();
        await field('[data-native-phase-id="phase-2"] [data-field="title"]', 'Second phase');
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.phases[1].title, 'Second phase',
            'second phase title checkpoints immediately');
        recoveryWritesBefore = await recoveryWriteCount();
        await field('[data-native-phase-id="phase-2"] [data-field="duration"]', '20');
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.phases[1].durationSeconds, 1200,
            'second phase duration checkpoints immediately');
        await click('[data-native-phase-id="phase-1"] [data-action="category"]');
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture, row = f.root.querySelector('[data-native-phase-id="phase-1"]');
            return [row.querySelector('[data-action="details"]').getAttribute('aria-expanded'),
                row.querySelector('[data-action="category"]').getAttribute('aria-expanded'),
                [...row.querySelectorAll('[data-category]')].map(button => button.textContent),
                row.querySelector('[data-category="uncategorized"]').getAttribute('aria-pressed'), f.writes];
        })()`), ['false', 'true', ['Uncategorized', 'Presentation', 'Discussion', 'Breakout', 'Break'], 'true', 0],
        'collapsed inline category popover is complete, selected and write-free');
        recoveryWritesBefore = await recoveryWriteCount();
        await click('[data-native-phase-id="phase-1"] [data-category="discussion"]');
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.phases[0].category, 'discussion',
            'phase category checkpoints immediately');
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture, row = f.root.querySelector('[data-native-phase-id="phase-1"]');
            const trigger = row.querySelector('[data-action="category"]');
            return [trigger.getAttribute('aria-label'), trigger.getAttribute('aria-expanded'),
                document.activeElement === trigger,
                row.querySelector('[data-action="details"]').getAttribute('aria-expanded'), f.writes];
        })()`), ['Phase category: Discussion', 'false', true, 'false', 0],
        'category selection updates only the local draft, closes independently and restores focus');
        await click('[data-native-phase-id="phase-1"] [data-action="details"]');
        await click('[data-native-phase-id="phase-2"] [data-action="details"]');
        recoveryWritesBefore = await recoveryWriteCount();
        await field('[data-native-phase-id="phase-1"] [data-field="notes"]', 'Facilitator notes');
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.phases[0].notes, 'Facilitator notes',
            'phase notes checkpoint immediately');
        recoveryWritesBefore = await recoveryWriteCount();
        await action('Add resource', '[data-native-phase-id="phase-1"]');
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.phases[0].resources, [{ label: '', url: '' }],
            'adding a resource checkpoints immediately');
        assert.deepEqual(await evaluate(`(() => {
            const root = nativeWorkspaceFixture.root, phase = root.querySelector('[data-native-phase-id="phase-1"]');
            return [
                phase.querySelector('[data-action="details"]').getAttribute('aria-expanded'),
                root.querySelector('[data-native-phase-id="phase-2"] [data-action="details"]').getAttribute('aria-expanded'),
                document.activeElement === phase.querySelector('[data-resource-index="0"] [data-resource-field="label"]'),
                phase.querySelector('.planner-hint').textContent.includes('0 links'), nativeWorkspaceFixture.writes,
            ];
        })()`), ['true', 'true', true, true, 0], 'adding a resource preserves all disclosures, focuses its label and does not persist');
        recoveryWritesBefore = await recoveryWriteCount();
        await field('[data-native-phase-id="phase-1"] input[aria-label="Link label"]', 'Board');
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.phases[0].resources[0].label, 'Board',
            'resource label checkpoints immediately');
        recoveryWritesBefore = await recoveryWriteCount();
        await field('[data-native-phase-id="phase-1"] input[aria-label="HTTPS or HTTP URL"]', 'https://example.com/board');
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.phases[0].resources[0].url, 'https://example.com/board',
            'resource URL checkpoints immediately');
        await action('Add resource', '[data-native-phase-id="phase-1"]');
        await field('[data-native-phase-id="phase-1"] [data-resource-index="1"] [data-resource-field="label"]', 'Only label');
        await evaluate(`nativeWorkspaceFixture.root.querySelector('form').requestSubmit()`);
        assert.deepEqual(await evaluate(`(() => {
            const root = nativeWorkspaceFixture.root, phase = root.querySelector('[data-native-phase-id="phase-1"]');
            const input = phase.querySelector('[data-resource-index="1"] [data-resource-field="url"]');
            return [nativeWorkspaceFixture.writes, input.getAttribute('aria-invalid'),
                input.getAttribute('aria-describedby') === input.parentElement.querySelector('.native-resource-error').id,
                input.parentElement.textContent.includes('Enter an HTTP or HTTPS URL.'),
                document.activeElement === input, phase.querySelector('[data-action="details"]').getAttribute('aria-expanded')];
        })()`), [0, 'true', true, true, true, 'true'], 'partial resource identifies and focuses its missing URL without writing');
        await field('[data-native-phase-id="phase-1"] [data-resource-index="1"] [data-resource-field="label"]', '');
        await field('[data-native-phase-id="phase-1"] [data-resource-index="1"] [data-resource-field="url"]', 'https://example.com/second');
        await evaluate(`nativeWorkspaceFixture.root.querySelector('form').requestSubmit()`);
        assert.deepEqual(await evaluate(`(() => {
            const input = nativeWorkspaceFixture.root.querySelector('[data-native-phase-id="phase-1"] [data-resource-index="1"] [data-resource-field="label"]');
            return [nativeWorkspaceFixture.writes, input.getAttribute('aria-invalid'), input.parentElement.textContent.includes('Enter a link label.'), document.activeElement === input];
        })()`), [0, 'true', true, true], 'URL-only resource identifies and focuses its missing label');
        await field('[data-native-phase-id="phase-1"] [data-resource-index="1"] [data-resource-field="label"]', 'Unsupported');
        await field('[data-native-phase-id="phase-1"] [data-resource-index="1"] [data-resource-field="url"]', 'ftp://example.com/file');
        await evaluate(`nativeWorkspaceFixture.root.querySelector('form').requestSubmit()`);
        assert.deepEqual(await evaluate(`(() => {
            const input = nativeWorkspaceFixture.root.querySelector('[data-native-phase-id="phase-1"] [data-resource-index="1"] [data-resource-field="url"]');
            return [nativeWorkspaceFixture.writes, input.getAttribute('aria-invalid'), input.parentElement.textContent.includes('Enter a valid HTTP or HTTPS URL.'), document.activeElement === input];
        })()`), [0, 'true', true, true], 'unsupported resource URL receives the precise English error');
        await evaluate(`nativeWorkspaceFixture.workspace.setLanguage('de')`);
        await evaluate(`nativeWorkspaceFixture.root.querySelector('form').requestSubmit()`);
        assert.equal(await evaluate(`nativeWorkspaceFixture.root.querySelector('[data-resource-index="1"] [data-resource-field="url"]').parentElement.textContent.includes('Eine gültige HTTP- oder HTTPS-URL eingeben.')`), true,
            'resource URL validation is localized in German');
        await evaluate(`nativeWorkspaceFixture.workspace.setLanguage('en')`);
        // Restore both disclosures after the language rerender before editing and removing resources.
        await evaluate(`(() => {
            for (const id of ['phase-1', 'phase-2']) {
                const details = nativeWorkspaceFixture.root.querySelector('[data-native-phase-id="' + id + '"] [data-action="details"]');
                if (details.getAttribute('aria-expanded') === 'false') details.click();
            }
        })()`);
        await field('[data-native-phase-id="phase-1"] [data-resource-index="1"] [data-resource-field="label"]', '   ');
        await field('[data-native-phase-id="phase-1"] [data-resource-index="1"] [data-resource-field="url"]', '  ');
        await action('Add resource', '[data-native-phase-id="phase-1"]');
        recoveryWritesBefore = await recoveryWriteCount();
        await evaluate(`nativeWorkspaceFixture.root.querySelector('[data-native-phase-id="phase-1"] [data-resource-index="2"] button').click()`);
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.phases[0].resources.length, 2,
            'removing a resource checkpoints immediately');
        assert.deepEqual(await evaluate(`(() => {
            const root = nativeWorkspaceFixture.root, phase = root.querySelector('[data-native-phase-id="phase-1"]');
            return [phase.querySelector('[data-action="details"]').getAttribute('aria-expanded'),
                root.querySelector('[data-native-phase-id="phase-2"] [data-action="details"]').getAttribute('aria-expanded'),
                document.activeElement === phase.querySelector('[data-resource-index="1"] [data-resource-field="label"]'),
                phase.querySelectorAll('[data-resource-index]').length, nativeWorkspaceFixture.writes];
        })()`), ['true', 'true', true, 2, 0], 'removing a resource preserves disclosure, focuses the surviving row and does not persist');
        await click('[data-native-phase-id="phase-2"] [data-action="position"]');
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture, root = f.root;
            const row = root.querySelector('[data-native-phase-id="phase-2"]');
            const select = row.querySelector('[data-field="position"]');
            return [row.querySelector('[data-action="position"]').getAttribute('aria-label'),
                [...select.options].map(option => option.textContent), select.value,
                row.querySelector('[data-action="move-position"]').disabled,
                [...root.querySelectorAll('[data-native-phase-id]')].map(node => node.dataset.nativePhaseId),
                [...root.querySelectorAll('[data-action="details"]')].map(button => button.getAttribute('aria-expanded')),
                f.writes];
        })()`), ['Phase 02 – Change position', ['01 · First phase', '02 · Second phase'], '2', true,
            ['phase-1', 'phase-2'], ['true', 'true'], 0], 'position menu is complete, preselected and disclosure-neutral');
        await field('[data-native-phase-id="phase-2"] [data-field="position"]', '1', 'change');
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture, row = f.root.querySelector('[data-native-phase-id="phase-2"]');
            return [[...f.root.querySelectorAll('[data-native-phase-id]')].map(node => node.dataset.nativePhaseId),
                row.querySelector('[data-action="move-position"]').disabled, f.writes];
        })()`), [['phase-1', 'phase-2'], false, 0], 'target selection alone does not mutate the draft or Store');
        await press('Escape', 'Escape', 27);
        assert.equal(await evaluate(`(() => {
            const button = nativeWorkspaceFixture.root.querySelector('[data-native-phase-id="phase-2"] [data-action="position"]');
            return document.activeElement === button && button.getAttribute('aria-expanded') === 'false';
        })()`), true, 'Escape cancels position selection without mutation');
        await click('[data-native-phase-id="phase-2"] [data-action="position"]');
        await field('[data-native-phase-id="phase-2"] [data-field="position"]', '1', 'change');
        recoveryWritesBefore = await recoveryWriteCount();
        await click('[data-native-phase-id="phase-2"] [data-action="move-position"]');
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.phases.map(phase => phase.id), ['phase-2', 'phase-1'],
            'position popover move checkpoints immediately');
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture, root = f.root;
            const moved = root.querySelector('[data-native-phase-id="phase-2"]');
            const phase1 = root.querySelector('[data-native-phase-id="phase-1"]');
            return [[...root.querySelectorAll('[data-native-phase-id]')].map(row => row.dataset.nativePhaseId),
                [...root.querySelectorAll('[data-action="details"]')].map(button => button.getAttribute('aria-expanded')),
                document.activeElement === moved.querySelector('[data-action="position"]'),
                phase1.querySelector('[data-field="notes"]').value,
                phase1.querySelector('[data-resource-index="1"] [data-resource-field="label"]').value,
                f.writes];
        })()`), [['phase-2', 'phase-1'], ['true', 'true'], true, 'Facilitator notes', '   ', 0],
        'Move reorders once while preserving disclosure, unsaved fields, stable IDs, focus and write-free editing');
        recoveryWritesBefore = await recoveryWriteCount();
        await action('Move later', '[data-native-phase-id="phase-2"]');
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.phases.map(phase => phase.id), ['phase-1', 'phase-2'],
            'Move later checkpoints immediately');
        recoveryWritesBefore = await recoveryWriteCount();
        await action('Move earlier', '[data-native-phase-id="phase-2"]');
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.phases.map(phase => phase.id), ['phase-2', 'phase-1'],
            'Move earlier checkpoints immediately');
        assert.deepEqual(await evaluate(`(() => {
            const root = nativeWorkspaceFixture.root;
            return [[...root.querySelectorAll('[data-native-phase-id]')].map(row => row.dataset.nativePhaseId),
                [...root.querySelectorAll('[data-action="details"]')].map(button => button.getAttribute('aria-expanded')),
                document.activeElement === root.querySelector('[data-native-phase-id="phase-2"] [data-action="position"]')];
        })()`), [['phase-2', 'phase-1'], ['true', 'true'], true],
        'existing earlier/later controls share the disclosure- and focus-preserving reorder path');
        await delay(40);
        recoveryWritesBefore = await recoveryWriteCount();
        const drag = await evaluate(`(() => {
            const root = nativeWorkspaceFixture.root;
            const handle = root.querySelector('[data-native-phase-id="phase-2"] [data-action="drag"]');
            const target = root.querySelector('[data-native-phase-id="phase-1"]');
            const sourceBounds = handle.getBoundingClientRect(), targetBounds = target.getBoundingClientRect();
            return {
                start: { x: sourceBounds.left + sourceBounds.width / 2, y: sourceBounds.top + sourceBounds.height / 2 },
                end: { x: targetBounds.left + targetBounds.width / 2, y: targetBounds.bottom - 4 },
            };
        })()`);
        await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', ...drag.start });
        await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', ...drag.start, button: 'left', buttons: 1, clickCount: 1 });
        for (let step = 1; step <= 8; step++) {
            await cdp('Input.dispatchMouseEvent', {
                type: 'mouseMoved',
                x: drag.start.x + (drag.end.x - drag.start.x) * step / 8,
                y: drag.start.y + (drag.end.y - drag.start.y) * step / 8,
                button: 'left', buttons: 1,
            });
        }
        await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', ...drag.end, button: 'left', buttons: 0, clickCount: 1 });
        for (let attempt = 0; attempt < 50 && await recoveryWriteCount() === recoveryWritesBefore; attempt++) await delay(20);
        await expectRecoveryCheckpoint(recoveryWritesBefore, plan => plan.phases.map(phase => phase.id), ['phase-1', 'phase-2'],
            'actual Workspace drag-and-drop callback checkpoints immediately');
        assert.deepEqual(await evaluate(`[
            ...nativeWorkspaceFixture.root.querySelectorAll('[data-native-phase-id]')
        ].map(row => row.dataset.nativePhaseId)`), ['phase-1', 'phase-2'],
        'actual Workspace drag-and-drop updates the rendered draft order');
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            const record = JSON.parse([...f.recoveryValues.values()].at(-1));
            const plan = record.draft.template;
            return [plan.name, plan.category, plan.transitionMode, plan.preparedInformation,
                plan.phases.map(phase => phase.id), plan.phases[0].title, plan.phases[0].durationSeconds,
                plan.phases[0].category, plan.phases[0].notes,
                plan.phases[0].resources.map(resource => [resource.label, resource.url]),
                record.baseline.template.phases.length, f.writes];
        })()`), ['Independent workshop', 'training', 'automatic', 'Goals and **plain text**', ['phase-1', 'phase-2'],
            'First phase', 900, 'discussion', 'Facilitator notes',
            [['Board', 'https://example.com/board'], ['   ', '  ']], 0, 0],
        'all text and structural mutation paths retain recoverable intermediate values and the original baseline');

        await evaluate(`(() => {
            const f = nativeWorkspaceFixture; f.uncertainOnSet = true; f.hold('templateSave');
            const form = f.root.querySelector('form'); form.requestSubmit(); form.requestSubmit();
        })()`);
        await delay(20);
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            return [f.calls.templateSave, f.writes,
                [...f.root.querySelectorAll('button,input,select,textarea')].every(control => control.disabled)];
        })()`), [1, 0, true], 'duplicate Save submit is blocked while the first write is in flight');
        await evaluate(`nativeWorkspaceFixture.release('templateSave')`);
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`nativeWorkspaceFixture.root.textContent.includes('write acknowledgement is uncertain')`)) break;
            await delay(20);
        }
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            const phase = f.root.querySelector('[data-native-phase-id="phase-1"]');
            const target = f.tickets.templateSave.target.templates.find(item => item.plan.name === 'Independent workshop');
            const targetPhase = target.plan.phases.find(item => item.id === 'phase-1');
            const recovery = JSON.parse([...f.recoveryValues.values()].at(-1));
            return [f.writes, f.root.querySelector('[data-field="name"]').value,
                f.root.textContent.includes('write acknowledgement is uncertain'),
                Boolean([...f.root.querySelectorAll('button')].find(button => button.textContent === 'Recheck without writing')),
                phase.querySelectorAll('[data-resource-index]').length,
                phase.querySelector('[data-resource-index="1"] [data-resource-field="label"]').value,
                phase.querySelector('[data-resource-index="1"] [data-resource-field="url"]').value,
                targetPhase.resources.length, recovery.state, recovery.pending.kind];
        })()`), [1, 'Independent workshop', true, true, 2, '   ', '  ', 1, 'pending', 'templateSave'],
        'uncertain Create retains the original editable draft while its complete ticket contains the normalized target');
        await evaluate(`nativeWorkspaceFixture.reloadWorkspace()`);
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`nativeWorkspaceFixture.root.querySelector('[data-template-recoveries]') !== null`)) break;
            await delay(20);
        }
        assert.deepEqual(await evaluate(`[
            nativeWorkspaceFixture.root.querySelector('[data-field="name"]'),
            nativeWorkspaceFixture.root.querySelectorAll('[data-recovery-id]').length,
            nativeWorkspaceFixture.root.textContent.includes('Save confirmation is pending'),
        ]`), [null, 1, true], 'reload lists the Pending candidate without restoring it automatically');
        await action('Restore', '[data-template-recoveries]');
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`nativeWorkspaceFixture.root.querySelector('[data-native-recheck]') !== null`)) break;
            await delay(20);
        }
        assert.deepEqual(await evaluate(`[
            nativeWorkspaceFixture.root.querySelector('[data-field="name"]').value,
            nativeWorkspaceFixture.root.querySelector('[data-native-recheck]').disabled,
            [...nativeWorkspaceFixture.root.querySelectorAll('input,select,textarea')].every(control => control.disabled),
        ]`), ['Independent workshop', false, true],
        'explicit Pending restore preserves the draft and exposes only read-only Recheck');
        await evaluate(`(() => {
            const f = nativeWorkspaceFixture, divergent = structuredClone(f.tickets.templateSave.target);
            divergent.revision += 1; f.raw = JSON.stringify(divergent);
        })()`);
        await action('Recheck without writing');
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`nativeWorkspaceFixture.root.textContent.includes('Recheck is the only available operation')`)) break;
            await delay(20);
        }
        await leaveEditor();
        const [recheckedTicket, originalTicket] = await evaluate(`[
            nativeWorkspaceFixture.recheckTickets.template, nativeWorkspaceFixture.tickets.templateSave,
        ]`);
        assert.deepEqual(recheckedTicket, originalTicket, 'Reloaded Recheck uses the complete original source and target ticket');
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture, cancel = f.root.querySelector('[data-native-discard]');
            return [f.writes, f.calls.templateRecheck,
                f.root.querySelector('[data-field="name"]').value, cancel.disabled,
                !f.root.textContent.includes('Unsaved changes discarded.'),
                !f.workspace.close(), f.root.dataset.nativeEditorWorkspace === ''];
        })()`), [1, 1, 'Independent workshop', true, true, true, true],
        'unresolved Template Save blocks Cancel/unmount and preserves the exact draft and ticket');
        await evaluate(`nativeWorkspaceFixture.raw = JSON.stringify(nativeWorkspaceFixture.tickets.templateSave.target)`);
        await action('Recheck without writing');
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`(nativeWorkspaceFixture.root.querySelector('[data-native-draft-status]')?.textContent === 'Saved')`)) break;
            await delay(20);
        }
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture, record = JSON.parse(f.raw), saved = record.templates.find(item => item.plan.name === 'Independent workshop');
            return [f.writes, Boolean(saved), saved.plan.phases.map(phase => phase.id), saved.plan.phases[0].notes,
                saved.plan.phases[0].resources.length, saved.plan.phases[0].resources[0], (f.root.querySelector('[data-native-draft-status]')?.textContent === 'Saved'),
                f.recoveryValues.size];
        })()`), [1, true, ['phase-1', 'phase-2'], 'Facilitator notes',
            1, { label: 'Board', url: 'https://example.com/board' }, true, 0],
        'confirmed read-only reconciliation performs no duplicate write and cleans the exact Recovery copy');

        const writesBeforeCancel = await evaluate('nativeWorkspaceFixture.writes');
        await field('[data-field="name"]', 'Discarded title');
        await evaluate(`window.nativeWorkspaceConfirm = window.confirm; window.confirm = () => true`);
        await leaveEditor();
        await evaluate(`window.confirm = window.nativeWorkspaceConfirm; delete window.nativeWorkspaceConfirm`);
        assert.deepEqual(await evaluate(`[
            nativeWorkspaceFixture.writes,
            JSON.parse(nativeWorkspaceFixture.raw).templates.find(item => item.plan.name === 'Independent workshop').plan.name,
        ]`), [writesBeforeCancel, 'Independent workshop'], 'Cancel never persists');

        await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            f.recoveryUnconfirmedBefore = {
                sets: f.recoveryCalls.filter(([operation]) => operation === 'set').length,
                candidates: f.recoveryValues.size,
            };
            f.recoveryUnconfirmedOnSet = true;
        })()`);
        await action('New Event Template');
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture, warning = f.root.querySelector('[data-template-recovery-warning]');
            const record = JSON.parse([...f.recoveryValues.values()].at(-1));
            return [warning.hidden, warning.textContent.includes('could not confirm this checkpoint'),
                f.recoveryCalls.filter(([operation]) => operation === 'set').length - f.recoveryUnconfirmedBefore.sets,
                f.recoveryValues.size - f.recoveryUnconfirmedBefore.candidates,
                f.recoveryErrors.at(-1), record.draft.template.name, f.writes];
        })()`), [false, true, 1, 1, 'recoveryStorageWriteUnconfirmed', '', writesBeforeCancel],
        'a successful Recovery write followed by a failed readback exposes a persistent warning and preserves the candidate');
        await evaluate(`nativeWorkspaceFixture.workspace.setLanguage('de')`);
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture, warning = f.root.querySelector('[data-template-recovery-warning]');
            return [warning.hidden, warning.textContent.includes('nicht automatisch erneut gesichert'),
                f.recoveryCalls.filter(([operation]) => operation === 'set').length - f.recoveryUnconfirmedBefore.sets];
        })()`), [false, true, 1], 'the persistent Recovery warning remains visible and localized in German without retrying');
        await evaluate(`nativeWorkspaceFixture.workspace.setLanguage('en')`);
        await field('[data-field="name"]', 'Still editable after recovery failure');
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            const record = JSON.parse([...f.recoveryValues.values()].at(-1));
            return [f.root.querySelector('[data-template-recovery-warning]').hidden,
                f.recoveryCalls.filter(([operation]) => operation === 'set').length - f.recoveryUnconfirmedBefore.sets,
                f.recoveryValues.size - f.recoveryUnconfirmedBefore.candidates,
                record.draft.template.name, f.root.querySelector('[data-field="name"]').value, f.writes];
        })()`), [false, 1, 1, '', 'Still editable after recovery failure', writesBeforeCancel],
        'a blocked Recovery session does not retry the unconfirmed write and retains its original candidate');
        await evaluate(`window.nativeWorkspaceConfirm = window.confirm; window.confirm = () => true`);
        await leaveEditor();
        await evaluate(`window.confirm = window.nativeWorkspaceConfirm; delete window.nativeWorkspaceConfirm`);

        await evaluate(`(() => {
            const f = nativeWorkspaceFixture, record = JSON.parse(f.raw);
            const restorable = f.recoveryServiceFactory({
                store: f.recoveryStore,
                createId: kind => kind + '-restorable',
                now: () => 1900,
            });
            restorable.begin({
                mode: 'create', expectedAggregateRevision: record.revision, expectedTemplateRevision: null,
                template: {
                    id: 'restorable-template', name: 'Restorable draft', category: 'workshop', transitionMode: 'manual',
                    preparedInformation: 'Recovered content', phases: [],
                },
            });
            const service = f.recoveryServiceFactory({
                store: f.recoveryStore,
                createId: kind => kind + '-conflict',
                now: () => 2000,
            });
            service.begin({
                mode: 'create', expectedAggregateRevision: record.revision - 1, expectedTemplateRevision: null,
                template: {
                    id: 'conflict-template', name: 'Conflict draft', category: 'workshop', transitionMode: 'manual',
                    preparedInformation: 'Read-only content', phases: [],
                },
            });
            f.recoveryValues.set('easyTimerEditorDraftRecovery.v1.corrupt', '{broken-json');
        })()`);
        await evaluate(`nativeWorkspaceFixture.failWorkspaceLoadOnce = true; nativeWorkspaceFixture.reloadWorkspace()`);
        assert.deepEqual(await evaluate(`[
            nativeWorkspaceFixture.root.textContent.includes('The Event Editor could not load saved data.'),
            [...nativeWorkspaceFixture.root.querySelectorAll('button')].some(button => button.textContent === 'Retry loading'),
        ]`), [true, true], 'authoritative Store load failure replaces indefinite Loading with an explicit Retry');
        await action('Retry loading');
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`nativeWorkspaceFixture.root.querySelector('[data-template-recoveries]') !== null`)) break;
            await delay(20);
        }
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            const conflict = f.root.querySelector('[data-recovery-id="recovery-conflict"]');
            return [f.root.querySelectorAll('[data-recovery-id]').length,
                f.root.textContent.includes('A local recovery entry could not be read'),
                conflict.textContent.includes('saved library changed'),
                [...conflict.querySelectorAll('button')].some(button => button.textContent === 'Restore')];
        })()`), [2, true, true, false],
        'reload lists separate valid and corrupt candidates while keeping a revision conflict read-only');
        await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            f.recoveryFailServiceReadOnce = true;
            const row = [...f.root.querySelectorAll('[data-recovery-id]')]
                .find(item => item.dataset.recoveryId !== 'recovery-conflict');
            [...row.querySelectorAll('button')].find(button => button.textContent === 'Restore').click();
        })()`);
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`nativeWorkspaceFixture.root.querySelector('[role="alert"]')?.textContent.includes('could not be read for restoration')`)) break;
            await delay(20);
        }
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture, alert = f.root.querySelector('[role="alert"]');
            return [f.root.querySelector('[data-field="name"]')?.value, f.root.querySelectorAll('[data-recovery-id]').length,
                alert.textContent.includes('could not be read for restoration'),
                !alert.textContent.includes('saved library changed')];
        })()`), [null, 2, true, true],
        'a Restore storage read failure keeps the candidate and is not misreported as an authoritative conflict');
        await evaluate(`(() => {
            const row = nativeWorkspaceFixture.root.querySelector('[data-recovery-id="recovery-conflict"]');
            [...row.querySelectorAll('button')].find(button => button.textContent === 'View draft').click();
        })()`);
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture, row = f.root.querySelector('[data-recovery-id="recovery-conflict"]');
            const json = row.querySelector('textarea');
            [...row.querySelectorAll('button')].find(button => button.textContent === 'Export recovery JSON').click();
            const toggle = row.querySelector('[data-recovery-review]');
            const expected = f.recoveryStore.read('recovery-conflict');
            return [json.readOnly, JSON.parse(json.value).recoveryId, f.downloads.at(-1).recoveryId,
                toggle.getAttribute('aria-expanded'), toggle.getAttribute('aria-controls') === json.parentElement.id,
                !json.parentElement.hidden, JSON.parse(f.downloads.at(-1).text), expected];
        })()`).then(result => {
            assert.deepEqual(result.pop(), result.pop(), 'Download contains the complete recovery record');
            return result;
        }), [true, 'recovery-conflict', 'recovery-conflict', 'true', true, true],
        'conflicting drafts expose compact read-only details and complete Recovery JSON export');
        assert.deepEqual(await evaluate(`(() => {
            let row = nativeWorkspaceFixture.root.querySelector('[data-recovery-id="recovery-conflict"]');
            row.querySelector('[data-recovery-review]').click();
            row = nativeWorkspaceFixture.root.querySelector('[data-recovery-id="recovery-conflict"]');
            const toggle = row.querySelector('[data-recovery-review]');
            const detail = row.querySelector('#' + CSS.escape(toggle.getAttribute('aria-controls')));
            return [toggle.getAttribute('aria-expanded'), detail.hidden, document.activeElement === toggle];
        })()`), ['false', true, true],
        'closing Recovery details preserves the stable ARIA relationship and restores keyboard focus to the toggle');
        await evaluate(`(() => {
            const row = [...nativeWorkspaceFixture.root.querySelectorAll('[data-recovery-id]')]
                .find(item => item.dataset.recoveryId !== 'recovery-conflict');
            [...row.querySelectorAll('button')].find(button => button.textContent === 'Restore').click();
        })()`);
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`nativeWorkspaceFixture.root.querySelector('[data-field="name"]') !== null`)) break;
            await delay(20);
        }
        await field('[data-field="prepared"]', 'Edited restored content');
        await evaluate(`window.nativeWorkspaceConfirm = window.confirm; window.confirm = () => false`);
        await leaveEditor();
        assert.equal(await evaluate(`nativeWorkspaceFixture.root.querySelector('[data-field="name"]') !== null`), true,
            'rejected Cancel confirmation retains the restored editor and Recovery copy');
        await evaluate(`window.confirm = () => true`); await leaveEditor();
        await evaluate(`window.confirm = window.nativeWorkspaceConfirm; delete window.nativeWorkspaceConfirm`);
        assert.equal(await evaluate(`nativeWorkspaceFixture.root.querySelectorAll('[data-recovery-id]').length`), 1,
            'accepted Cancel removes only the exact restored Recovery copy');

        const writesBeforeSavedReload = await evaluate(`nativeWorkspaceFixture.writes`);
        const savesBeforeSavedReload = await evaluate(`nativeWorkspaceFixture.calls.templateSave`);
        await action('New Event Template');
        await field('[data-field="name"]', 'Reload result test'); await action('Add phase');
        const reloadPhaseId = await evaluate(`nativeWorkspaceFixture.root.querySelector('[data-native-phase-id]').dataset.nativePhaseId`);
        await field(`[data-native-phase-id="${reloadPhaseId}"] [data-field="title"]`, 'Reload phase');
        await field(`[data-native-phase-id="${reloadPhaseId}"] [data-field="duration"]`, '10');
        await evaluate(`nativeWorkspaceFixture.failWorkspaceLoadOnce = true; nativeWorkspaceFixture.root.querySelector('form').requestSubmit()`);
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`nativeWorkspaceFixture.root.querySelector('[data-template-save-retry]') !== null`)) break;
            await delay(20);
        }
        assert.deepEqual(await evaluate(`[
            nativeWorkspaceFixture.writes,
            nativeWorkspaceFixture.calls.templateSave,
            nativeWorkspaceFixture.root.textContent.includes('Saved successfully'),
            nativeWorkspaceFixture.root.querySelector('[data-template-save-retry]').disabled,
        ]`), [writesBeforeSavedReload + 1, savesBeforeSavedReload + 1, true, false],
        'post-Save Store load failure reports confirmed success and offers only a read/cleanup retry');
        await action('Retry saved result');
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`nativeWorkspaceFixture.root.querySelector('[data-field="name"]') === null`)) break;
            await delay(20);
        }
        assert.deepEqual(await evaluate(`[
            nativeWorkspaceFixture.writes,
            nativeWorkspaceFixture.calls.templateSave,
            JSON.parse(nativeWorkspaceFixture.raw).templates.some(template => template.plan.name === 'Reload result test'),
        ]`), [writesBeforeSavedReload + 1, savesBeforeSavedReload + 1, true],
        'saved-result Retry performs no second authoritative Save');

        await leaveEditor();
        const writesBeforeCleanupFailure = await evaluate(`nativeWorkspaceFixture.writes`);
        await action('New Event Template');
        await field('[data-field="name"]', 'Cleanup test'); await action('Add phase');
        const cleanupPhaseId = await evaluate(`nativeWorkspaceFixture.root.querySelector('[data-native-phase-id]').dataset.nativePhaseId`);
        await field(`[data-native-phase-id="${cleanupPhaseId}"] [data-field="title"]`, 'Cleanup phase');
        await field(`[data-native-phase-id="${cleanupPhaseId}"] [data-field="duration"]`, '10');
        const cleanupKey = await evaluate(`nativeWorkspaceFixture.recoveryCalls.filter(([operation]) => operation === 'set').at(-1)[1]`);
        await evaluate(`nativeWorkspaceFixture.recoveryFailRemove = true; nativeWorkspaceFixture.root.querySelector('form').requestSubmit()`);
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`nativeWorkspaceFixture.root.textContent.includes('separate local recovery copy could not be cleaned up')`)) break;
            await delay(20);
        }
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture, record = JSON.parse(f.raw);
            return [f.writes, record.templates.some(template => template.plan.name === 'Cleanup test'),
                (f.root.querySelector('[data-native-draft-status]')?.textContent === 'Saved'),
                f.root.textContent.includes('separate local recovery copy could not be cleaned up'),
                f.root.querySelector('[data-field="name"]')?.value,
                JSON.parse(f.recoveryValues.get(${JSON.stringify(cleanupKey)})).draft.template.name,
                f.recoveryValues.get('easyTimerEditorDraftRecovery.v1.corrupt')];
        })()`), [writesBeforeCleanupFailure + 1, true, true, true, 'Cleanup test', 'Cleanup test', '{broken-json'],
        'confirmed Save remains successful when exact Recovery cleanup fails, with no second Save attempt');

        await leaveEditor();
        const writesBeforeUnconfirmedCleanup = await evaluate(`nativeWorkspaceFixture.writes`);
        const savesBeforeUnconfirmedCleanup = await evaluate(`nativeWorkspaceFixture.calls.templateSave`);
        const removesBeforeUnconfirmedCleanup = await evaluate(`nativeWorkspaceFixture.recoveryCalls.filter(([operation]) => operation === 'remove').length`);
        await action('New Event Template');
        await field('[data-field="name"]', 'Unconfirmed cleanup test'); await action('Add phase');
        const unconfirmedCleanupPhaseId = await evaluate(`nativeWorkspaceFixture.root.querySelector('[data-native-phase-id]').dataset.nativePhaseId`);
        await field(`[data-native-phase-id="${unconfirmedCleanupPhaseId}"] [data-field="title"]`, 'Cleanup uncertainty phase');
        await field(`[data-native-phase-id="${unconfirmedCleanupPhaseId}"] [data-field="duration"]`, '10');
        await evaluate(`nativeWorkspaceFixture.recoveryUnconfirmedRemove = true; nativeWorkspaceFixture.root.querySelector('form').requestSubmit()`);
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`nativeWorkspaceFixture.root.textContent.includes('could not be confirmed whether the local recovery copy was removed')`)) break;
            await delay(20);
        }
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture, record = JSON.parse(f.raw);
            return [f.writes, f.calls.templateSave,
                f.recoveryCalls.filter(([operation]) => operation === 'remove').length,
                record.templates.some(template => template.plan.name === 'Unconfirmed cleanup test'),
                (f.root.querySelector('[data-native-draft-status]')?.textContent === 'Saved'),
                f.root.textContent.includes('could not be confirmed whether the local recovery copy was removed'),
                !f.root.textContent.includes('copy could not be cleaned up and remains available'),
                f.root.querySelector('[data-field="name"]')?.value,
                ![...f.recoveryValues.values()].some(raw => {
                    try { return JSON.parse(raw).draft.template.name === 'Unconfirmed cleanup test'; }
                    catch { return false; }
                })];
        })()`), [writesBeforeUnconfirmedCleanup + 1, savesBeforeUnconfirmedCleanup + 1,
            removesBeforeUnconfirmedCleanup + 1, true, true, true, true, 'Unconfirmed cleanup test', true],
        'unconfirmed Recovery removal reports neutral cleanup uncertainty without retrying the confirmed Save or Remove');

        await leaveEditor();
        const writesBeforeExecution = await evaluate('nativeWorkspaceFixture.writes');
        const sourceTemplateId = await evaluate(`JSON.parse(nativeWorkspaceFixture.raw).templates
            .find(item => item.plan.name === 'Independent workshop').id`);
        const waitEvent = async expression => {
            for (let i = 0; i < 100; i++) { if (await evaluate(expression)) return; await delay(20); }
            assert.fail('Event wait failed: ' + expression);
        };
        const eventCheckpoint = () => evaluate(`nativeWorkspaceFixture.eventRecovery.current().record`);
        const restoreEvent = async record => {
            await evaluate('nativeWorkspaceFixture.reloadWorkspace()');
            await action('Restore', '[data-recovery-id="' + record.recoveryId + '"]');
            await waitEvent(`Boolean(nativeWorkspaceFixture.root.querySelector('[data-field="name"]'))`);
        };
        await rowAction('Independent workshop', 'Plan Event');
        const untouched = await eventCheckpoint();
        assert.equal(untouched.editorKind, 'newExecution');
        assert.equal(await evaluate('nativeWorkspaceFixture.root.querySelector("[data-native-save]").disabled'), false);
        await field('[data-field="name"]', 'Independent execution');
        await field('[data-field="prepared"]', 'Execution-only information');
        await field('.phase-list > li:first-child [data-field="duration"]', '1x');
        const rawEvent = await eventCheckpoint();
        assert.equal(rawEvent.draft.template.phases[0].durationSeconds, '1x');
        await restoreEvent(rawEvent);
        assert.equal(await evaluate('nativeWorkspaceFixture.root.querySelector("[data-field=duration]").value'), '1x');
        assert.equal(await evaluate('nativeWorkspaceFixture.writes'), writesBeforeExecution);
        await field('.phase-list > li:first-child [data-field="duration"]', '20');
        await evaluate(`(() => {
            const f = nativeWorkspaceFixture; f.uncertainOnSet = true; f.hold('executionCreate');
            const form = f.root.querySelector('form'); form.requestSubmit(); form.requestSubmit();
        })()`);
        await delay(20);
        assert.deepEqual(await evaluate(`[nativeWorkspaceFixture.calls.executionCreate, nativeWorkspaceFixture.calls.plan,
            nativeWorkspaceFixture.writes, nativeWorkspaceFixture.root.querySelector('[data-native-save]').disabled]`),
            [1, 0, writesBeforeExecution, true]);
        await evaluate("nativeWorkspaceFixture.release('executionCreate')");
        await waitEvent("nativeWorkspaceFixture.root.textContent.includes('write acknowledgement is uncertain')");
        const pendingCreate = await eventCheckpoint();
        assert.equal(pendingCreate.pending.kind, 'executionCreate');
        const executionId = pendingCreate.pending.ticket.executionId;
        const savedExecution = `record.executions.find(item => item.execution.id === ${JSON.stringify(executionId)}).execution`;
        const atomicRaw = await evaluate('nativeWorkspaceFixture.raw');
        assert.deepEqual(JSON.parse(atomicRaw).executions.slice(0, -1), pendingCreate.pending.ticket.source.executions, 'All unrelated PLANNED/ACTIVE/SUSPENDED/COMPLETED records are untouched');
        assert.deepEqual(JSON.parse(atomicRaw).activeRuntime, pendingCreate.pending.ticket.source.activeRuntime);
        assert.deepEqual(await evaluate(`(() => { const record = JSON.parse(nativeWorkspaceFixture.raw); const e = ${savedExecution};
            return [nativeWorkspaceFixture.writes, e.currentPlan.name, e.currentPlan.preparedInformation, e.revision,
                e.currentPlan.phases.map(p => p.id), record.templates.find(t => t.id === ${JSON.stringify(sourceTemplateId)}).plan.name]; })()`),
            [writesBeforeExecution + 1, 'Independent execution', 'Execution-only information', 1,
                pendingCreate.draft.template.phases.map(p => p.id), 'Independent workshop']);
        await restoreEvent(pendingCreate);
        assert.equal(await evaluate('nativeWorkspaceFixture.root.querySelector("[data-native-save]").disabled'), true);
        await action('Recheck without writing');
        await waitEvent("(nativeWorkspaceFixture.root.querySelector('[data-native-draft-status]')?.textContent === 'Saved') && nativeWorkspaceFixture.root.querySelector('[data-native-save]').disabled");
        assert.equal(await evaluate('nativeWorkspaceFixture.raw'), atomicRaw, 'Reloaded target Recheck is write-free');
        assert.equal(await eventCheckpoint().then(record => record.editorKind), 'execution');
        assert.equal(await evaluate('nativeWorkspaceFixture.calls.plan'), 0, 'Ordinary Save never invokes direct launch planning');
        await field('[data-field="prepared"]', 'Edited planned information');
        const updateDraft = await eventCheckpoint();
        assert.equal(updateDraft.baseline.expectedExecutionRevision, 1);
        assert.equal(updateDraft.baseline.expectedAggregateRevision, JSON.parse(atomicRaw).revision);
        await restoreEvent(updateDraft);
        await evaluate('nativeWorkspaceFixture.rejectStoreWrite = true');
        await action('Save');
        await waitEvent("nativeWorkspaceFixture.root.textContent.includes('Storage could not confirm the operation')");
        assert.equal(await evaluate('nativeWorkspaceFixture.raw'), atomicRaw);
        assert.equal((await eventCheckpoint()).state, 'draft');
        await evaluate('nativeWorkspaceFixture.uncertainOnSet = true');
        await action('Save');
        await waitEvent("nativeWorkspaceFixture.root.textContent.includes('write acknowledgement is uncertain')");
        const pendingUpdate = await eventCheckpoint();
        assert.equal(pendingUpdate.pending.kind, 'executionSave');
        const updateRaw = await evaluate('nativeWorkspaceFixture.raw');
        await restoreEvent(pendingUpdate);
        // A third valid state cannot acknowledge the ticket or release editing.
        await evaluate(`(() => { const f = nativeWorkspaceFixture, r = JSON.parse(f.raw); r.revision++; f.raw = JSON.stringify(r); })()`);
        await action('Recheck without writing');
        await waitEvent("nativeWorkspaceFixture.root.textContent.includes('Storage differs from both known states')");
        assert.equal(await evaluate('nativeWorkspaceFixture.root.querySelector("[data-native-save]").disabled'), true);
        await evaluate(`nativeWorkspaceFixture.raw = ${JSON.stringify(updateRaw)}`);
        await action('Recheck without writing');
        await waitEvent("(nativeWorkspaceFixture.root.querySelector('[data-native-draft-status]')?.textContent === 'Saved') && nativeWorkspaceFixture.root.querySelector('[data-native-save]').disabled");
        assert.equal(await evaluate('nativeWorkspaceFixture.writes'), writesBeforeExecution + 2);
        assert.equal(await evaluate('nativeWorkspaceFixture.raw'), updateRaw);
        await evaluate('nativeWorkspaceFixture.root.querySelector("form").requestSubmit()');
        assert.equal(await evaluate('nativeWorkspaceFixture.writes'), writesBeforeExecution + 2, 'Clean repeated Save is write-free');
        await leaveEditor();
        console.log('PASS: atomic Event creation, raw new/existing draft reload, pending create/update reload, exact target/third Recheck, source preservation and clean zero-write Save.');

        await rowAction('Independent execution', 'Edit', executionId);
        await field('[data-field="prepared"]', 'Explicit retry after absence');
        const beforeAbsent = await evaluate('nativeWorkspaceFixture.raw');
        await evaluate('nativeWorkspaceFixture.uncertainOnSet = true');
        await action('Save');
        await waitEvent("nativeWorkspaceFixture.root.textContent.includes('write acknowledgement is uncertain')");
        const absentTicket = await eventCheckpoint();
        await evaluate(`nativeWorkspaceFixture.raw = ${JSON.stringify(beforeAbsent)}`);
        await restoreEvent(absentTicket);
        const writesAtAbsent = await evaluate('nativeWorkspaceFixture.writes');
        await action('Recheck without writing');
        await waitEvent("nativeWorkspaceFixture.root.textContent.includes('write is confirmed absent')");
        assert.equal(await evaluate('nativeWorkspaceFixture.writes'), writesAtAbsent);
        assert.deepEqual((await eventCheckpoint()).baseline, absentTicket.baseline);
        assert.deepEqual((await eventCheckpoint()).draft, absentTicket.draft);
        assert.equal((await eventCheckpoint()).state, 'draft');
        await action('Save');
        await waitEvent("(nativeWorkspaceFixture.root.querySelector('[data-native-draft-status]')?.textContent === 'Saved') && nativeWorkspaceFixture.root.querySelector('[data-native-save]').disabled");
        assert.equal(await evaluate('nativeWorkspaceFixture.writes'), writesAtAbsent + 1);
        await field('[data-field="prepared"]', 'Confirmed despite cleanup/refresh failure');
        const oldRecovery = await eventCheckpoint();
        await evaluate('nativeWorkspaceFixture.recoveryFailRemove = true; nativeWorkspaceFixture.failWorkspaceLoadOnce = true');
        await action('Save');
        await waitEvent("Boolean(nativeWorkspaceFixture.root.querySelector('[data-template-save-retry]'))");
        const confirmedRaw = await evaluate('nativeWorkspaceFixture.raw');
        const confirmedCount = await evaluate('nativeWorkspaceFixture.writes');
        assert.equal(await evaluate('nativeWorkspaceFixture.root.textContent.includes("separate local recovery copy could not be cleaned up")'), true);
        assert.equal((await eventCheckpoint()).baseline.expectedExecutionRevision, 4);
        await action('Retry saved result');
        await waitEvent("(nativeWorkspaceFixture.root.querySelector('[data-native-draft-status]')?.textContent === 'Saved') && nativeWorkspaceFixture.root.querySelector('[data-native-save]').disabled");
        assert.equal(await evaluate('nativeWorkspaceFixture.raw'), confirmedRaw);
        assert.equal(await evaluate('nativeWorkspaceFixture.writes'), confirmedCount);
        await field('[data-field="prepared"]', 'New binding after cleanup failure');
        const afterCleanup = await eventCheckpoint();
        assert.notEqual(afterCleanup.recoveryId, oldRecovery.recoveryId);
        assert.equal(afterCleanup.baseline.expectedExecutionRevision, 4);
        assert.equal(await evaluate(`nativeWorkspaceFixture.recoveryStore.read(${JSON.stringify(oldRecovery.recoveryId)}).state`), 'pending');
        await acceptExpectedConfirm(['Discard this unsaved draft?'], () => leaveEditor());
        console.log('PASS: restored exact-source Recheck retains raw draft/baseline for explicit retry; confirmed Event cleanup/refresh failure cannot replay the write and the next edit uses a fresh binding.');

        await rowAction('Independent workshop', 'Plan Event');
        await field('[data-field="name"]', 'Checkpoint protection');
        const beforeCheckpointFailure = await evaluate('nativeWorkspaceFixture.raw');
        await evaluate(`(() => {
            const f = nativeWorkspaceFixture; f.originalNewSave = f.planned.saveNewDraft;
            f.planned.saveNewDraft = (draft, options) => f.originalNewSave(draft, {
                beforeWrite(ticket) { f.recoveryUnconfirmedOnSet = true; options.beforeWrite(ticket); }
            });
        })()`);
        await action('Save');
        await waitEvent("nativeWorkspaceFixture.root.querySelector('[data-template-recovery-warning]')?.hidden === false");
        assert.equal(await evaluate('nativeWorkspaceFixture.raw'), beforeCheckpointFailure, 'An unconfirmed pending checkpoint aborts the authoritative write');
        const interrupted = await evaluate(`nativeWorkspaceFixture.recoveryStore.list().records.find(r => r.draft.template.name === 'Checkpoint protection')`);
        assert.equal(interrupted.state, 'pending');
        await evaluate('nativeWorkspaceFixture.planned.saveNewDraft = nativeWorkspaceFixture.originalNewSave');
        await restoreEvent(interrupted);
        await action('Recheck without writing');
        await waitEvent("nativeWorkspaceFixture.root.textContent.includes('write is confirmed absent')");
        assert.equal(await evaluate('nativeWorkspaceFixture.raw'), beforeCheckpointFailure);
        await acceptExpectedConfirm(['Discard this unsaved draft?'], () => leaveEditor());
        console.log('PASS: pending recovery readback failure leaves zero authoritative writes and reload reconciles the retained candidate as absent.');

        // R-001: old two-write tickets must durably transfer edits before retirement.
        for (const scenario of ['write failure', 'readback uncertainty', 'cleanup failure', 'refresh interruption', 'refresh failure', 'success']) {
            await rowAction('Independent workshop', 'Plan Event');
            await field('[data-field="name"]', 'Legacy retained event: ' + scenario);
            await field('[data-field="prepared"]', 'Retained legacy information');
            await field('.phase-list > li:first-child [data-field="duration"]', '1x');
            await evaluate(`(async () => {
                const f = nativeWorkspaceFixture, recovery = f.eventRecovery.current().record;
                const result = await f.launch.planFromTemplate({ templateId: recovery.sourceTemplateId,
                    expectedAggregateRevision: recovery.draft.expectedAggregateRevision });
                f.eventRecovery.checkpointPending({ kind: 'plan', ticket: { executionId: result.executionId,
                    retained: recovery.draft.template, sourceTemplateId: recovery.sourceTemplateId,
                    expectedPlan: (({ id, ...plan }) => plan)(recovery.baseline.template) } });
            })()`);
            const legacy = await eventCheckpoint();
            const beforeLegacy = await evaluate('nativeWorkspaceFixture.raw');
            const writesBeforeLegacy = await evaluate('nativeWorkspaceFixture.writes');
            await restoreEvent(legacy);
            await evaluate(`(() => { const f = nativeWorkspaceFixture; f.recoveryCalls.length = 0;
                const scenario = ${JSON.stringify(scenario)};
                if (scenario === 'write failure') f.recoveryFailSet = true;
                if (scenario === 'readback uncertainty') f.recoveryUnconfirmedOnSet = true;
                if (scenario === 'cleanup failure') f.recoveryFailRemove = true;
                if (scenario === 'refresh interruption') f.hold('workspaceLoad');
                if (scenario === 'refresh failure') f.failWorkspaceLoadOnce = true;
            })()`);
            await action('Recheck without writing');
            let overlapping = [];
            if (['write failure', 'readback uncertainty'].includes(scenario)) {
                await waitEvent("nativeWorkspaceFixture.root.querySelector('[data-template-recovery-warning]')?.hidden === false");
                assert.deepEqual(await eventCheckpoint(), legacy, scenario + ': old pending session remains protected');
                assert.equal(await evaluate('nativeWorkspaceFixture.root.querySelector("[data-native-save]").disabled'), true);
                assert.deepEqual(await evaluate(`nativeWorkspaceFixture.recoveryStore.read(${JSON.stringify(legacy.recoveryId)})`), legacy);
                assert.equal(await evaluate('nativeWorkspaceFixture.recoveryCalls.some(([op]) => op === "remove")'), false);
                if (scenario === 'readback uncertainty') {
                    overlapping = await evaluate(`nativeWorkspaceFixture.recoveryStore.list().records.filter(r =>
                        r.editorKind === 'execution' && r.entityId === ${JSON.stringify(legacy.pending.ticket.executionId)})`);
                    assert.equal(overlapping.length, 1);
                    assert.equal(overlapping[0].draft.template.phases[0].durationSeconds, '1x');
                }
                // Reload the original ticket, then explicitly recheck. An uncertain
                // replacement is preserved as a separate selectable recovery record.
                await restoreEvent(legacy);
                await action('Recheck without writing');
            }
            if (scenario === 'refresh interruption') {
                await waitEvent("nativeWorkspaceFixture.eventRecovery.current().record?.editorKind === 'execution'");
                const replacement = await eventCheckpoint();
                assert.equal(replacement.draft.template.phases[0].durationSeconds, '1x');
                assert.equal(await evaluate('nativeWorkspaceFixture.root.querySelector("[data-native-save]").disabled'), true);
                await evaluate("nativeWorkspaceFixture.release('workspaceLoad')");
                await restoreEvent(replacement);
            } else if (scenario === 'refresh failure') {
                await waitEvent("Boolean(nativeWorkspaceFixture.root.querySelector('[data-template-save-retry]'))");
                assert.equal(await evaluate('nativeWorkspaceFixture.root.textContent.includes("Saved successfully")'), false);
                assert.equal(await evaluate('nativeWorkspaceFixture.root.textContent.includes("select Save to persist the edits")'), true);
                await action('Retry loading');
                await waitEvent("nativeWorkspaceFixture.root.textContent.includes('The event was created')");
                assert.equal(await evaluate('(nativeWorkspaceFixture.root.querySelector("[data-native-draft-status]")?.textContent === "Saved")'), false);
            } else {
                await waitEvent("nativeWorkspaceFixture.root.textContent.includes('The event was created')");
            }
            const replacement = await eventCheckpoint();
            const eventId = legacy.pending.ticket.executionId;
            const persistedEvent = JSON.parse(beforeLegacy).executions.find(e => e.execution.id === eventId).execution;
            const canonical = { executionId: eventId, expectedAggregateRevision: JSON.parse(beforeLegacy).revision,
                expectedExecutionRevision: 1, template: { id: eventId, ...persistedEvent.currentPlan } };
            const { id, ...rawPlan } = legacy.draft.template;
            assert.deepEqual(replacement.baseline, canonical, scenario + ': exact canonical persisted baseline');
            assert.deepEqual(replacement.draft, { ...canonical, template: { id: eventId, ...rawPlan } }, scenario + ': complete raw retained edits');
            assert.notEqual(replacement.recoveryId, legacy.recoveryId);
            assert.equal(replacement.state, 'draft'); assert.equal(replacement.pending, null);
            assert.equal(await evaluate('nativeWorkspaceFixture.raw'), beforeLegacy, scenario + ': reconciliation is byte-for-byte Store-write-free');
            assert.equal(await evaluate('nativeWorkspaceFixture.writes'), writesBeforeLegacy, scenario + ': zero authoritative writes');
            if (scenario === 'cleanup failure') {
                assert.deepEqual(await evaluate(`nativeWorkspaceFixture.recoveryStore.read(${JSON.stringify(legacy.recoveryId)})`), legacy);
                assert.equal(await evaluate('nativeWorkspaceFixture.root.textContent.includes("separate old recovery copy could not be cleaned up")'), true);
                assert.equal(await evaluate('nativeWorkspaceFixture.root.textContent.includes("Saved successfully")'), false);
            } else {
                assert.equal(await evaluate(`nativeWorkspaceFixture.recoveryStore.read(${JSON.stringify(legacy.recoveryId)})`), null);
            }
            for (const overlap of overlapping) {
                assert.deepEqual(await evaluate(`nativeWorkspaceFixture.recoveryStore.read(${JSON.stringify(overlap.recoveryId)})`), overlap);
            }
            await restoreEvent(replacement);
            assert.equal(await evaluate('nativeWorkspaceFixture.root.querySelector("[data-field=duration]").value'), '1x');
            assert.equal(await evaluate('nativeWorkspaceFixture.writes'), writesBeforeLegacy, 'Reload does not create or update an Event');
            await field('.phase-list > li:first-child [data-field="duration"]', '20');
            await action('Save');
            await waitEvent("(nativeWorkspaceFixture.root.querySelector('[data-native-draft-status]')?.textContent === 'Saved') && nativeWorkspaceFixture.root.querySelector('[data-native-save]').disabled");
            const afterSave = JSON.parse(await evaluate('nativeWorkspaceFixture.raw'));
            assert.equal(afterSave.executions.length, JSON.parse(beforeLegacy).executions.length, 'Explicit Save updates the same Event');
            assert.equal(afterSave.executions.find(e => e.execution.id === eventId).execution.revision, 2);
            assert.equal(await evaluate('nativeWorkspaceFixture.writes'), writesBeforeLegacy + 1);
            for (const overlap of overlapping) {
                assert.deepEqual(await evaluate(`nativeWorkspaceFixture.recoveryStore.read(${JSON.stringify(overlap.recoveryId)})`), overlap, 'Explicit Save never sweeps overlapping recovery records');
                assert.equal(await evaluate(`nativeWorkspaceFixture.eventRecovery.list(JSON.parse(nativeWorkspaceFixture.raw)).candidates
                    .find(c => c.record.recoveryId === ${JSON.stringify(overlap.recoveryId)}).status`), 'conflict', 'Older overlapping draft cannot borrow committed revisions');
            }
            await leaveEditor();
            if (scenario === 'cleanup failure') {
                const committed = await evaluate('nativeWorkspaceFixture.raw');
                await restoreEvent(legacy);
                await action('Recheck without writing');
                await waitEvent("nativeWorkspaceFixture.root.textContent.includes('Storage differs from both known states')");
                assert.equal(await evaluate('nativeWorkspaceFixture.raw'), committed, 'Retained old ticket cannot recreate or overwrite the updated Event');
                assert.equal(await evaluate('nativeWorkspaceFixture.writes'), writesBeforeLegacy + 1);
                assert.equal(await evaluate('nativeWorkspaceFixture.root.querySelector("[data-native-save]").disabled'), true);
                assert.deepEqual(await evaluate(`nativeWorkspaceFixture.recoveryStore.read(${JSON.stringify(legacy.recoveryId)})`), legacy);
                await evaluate('nativeWorkspaceFixture.reloadWorkspace()');
            }
            console.log('PASS: R-001 legacy rollover ' + scenario + ' preserves raw edits across reload, reconciles with zero Store writes and explicitly updates the same Event.');
        }

        await rowAction('Independent workshop', 'Edit');
        const writesBeforeInvalid = await evaluate('nativeWorkspaceFixture.writes');
        const savesBeforeInvalid = await evaluate('nativeWorkspaceFixture.calls.templateSave');
        await field('[data-field="name"]', '');
        assert.equal(await evaluate(`nativeWorkspaceFixture.root.querySelector('form').checkValidity()`), false);
        await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            f.invalidNameSubmits = 0;
            f.root.querySelector('form').addEventListener('submit', () => { f.invalidNameSubmits += 1; }, { once: true });
        })()`);
        await action('Save');
        assert.deepEqual(await evaluate(`[
            nativeWorkspaceFixture.invalidNameSubmits,
            nativeWorkspaceFixture.calls.templateSave,
            nativeWorkspaceFixture.writes,
            nativeWorkspaceFixture.root.querySelector('[data-field="name"]').value,
            nativeWorkspaceFixture.root.querySelector('[data-field="prepared"]').value,
        ]`), [0, savesBeforeInvalid, writesBeforeInvalid, '', 'Goals and **plain text**'],
        'native required validation blocks submission and retains the draft without writing');

        await field('[data-field="name"]', '   ');
        assert.equal(await evaluate(`nativeWorkspaceFixture.root.querySelector('form').checkValidity()`), true);
        await action('Save');
        for (let i = 0; i < 100 && !await evaluate(`nativeWorkspaceFixture.root.textContent.includes('invalid fields')`); i++) {
            await delay(20);
        }
        assert.deepEqual(await evaluate(`[
            nativeWorkspaceFixture.invalidNameSubmits,
            nativeWorkspaceFixture.calls.templateSave,
            nativeWorkspaceFixture.writes,
            nativeWorkspaceFixture.root.querySelector('[data-field="name"]').value,
            nativeWorkspaceFixture.root.querySelector('[data-field="prepared"]').value,
            nativeWorkspaceFixture.root.textContent.includes('invalid fields'),
            [...nativeWorkspaceFixture.root.querySelectorAll('button')].find(button => button.textContent === 'Save').disabled,
            nativeWorkspaceFixture.root.querySelector('[data-native-discard]').disabled,
        ]`), [1, savesBeforeInvalid + 1, writesBeforeInvalid, '   ', 'Goals and **plain text**', true, false, false],
        'known validation failure retains the draft and releases the local mutation guard');
        await field('[data-field="name"]', 'Stale retained title');
        await evaluate(`nativeWorkspaceFixture.writer.write(record => ({ ...record, revision: record.revision + 1 }))`);
        const conflictState = () => evaluate(`(() => {
            const f = nativeWorkspaceFixture, form = f.root.querySelector('form');
            return {
                raw: f.raw, revision: JSON.parse(f.raw).revision, writes: f.writes, saves: f.calls.templateSave,
                fields: [...form.querySelectorAll('input, select, textarea')].map(field => [
                    field.closest('[data-native-phase-id]')?.dataset.nativePhaseId ?? null,
                    field.dataset.field ?? null, field.value, field.checked ?? null,
                ]),
                recoveries: [...f.recoveryValues].filter(([, raw]) => {
                    try { return JSON.parse(raw).draft.template.name === 'Stale retained title'; }
                    catch { return false; }
                }),
            };
        })()`);
        const beforeConflict = await conflictState();
        assert.equal(beforeConflict.recoveries.length, 1, 'the stale edit has a local recovery copy');
        await action('Save');
        for (let i = 0; i < 100; i++) {
            if (await evaluate(`(() => {
                const root = nativeWorkspaceFixture.root;
                const save = root.querySelector('form button[type="submit"]');
                const cancel = root.querySelector('[data-native-discard]');
                return root.textContent.includes('changed elsewhere') && save?.disabled === false && cancel?.disabled === false;
            })()`)) break;
            if (i === 99) assert.fail('Conflict feedback and editable draft did not return after Save');
            await delay(20);
        }
        assert.deepEqual(await evaluate(`[
            nativeWorkspaceFixture.root.querySelector('[data-field="name"]').value,
            nativeWorkspaceFixture.root.textContent.includes('changed elsewhere'),
        ]`), ['Stale retained title', true], 'stale aggregate cannot overwrite newer data');
        assert.deepEqual(await conflictState(), { ...beforeConflict, saves: beforeConflict.saves + 1 },
            'the conflict preserves the complete draft and authoritative record without retrying Save');
        const { accepted } = await acceptExpectedConfirm([recoveryDiscardConfirm], () => leaveEditor());
        assert.equal(accepted, true, 'Cancel explicitly confirms discarding the draft and recovery copy');
        for (let i = 0; i < 100; i++) {
            if (await evaluate(`(() => {
                const root = nativeWorkspaceFixture.root;
                return !root.querySelector('[data-field="name"]') &&
                    Boolean(root.querySelector('.template-library')?.getClientRects().length);
            })()`)) break;
            if (i === 99) assert.fail('Confirmed Cancel did not return to the visible library');
            await delay(20);
        }
        const [[discardedRecoveryKey]] = beforeConflict.recoveries;
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            return [f.recoveryValues.has(${JSON.stringify(discardedRecoveryKey)}), f.raw, f.writes, f.calls.templateSave];
        })()`), [false, beforeConflict.raw, beforeConflict.writes, beforeConflict.saves + 1],
        'confirmed Cancel removes the recovery copy without writing to the authoritative store');
        console.log('PASS: stale Template Save preserves the draft and Store; the expected native confirm discards only the recovery draft.');

        // Slice 03.3: public actions use the same confirmed Save and exact
        // recovery boundaries. Navigation intent exists only in this document.
        await evaluate('nativeWorkspaceFixture.reloadWorkspace()');
        const actionState = () => evaluate(`(() => {
            const f = nativeWorkspaceFixture, root = f.root;
            return [root.querySelector('[data-native-draft-status]')?.textContent,
                root.querySelector('[data-native-save]')?.disabled,
                root.querySelector('[data-native-save-back]')?.textContent,
                root.querySelector('[data-native-discard]')?.hidden, f.writes];
        })()`);
        const expectLibraryFocus = async (kind, id) => {
            await waitEvent("!nativeWorkspaceFixture.root.querySelector('[data-native-save]')");
            assert.deepEqual(await evaluate(`(() => {
                const row = document.activeElement?.closest('[data-native-record-id]');
                return [row?.dataset.nativeRecordKind, row?.dataset.nativeRecordId];
            })()`), [kind, id], 'Confirmed navigation focuses the correct Library record');
        };
        let beforeActions = await evaluate('nativeWorkspaceFixture.writes');
        await action('New Event Template');
        assert.deepEqual(await actionState(), ['Not yet saved', false, 'Save & Back', false, beforeActions],
            'Untouched new Template is unsaved and eligible for its first Save');
        await leaveEditor(); // Untouched: deliberately no confirmation handler.
        assert.equal(await evaluate('nativeWorkspaceFixture.writes'), beforeActions);
        await rowAction('Independent workshop', 'Edit', sourceTemplateId);
        assert.deepEqual(await actionState(), ['Saved', true, 'Back to Library', true, beforeActions]);
        await action('Back to Library');
        await expectLibraryFocus('template', sourceTemplateId);
        assert.equal(await evaluate('nativeWorkspaceFixture.writes'), beforeActions, 'Clean Back never writes');

        await rowAction('Independent workshop', 'Edit', sourceTemplateId);
        await field('[data-field="prepared"]', 'Save Back Template');
        await evaluate("nativeWorkspaceFixture.hold('templateSave')");
        await action('Save & Back');
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            return [f.root.querySelector('[data-native-save]').disabled,
                f.root.querySelector('[data-native-save-back]').disabled,
                f.root.querySelector('[data-native-discard]').disabled, f.workspace.close(), f.writes];
        })()`), [true, true, true, false, beforeActions], 'In-flight Save Back blocks all exits');
        assert.equal(await evaluate(`nativeWorkspaceFixture.workspace.open({ edit: { kind: 'template', id: 'seed-template' } })`),
            false, 'Host retarget cannot interrupt a pending Save');
        await evaluate("nativeWorkspaceFixture.release('templateSave')");
        await expectLibraryFocus('template', sourceTemplateId);
        assert.equal(await evaluate('nativeWorkspaceFixture.writes'), ++beforeActions, 'Save Back uses one Template update');

        // Dirty cancellation applies equally to Library departure and host close.
        await rowAction('Independent workshop', 'Edit', sourceTemplateId);
        await field('[data-field="prepared"]', 'Retained on rejected departure');
        const protectedRecovery = await evaluate('nativeWorkspaceFixture.templateRecovery.current().record');
        for (const departure of [() => leaveEditor(), () => evaluate('nativeWorkspaceFixture.workspace.close()'),
            () => evaluate(`nativeWorkspaceFixture.workspace.open({ edit: { kind: 'template', id: 'seed-template' } })`)]) {
            const confirmation = await acceptExpectedConfirm([recoveryDiscardConfirm], departure, { accept: false });
            assert.equal(confirmation.accepted, false);
            assert.equal(await evaluate('nativeWorkspaceFixture.root.querySelector("[data-field=prepared]").value'),
                'Retained on rejected departure');
            assert.deepEqual(await evaluate(`nativeWorkspaceFixture.recoveryStore.read(${JSON.stringify(protectedRecovery.recoveryId)})`),
                protectedRecovery, 'Rejected departure preserves the exact raw checkpoint');
        }
        await acceptExpectedConfirm([recoveryDiscardConfirm], () => leaveEditor());
        await expectLibraryFocus('template', sourceTemplateId);
        assert.equal(await evaluate('nativeWorkspaceFixture.writes'), beforeActions, 'Discard writes no authoritative data');

        for (const outcome of ['target', 'source', 'third']) {
            await rowAction('Independent workshop', 'Edit', sourceTemplateId);
            await field('[data-field="prepared"]', 'Save Back uncertain ' + outcome);
            await evaluate('nativeWorkspaceFixture.uncertainOnSet = true');
            await action('Save & Back');
            await waitEvent("Boolean(nativeWorkspaceFixture.root.querySelector('[data-native-recheck]'))");
            beforeActions += 1;
            assert.equal(await evaluate('nativeWorkspaceFixture.workspace.close()'), false);
            if (outcome !== 'target') await evaluate(`(() => {
                const f = nativeWorkspaceFixture, source = structuredClone(f.tickets.templateSave.source);
                if (${JSON.stringify(outcome)} === 'third') source.revision += 5;
                f.raw = JSON.stringify(source);
            })()`);
            await action('Recheck without writing');
            if (outcome === 'target') await expectLibraryFocus('template', sourceTemplateId);
            else if (outcome === 'source') {
                await waitEvent("nativeWorkspaceFixture.root.querySelector('[data-native-save]')?.disabled === false");
                assert.deepEqual(await actionState(), ['Unsaved changes', false, 'Save & Back', false, beforeActions],
                    'Exact source stays editable for an explicit retry');
                await action('Save & Back');
                await expectLibraryFocus('template', sourceTemplateId);
                beforeActions += 1;
            } else {
                await waitEvent("nativeWorkspaceFixture.root.textContent.includes('Storage differs from both known states')");
                assert.equal(await evaluate('nativeWorkspaceFixture.root.querySelector("[data-native-save-back]").disabled'), true);
                await evaluate('nativeWorkspaceFixture.raw = JSON.stringify(nativeWorkspaceFixture.tickets.templateSave.target)');
                await action('Recheck without writing');
                await expectLibraryFocus('template', sourceTemplateId);
            }
            assert.equal(await evaluate('nativeWorkspaceFixture.writes'), beforeActions,
                outcome + ': Recheck and navigation never replay the write');
        }

        await rowAction('Independent workshop', 'Edit', sourceTemplateId);
        await field('[data-field="name"]', '');
        await action('Save & Back');
        assert.equal(await evaluate('nativeWorkspaceFixture.writes'), beforeActions, 'Save Back respects native required validation');
        await field('[data-field="name"]', 'Independent workshop');
        await field('[data-field="prepared"]', 'Rejected Save Back');
        await evaluate('nativeWorkspaceFixture.rejectStoreWrite = true');
        await action('Save & Back');
        await waitEvent("nativeWorkspaceFixture.root.querySelector('[data-native-save]')?.disabled === false");
        assert.deepEqual(await actionState(), ['Unsaved changes', false, 'Save & Back', false, beforeActions]);
        await acceptExpectedConfirm([recoveryDiscardConfirm], () => leaveEditor());

        // Cleanup/refresh failures cannot convert a confirmed Save into a retry write.
        await rowAction('Independent workshop', 'Edit', sourceTemplateId);
        await field('[data-field="prepared"]', 'Save Back refresh retry');
        const cleanupRecord = await evaluate('nativeWorkspaceFixture.templateRecovery.current().record');
        await evaluate('nativeWorkspaceFixture.recoveryFailRemove = true; nativeWorkspaceFixture.failWorkspaceLoadOnce = true');
        await action('Save & Back');
        await waitEvent("Boolean(nativeWorkspaceFixture.root.querySelector('[data-template-save-retry]'))");
        beforeActions += 1;
        assert.equal(await evaluate('nativeWorkspaceFixture.workspace.close()'), false);
        assert.deepEqual(await evaluate(`nativeWorkspaceFixture.recoveryStore.read(${JSON.stringify(cleanupRecord.recoveryId)})`), cleanupRecord);
        assert.equal(await evaluate('nativeWorkspaceFixture.root.querySelector("[data-native-save-back]").disabled'), true);
        await action('Retry saved result');
        await expectLibraryFocus('template', sourceTemplateId);
        assert.equal(await evaluate('nativeWorkspaceFixture.writes'), beforeActions);
        assert.deepEqual(await evaluate(`nativeWorkspaceFixture.recoveryStore.read(${JSON.stringify(cleanupRecord.recoveryId)})`), cleanupRecord,
            'Navigation does not sweep an unconfirmed old recovery copy');
        assert.equal(await evaluate('nativeWorkspaceFixture.root.textContent.includes("separate local recovery copy could not be cleaned up")'), true,
            'Cleanup exception remains visible after returning to Library');

        await rowAction('Independent workshop', 'Edit', sourceTemplateId);
        await field('[data-field="prepared"]', 'Save Back overlapping recovery');
        await evaluate("nativeWorkspaceFixture.hold('templateSave')");
        await action('Save & Back');
        const overlaps = await evaluate(`(() => {
            const f = nativeWorkspaceFixture, old = f.templateRecovery.current().record;
            const newer = f.recoveryStore.update({ ...old, savedAt: old.savedAt + 1,
                draft: { ...old.draft, template: { ...old.draft.template, preparedInformation: 'Newer retained raw edits' } } }, old.savedAt);
            const foreign = f.recoveryStore.create({ ...old, recoveryId: 'foreign-save-back', contextId: 'foreign-context' });
            return [newer, foreign];
        })()`);
        await evaluate("nativeWorkspaceFixture.release('templateSave')");
        await expectLibraryFocus('template', sourceTemplateId);
        assert.equal(await evaluate('nativeWorkspaceFixture.writes'), ++beforeActions);
        for (const overlap of overlaps) {
            assert.deepEqual(await evaluate(`nativeWorkspaceFixture.recoveryStore.read(${JSON.stringify(overlap.recoveryId)})`), overlap,
                'Save Back preserves newer and foreign records through exact cleanup');
        }

        await rowAction('Independent workshop', 'Plan Event', sourceTemplateId);
        assert.deepEqual(await actionState(), ['Not yet saved', false, 'Save & Back', false, beforeActions]);
        const eventCount = await evaluate('JSON.parse(nativeWorkspaceFixture.raw).executions.length');
        await action('Save & Back');
        await waitEvent("!nativeWorkspaceFixture.root.querySelector('[data-native-save]')");
        beforeActions += 1;
        const backEvent = await evaluate('JSON.parse(nativeWorkspaceFixture.raw).executions.at(-1).execution');
        await expectLibraryFocus('execution', backEvent.id);
        assert.equal(await evaluate('JSON.parse(nativeWorkspaceFixture.raw).executions.length'), eventCount + 1);
        assert.equal(backEvent.revision, 1); assert.equal(backEvent.source.id, sourceTemplateId);
        await rowAction('Independent workshop', 'Edit', backEvent.id);
        await action('Back to Library');
        assert.equal(await evaluate('nativeWorkspaceFixture.writes'), beforeActions);
        await rowAction('Independent workshop', 'Edit', backEvent.id);
        await field('[data-field="prepared"]', 'Event Save Back target');
        await evaluate('nativeWorkspaceFixture.uncertainOnSet = true');
        await action('Save & Back');
        await waitEvent("Boolean(nativeWorkspaceFixture.root.querySelector('[data-native-recheck]'))");
        await action('Recheck without writing');
        await expectLibraryFocus('execution', backEvent.id);
        assert.equal(await evaluate('nativeWorkspaceFixture.writes'), ++beforeActions);
        assert.equal(await evaluate(`JSON.parse(nativeWorkspaceFixture.raw).executions.find(e => e.execution.id === ${JSON.stringify(backEvent.id)}).execution.revision`), 2);
        await rowAction('Independent workshop', 'Edit', backEvent.id);
        await field('[data-field="prepared"]', 'Discard before explicit host retarget');
        const retarget = await acceptExpectedConfirm([recoveryDiscardConfirm, 'Discard this unsaved draft?'], () =>
            evaluate(`nativeWorkspaceFixture.workspace.open({ edit: { kind: 'template', id: 'seed-template' } })`));
        assert.equal(retarget.accepted, true);
        assert.equal(await evaluate('nativeWorkspaceFixture.root.querySelector("[data-field=name]").value'), 'Lifecycle source');
        await action('Back to Library');
        await expectLibraryFocus('template', 'seed-template');
        assert.equal(await evaluate('nativeWorkspaceFixture.writes'), beforeActions);
        console.log('PASS: Slice 03.3 global actions protect dirty/clean/new drafts, share host departure guards, target exact Library identities and never replay Save on reconciliation or refresh retry.');

        // Focused R-001: every delayed retarget presents only the current read;
        // cancelled/superseded results cannot install a draft, checkpoint or focus.
        const navigationSnapshot = () => evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            return [f.raw, f.writes, [...f.recoveryValues]];
        })()`);
        const loadingState = () => evaluate(`(() => {
            const r = nativeWorkspaceFixture.root;
            return [Boolean(r.querySelector('[data-workspace-loading]')),
                r.querySelectorAll('input, textarea, select, button').length];
        })()`);
        const navBefore = await navigationSnapshot();
        await evaluate(`nativeWorkspaceFixture.workspace.open({ edit: { kind: 'template', id: 'seed-template' } })`);
        await evaluate(`(() => {
            const f = nativeWorkspaceFixture; f.obsoleteName = f.root.querySelector('[data-field=name]');
            f.hold('executionRead-planned-seed');
            f.firstNavigation = f.workspace.open({ edit: { kind: 'planned', id: 'planned-seed' } });
        })()`);
        await waitEvent("nativeWorkspaceFixture.executionReads > 0 && Boolean(nativeWorkspaceFixture.root.querySelector('[data-workspace-loading]'))");
        assert.deepEqual(await loadingState(), [true, 0], 'Retarget immediately unmounts all obsolete Editor controls');
        assert.equal(await evaluate('nativeWorkspaceFixture.workspace.canChangeAccount()'), false, 'Pending draft reads prevent account changes');
        assert.equal(await evaluate('nativeWorkspaceFixture.obsoleteName.isConnected'), false);
        await evaluate("nativeWorkspaceFixture.workspace.setLanguage('de')");
        assert.deepEqual(await loadingState(), [true, 0], 'Language rerender cannot revive obsolete controls');
        assert.equal(await evaluate('nativeWorkspaceFixture.workspace.close()'), true, 'Read-only retarget remains cancellable');
        await evaluate("nativeWorkspaceFixture.release('executionRead-planned-seed')");
        assert.equal(await evaluate('nativeWorkspaceFixture.firstNavigation'), false);
        assert.equal(await evaluate('nativeWorkspaceFixture.root.childElementCount'), 0, 'Cancelled read remains closed');
        assert.deepEqual(await navigationSnapshot(), navBefore);
        await evaluate("nativeWorkspaceFixture.workspace.setLanguage('en'); nativeWorkspaceFixture.workspace.open()");

        await evaluate(`(() => {
            const f = nativeWorkspaceFixture; f.hold('executionRead-planned-seed');
            f.firstNavigation = f.workspace.open({ edit: { kind: 'planned', id: 'planned-seed' } });
        })()`);
        await evaluate(`nativeWorkspaceFixture.workspace.open({ edit: { kind: 'template', id: 'seed-template' } })`);
        await field('[data-field="prepared"]', 'Latest Template raw edits');
        const competingTemplate = await navigationSnapshot();
        const templateFocus = await evaluate('document.activeElement.dataset.field');
        const rejectedCompeting = await acceptExpectedConfirm(recoveryDiscardConfirm, () =>
            evaluate(`nativeWorkspaceFixture.workspace.open({ edit: { kind: 'planned', id: '${backEvent.id}' } })`), { accept: false });
        assert.equal(rejectedCompeting.value, false, 'Competing navigation still protects the newer dirty draft');
        assert.deepEqual(await navigationSnapshot(), competingTemplate);
        await evaluate("nativeWorkspaceFixture.release('executionRead-planned-seed')");
        assert.equal(await evaluate('nativeWorkspaceFixture.firstNavigation'), false);
        assert.equal(await evaluate('nativeWorkspaceFixture.root.querySelector("[data-field=prepared]").value'), 'Latest Template raw edits');
        assert.equal(await evaluate('document.activeElement.dataset.field'), templateFocus);
        assert.deepEqual(await navigationSnapshot(), competingTemplate, 'Stale Event cannot replace the current raw edits or exact checkpoint');
        await acceptExpectedConfirm(recoveryDiscardConfirm, () => action('Discard changes & Back'));

        await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            f.hold('executionRead-planned-seed'); f.hold('executionRead-${backEvent.id}');
            f.executionReadsBefore = f.executionReads;
            f.firstNavigation = f.workspace.open({ edit: { kind: 'planned', id: 'planned-seed' } });
        })()`);
        await waitEvent('nativeWorkspaceFixture.executionReads > nativeWorkspaceFixture.executionReadsBefore');
        await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            f.latestNavigation = f.workspace.open({ edit: { kind: 'planned', id: '${backEvent.id}' } });
        })()`);
        await waitEvent('nativeWorkspaceFixture.executionReads > nativeWorkspaceFixture.executionReadsBefore + 1');
        assert.deepEqual(await loadingState(), [true, 0]);
        await evaluate(`nativeWorkspaceFixture.release('executionRead-${backEvent.id}')`);
        assert.equal(await evaluate('nativeWorkspaceFixture.latestNavigation'), true);
        await field('[data-field="prepared"]', 'Latest Event raw edits');
        const competingEvent = await navigationSnapshot();
        await evaluate("nativeWorkspaceFixture.release('executionRead-planned-seed')");
        assert.equal(await evaluate('nativeWorkspaceFixture.firstNavigation'), false);
        assert.equal(await evaluate('nativeWorkspaceFixture.root.querySelector("[data-field=prepared]").value'), 'Latest Event raw edits');
        assert.deepEqual(await navigationSnapshot(), competingEvent);
        await acceptExpectedConfirm('Discard this unsaved draft?', () => action('Discard changes & Back'));

        // Library Edit uses the same loading/cancellation boundary; rejection
        // settles into a coherent Library instead of a cleared Editor form.
        await evaluate("nativeWorkspaceFixture.hold('executionRead-planned-seed')");
        await rowAction('Lifecycle source', 'Edit', 'planned-seed', false);
        assert.deepEqual(await loadingState(), [true, 0]);
        await evaluate('nativeWorkspaceFixture.failExecutionReadOnce = true');
        await evaluate("nativeWorkspaceFixture.release('executionRead-planned-seed')");
        await waitEvent("Boolean(nativeWorkspaceFixture.root.querySelector('.template-library'))");
        assert.equal(await evaluate('Boolean(nativeWorkspaceFixture.root.querySelector("[data-native-save]"))'), false);

        // Retarget during the initial presentation barrier must await that same
        // barrier and restart the owner-checked Workspace read for the latest target.
        await evaluate(`(() => {
            const f = nativeWorkspaceFixture; f.workspace.close();
            f.hold('presentation'); f.hold('workspaceLoad'); f.readsBefore = f.workspaceReads;
            f.installsBefore = f.installedRecords.length;
            f.initialNavigation = f.workspace.open({}, f.gates.presentation.promise);
            f.templateNavigation = f.workspace.open({ edit: { kind: 'template', id: 'seed-template' } }, Promise.resolve());
        })()`);
        assert.deepEqual(await loadingState(), [true, 0]);
        assert.equal(await evaluate('nativeWorkspaceFixture.workspaceReads - nativeWorkspaceFixture.readsBefore'), 0);
        assert.equal(await evaluate('nativeWorkspaceFixture.workspace.canChangeAccount()'), false, 'Initial loading prevents account changes');
        await evaluate("nativeWorkspaceFixture.release('presentation')");
        await waitEvent('nativeWorkspaceFixture.workspaceReads > nativeWorkspaceFixture.readsBefore');
        await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            f.latestNavigation = f.workspace.open({ edit: { kind: 'planned', id: '${backEvent.id}' } });
            f.release('workspaceLoad');
        })()`);
        assert.deepEqual(await evaluate(`Promise.all([nativeWorkspaceFixture.initialNavigation,
            nativeWorkspaceFixture.templateNavigation, nativeWorkspaceFixture.latestNavigation])`), [false, false, true]);
        assert.equal(await evaluate('nativeWorkspaceFixture.installedRecords.length - nativeWorkspaceFixture.installsBefore'), 1,
            'Only the current initial-load generation installs an authoritative read');
        assert.equal(await evaluate('nativeWorkspaceFixture.root.querySelector("[data-field=prepared]").value'), 'Event Save Back target');
        await action('Back to Library');
        await evaluate(`(() => {
            const f = nativeWorkspaceFixture; f.workspace.close(); f.hold('workspaceLoad');
            f.initialNavigation = f.workspace.open({ edit: { kind: 'template', id: 'seed-template' } });
            f.latestNavigation = f.workspace.open({ edit: { kind: 'planned', id: 'planned-seed' } });
            f.installsBefore = f.installedRecords.length;
        })()`);
        assert.deepEqual(await loadingState(), [true, 0]);
        assert.equal(await evaluate('nativeWorkspaceFixture.workspace.close()'), true);
        await evaluate("nativeWorkspaceFixture.release('workspaceLoad')");
        assert.deepEqual(await evaluate('Promise.all([nativeWorkspaceFixture.initialNavigation, nativeWorkspaceFixture.latestNavigation])'), [false, false]);
        assert.equal(await evaluate('nativeWorkspaceFixture.installedRecords.length - nativeWorkspaceFixture.installsBefore'), 0);
        assert.equal(await evaluate('nativeWorkspaceFixture.root.childElementCount'), 0);
        assert.deepEqual(await navigationSnapshot(), navBefore, 'All read-only navigation preserves Store and unrelated recovery records');
        for (const target of [{ edit: { kind: 'template', id: 'seed-template' } }, { archiveId: 'completed-seed' }]) {
            await evaluate(`(() => {
                const f = nativeWorkspaceFixture; f.hold('workspaceLoad');
                f.initialNavigation = f.workspace.open();
                f.latestNavigation = f.workspace.open(${JSON.stringify(target)});
            })()`);
            assert.deepEqual(await loadingState(), [true, 0]);
            await evaluate("nativeWorkspaceFixture.release('workspaceLoad')");
            assert.deepEqual(await evaluate('Promise.all([nativeWorkspaceFixture.initialNavigation, nativeWorkspaceFixture.latestNavigation])'), [false, true]);
            if (target.edit) assert.equal(await evaluate('nativeWorkspaceFixture.root.querySelector("[data-field=name]").value'), 'Lifecycle source');
            else assert.equal(await evaluate('Boolean(nativeWorkspaceFixture.root.querySelector("[data-field=name]"))'), false);
            assert.equal(await evaluate('nativeWorkspaceFixture.workspace.close()'), true);
        }
        assert.deepEqual(await navigationSnapshot(), navBefore);
        await evaluate('nativeWorkspaceFixture.workspace.open()');
        console.log('PASS: R-001 delayed reads unmount obsolete controls, retain the initial presentation barrier, reject cancelled/out-of-order navigation and preserve current raw edits, focus, recovery and Store.');

        // R-002: status expresses persistence independently of first-Save
        // eligibility. Reverting raw edits restores the untouched status.
        for (const kind of ['template', 'event']) {
            if (kind === 'template') await action('New Event Template');
            else await rowAction('Independent workshop', 'Plan Event', sourceTemplateId);
            const initialName = await evaluate('nativeWorkspaceFixture.root.querySelector("[data-field=name]").value');
            for (const lang of ['en', 'de']) {
                await evaluate(`nativeWorkspaceFixture.workspace.setLanguage('${lang}')`);
                assert.deepEqual((await actionState()).slice(0, 2), [lang === 'en' ? 'Not yet saved' : 'Noch nicht gespeichert', false]);
                await field('[data-field="name"]', 'Raw edit');
                assert.deepEqual((await actionState()).slice(0, 2), [lang === 'en' ? 'Unsaved changes' : 'Ungespeicherte Änderungen', false]);
                await field('[data-field="name"]', initialName);
                assert.deepEqual((await actionState()).slice(0, 2), [lang === 'en' ? 'Not yet saved' : 'Noch nicht gespeichert', false]);
            }
            await evaluate("nativeWorkspaceFixture.workspace.setLanguage('en')");
            await leaveEditor(); // Reverted/untouched departure needs no confirmation.
        }
        for (const [kind, id] of [['template', 'seed-template'], ['planned', backEvent.id]]) {
            await evaluate(`nativeWorkspaceFixture.workspace.open({ edit: { kind: '${kind}', id: '${id}' } })`);
            const initialName = await evaluate('nativeWorkspaceFixture.root.querySelector("[data-field=name]").value');
            for (const lang of ['en', 'de']) {
                await evaluate(`nativeWorkspaceFixture.workspace.setLanguage('${lang}')`);
                assert.deepEqual((await actionState()).slice(0, 2), [lang === 'en' ? 'Saved' : 'Gespeichert', true]);
                await field('[data-field="name"]', 'Raw persisted edit');
                assert.deepEqual((await actionState()).slice(0, 2), [lang === 'en' ? 'Unsaved changes' : 'Ungespeicherte Änderungen', false]);
                await field('[data-field="name"]', initialName);
                assert.deepEqual((await actionState()).slice(0, 2), [lang === 'en' ? 'Saved' : 'Gespeichert', true]);
            }
            await evaluate("nativeWorkspaceFixture.workspace.setLanguage('en')");
            await action('Back to Library');
        }
        assert.equal(await evaluate('nativeWorkspaceFixture.writes'), beforeActions, 'Status transitions and reverted departure never write');
        console.log('PASS: R-002 new untouched, dirty and clean persisted Template/Event status matches DE/EN, including reverted edits, with unchanged Save eligibility and confirmation semantics.');


        await action('Back');
        assert.equal(await evaluate(`nativeWorkspaceFixture.root.hasAttribute('data-native-editor-workspace')`), false,
            'Back closes the Workspace after discarding the conflicting draft');
        await evaluate('nativeWorkspaceFixture.workspace.open()');
        assert.equal(await evaluate(`Boolean(nativeWorkspaceFixture.root.querySelector('.template-library')?.getClientRects().length)`),
            true, 'reopening loads the visible library before preparing a new Import');

        const downloadFor = async exportAction => {
            const count = await evaluate('nativeWorkspaceFixture.downloads.length');
            await exportAction();
            for (let i = 0; i < 100; i++) {
                const downloads = await evaluate(`nativeWorkspaceFixture.downloads.slice(${count})`);
                if (downloads.length) {
                    assert.equal(downloads.length, 1, 'each export produces exactly one download');
                    return downloads[0];
                }
                await delay(20);
            }
            assert.fail('Export produced no download');
        };
        const sourceTemplate = await evaluate(`JSON.parse(nativeWorkspaceFixture.raw).templates
            .find(item => item.id === ${JSON.stringify(sourceTemplateId)})`);
        assert.equal(sourceTemplate.plan.name, 'Independent workshop');
        const templateDownload = await downloadFor(() => rowAction('Independent workshop', 'Export JSON', sourceTemplateId));
        const exportedTemplate = JSON.parse(templateDownload.text);
        assert.deepEqual([templateDownload.name, exportedTemplate.kind, exportedTemplate.template.id],
            ['Independent-workshop.json', 'editor-template', sourceTemplateId]);
        assert.deepEqual(exportedTemplate.template, sourceTemplate, 'export preserves the complete authoritative Template');
        const backupDownload = await downloadFor(() => action('Export all local data'));
        const exportedBackup = JSON.parse(backupDownload.text);
        assert.deepEqual([backupDownload.name, exportedBackup.kind, exportedBackup.record.schemaVersion,
            await evaluate(`nativeWorkspaceFixture.root.textContent.includes('Full backup restore is not yet supported.')`)],
        ['easytimer-local-data.json', 'editor-backup', 1, true],
        'complete native local-data export is accurately labelled and does not expose restore');
        await evaluate(`(() => {
            const input = nativeWorkspaceFixture.root.querySelector('input[type="file"]');
            const transfer = new DataTransfer(); transfer.items.add(new File(['not json'], 'invalid.json', { type: 'application/json' }));
            Object.defineProperty(input, 'files', { configurable: true, value: transfer.files });
            input.dispatchEvent(new Event('change', { bubbles: true }));
        })()`);
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`nativeWorkspaceFixture.root.textContent.includes('Choose a JSON file')`)) break;
            await delay(20);
        }
        assert.equal(await evaluate(`nativeWorkspaceFixture.root.textContent.includes('Choose a JSON file')`), true, 'invalid JSON is rejected');
        await evaluate(`(() => {
            const input = nativeWorkspaceFixture.root.querySelector('input[type="file"]');
            const transfer = new DataTransfer(); transfer.items.add(new File([${JSON.stringify(templateDownload.text)}], 'valid.json', { type: 'application/json' }));
            Object.defineProperty(input, 'files', { configurable: true, value: transfer.files });
            input.dispatchEvent(new Event('change', { bubbles: true }));
        })()`);
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`nativeWorkspaceFixture.root.textContent.includes('Review import')`)) break;
            await delay(20);
        }
        const writesBeforeImport = await evaluate('nativeWorkspaceFixture.writes');
        await evaluate(`nativeWorkspaceFixture.uncertainOnSet = true`);
        await action('Import Event Template copy');
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`nativeWorkspaceFixture.root.textContent.includes('write acknowledgement is uncertain') &&
                Boolean(nativeWorkspaceFixture.tickets.import)`)) break;
            if (i === 49) assert.fail('Import did not report an uncertain write with a reconciliation ticket');
            await delay(20);
        }
        await evaluate(`(() => {
            const f = nativeWorkspaceFixture, divergent = structuredClone(f.tickets.import.target);
            divergent.revision += 1; f.raw = JSON.stringify(divergent);
        })()`);
        await action('Recheck without writing');
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`nativeWorkspaceFixture.root.textContent.includes('Recheck is the only available operation')`)) break;
            await delay(20);
        }
        await action('Cancel import');
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture, cancel = [...f.root.querySelectorAll('button')]
                .find(button => button.textContent === 'Cancel import');
            return [f.writes, f.calls.import, f.calls.importRecheck,
                f.recheckTickets.import === f.tickets.import, cancel.disabled,
                f.root.textContent.includes('Review import'), !f.root.textContent.includes('Event Template copy imported.')];
        })()`), [writesBeforeImport + 1, 1, 1, true, true, true, true],
        'unresolved Import retains its candidate/ticket and blocks cancellation without another write');
        await evaluate(`nativeWorkspaceFixture.raw = JSON.stringify(nativeWorkspaceFixture.tickets.import.target)`);
        await action('Recheck without writing');
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`nativeWorkspaceFixture.root.textContent.includes('Event Template copy imported.')`)) break;
            await delay(20);
        }
        assert.equal(await evaluate(`JSON.parse(nativeWorkspaceFixture.raw).templates.filter(item => item.plan.name === 'Independent workshop').length`), 2,
            'single-template import creates an independent copy');

        await rowAction('Independent workshop', 'Delete', sourceTemplateId);
        assert.equal(await evaluate(`document.activeElement.textContent.trim()`), 'Keep Event Template', 'dialog focuses safe action');
        await press('Escape', 'Escape', 27);
        assert.deepEqual(await evaluate(`(() => {
            const dialog = nativeWorkspaceFixture.root.querySelector('dialog');
            return [dialog.open, document.activeElement.textContent.trim()];
        })()`), [false, 'Delete'], 'Escape closes dialog and restores trigger focus');
        const writesBeforeDelete = await evaluate('nativeWorkspaceFixture.writes');
        await rowAction('Independent workshop', 'Delete', sourceTemplateId);
        await evaluate(`nativeWorkspaceFixture.uncertainOnSet = true`);
        await action('Delete Event Template', '[data-native-dialog]');
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`nativeWorkspaceFixture.root.textContent.includes('write acknowledgement is uncertain')`)) break;
            await delay(20);
        }
        await evaluate(`(() => {
            const f = nativeWorkspaceFixture, divergent = structuredClone(f.tickets.delete.target);
            divergent.revision += 1; f.raw = JSON.stringify(divergent);
        })()`);
        await action('Recheck without writing');
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`nativeWorkspaceFixture.root.textContent.includes('Recheck is the only available operation')`)) break;
            await delay(20);
        }
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            const enabled = [...f.root.querySelectorAll('button,input,select,textarea')].filter(control => !control.disabled);
            return [f.writes, f.calls.delete, f.calls.deleteRecheck,
                f.recheckTickets.delete === f.tickets.delete,
                enabled.length, enabled[0]?.textContent, !f.root.textContent.includes('Event Template deleted.')];
        })()`), [writesBeforeDelete + 1, 1, 1, true, 1, 'Recheck without writing', true],
        'unresolved Delete retains its ticket and exposes only read-only Recheck');
        await evaluate(`nativeWorkspaceFixture.raw = JSON.stringify(nativeWorkspaceFixture.tickets.delete.target)`);
        await action('Recheck without writing');
        for (let i = 0; i < 50; i++) {
            if (await evaluate(`nativeWorkspaceFixture.root.textContent.includes('Event Template deleted.')`)) break;
            await delay(20);
        }
        assert.equal(await evaluate(`JSON.parse(nativeWorkspaceFixture.raw).templates.some(item => item.id === ${JSON.stringify(sourceTemplateId)})`), false,
            'confirmed delete removes only selected Template');
        assert.equal(await evaluate(`JSON.parse(nativeWorkspaceFixture.raw).executions.some(item => item.execution.id === ${JSON.stringify(executionId)}
            && item.execution.source?.id === ${JSON.stringify(sourceTemplateId)})`), true,
            'existing Execution remains independent after source deletion');

        await evaluate(`nativeWorkspaceFixture.workspace.setLanguage('de')`);
        assert.deepEqual(await evaluate(`[
            nativeWorkspaceFixture.root.querySelector('h1').textContent,
            [...nativeWorkspaceFixture.root.querySelectorAll('h2.rundown-list-heading')].map(node => node.textContent),
        ]`), ['Event-Editor', ['Event-Templates', 'Geplante Events', 'Im Timer aktiv', 'Unterbrochen', 'Abgeschlossen']]);
        for (const [language, width, height, mobile] of [['de', 320, 640, true], ['en', 320, 640, true], ['en', 568, 320, true]]) {
            await evaluate(`nativeWorkspaceFixture.workspace.setLanguage('${language}')`);
            await cdp('Emulation.setDeviceMetricsOverride', {
                width, height, screenWidth: width, screenHeight: height, mobile, deviceScaleFactor: 1,
            });
            const violations = await evaluate(`(() => {
                const root = nativeWorkspaceFixture.root;
                const violations = [];
                const pageWidth = document.documentElement.scrollWidth;
                if (pageWidth > innerWidth) {
                    violations.push({ element: 'html', criterion: 'no horizontal page overflow', pageWidth, viewportWidth: innerWidth });
                }
                for (const node of root.querySelectorAll('button,input,select,textarea')) {
                    if (!node.getClientRects().length || !node.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
                    const closedDetails = node.closest('details:not([open])');
                    if (closedDetails && !closedDetails.querySelector(':scope > summary')?.contains(node)) continue;
                    const { width, height, left, right } = node.getBoundingClientRect();
                    const element = { tag: node.localName, id: node.id, label: node.getAttribute('aria-label') || node.textContent.trim(),
                        field: node.dataset.field, action: node.dataset.action, width, height, left, right };
                    if (width < 44 || height < 44) violations.push({ ...element, criterion: 'minimum 44 × 44 CSS pixels' });
                    if (left < 0 || right > innerWidth || (node.matches('button') && node.scrollWidth > node.clientWidth)) {
                        violations.push({ ...element, criterion: 'inside horizontal viewport', viewportWidth: innerWidth });
                    }
                }
                return violations;
            })()`);
            assert.deepEqual(violations, [], `Workspace controls fit ${width}x${height}: ${JSON.stringify(violations)}`);
            console.log(`PASS: Workspace controls fit ${width}x${height}.`);
        }
        await cdp('Emulation.clearDeviceMetricsOverride');
        await action('New Event Template');
        await field('[data-field="name"]', 'Sticky action layout');
        for (let i = 0; i < 3; i++) await action('Add phase');
        const writesBeforeLayout = await evaluate('nativeWorkspaceFixture.writes');
        const originalTheme = await evaluate('document.documentElement.dataset.theme');
        for (const [width, height] of [[320, 640], [568, 320]]) {
            await cdp('Emulation.setDeviceMetricsOverride', {
                width, height, screenWidth: width, screenHeight: height, mobile: true, deviceScaleFactor: 1,
            });
            for (const language of ['de', 'en']) for (const theme of ['light', 'dark', 'system']) {
                await evaluate(`nativeWorkspaceFixture.workspace.setLanguage(${JSON.stringify(language)});
                    document.querySelector('[data-theme="${theme}"]').click()`);
                await evaluate(`(() => {
                    const field = [...nativeWorkspaceFixture.root.querySelectorAll('[data-field="title"]')].at(-1);
                    field.scrollIntoView({ block: 'center' }); field.focus({ preventScroll: true });
                })()`);
                await delay(60);
                assert.deepEqual(await evaluate(`(() => {
                    const root = nativeWorkspaceFixture.root, bar = root.querySelector('.native-workspace-save-actions');
                    const rect = bar.getBoundingClientRect(), field = document.activeElement.getBoundingClientRect();
                    const buttons = [...bar.querySelectorAll('button')].filter(b => !b.hidden);
                    return [root.querySelectorAll('.native-workspace-save-actions').length,
                        getComputedStyle(bar).position, rect.bottom <= innerHeight + 1,
                        field.top >= 0 && field.bottom <= rect.top - 7,
                        document.documentElement.scrollWidth <= innerWidth,
                        buttons.every(b => { const r = b.getBoundingClientRect(); return r.width >= 44 && r.height >= 44
                            && r.left >= 0 && r.right <= innerWidth && b.scrollWidth <= b.clientWidth; }),
                        root.querySelector('[data-native-save-back]').textContent,
                        root.querySelector('[data-native-discard]').textContent];
                })()`), [1, 'sticky', true, true, true, true,
                    language === 'de' ? 'Speichern & zurück' : 'Save & Back',
                    language === 'de' ? 'Änderungen verwerfen & zurück' : 'Discard changes & Back'],
                    `Sticky actions and final input fit ${width}x${height} ${language}/${theme}`);
                // Compare resolved colors through a temporary inherited probe;
                // CSS custom properties may use hex while computed colors use rgb.
                assert.equal(await evaluate(`(() => {
                    const root = nativeWorkspaceFixture.root, probe = document.createElement('span');
                    probe.style.backgroundColor = 'var(--surface)'; root.append(probe);
                    const matches = getComputedStyle(probe).backgroundColor ===
                        getComputedStyle(root.querySelector('.native-workspace-save-actions')).backgroundColor;
                    probe.remove(); return matches;
                })()`), true, 'Action bar follows the resolved current theme surface');
                if (process.env.EASYTIMER_SCREENSHOT_DIR && theme !== 'system') {
                    const shot = await cdp('Page.captureScreenshot', { format: 'png' });
                    await writeFile(join(process.env.EASYTIMER_SCREENSHOT_DIR,
                        `editor-actions-${width}-${language}-${theme}.png`), Buffer.from(shot.data, 'base64'));
                }
            }
        }
        await cdp('Emulation.setDeviceMetricsOverride', {
            width: 320, height: 640, screenWidth: 320, screenHeight: 640, mobile: true, deviceScaleFactor: 1,
        });
        await evaluate(`(() => {
            const f = nativeWorkspaceFixture; f.actionViewportDescriptor = Object.getOwnPropertyDescriptor(window, 'visualViewport');
            const viewport = new EventTarget(); viewport.height = 240; viewport.offsetTop = 0;
            Object.defineProperty(window, 'visualViewport', { configurable: true, value: viewport });
            const input = [...f.root.querySelectorAll('[data-field="title"]')].at(-1);
            input.scrollIntoView({ block: 'center' }); input.focus({ preventScroll: true });
            window.dispatchEvent(new Event('resize'));
        })()`);
        await delay(60);
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture, bar = f.root.querySelector('.native-workspace-save-actions').getBoundingClientRect();
            const field = document.activeElement.getBoundingClientRect();
            return [bar.bottom <= 241, field.top >= 0 && field.bottom <= bar.top - 7,
                f.root.style.getPropertyValue('--native-keyboard-inset'), f.writes];
        })()`), [true, true, '400px', writesBeforeLayout],
            'Shrinking visual viewport keeps the final focused input above the scrollable actions without writing');
        await evaluate(`(() => {
            const f = nativeWorkspaceFixture;
            Object.defineProperty(window, 'visualViewport', f.actionViewportDescriptor);
            delete f.actionViewportDescriptor; window.dispatchEvent(new Event('resize'));
            document.querySelector('[data-theme="${originalTheme}"]').click(); f.workspace.setLanguage('en');
        })()`);
        await acceptExpectedConfirm([recoveryDiscardConfirm], () => leaveEditor());
        await cdp('Emulation.clearDeviceMetricsOverride');
        console.log('PASS: Slice 03.3 single sticky action bar fits DE/EN and Light/Dark/System at 320px and landscape; final focused input remains reachable above actions after simulated keyboard resize.');
        assert.deepEqual(await evaluate(`(() => {
            const f = nativeWorkspaceFixture; f.workspace.close();
            return [f.root.childElementCount, f.root.hasAttribute('data-native-editor-workspace'),
                document.body.dataset.mode, document.querySelector('#time').textContent,
                document.body.classList.contains('planner-open'), localStorage.getItem('easyTimerTemplates') === f.publicState.v1];
        })()`), [0, false, 'quick', '00:00', false, true], 'fixture unmount preserves the public Quick state and unrelated legacy data');
        console.log('PASS: native Workspace; shared lifecycle library, Template CRUD, planned Execution creation/editing, phase content, single-template and full-data export, explicit-only persistence, stale/uncertain reconciliation safety, DE/EN, dialog focus/Escape and mobile portrait/landscape.');
    } catch (error) {
        testFailed = true;
        throw error;
    } finally {
        try {
            await cdp('Emulation.clearDeviceMetricsOverride');
            const { value: closed } = await acceptExpectedConfirm([
                recoveryDiscardConfirm,
                'Diesen ungespeicherten Entwurf und seine lokale Wiederherstellungskopie verwerfen? Dies kann nicht rückgängig gemacht werden.',
                'Discard this unsaved draft?',
                'Diesen ungespeicherten Entwurf verwerfen?',
            ], () => evaluate(`(() => {
                const f = window.nativeWorkspaceFixture;
                if (f?.actionViewportDescriptor) {
                    Object.defineProperty(window, 'visualViewport', f.actionViewportDescriptor);
                    delete f.actionViewportDescriptor;
                }
                const probe = f?.phaseFocusProbe;
                if (probe) {
                    document.removeEventListener('focusin', probe.resizeDuringFocus);
                    window.scrollBy = probe.scrollBy; HTMLElement.prototype.getBoundingClientRect = probe.bounds;
                    if (probe.viewportDescriptor) Object.defineProperty(window, 'visualViewport', probe.viewportDescriptor);
                    else delete window.visualViewport;
                    delete f.phaseFocusProbe;
                }
                if (window.nativeWorkspaceConfirm) window.confirm = window.nativeWorkspaceConfirm;
                delete window.nativeWorkspaceConfirm;
                const closed = f?.workspace?.close() ?? true;
                f?.root?.remove(); delete window.nativeWorkspaceFixture;
                return closed;
            })()`));
            assert.equal(closed, true, 'Workspace fixture refused to close during cleanup');
        } catch (cleanupError) {
            if (!testFailed) throw cleanupError;
            console.error('Workspace fixture cleanup failed:', cleanupError);
        }
    }
}
