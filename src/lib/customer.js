// What the shop keeps between visits, and what it refuses to keep.
// Delivery details only: never the cart, never anything payment related.

export const EMPTY_DETAILS = { name: '', email: '', phone: '', address: '', city: '' };

/**
 * The details worth saving after an order, or null when the customer asked us
 * not to remember them.
 */
export function detailsToSave(form, remember) {
  if (!remember) return null;
  return {
    name: String(form.name ?? '').trim(),
    email: String(form.email ?? '').trim().toLowerCase(),
    phone: String(form.phone ?? '').trim(),
    address: String(form.address ?? '').trim(),
    city: String(form.city ?? '').trim(),
  };
}

/**
 * Form values from whatever is in storage. Storage is untrusted: unknown keys
 * are dropped, non-strings become empty, and a missing record is just an empty form.
 */
export function prefill(saved) {
  if (!saved || typeof saved !== 'object') return { ...EMPTY_DETAILS };
  return Object.fromEntries(
    Object.keys(EMPTY_DETAILS).map((key) => [key, typeof saved[key] === 'string' ? saved[key] : '']),
  );
}
