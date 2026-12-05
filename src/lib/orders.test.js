import test from 'node:test';
import assert from 'node:assert/strict';
import { findOrder, formatPlacedAt, historySummary, sortOrders, unitsIn } from './orders.js';

const order = (reference, placedAt, lines, total) => ({ reference, placedAt, lines, total });

const a = order('AAA111', '2026-12-01T09:00:00.000Z', [{ id: 'x', qty: 2, price: 1000 }], 2000);
const b = order('BBB222', '2026-12-05T12:00:00.000Z', [{ id: 'y', qty: 1, price: 500 }], 500);

test('sortOrders puts the newest order first and leaves the input alone', () => {
  const input = [a, b];
  assert.deepEqual(sortOrders(input).map((o) => o.reference), ['BBB222', 'AAA111']);
  assert.deepEqual(input.map((o) => o.reference), ['AAA111', 'BBB222']);
});

test('findOrder ignores case and surrounding spaces, and misses safely', () => {
  assert.equal(findOrder([a, b], ' bbb222 ').reference, 'BBB222');
  assert.equal(findOrder([a, b], 'nope'), null);
  assert.equal(findOrder([a, b], ''), null);
});

test('unitsIn counts every unit, not lines', () => {
  assert.equal(unitsIn(a), 2);
  assert.equal(unitsIn({ lines: [] }), 0);
});

test('formatPlacedAt prints a readable date and survives junk', () => {
  assert.equal(formatPlacedAt('2026-12-05T12:00:00.000Z'), '05 Dec 2026');
  assert.equal(formatPlacedAt('not a date'), '');
});

test('historySummary adds up orders, units and spend', () => {
  assert.deepEqual(historySummary([a, b]), { orders: 2, units: 3, spent: 2500 });
  assert.deepEqual(historySummary([]), { orders: 0, units: 0, spent: 0 });
});
