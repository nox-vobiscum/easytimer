import assert from 'node:assert/strict';

// Runs inside the existing disposable Library fixture and uses its real locked services.
export async function checkLibraryPagination({ evaluate, cdp, acceptExpectedConfirm, waitForBrowserState,
    click, state, tab, press, geometry, screenshot }) {
    const wait = expression => waitForBrowserState(`(() => { const f = libraryFixture, root = f.root; return ${expression}; })()`, 'Paginated Library did not settle');
    const collection = key => `[data-library-collection=${key}]`;
    const move = (key, direction = 'next') => click(`${collection(key)} [data-library-page-action=${direction}]`);
    const ids = key => state(`[...root.querySelectorAll('${collection(key)} [data-native-record-id]')].map(n => n.dataset.nativeRecordId)`);
    const page = key => state(`root.querySelector('${collection(key)} [data-library-page-info]')?.textContent ?? null`);
    const selected = () => state(`root.querySelector('[aria-selected=true]').dataset.libraryTab`);
    const focusId = () => state(`document.activeElement.closest('[data-native-record-id]')?.dataset.nativeRecordId ?? null`);
    const shown = () => wait(`Boolean(root.querySelector('[role=tablist]')) && !root.querySelector('button:disabled[data-native-save-back]') && root.querySelector('[data-library-tab=templates]')?.disabled === false`);
    const edit = async (id, kind = 'template') => {
        await evaluate(`libraryFixture.workspace.open({ edit: { kind: '${kind}', id: '${id}' } })`);
        await wait(`Boolean(root.querySelector('[data-native-save-back]'))`);
    };
    const name = value => evaluate(`(() => { const input = libraryFixture.root.querySelector('[data-field=name]');
        input.value = ${JSON.stringify(value)}; input.dispatchEvent(new Event('input')); })()`);
    const back = async () => { await click('[data-native-save-back]'); await shown(); };
    const snapshot = () => state(`({raw: f.raw, writes: f.writes, recovery: [...f.recoveryValues]})`);
    await evaluate(`(async () => {
        const f = libraryFixture;
        const [domain, storage, runtime] = await Promise.all([import('/js/editor-domain.mjs'),
            import('/js/editor-storage.mjs'), import('/js/execution-runtime.mjs')]);
        f.pageStorage = storage; f.originalPlanner = f.planner;
        f.pageRecord = (count, syntheticActive = false) => {
            const two = i => String(i).padStart(2, '0');
            const source = f.seed.templates[0];
            const templates = Array.from({ length: count }, (_, i) => ({ ...structuredClone(source),
                id: 't' + two(i + 1), plan: { ...structuredClone(source.plan), name: 'Template ' + two(i + 1) } })).reverse();
            const event = (i, lifecycle) => {
                let execution = domain.createPlannedExecution(source, lifecycle + two(i));
                execution.currentPlan.name = lifecycle + ' Event ' + two(i);
                if (lifecycle !== 'planned') execution = domain.activatePlannedExecution(execution);
                if (lifecycle === 'suspended') execution = domain.suspendReadyExecution(execution);
                if (lifecycle === 'completed') execution = domain.completeStartedExecution(
                    domain.startActiveExecution(execution, 'attempt-' + i, 1000, 'run-' + i),
                    { completedAt: 1000, workshopOvertimeMs: 0, workshopNotes: { rundown: '', phases: [] } });
                return { execution, suspendedCheckpoint: null };
            };
            const executions = Array.from({ length: count }, (_, i) => ['planned', 'suspended', 'completed',
                ...(syntheticActive || i === 0 ? ['active'] : [])].map(key => event(i + 1, key))).flat();
            const active = executions.find(e => e.execution.lifecycle === 'active');
            const record = { schemaVersion: 1, revision: 1, templates, executions,
                activeRuntime: active ? runtime.prepareReadyExecutionRuntime(active.execution, 'active-run', 1000) : null };
            return syntheticActive ? record : storage.validateEditorStoreRecord(record);
        };
        f.workspace.setLanguage('en');
    })()`);

    for (const count of [0, 1, 5, 6, 10, 11]) {
        await evaluate(`libraryFixture.reset(libraryFixture.pageRecord(${count}))`);
        const before = await snapshot();
        const pages = Math.ceil(count / 5);
        assert.deepEqual(await ids('templates'), Array.from({ length: Math.min(count, 5) }, (_, i) => 't' + String(i + 1).padStart(2, '0')));
        assert.equal(await page('templates'), pages > 1 ? `Page 1 of ${pages}` : null);
        if (pages > 1) {
            assert.equal(await state(`root.querySelector('${collection('templates')} [data-library-page-action=previous]').disabled`), true);
            for (let p = 1; p < pages; p++) {
                await move('templates');
                assert.deepEqual(await ids('templates'), Array.from({ length: Math.min(5, count - p * 5) }, (_, i) => 't' + String(p * 5 + i + 1).padStart(2, '0')));
            }
            assert.equal(await state(`root.querySelector('${collection('templates')} [data-library-page-action=next]').disabled`), true);
            assert.equal(await state(`document.activeElement.hasAttribute('data-library-page-info')`), true);
        }
        await tab('events');
        for (const key of ['planned', 'active', 'suspended', 'completed']) {
            const length = key === 'active' ? Math.min(count, 1) : count;
            assert.equal((await ids(key)).length, Math.min(5, length));
            assert.equal(await page(key), length > 5 ? `Page 1 of ${pages}` : null);
            if (length > 5) {
                if (key === 'completed') await click('[data-library-disclosure=completed]');
                await move(key);
                assert.deepEqual(await ids(key), Array.from({ length: Math.min(5, count - 5) }, (_, i) => key + String(count - 5 - i).padStart(2, '0')));
            }
        }
        assert.deepEqual(await snapshot(), before);
    }
    console.log('PASS: 0/1/5/6/10/11 entries, fixed page membership after sorting/grouping, end controls and focus; no authoritative or recovery writes.');

    // Invalid as a Store aggregate, intentionally used only through a read-only presentation-service stub.
    await evaluate(`(async () => {
        const f = libraryFixture; const synthetic = f.pageRecord(11, true);
        f.planner = { ...f.originalPlanner, loadWorkspace: async () => ({ status: 'success', workspace: structuredClone(synthetic) }) };
        await f.reset(synthetic);
    })()`);
    const syntheticBefore = await snapshot();
    await move('templates'); await move('templates'); await tab('events');
    await move('planned'); await move('active'); await move('active'); await move('suspended');
    await click('[data-library-disclosure=completed]'); await move('completed'); await move('completed');
    await click('[data-library-disclosure=suspended]');
    await evaluate(`libraryFixture.workspace.setLanguage('de'); libraryFixture.workspace.setLanguage('en');
        document.querySelector('#preferences [data-theme=dark]').click()`);
    for (const [key, expected] of [['templates', 3], ['planned', 2], ['active', 3], ['suspended', 2], ['completed', 3]])
        assert.equal(await page(key), `Page ${expected} of 3`);
    assert.equal(await state(`root.querySelector('[data-library-disclosure=suspended]').getAttribute('aria-expanded')`), 'false');
    await tab('templates'); await edit('t06'); await back();
    assert.equal(await page('templates'), 'Page 2 of 3'); assert.equal(await focusId(), 't06');
    await tab('events');
    assert.equal(await page('active'), 'Page 3 of 3'); assert.equal(await page('planned'), 'Page 2 of 3');
    await click('[data-library-disclosure=suspended]'); assert.equal(await page('suspended'), 'Page 2 of 3');
    assert.deepEqual(await snapshot(), syntheticBefore);
    await evaluate(`(async () => { const f = libraryFixture; f.workspace.close(); await f.workspace.open(); })()`);
    for (const key of ['templates', 'planned', 'active', 'suspended', 'completed']) assert.equal(await page(key), 'Page 1 of 3');
    assert.equal(await selected(), 'templates');
    assert.equal(await state(`root.querySelector('[data-library-disclosure=completed]').getAttribute('aria-expanded')`), 'false');
    await evaluate(`libraryFixture.planner = libraryFixture.originalPlanner`);
    console.log('PASS: all five page states independent across tabs, disclosures, language/theme rerenders and temporary Editor; fresh visit resets. Multi-ACTIVE coverage is synthetic presentation-only.');

    await evaluate(`libraryFixture.reset(libraryFixture.pageRecord(11))`);
    await tab('events'); await move('planned'); await click('[data-library-disclosure=suspended]'); await tab('templates');
    await move('templates'); await move('templates');
    let writes = await state('f.writes');
    await click('[data-native-record-id=t11] .native-entry-overflow');
        await click('[data-native-record-id=t11] [data-library-action=delete]');
    await click('[data-native-dialog] .confirm-stop'); await wait(`JSON.parse(f.raw).templates.length === 10 && Boolean(root.querySelector('[role=tablist]'))`);
    await shown();
    assert.equal(await page('templates'), 'Page 2 of 2'); assert.equal(await state('f.writes'), ++writes);
    assert.equal((await ids('templates')).length, 5);
    assert.equal(await page('planned'), 'Page 2 of 3');
    assert.equal(await state(`root.querySelector('[data-library-disclosure=suspended]').getAttribute('aria-expanded')`), 'false');
    await click('[data-library-panel=templates] .native-library-actions button:nth-child(2)');
    await evaluate(`(() => { const input = libraryFixture.root.querySelector('[data-native-import-file]'); const files = new DataTransfer();
        files.items.add(new File([JSON.stringify({ formatVersion: 1, kind: 'editor-template', template: libraryFixture.seed.templates[0] })], 'template.json', { type: 'application/json' }));
        input.files = files.files; input.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    await wait(`Boolean(root.querySelector('[data-action=confirm-import]'))`); await click('[data-action=confirm-import]');
    await wait(`JSON.parse(f.raw).templates.length === 11 && !root.querySelector('[data-action=confirm-import]')`);
    assert.equal(await page('templates'), 'Page 3 of 3'); assert.equal(await state('f.writes'), ++writes);
    assert.match(await focusId(), /^import-/);
    assert.equal((await ids('templates')).length, 1);
    assert.match((await ids('templates'))[0], /^import-/);
    await tab('events'); await click('[data-library-panel=events] .native-library-actions button');
    await name('000 New first'); await back(); assert.equal(await page('templates'), 'Page 1 of 3');
    assert.match(await focusId(), /^new-template-/); assert.equal(await state('f.writes'), ++writes);
    await edit('t01'); await name('ZZZ Moved last'); await back();
    assert.equal(await page('templates'), 'Page 3 of 3'); assert.equal(await focusId(), 't01'); assert.equal(await state('f.writes'), ++writes);
    await edit('t01'); await name('AAA Saved in Editor'); await click('[data-native-save]');
    await wait(`root.querySelector('[data-native-save]')?.disabled && !root.querySelector('[data-native-save-back]')?.disabled`);
    assert.equal(await state('f.writes'), ++writes); await back();
    assert.equal(await page('templates'), 'Page 1 of 3'); assert.equal(await focusId(), 't01'); assert.equal(await state('f.writes'), writes);
    await edit('t02'); await name('ZZZZ discarded rename');
    const discarded = await acceptExpectedConfirm(['Discard this unsaved draft and its local recovery copy? This cannot be undone.'], () => click('[data-native-discard]'));
    assert.equal(discarded.handled, true); await shown();
    assert.equal(await focusId(), 't02'); assert.equal(await page('templates'), 'Page 1 of 3'); assert.equal(await state('f.writes'), writes);
    await move('templates'); await move('templates');
    await click('[data-library-panel=templates] .native-library-actions button'); await name('Unsaved no identity');
    const unpersisted = await acceptExpectedConfirm(['Discard this unsaved draft and its local recovery copy? This cannot be undone.'], () => click('[data-native-discard]'));
    assert.equal(unpersisted.handled, true); await shown();
    assert.equal(await page('templates'), 'Page 3 of 3'); assert.equal(await state(`document.activeElement.tagName`), 'H1');
    assert.equal(await state('f.writes'), writes);
    console.log('PASS: delete last item clamps page, import selects its identity/page and retains other context, create/rename Save & Back finds new sorted page, Save then clean Back/discard use identities and exact write counts.');

    await edit('t02'); await name('Retained during failed Library read');
    const beforeFailedRead = await snapshot();
    await evaluate(`libraryFixture.failStoreRead = true;
        libraryFixture.root.querySelector('[data-native-discard]').focus()`);
    const failedReturn = await acceptExpectedConfirm(['Discard this unsaved draft and its local recovery copy? This cannot be undone.'],
        () => click('[data-native-discard]'));
    assert.equal(failedReturn.accepted, true);
    await wait(`root.textContent.includes('could not load saved data') && root.querySelector('[data-native-save-back]')?.disabled === false`);
    assert.equal(await state(`root.querySelector('[data-field=name]').value`), 'Retained during failed Library read');
    assert.equal(await state(`document.activeElement.dataset.field`), 'name');
    assert.deepEqual(await snapshot(), beforeFailedRead, 'Failed return read retains the exact Store and recovery bytes before any discard');
    await evaluate(`libraryFixture.failStoreRead = false`);
    const cancelledReturn = await acceptExpectedConfirm(['Discard this unsaved draft and its local recovery copy? This cannot be undone.'],
        () => click('[data-native-discard]'), { accept: false });
    assert.equal(cancelledReturn.accepted, false);
    await wait(`root.querySelector('[data-native-save-back]')?.disabled === false`);
    assert.deepEqual(await snapshot(), beforeFailedRead, 'Rejected departure keeps the exact draft and recovery data');
    const retriedReturn = await acceptExpectedConfirm(['Discard this unsaved draft and its local recovery copy? This cannot be undone.'],
        () => click('[data-native-discard]'));
    assert.equal(retriedReturn.accepted, true); await shown();
    assert.equal(await focusId(), 't02'); assert.equal(await state('f.writes'), writes);
    console.log('PASS: failed Library return read preserves the raw draft, recovery bytes and Editor focus; cancellation/retry retain existing confirmation and zero-write boundaries.');

    // Independent confirmed changes while the Editor is open require a fresh read on Back.
    await edit('t03');
    await evaluate(`(async () => { const f = libraryFixture; const record = JSON.parse(f.raw);
        const next = f.planner.prepareEditDraft({ revision: record.revision, templates: record.templates }, 't03').draft;
        next.template.name = 'ZZZZ External rename';
        if ((await f.planner.saveDraft(next)).status !== 'success') throw Error('External fixture rename failed'); })()`);
    await back(); assert.equal(await page('templates'), 'Page 3 of 3'); assert.equal(await focusId(), 't03');
    assert.equal(await state('f.writes'), ++writes);
    await edit('t03');
    await evaluate(`(async () => { const f = libraryFixture; const r = JSON.parse(f.raw), item = r.templates.find(t => t.id === 't03');
        if ((await f.planner.deleteTemplate({ templateId: item.id, expectedAggregateRevision: r.revision, expectedTemplateRevision: item.revision })).status !== 'success') throw Error('External fixture deletion failed'); })()`);
    await back(); assert.equal(await focusId(), null); assert.equal(await state(`document.activeElement.tagName`), 'H1');
    assert.equal(await page('templates'), 'Page 3 of 3'); assert.equal(await state('f.writes'), ++writes);
    await edit('planned01', 'planned'); await name('Edited oldest Event'); await back();
    assert.equal(await page('planned'), 'Page 3 of 3'); assert.equal(await focusId(), 'planned01'); assert.equal(await state('f.writes'), ++writes);
    await tab('templates'); await move('templates', 'previous'); await move('templates', 'previous');
    await click('[data-native-record-id=t01] .rundown-actions > button:nth-child(2)');
    await name('New independently planned Event'); await back();
    assert.equal(await selected(), 'events'); assert.equal(await page('planned'), 'Page 1 of 3');
    assert.match(await focusId(), /^new-event-/); assert.equal(await state('f.writes'), ++writes);
    await evaluate(`libraryFixture.workspace.open({ archiveId: 'completed01' })`);
    const beforeArchiveReadFailure = await snapshot();
    await evaluate(`libraryFixture.failStoreRead = true`); await click('.planner-back');
    await wait(`root.textContent.includes('could not load saved data') && !root.querySelector('.planner-back').disabled`);
    assert.equal(await state(`root.querySelector('h2').textContent`), 'Completed archive');
    assert.equal(await state(`document.activeElement.tagName`), 'H1');
    assert.deepEqual(await snapshot(), beforeArchiveReadFailure);
    await evaluate(`libraryFixture.failStoreRead = false`); await click('.planner-back'); await shown();
    assert.equal(await page('completed'), 'Page 3 of 3'); assert.equal(await focusId(), 'completed01'); assert.equal(await state('f.writes'), writes);
    await click('[data-library-disclosure=suspended]'); await move('suspended'); await move('suspended');
    await evaluate(`libraryFixture.onRequest = async ({ kind, entity }) => {
        const f = libraryFixture;
        if (kind !== 'retainPlan') throw Error('Unexpected fixture request');
        await f.writer.write(record => f.pageStorage.retainExecutionPlanInRecord(record, {
            executionId: entity.execution.id, expectedAggregateRevision: record.revision,
            expectedExecutionRevision: entity.execution.revision, expectedRuntimeRevision: entity.execution.runtimeRevision,
            expectedLifecycle: 'suspended', expectedAttemptId: null, expectedRunId: null,
        }));
        return { status: 'success' };
    }`);
    await click('[data-native-record-id=suspended01] .native-entry-overflow');
    await click('[data-native-record-id=suspended01] [data-library-action=retain]');
    await click('[data-native-lifecycle-dialog] .confirm-stop');
    await wait(`JSON.parse(f.raw).executions.find(e => e.execution.id === 'suspended01').execution.lifecycle === 'planned' && !root.querySelector('[data-native-lifecycle-dialog]')`);
    assert.equal(await page('suspended'), 'Page 2 of 2'); assert.equal(await page('planned'), 'Page 1 of 3');
    assert.equal(await page('completed'), 'Page 3 of 3'); assert.equal(await state('f.writes'), ++writes);
    // A now-Planned target previously visible in Suspended must resolve its current group/page.
    await edit('suspended01', 'planned'); await back();
    assert.equal(await page('planned'), 'Page 3 of 3'); assert.equal(await focusId(), 'suspended01');
    assert.equal(await state('f.writes'), writes);
    await evaluate(`libraryFixture.onRequest = null`);
    console.log('PASS: current-snapshot external rename/deletion, missing-target heading fallback, oldest/new Event identity pages, archive return and confirmed lifecycle refresh/clamping; no extra writes.');

    // Independent Template/Event identities may share a value; an unsaved Event is not that persisted Event.
    await evaluate(`(() => { const f = libraryFixture, record = f.pageRecord(11);
        record.executions.find(e => e.execution.id === 'planned11').execution.id = 't06';
        return f.reset(f.pageStorage.validateEditorStoreRecord(record)); })()`);
    await move('templates');
    const beforeUnsavedEvent = await state('f.raw');
    writes = await state('f.writes');
    await click('[data-native-record-id=t06][data-native-record-kind=template] .rundown-actions > button:nth-child(2)');
    await name('Unsaved Event with an independent identity');
    const unsavedEvent = await acceptExpectedConfirm(['Discard this unsaved draft?'], () => click('[data-native-discard]'));
    assert.equal(unsavedEvent.accepted, true); await shown();
    assert.equal(await selected(), 'templates'); assert.equal(await page('templates'), 'Page 2 of 3');
    assert.equal(await focusId(), null); assert.equal(await state('document.activeElement.tagName'), 'H1');
    assert.equal(await state('f.raw'), beforeUnsavedEvent); assert.equal(await state('f.writes'), writes);

    await cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, mobile: false, deviceScaleFactor: 1 });
    await evaluate(`(async () => { const f = libraryFixture; await f.reset(f.pageRecord(11));
        f.originalScrollIntoView = Element.prototype.scrollIntoView; f.targetScrolls = [];
        Element.prototype.scrollIntoView = function(options) {
            if (this.matches('[data-native-record-id] h3')) f.targetScrolls.push(options);
            return f.originalScrollIntoView.call(this, options);
        };
    })()`);
    try {
        await edit('t01'); await evaluate('scrollTo(0, 0)'); await back();
        assert.deepEqual(await state('f.targetScrolls'), [], 'An already visible target needs no scroll request');
        await edit('t05'); await evaluate('scrollTo(0, 0)'); await back();
        assert.deepEqual(await state('f.targetScrolls'), [{ block: 'nearest', inline: 'nearest' }]);
        assert.equal(await state(`(() => { const b = document.activeElement.getBoundingClientRect();
            return b.top >= 0 && b.bottom <= innerHeight; })()`), true, 'An offscreen target becomes visible');
        assert.equal(await state(`[...root.querySelectorAll('[data-library-pagination] button')].every(button =>
            button.getAttribute('aria-label').startsWith(button.closest('nav').getAttribute('aria-label') + ' · ')
            && root.querySelector('#' + button.getAttribute('aria-controls'))?.tagName === 'UL'
            && root.querySelector('#' + button.getAttribute('aria-describedby'))?.getAttribute('role') === 'status')`), true);
    } finally {
        await evaluate('Element.prototype.scrollIntoView = libraryFixture.originalScrollIntoView');
    }
    console.log('PASS: unpersisted Event identity collisions keep valid context with heading fallback; target scrolling occurs only when offscreen, with scoped accessible pagination relationships.');

    await evaluate(`libraryFixture.reset(libraryFixture.pageRecord(11))`);
    const keyboardBefore = await snapshot();
    await evaluate(`libraryFixture.root.querySelector('[data-library-collection=templates] [data-library-page-action=next]').focus()`);
    await press('Enter', 13); assert.equal(await page('templates'), 'Page 2 of 3');
    assert.equal(await state(`document.activeElement.dataset.libraryPageAction`), 'next');
    await press(' ', 32); assert.equal(await page('templates'), 'Page 3 of 3');
    assert.equal(await state(`document.activeElement.hasAttribute('data-library-page-info') && getComputedStyle(document.activeElement).outlineStyle !== 'none'`), true);
    await press('Tab', 9); assert.equal(await state(`document.activeElement.closest('.native-library-pagination')`), null);
    await move('templates', 'previous');
    await tab('events'); await move('planned'); await move('suspended'); await move('suspended');
    await click('[data-library-disclosure=completed]'); await move('completed');
    for (const language of ['de', 'en']) for (const theme of ['light', 'dark', 'system']) {
        await evaluate(`libraryFixture.workspace.setLanguage('${language}'); document.querySelector('#preferences [data-theme=${theme}]').click()`);
        for (const [width, height] of [[320, 720], [1280, 900]]) {
            await cdp('Emulation.setDeviceMetricsOverride', { width, height, mobile: false, deviceScaleFactor: 1 });
            for (const key of ['templates', 'events']) {
                await tab(key); await geometry();
                assert.equal(await state('document.documentElement.dataset.theme'), theme);
                assert.equal(await page('templates'), language === 'de' ? 'Seite 2 von 3' : 'Page 2 of 3');
                assert.equal(await page('planned'), language === 'de' ? 'Seite 2 von 3' : 'Page 2 of 3');
                assert.equal(await page('suspended'), language === 'de' ? 'Seite 3 von 3' : 'Page 3 of 3');
                if (theme !== 'system') await screenshot(`pagination-${key}-${language}-${theme}-${width}`);
            }
        }
    }
    assert.deepEqual(await snapshot(), keyboardBefore);
    console.log('PASS: pagination Enter/Space/Tab, disabled-boundary focus, independent Event pages; DE/EN Light/Dark/System at 320/1280px with 44px targets, visible focus and no overflow.');

    await evaluate(`(async () => {
        const f = libraryFixture; f.workspace.setLanguage('en'); await f.reset(f.pageRecord(11));
        const r = JSON.parse(f.raw); const draft = f.planner.prepareNewDraft({ revision: r.revision, templates: r.templates }).draft;
        draft.template.name = 'Paginated Library recovery'; f.templateRecovery.begin(draft); f.templateRecovery.deactivate();
        f.workspace.close(); await f.workspace.open(); f.recoveryNode = f.root.querySelector('[data-template-recoveries]');
    })()`);
    const recoveryBefore = await snapshot();
    assert.equal(await state(`root.querySelector('[data-recovery-heading]').textContent`), 'Pick up where you left off');
    assert.equal(await state(`root.querySelector('[data-recovery-options]').open`), false);
    await click('[data-recovery-options] > summary');
    const recoveryHTML = await state(`f.recoveryNode.outerHTML`);
    await move('templates'); await tab('events'); await move('planned');
    assert.equal(await state(`f.recoveryNode === root.querySelector('[data-template-recoveries]') && f.recoveryNode.checkVisibility()`), true);
    assert.equal(await state(`f.recoveryNode.outerHTML`), recoveryHTML);
    assert.equal(await state(`root.querySelector('[data-recovery-options]').open && !root.querySelector('[data-recovery-id] textarea').checkVisibility()`), true);
    assert.deepEqual(await snapshot(), recoveryBefore);
    await screenshot('pagination-recovery-en-system-1280');
    await evaluate(`libraryFixture.reset(libraryFixture.empty)`);
    console.log('PASS: shared R-001/R-002 Recovery remains visible and byte-identical in the DOM during pagination/tab changes, retains options, never opens JSON or changes recovery/Store data.');
}
