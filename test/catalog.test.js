import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCatalog, slugify } from '../src/lib/catalog.js';

const ten = Array.from({ length: 10 }, (_, i) => `Idea ${i + 1}\tText ${i + 1}.`).join('\n');
const base = {
  cats: 'Money\t#111111\nScience\t#222222\n',
  books: 'Alpha\tAnn\t0\nBeta Book\tBob\t1\nGamma\tGil\t0\n',
  ideas: { 'beta-book': ten },
  order: 'beta-book\n',
  notes: '',
};

test('slugify strips accents, apostrophes and punctuation', () => {
  assert.equal(slugify("Man's Search for Meaning"), 'mans-search-for-meaning');
  assert.equal(slugify('Héctor: A F*ck, $100M!'), 'hector-a-f-ck-100m');
});

test('joins books, categories and ideas; listed books come first', () => {
  const { catalog, ideas } = buildCatalog(base);
  assert.deepEqual(catalog.categories[1], { id: 1, name: 'Science', color: '#222222' });
  assert.deepEqual(catalog.books.map((b) => b.slug), ['beta-book', 'alpha', 'gamma']);
  assert.deepEqual(catalog.books.map((b) => b.ready), [true, false, false]);
  assert.equal(ideas.length, 10);
  assert.deepEqual(ideas[0], { id: 'beta-book:1', book: 'beta-book', h: 'Idea 1', t: 'Text 1.' });
});

test('attaches notes to books', () => {
  const { catalog } = buildCatalog({ ...base, notes: 'alpha\tFrom an interview.\n' });
  assert.equal(catalog.books.find((b) => b.slug === 'alpha').note, 'From an interview.');
});

for (const [name, override, pattern] of [
  ['an unknown category', { books: 'Alpha\tAnn\t7\n', ideas: {}, order: '' }, /category/],
  ['a duplicate slug', { books: 'Alpha\tAnn\t0\nalpha!\tBob\t0\n', ideas: {}, order: '' }, /duplicate/i],
  ['ideas for an unknown book', { ideas: { nope: ten } }, /nope/],
  ['fewer than 10 ideas', { ideas: { alpha: 'A\tB.' } }, /10/],
  ['an unknown slug in the order list', { order: 'nope\n' }, /nope/],
  ['an unknown slug in notes', { notes: 'nope\tx\n' }, /nope/],
]) {
  test(`rejects ${name}`, () => {
    assert.throws(() => buildCatalog({ ...base, ...override }), pattern);
  });
}
