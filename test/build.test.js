import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../scripts/build.js';
import { bookPage } from '../src/render.js';

test('escapes HTML in book data', () => {
  const html = bookPage(
    { slug: 'x', title: '<script>', author: 'A & B', cat: 0, ready: true },
    { id: 0, name: 'Money', color: '#000000' },
    [{ id: 'x:1', book: 'x', h: '"<b>"', t: 't' }],
  );
  assert.ok(!html.includes('<script><'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('A &amp; B'));
  assert.ok(!html.includes('<b>'));
});

test('builds the real data into a complete site', async (t) => {
  const out = await mkdtemp(join(tmpdir(), 'stash-'));
  t.after(() => rm(out, { recursive: true, force: true }));
  await build(out);
  const read = (p) => readFile(join(out, p), 'utf8');
  const catalog = JSON.parse(await read('data/catalog.json'));
  const ideas = JSON.parse(await read('data/ideas.json'));
  assert.equal(catalog.books.length, 235);
  assert.equal(catalog.categories.length, 14);
  const ready = catalog.books.filter((b) => b.ready);
  assert.equal(ready.length, 55);
  assert.equal(ideas.length, 550);
  assert.equal(catalog.books[0].slug, 'atomic-habits');
  for (const p of ['index.html', 'books/index.html', 'search/index.html', 'review/index.html', 'app.js', 'styles.css', 'lib/search.js', 'lib/srs.js', 'fonts/bricolage.woff2', 'fonts/source-serif.woff2']) {
    await read(p);
  }
  for (const b of ready) {
    assert.ok((await read(`books/${b.slug}/index.html`)).includes('cheatsheet/'));
    await read(`books/${b.slug}/cheatsheet/index.html`);
  }
  const stub = catalog.books.find((b) => !b.ready);
  assert.match(await read(`books/${stub.slug}/index.html`), /not written yet/);
  await assert.rejects(read(`books/${stub.slug}/cheatsheet/index.html`));
});
