import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../hooks/useStore.jsx';
import Summary from '../components/Summary.jsx';
import NotFound from './NotFound.jsx';
import { formatCents } from '../lib/money.js';

export default function Confirmation() {
  const { reference } = useParams();
  const { orders, reorderOrder } = useStore();
  const [again, setAgain] = useState(null);
  const order = orders.find((o) => o.reference === reference);
  if (!order) return <NotFound />;

  const summary = { ...order, promo: order.promo ? { label: order.promo } : null };

  const skippedText = (s) => (
    s.reason === 'out' ? `${s.name} is sold out`
      : s.reason === 'in-cart' ? `${s.name} is already all in your cart`
        : `only ${s.got} of ${s.wanted} x ${s.name} were left`
  );
  const addedUnits = again?.added.reduce((n, a) => n + a.qty, 0) ?? 0;
  return (
    <section className="confirm">
      <p className="tick" aria-hidden="true">✓</p>
      <h1>Thank you, {order.customer.name.split(' ')[0]}!</h1>
      <p>Your order <strong>{order.reference}</strong> is placed. Pay {formatCents(order.total)} in cash on delivery.</p>
      <div className="card left">
        <h2>Delivering to</h2>
        <p>{order.customer.name}<br />{order.customer.address}, {order.customer.city}<br />{order.customer.phone}</p>
        <p className="muted small">Delivery: {order.delivery ? `${order.delivery.label}, ${order.delivery.eta.toLowerCase()}` : 'Standard, 2 to 4 working days'}</p>
        <h2>Items</h2>
        <ul className="mini">{order.lines.map((l) => <li key={l.id}><span>{l.qty} × {l.name}</span><span>{formatCents(l.qty * l.price)}</span></li>)}</ul>
        <Summary summary={summary} />
      </div>
      {again && (
        <p className={addedUnits ? 'notice' : 'error'} role="status">
          {addedUnits
            ? `Added ${addedUnits} ${addedUnits === 1 ? 'item' : 'items'} to your cart.`
            : 'Nothing could be added to your cart.'}
          {again.skipped.length > 0 && ` ${again.skipped.map(skippedText).join('; ')}.`}
          {' '}<Link to="/cart">View cart</Link>
        </p>
      )}
      <p className="confirm-actions">
        <Link className="btn" to="/">Keep shopping</Link>
        <button className="btn btn-ghost" onClick={() => setAgain(reorderOrder(order))}>Buy it again</button>
        <Link className="btn btn-ghost" to="/orders">See all your orders</Link>
      </p>
    </section>
  );
}
