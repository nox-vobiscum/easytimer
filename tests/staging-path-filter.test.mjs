import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { spawnSync, execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';

const workflowURL = new URL('../.github/workflows/deploy.yaml', import.meta.url);
const workflow = await readFile(workflowURL, 'utf8');

function pushPaths(yaml) {
    const lines = yaml.split(/\r?\n/);
    const paths = [];
    let inPush = false;
    let inPaths = false;
    for (const line of lines) {
        if (line === '  push:') { inPush = true; continue; }
        if (inPush && /^  \S/.test(line)) break;
        if (inPush && line === '    paths:') { inPaths = true; continue; }
        if (inPaths) {
            const match = line.match(/^      - '([^']+)'$/);
            if (match) paths.push(match[1]);
            else if (line.trim()) break;
        }
    }
    return paths;
}

function matches(path, pattern) {
    if (pattern.endsWith('/**')) {
        const prefix = pattern.slice(0, -3);
        return path === prefix || path.startsWith(`${prefix}/`);
    }
    return path === pattern;
}

const paths = pushPaths(workflow);
const triggers = changed => changed.some(file => paths.some(pattern => matches(file, pattern)));

test('staging workflow remains develop-only with a conservative dependency allowlist', () => {
    assert.match(workflow, /push:\r?\n    branches: \[ develop \]\r?\n    paths:/);
    assert.deepEqual(paths, [
        'src/**',
        'tools/release/**',
        'tests/**',
        '.github/workflows/**',
        '.github/actions/**',
        'package.json',
        'package-lock.json',
        'npm-shrinkwrap.json',
        '.gitattributes',
    ]);
});

test('staging offers manual dispatch alongside push with a develop-only job guard', () => {
    const eventBlock = workflow.match(/^on:\r?\n([\s\S]*?)(?=^\S)/m)?.[1];
    assert.ok(eventBlock, 'workflow event block exists');
    assert.deepEqual([...eventBlock.matchAll(/^  ([a-z_]+):/gm)].map(match => match[1]).sort(),
        ['push', 'workflow_dispatch']);
    const guard = workflow.match(/^  staging-deploy:\r?\n    if: (.+)$/m)?.[1];
    assert.equal(guard, "github.ref == 'refs/heads/develop'");
    // Evaluate this simple ref expression only; this does not execute GitHub Actions.
    for (const event_name of ['push', 'workflow_dispatch']) {
        for (const ref of ['refs/heads/develop', 'refs/heads/main', 'refs/heads/feature/example', 'refs/tags/v92']) {
            assert.equal(runInNewContext(guard, { github: { ref, event_name } }),
                ref === 'refs/heads/develop', `${event_name}: ${ref}`);
        }
    }
});

test('manual staging requires the authorized SHA and validates it before packaging or FTP', async () => {
    assert.match(workflow, /^  workflow_dispatch:\r?\n    inputs:\r?\n      expected_sha:\r?\n        description: [^\r\n]+\r?\n        required: true\r?\n        type: string$/m);
    const block = workflow.match(/^    - name: Verify authorized Staging release\r?\n([\s\S]*?)(?=^    - name:)/m)?.[1];
    assert.ok(block, 'release identity validation step exists');
    const condition = block.match(/^      if: (.+)$/m)?.[1];
    assert.equal(condition, "github.event_name == 'workflow_dispatch'");
    assert.equal(runInNewContext(condition, { github: { event_name: 'workflow_dispatch' } }), true);
    assert.equal(runInNewContext(condition, { github: { event_name: 'push' } }), false,
        'automatic push deploys do not require a dispatch input');
    assert.doesNotMatch(block, /continue-on-error:/, 'identity failure must stop the job');
    assert.match(block, /^      shell: bash$/m);
    assert.match(block, /^        EXPECTED_SHA: \$\{\{ inputs\.expected_sha \}\}$/m);
    assert.match(block, /^        WORKFLOW_SHA: \$\{\{ github\.sha \}\}$/m);
    const checkout = workflow.indexOf('uses: actions/checkout@v4');
    const validation = workflow.indexOf('- name: Verify authorized Staging release');
    const packaging = workflow.indexOf('- name: Prepare allowlisted production artifact');
    const ftp = workflow.indexOf('uses: SamKirkland/FTP-Deploy-Action@v4.3.5');
    assert.ok(checkout >= 0 && checkout < validation && validation < packaging && packaging < ftp,
        'identity validation follows checkout and precedes all packaging/FTP');

    const script = block.match(/^      run: \|\r?\n([\s\S]*)/m)?.[1]
        .split(/\r?\n/).map(line => line.replace(/^        /, '')).join('\n');
    assert.ok(script, 'execute the actual workflow Bash script');
    const directory = await mkdtemp(join(tmpdir(), 'easytimer-release-identity-'));
    const cwd = new URL('../', import.meta.url);
    const actual = execFileSync('git', ['rev-parse', 'HEAD'], { cwd, encoding: 'utf8' }).trim();
    const other = (actual[0] === 'a' ? 'b' : 'a').repeat(40);
    try {
        const cases = [
            { name: 'exact authorized workflow and checkout', expected: actual, event: actual, pass: true },
            { name: 'workflow mismatch', expected: actual, event: other, error: 'Workflow SHA does not match' },
            { name: 'checkout mismatch', expected: other, event: other, error: 'Checkout SHA does not match' },
            { name: 'missing expected SHA', expected: '', event: actual, error: 'A full lowercase expected SHA is required' },
            { name: 'short SHA', expected: actual.slice(0, 7), event: actual, error: 'A full lowercase expected SHA is required' },
            { name: 'uppercase SHA', expected: actual.toUpperCase(), event: actual, error: 'A full lowercase expected SHA is required' },
            { name: 'nonhex SHA', expected: 'g'.repeat(40), event: actual, error: 'A full lowercase expected SHA is required' },
            { name: 'shell text is only input', expected: '$(exit 0)', event: actual, error: 'A full lowercase expected SHA is required' },
        ];
        for (const [index, scenario] of cases.entries()) {
            const summary = join(directory, `summary-${index}`);
            const result = spawnSync('bash', ['--noprofile', '--norc', '-c', script], {
                cwd, encoding: 'utf8', env: { ...process.env, EXPECTED_SHA: scenario.expected,
                    WORKFLOW_SHA: scenario.event, GITHUB_STEP_SUMMARY: summary },
            });
            assert.ifError(result.error);
            assert.equal(result.status, scenario.pass ? 0 : 1, `${scenario.name}: ${result.stderr}`);
            if (scenario.pass) assert.match(await readFile(summary, 'utf8'), new RegExp(actual));
            else {
                assert.ok(result.stdout.includes(scenario.error), scenario.name);
                await assert.rejects(readFile(summary), { code: 'ENOENT' }, scenario.name);
            }
        }
    } finally {
        await rm(directory, { recursive: true, force: true });
    }
});

