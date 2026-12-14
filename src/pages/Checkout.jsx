import { useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useStore } from '../hooks/useStore.jsx';
import Summary from '../components/Summary.jsx';
import { normalizePhone, orderReference, validateCheckout } from '../lib/checkout.js';
import { DELIVERY } from '../lib/cart.js';
import { prefill } from '../lib/customer.js';
import { formatCents } from '../lib/money.js';

const FIELDS = [
  ['name', 'Full name', 'text', 'name'],
  ['email', 'Email', 'email', 'email'],
  ['phone', 'Mobile number', 'tel', 'tel'],
  ['address', 'Street address', 'text', 'street-address'],
  ['city', 'City', 'text', 'address-level2'],
];

export default function Checkout() {
  const { summary, placeOrder, delivery, setDelivery, saved, remember, setRemember, forgetCustomer } = useStore();
  const navigate = useNavigate();
  // Prefilled from the last order on this device, if the customer asked us to keep it.
  const [form, setForm] = useState(() => prefill(saved));
  const [errors, setErrors] = useState({});
  const [stockError, setStockError] = useState(false);
  // Placing an order empties the cart. Without this flag the empty-cart redirect
  // below would fire before the move to the confirmation page.
  const placed = useRef(false);

  if (!summary.lines.length && !placed.current) return <Navigate to="/cart" replace />;

  const submit = (e) => {
    e.preventDefault();
    const found = validateCheckout(form);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(`f-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    const order = placeOrder({ ...form, phone: normalizePhone(form.phone) }, orderReference());
    if (!order) { setStockError(true); return; }
    placed.current = true;
    navigate(`/order/${order.reference}`);
  };

  return (
    <>
      <h1 className="page-title">Checkout</h1>
      <div className="cart-layout">
        <form className="card form" onSubmit={submit} noValidate>
          <h2>Delivery details</h2>
          {FIELDS.map(([key, label, type, auto]) => (
            <label key={key}>{label}
              <input id={`f-${key}`} type={type} autoComplete={auto} value={form[key]} aria-invalid={Boolean(errors[key])}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
              {errors[key] && <span className="error" role="alert">{errors[key]}</span>}
            </label>
          ))}
          <label className="check remember">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Remember my details on this device
          </label>
          {saved && (
            <p className="muted small">
              Prefilled from your last order.{' '}
              <button type="button" className="link-btn" onClick={() => { forgetCustomer(); setForm(prefill(null)); }}>Forget my details</button>
            </p>
          )}

          <h2>Delivery method</h2>
          <div className="options" role="radiogroup" aria-label="Delivery method">
            {Object.values(DELIVERY).map((d) => {
              // Standard shows Free when the order qualifies, so the choice is honest before it is made.
              const cost = d.id === 'standard' && summary.shipping === 0 ? 'Free' : formatCents(d.fee);
              return (
                <label key={d.id} className={`option${delivery === d.id ? ' on' : ''}`}>
                  <input type="radio" name="delivery" value={d.id} checked={delivery === d.id} onChange={() => setDelivery(d.id)} />
                  <span className="option-text"><strong>{d.label}</strong> <span className="muted small">{d.eta}</span></span>
                  <span className="option-cost">{cost}</span>
                </label>
              );
            })}
          </div>
          <p className="muted small">Free delivery over $75 applies to standard delivery. Express is always charged.</p>

          <h2>Payment</h2>
          <p className="pay"><strong>Cash on delivery.</strong> Pay the courier when your order arrives. This demo never asks for card details.</p>
          {stockError && <p className="error" role="alert">Some items just sold out. <Link to="/cart">Review your cart</Link>.</p>}
          <button className="btn btn-block" type="submit">Place order</button>
        </form>
        <aside className="card">
          <h2>Your order</h2>
          <ul className="mini">
            {summary.lines.map((l) => <li key={l.id}><span>{l.qty} × {l.product.name}</span></li>)}
          </ul>
          <Summary summary={summary} />
          <Link to="/cart" className="small">Edit cart</Link>
        </aside>
      </div>
    </>
  );
}
