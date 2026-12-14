import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detailsToSave, prefill } from './customer.js';

const form = { name: '  Nour Hassan ', email: ' Nour@Example.COM ', phone: '01012345678', address: ' 14 Road 9 ', city: 'Cairo', extra: 'ignored' };

test('saves trimmed details, with the email lowercased', () => {
  assert.deepEqual(detailsToSave(form, true), {
    name: 'Nour Hassan', email: 'nour@example.com', phone: '01012345678', address: '14 Road 9', city: 'Cairo',
  });
});

test('saves nothing when the customer said not to', () => {
  assert.equal(detailsToSave(form, false), null);
});

test('a saved record prefills the form', () => {
  assert.deepEqual(prefill({ name: 'Nour', email: 'nour@example.com', phone: '01012345678', address: '14 Road 9', city: 'Cairo' }), {
    name: 'Nour', email: 'nour@example.com', phone: '01012345678', address: '14 Road 9', city: 'Cairo',
  });
});

test('junk in storage becomes an empty form, not a crash', () => {
  assert.deepEqual(prefill(null), { name: '', email: '', phone: '', address: '', city: '' });
  assert.deepEqual(prefill('nope'), { name: '', email: '', phone: '', address: '', city: '' });
  assert.deepEqual(prefill({ name: 42, city: 'Cairo', card: '4111' }), { name: '', email: '', phone: '', address: '', city: 'Cairo' });
});

test('prefilling does not hand back the stored object', () => {
  const stored = { name: 'Nour' };
  const form2 = prefill(stored);
  form2.name = 'Someone else';
  assert.strictEqual(stored.name, 'Nour');
});
