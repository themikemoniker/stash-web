import test from 'node:test';
import assert from 'node:assert/strict';
import { search } from '../src/lib/search.js';

const catalog = {
  books: [
    { slug: 'habits', title: 'Atomic Habits', author: 'James Clear', cat: 0, ready: true },
    { slug: 'ikigai', title: 'Ikigai', author: 'Héctor García', cat: 1, ready: true },
    { slug: 'stub', title: 'Habit Stub', author: 'Nobody', cat: 1, ready: false },
  ],
};
const ideas = [
  { id: 'habits:1', book: 'habits', h: 'Make it easy', t: 'Cut the friction.' },
  { id: 'habits:2', book: 'habits', h: 'Friction matters', t: 'Small obstacles stop you.' },
  { id: 'ikigai:1', book: 'ikigai', h: "Don't retire", t: 'Stay active and easy-going.' },
];
const ids = (r) => r.ideas.map((i) => i.id);
const slugs = (r) => r.books.map((b) => b.slug);

test('an empty query returns nothing', () => {
  assert.deepEqual(search(catalog, ideas, '  '), { books: [], ideas: [] });
});

test('finds books by title, including stubs, ready books first', () => {
  assert.deepEqual(slugs(search(catalog, ideas, 'habit')), ['habits', 'stub']);
});

test('ignores case, accents and apostrophes', () => {
  assert.deepEqual(slugs(search(catalog, ideas, 'hector GARCIA')), ['ikigai']);
  assert.deepEqual(ids(search(catalog, ideas, 'dont')), ['ikigai:1']);
});

test('every word must match; book title and author count for ideas', () => {
  assert.deepEqual(ids(search(catalog, ideas, 'clear easy')), ['habits:1']);
  assert.deepEqual(ids(search(catalog, ideas, 'easy zebra')), []);
});

test('heading matches rank above body matches', () => {
  assert.deepEqual(ids(search(catalog, ideas, 'friction')), ['habits:2', 'habits:1']);
});

test('filters by category', () => {
  assert.deepEqual(ids(search(catalog, ideas, 'easy', { cat: 1 })), ['ikigai:1']);
  assert.deepEqual(slugs(search(catalog, ideas, 'habit', { cat: 1 })), ['stub']);
});
