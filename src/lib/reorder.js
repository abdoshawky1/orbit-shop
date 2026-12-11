// Buying the same order again. Pure: takes the order, the current cart and the
// stock map, and reports what it could not add instead of quietly dropping it.

/**
 * @returns {{cart: Array<{id, qty}>, added: Array<{id, name, qty}>, skipped: Array<{id, name, reason, wanted?, got?}>}}
 *   reason: 'out' (nothing in stock), 'in-cart' (the cart already holds all of it),
 *   or 'short' (stock covered only part of the line).
 */
export function reorder(order, cart, stock) {
  const qtyById = new Map(cart.map((l) => [l.id, l.qty]));
  const added = [];
  const skipped = [];

  for (const line of order.lines ?? []) {
    const available = stock[line.id] ?? 0;
    const inCart = qtyById.get(line.id) ?? 0;
    const room = Math.max(0, available - inCart);

    if (room <= 0) {
      skipped.push({ id: line.id, name: line.name, reason: available <= 0 ? 'out' : 'in-cart' });
      continue;
    }

    const qty = Math.min(line.qty, room);
    qtyById.set(line.id, inCart + qty);
    added.push({ id: line.id, name: line.name, qty });
    if (qty < line.qty) {
      skipped.push({ id: line.id, name: line.name, reason: 'short', wanted: line.qty, got: qty });
    }
  }

  // Keep the cart order the shopper already had, and append what is new.
  const next = cart.map((l) => (qtyById.has(l.id) ? { ...l, qty: qtyById.get(l.id) } : l));
  for (const a of added) {
    if (!next.some((l) => l.id === a.id)) next.push({ id: a.id, qty: a.qty });
  }

  return { cart: next, added, skipped };
}
