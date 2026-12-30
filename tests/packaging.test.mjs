import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, cp, readFile, writeFile, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { packageProduction, verifyArtifact, validateProduction, sourceRoot } from '../tools/release/package.mjs';

test('production packaging is repeatable, allowlisted and checksum-verifiable across checkout line endings', async () => {
    const a = await packageProduction(), b = await packageProduction();
    assert.equal(a.inventory.files.length, 52);
    const paths = a.inventory.files.map(file => file.path);
    for (const file of ['src/js/editor-workspace.mjs', 'src/js/editor-launch-service.mjs',
        'src/js/editor-planner-service.mjs', 'src/js/editor-portability.mjs',
        'src/js/editor-native-import.mjs', 'src/js/editor-execution-import.mjs',
        'src/js/facilitator-panel-model.mjs', 'src/js/facilitator-panel.mjs', 'src/js/nano-view.mjs', 'src/js/disc-view.mjs', 'src/js/stopwatch.mjs', 'src/js/stopwatch-view.mjs', 'src/js/saved-timers.mjs',
        'src/js/editor-phase-drag.mjs', 'src/js/editor-phase-dndkit-vendor.mjs',
        'src/js/editor-draft-recovery.mjs', 'src/js/editor-template-draft-recovery-service.mjs',
        'src/THIRD_PARTY_NOTICES.txt']) assert(paths.includes(file));
    for (const file of ['src/js/planner.js', 'src/js/planner-v1.mjs',
        'src/js/portability.mjs']) assert(!paths.includes(file));
    assert.deepEqual(a.inventory, b.inventory);
    assert.deepEqual(await verifyArtifact(a.directory), a.inventory);
    const source = await mkdtemp(join(tmpdir(), 'easytimer-package-lines-'));
    await cp(sourceRoot, source, { recursive: true });
    const app = join(source, 'js/app.js');
    await writeFile(app, (await readFile(app, 'utf8')).replace(/\r?\n/g, '\r\n'));
    assert.deepEqual((await packageProduction({ source })).inventory, a.inventory);
    await assert.rejects(packageProduction({ output: a.directory }), /EEXIST/);
    await writeFile(join(a.directory, 'ftp', 'unexpected.txt'), 'not production');
    await assert.rejects(verifyArtifact(a.directory), /ARTIFACT_SCOPE_MISMATCH/);
    await unlink(join(a.directory, 'ftp', 'unexpected.txt'));
    await writeFile(join(a.webRoot, 'index.html'), 'changed');
    await assert.rejects(verifyArtifact(a.directory), /ARTIFACT_HASH_MISMATCH/);
});

test('packaging rejects the original version mismatch, missing files and unexpected runtime loading', async () => {
    const source = await mkdtemp(join(tmpdir(), 'easytimer-package-faults-'));
    await cp(sourceRoot, source, { recursive: true });
    const session = join(source, 'js/session.mjs'), original = await readFile(session, 'utf8');
    await writeFile(session, original.replace('templates.mjs?v=37', 'templates.mjs?v=35'));
    await assert.rejects(validateProduction(source), /DEPENDENCY_NOT_PRECACHED.*templates\.mjs\?v=35/);
    await writeFile(session, original + '\nimport { probe } from "../../tools/app-sync/account.mjs";\n');
    await assert.rejects(validateProduction(source), /DEPENDENCY_NOT_ALLOWED/);
    await writeFile(session, original + '\nimport("./unexpected.mjs");\n');
    await assert.rejects(validateProduction(source), /DEPENDENCY_NOT_ALLOWED|UNREVIEWED_IMPORT_SYNTAX|UNREVIEWED_RUNTIME_LOADING/);
    await writeFile(session, original);
    const about = join(source, 'about.html'), aboutHTML = await readFile(about, 'utf8');
    await writeFile(about, aboutHTML.replace('js/info.js?v=111','../tools/app-sync/account.mjs'));
    await assert.rejects(validateProduction(source), /DEPENDENCY_NOT_ALLOWED: about.html/);
    await writeFile(about, aboutHTML.replace('href="faq.html"', 'href="missing.html"'));
    await assert.rejects(validateProduction(source), /DEPENDENCY_NOT_ALLOWED: about.html/);
    await writeFile(about, aboutHTML);
    await unlink(join(source, 'assets/branding/favicon.ico'));
    await assert.rejects(validateProduction(source), /ENOENT.*favicon/);
});
