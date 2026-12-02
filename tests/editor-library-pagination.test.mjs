import test from 'node:test';
import assert from 'node:assert/strict';
import { libraryPage, libraryTemplates, libraryEvents } from '../src/js/editor-workspace.mjs';

for (const count of [0, 1, 5, 6, 10, 11]) {
    test(`fixed five-entry pages cover ${count} entries without loss, duplication or mutation`, () => {
        const source = Object.freeze(Array.from({ length: count }, (_, id) => Object.freeze({ id })));
        const expected = count === 0 ? [[]] : count <= 5 ? [source.map(x => x.id)]
            : count <= 10 ? [[0, 1, 2, 3, 4], source.slice(5).map(x => x.id)]
                : [[0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10]];
        assert.deepEqual(expected.map((_, page) => libraryPage(source, page).entries.map(x => x.id)), expected);
        assert.equal(libraryPage(source, 99).page, expected.length - 1);
        assert.equal(libraryPage(source, -1).page, 0);
        assert.equal(libraryPage(source).pageCount, expected.length);
        assert.notEqual(libraryPage(source).entries, source);
        assert.deepEqual(source.map(x => x.id), Array.from({ length: count }, (_, id) => id));
    });
}

test('pagination follows localized template sorting and deterministic identity ties', () => {
    const source = Object.freeze([
        ['z', 'Zulu'], ['b', 'alpha'], ['c', 'Beta'], ['d', 'Delta'], ['a', 'Alpha'], ['e', 'Ähre'],
    ].map(([id, name]) => Object.freeze({ id, plan: Object.freeze({ name }) })));
    for (const language of ['de', 'en']) {
        const sorted = libraryTemplates(source, language);
        assert.deepEqual(libraryPage(sorted).entries.map(x => x.id), ['e', 'a', 'b', 'c', 'd']);
        assert.deepEqual(libraryPage(sorted, 1).entries.map(x => x.id), ['z']);
    }
    assert.deepEqual(source.map(x => x.id), ['z', 'b', 'c', 'd', 'a', 'e']);
});

test('each lifecycle is selected and reversed before pagination; shrinking collections clamp independently', () => {
    // Multi-ACTIVE data here exercises presentation only; the authoritative Store still permits at most one ACTIVE.
    const groups = ['planned', 'active', 'suspended', 'completed'];
    const source = Object.freeze(Array.from({ length: 11 }, (_, i) => groups.map(lifecycle =>
        Object.freeze({ execution: Object.freeze({ id: `${lifecycle}-${i}`, lifecycle }) }))).flat());
    for (const lifecycle of groups) {
        const sorted = libraryEvents(source, lifecycle);
        assert.deepEqual(libraryPage(sorted, 1).entries.map(x => x.execution.id), [5, 4, 3, 2, 1].map(i => `${lifecycle}-${i}`));
        assert.deepEqual(libraryPage(sorted, 2).entries.map(x => x.execution.id), [`${lifecycle}-0`]);
        assert.equal(libraryPage(sorted.slice(0, 10), 2).page, 1);
        assert.equal(libraryPage([], 2).page, 0);
    }
    assert.equal(source[0].execution.id, 'planned-0');
});
