import test from 'node:test';
import assert from 'node:assert/strict';
import { save, remove, grade, due, parseDeck, INTERVALS } from '../src/lib/srs.js';

const DAY = 86_400_000;

test('a saved card is due now', () => {
  assert.deepEqual(due(save({}, 'a:1', 1000), 1000), ['a:1']);
});

test('saving again keeps progress', () => {
  const deck = grade(save({}, 'a:1', 0), 'a:1', true, 0);
  assert.equal(save(deck, 'a:1', 5)['a:1'].box, 1);
});

test('a correct answer moves up a box and delays the card', () => {
  const deck = grade(save({}, 'a:1', 0), 'a:1', true, 0);
  assert.deepEqual(deck['a:1'], { box: 1, due: INTERVALS[1] * DAY });
  assert.deepEqual(due(deck, 0), []);
  assert.deepEqual(due(deck, DAY), ['a:1']);
});

test('the top box is a ceiling', () => {
  let deck = save({}, 'a:1', 0);
  for (let i = 0; i < 20; i++) deck = grade(deck, 'a:1', true, 0);
  assert.equal(deck['a:1'].box, INTERVALS.length - 1);
});

test('a miss returns the card to box 0, due now', () => {
  let deck = grade(grade(save({}, 'a:1', 0), 'a:1', true, 0), 'a:1', true, 0);
  deck = grade(deck, 'a:1', false, 50);
  assert.deepEqual(deck['a:1'], { box: 0, due: 50 });
});

test('due cards come oldest first; remove deletes', () => {
  let deck = save(save({}, 'b:1', 20), 'a:1', 10);
  assert.deepEqual(due(deck, 30), ['a:1', 'b:1']);
  assert.deepEqual(due(remove(deck, 'a:1'), 30), ['b:1']);
});

test('corrupt storage gives an empty deck', () => {
  for (const bad of [null, '', 'nope', '[1]', '5', 'null']) assert.deepEqual(parseDeck(bad), {});
  assert.deepEqual(parseDeck('{"a:1":{"box":1,"due":2},"x":3}'), { 'a:1': { box: 1, due: 2 } });
});