test('staging retains its isolated environment, permissions and serialized transfers', () => {
    assert.match(workflow, /^permissions:\r?\n  contents: read$/m);
    assert.match(workflow, /^concurrency:\r?\n  group: easytimer-staging\r?\n  cancel-in-progress: false$/m);
    assert.match(workflow, /^    environment:\r?\n      name: staging\r?\n      url: https:\/\/et\.rbsnet\.at\/$/m);
    for (const name of ['SERVER', 'USERNAME', 'PASSWORD']) {
        assert.ok(workflow.includes(`secrets.STAGING_FTP_${name}`));
    }
    assert.doesNotMatch(workflow, /secrets\.PRODUCTION_FTP_|name: production/);
    assert.match(workflow, /^        protocol: ftps\r?\n        security: strict\r?\n        dangerous-clean-slate: false$/m);
});

test('production remains manual-only with owner, main and exact-release guards', async () => {
    const production = await readFile(new URL('../.github/workflows/deploy-production.yaml', import.meta.url), 'utf8');
    const eventBlock = production.match(/^on:\r?\n([\s\S]*?)(?=^\S)/m)?.[1];
    assert.ok(eventBlock, 'production event block exists');
    assert.deepEqual([...eventBlock.matchAll(/^  ([a-z_]+):/gm)].map(match => match[1]), ['workflow_dispatch']);
    assert.match(production, /^    if: github\.ref == 'refs\/heads\/main' && github\.actor == github\.repository_owner && github\.triggering_actor == github\.repository_owner$/m);
    assert.ok(production.includes('git merge-base --is-ancestor "$RELEASE_SHA" refs/remotes/origin/main'));
    assert.ok(production.includes('[[ "$RELEASE_SHA" == "$CONFIRM_RELEASE_SHA" ]]'));
});

test('documentation-only changes do not trigger staging', () => {
    for (const files of [
        ['README.md'],
        ['CHANGELOG.md'],
        ['docs/backlog.md'],
        ['docs/archive/implementation/example.md'],
        ['README.md', 'CHANGELOG.md', 'docs/BRIEFING.md', 'docs/archive/investigations/example.md'],
    ]) assert.equal(triggers(files), false, files.join(', '));
});

test('application, packaging, validation and deployment changes trigger staging', () => {
    for (const files of [
        ['src/js/app.js'],
        ['src/css/styles.css'],
        ['src/service-worker.js'],
        ['src/assets/branding/new-icon.png'],
        ['tools/release/package.mjs'],
        ['tools/release/new-validator.mjs'],
        ['tests/packaging.test.mjs'],
        ['tests/new-release-check.test.mjs'],
        ['.github/workflows/deploy.yaml'],
        ['.github/workflows/deploy-production.yaml'],
        ['.github/actions/release-check/action.yml'],
        ['package.json'],
        ['package-lock.json'],
        ['npm-shrinkwrap.json'],
        ['.gitattributes'],
        ['docs/backlog.md', 'src/js/app.js'],
    ]) assert.equal(triggers(files), true, files.join(', '));
});
