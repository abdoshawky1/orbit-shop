import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reorder } from './reorder.js';

const order = {
  reference: 'OS-TEST01',
  lines: [
    { id: 'a', name: 'Alpha Headphones', price: 10000, qty: 2 },
    { id: 'b', name: 'Beta Bottle', price: 2500, qty: 1 },
  ],
};
const stock = { a: 5, b: 2 };

test('adds every line back to an empty cart', () => {
  const { cart, added, skipped } = reorder(order, [], stock);
  assert.deepEqual(cart, [{ id: 'a', qty: 2 }, { id: 'b', qty: 1 }]);
  assert.deepEqual(added.map((a) => a.id), ['a', 'b']);
  assert.deepEqual(skipped, []);
});

test('tops up lines that are already in the cart', () => {
  const { cart, added } = reorder(order, [{ id: 'a', qty: 1 }], stock);
  assert.deepEqual(cart, [{ id: 'a', qty: 3 }, { id: 'b', qty: 1 }]);
  assert.equal(added[0].qty, 2);
});

test('clamps to what is left in stock and says so', () => {
  const { cart, added, skipped } = reorder(order, [], { a: 1, b: 2 });
  assert.deepEqual(cart, [{ id: 'a', qty: 1 }, { id: 'b', qty: 1 }]);
  assert.equal(added[0].qty, 1);
  assert.deepEqual(skipped, [{ id: 'a', name: 'Alpha Headphones', reason: 'short', wanted: 2, got: 1 }]);
});

test('a sold out product is reported, not silently dropped', () => {
  const { cart, added, skipped } = reorder(order, [], { a: 5, b: 0 });
  assert.deepEqual(cart, [{ id: 'a', qty: 2 }]);
  assert.deepEqual(added.map((a) => a.id), ['a']);
  assert.deepEqual(skipped, [{ id: 'b', name: 'Beta Bottle', reason: 'out' }]);
});

test('a cart that already holds everything is left alone', () => {
  const full = [{ id: 'a', qty: 5 }, { id: 'b', qty: 2 }];
  const { cart, added, skipped } = reorder(order, full, stock);
  assert.deepEqual(cart, full);
  assert.deepEqual(added, []);
  assert.deepEqual(skipped.map((s) => s.reason), ['in-cart', 'in-cart']);
});

test('products that are no longer sold count as sold out', () => {
  const { skipped } = reorder(order, [], { a: 5 });
  assert.deepEqual(skipped, [{ id: 'b', name: 'Beta Bottle', reason: 'out' }]);
});

test('the inputs are not mutated', () => {
  const cart = [{ id: 'b', qty: 1 }];
  const copy = JSON.parse(JSON.stringify(cart));
  const orderCopy = JSON.parse(JSON.stringify(order));
  reorder(order, cart, stock);
  assert.deepEqual(cart, copy);
  assert.deepEqual(order, orderCopy);
});
