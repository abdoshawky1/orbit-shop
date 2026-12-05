// Order history helpers. Pure functions, so the list page has logic worth testing
// without rendering anything.

// Newest first. ISO timestamps sort as strings, so no Date parsing is needed.
export function sortOrders(orders) {
  return [...orders].sort((a, b) => {
    if (a.placedAt === b.placedAt) return 0;
    return a.placedAt < b.placedAt ? 1 : -1;
  });
}

// References are compared the way a person would type them: trimmed, any case.
export function findOrder(orders, reference) {
  const wanted = String(reference ?? '').trim().toUpperCase();
  if (!wanted) return null;
  return orders.find((o) => o.reference === wanted) ?? null;
}

export function unitsIn(order) {
  return order.lines.reduce((n, line) => n + line.qty, 0);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// "05 Dec 2026". Built from the date parts so it does not change with the
// device language, the way toLocaleDateString would.
export function formatPlacedAt(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const day = String(d.getDate()).padStart(2, '0');
  return `${day} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function historySummary(orders) {
  return orders.reduce(
    (acc, o) => ({ orders: acc.orders + 1, units: acc.units + unitsIn(o), spent: acc.spent + o.total }),
    { orders: 0, units: 0, spent: 0 },
  );
}
