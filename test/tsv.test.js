import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTsv } from '../src/lib/tsv.js';

test('parses rows and ignores blank lines', () => {
  assert.deepEqual(parseTsv('a\tb\n\nc\td\n', 2), [['a', 'b'], ['c', 'd']]);
});

test('handles CRLF, a BOM and surrounding spaces', () => {
  assert.deepEqual(parseTsv('﻿a \t b\r\n', 2), [['a', 'b']]);
});

test('rejects a wrong column count and names the line', () => {
  assert.throws(() => parseTsv('a\tb\nc\n', 2, 'x.tsv'), /x\.tsv:2/);
});

test('rejects an empty cell', () => {
  assert.throws(() => parseTsv('a\t\n', 2, 'x.tsv'), /x\.tsv:1/);
});
