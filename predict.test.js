import test from 'node:test';
import assert from 'node:assert/strict';
import { create, shown, finish, answer, refresh } from './predict.js';

test('waiting: nothing shows until the server answers', () => {
  let s = finish(create({ predict: false }), 1, 20);
  assert.equal(shown(s), 0);
  assert.equal(shown(answer(s, 1, 20)), 20);
});

test('guessing: points show at once and do not double when confirmed', () => {
  let s = finish(create(), 1, 20);
  assert.equal(shown(s), 20);
  assert.equal(shown(answer(s, 1, 20)), 20);
});

test('fix now: a wrong guess is corrected straight away', () => {
  const s = answer(finish(create({ rollback: 'now' }), 1, 20), 1, 10);
  assert.equal(shown(s), 10);
});

test('fix on refresh: wrong until refresh, then right', () => {
  const s = answer(finish(create({ rollback: 'refresh' }), 1, 20), 1, 10);
  assert.equal(shown(s), 20);
  assert.equal(shown(refresh(s)), 10);
});

test('never fix: stays wrong, even after refresh', () => {
  const s = answer(finish(create({ rollback: 'never' }), 1, 20), 1, 10);
  assert.equal(shown(refresh(s)), 20);
  assert.equal(s.server, 10);
});

test('a failed request takes the points back', () => {
  assert.equal(shown(answer(finish(create(), 1, 20), 1, 0)), 0);
});

test('answers can arrive out of order or twice', () => {
  let s = finish(finish(create(), 1, 20), 2, 20);
  s = answer(s, 2, 20);
  s = answer(s, 2, 20);
  assert.equal(shown(s), 40);
  s = answer(s, 1, 10);
  assert.equal(shown(s), 30);
  assert.equal(s.server, 30);
});

test('refresh keeps guesses that are still waiting', () => {
  assert.equal(shown(refresh(finish(create(), 1, 20))), 20);
});
