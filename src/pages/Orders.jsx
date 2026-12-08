import { Link } from 'react-router-dom';
import { useStore } from '../hooks/useStore.jsx';
import { formatCents } from '../lib/money.js';
import { formatPlacedAt, historySummary, sortOrders, unitsIn } from '../lib/orders.js';

export default function Orders() {
  const { orders } = useStore();

  if (!orders.length) {
    return (
      <section className="empty-cart">
        <h1>No orders yet</h1>
        <p className="muted">Orders you place in this demo show up here, with the reference you can look them up by.</p>
        <Link className="btn" to="/">Browse the shop</Link>
      </section>
    );
  }

  const list = sortOrders(orders);
  const totals = historySummary(orders);

  return (
    <>
      <h1 className="page-title">Your orders</h1>
      <p className="muted">
        {totals.orders} {totals.orders === 1 ? 'order' : 'orders'} · {totals.units} {totals.units === 1 ? 'item' : 'items'} · {formatCents(totals.spent)} spent
      </p>
      <ul className="orders">
        {list.map((o) => (
          <li key={o.reference} className="card order">
            <div>
              <Link to={`/order/${o.reference}`} className="order-ref">{o.reference}</Link>
              <p className="muted small">{formatPlacedAt(o.placedAt)} · {unitsIn(o)} {unitsIn(o) === 1 ? 'item' : 'items'} · {o.delivery?.label ?? 'Standard'} delivery · cash on delivery</p>
            </div>
            <div className="order-total">{formatCents(o.total)}</div>
          </li>
        ))}
      </ul>
      <p className="muted small">Orders are kept in this browser only, so this list is per device. A real shop would load them from an account.</p>
    </>
  );
}
