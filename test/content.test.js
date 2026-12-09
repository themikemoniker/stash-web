import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../scripts/build.js';
import { sharedRuns } from '../scripts/check-originality.js';

const { ideas } = await loadData();

test('every idea is one or two sentences', () => {
  const bad = ideas.filter((i) => {
    const n = (i.t.match(/[.!?]["”']?(?=\s|$)/g) ?? []).length;
    return n < 1 || n > 2 || !/[.!?]["”']?$/.test(i.t);
  });
  assert.deepEqual(bad.map((i) => i.id), []);
});

test('headings are short and unique within a book', () => {
  assert.deepEqual(ideas.filter((i) => i.h.length > 60).map((i) => i.id), []);
  const keys = ideas.map((i) => `${i.book}|${i.h.toLowerCase()}`);
  assert.equal(new Set(keys).size, keys.length);
});

test('originality check finds a copied run of words', () => {
  const theirs = ['one two three four five six seven'];
  assert.equal(sharedRuns([{ id: 'a:1', t: 'zero One, two three four five six.' }], theirs, 6).length, 1);
  assert.equal(sharedRuns([{ id: 'a:1', t: 'one two three nine five six seven' }], theirs, 6).length, 0);
});
