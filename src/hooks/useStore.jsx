import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS } from '../data/products.js';
import { DEFAULT_DELIVERY, addItem, applyPurchase, itemCount, reconcile, removeItem, setQty, totals } from '../lib/cart.js';
import { reorder as reorderLines } from '../lib/reorder.js';
import { detailsToSave } from '../lib/customer.js';

const KEY = 'orbit-shop-v1';
const Ctx = createContext(null);
const initialStock = () => Object.fromEntries(PRODUCTS.map((p) => [p.id, p.stock]));

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.cart) && s.stock && Array.isArray(s.orders)) return s;
  } catch {
    // corrupted storage: start fresh
  }
  return { cart: [], stock: initialStock(), orders: [], promo: '', delivery: DEFAULT_DELIVERY, saved: null, remember: true };
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(() => {
    const s = load();
    return {
      ...s,
      promo: s.promo ?? '',
      delivery: s.delivery ?? DEFAULT_DELIVERY,
      remember: s.remember !== false,
      saved: s.saved ?? null,
      cart: reconcile(s.cart, s.stock),
    };
  });
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  const value = useMemo(() => {
    // Products with live stock, so every page shows the same numbers.
    const products = PRODUCTS.map((p) => ({ ...p, stock: state.stock[p.id] ?? 0 }));
    return {
      products,
      cart: state.cart,
      promo: state.promo,
      delivery: state.delivery,
      saved: state.saved,
      remember: state.remember,
      orders: state.orders,
      count: itemCount(state.cart),
      summary: totals(state.cart, products, state.promo, state.delivery),
      add: (id, qty = 1) => setState((s) => ({ ...s, cart: addItem(s.cart, id, qty, s.stock) })),
      setQty: (id, qty) => setState((s) => ({ ...s, cart: setQty(s.cart, id, qty, s.stock) })),
      remove: (id) => setState((s) => ({ ...s, cart: removeItem(s.cart, id) })),
      setPromo: (promo) => setState((s) => ({ ...s, promo })),
      setDelivery: (delivery) => setState((s) => ({ ...s, delivery })),
      setRemember: (remember) => setState((s) => ({ ...s, remember })),
      forgetCustomer: () => setState((s) => ({ ...s, saved: null })),
      // Puts a past order back in the cart, clamped to what is still in stock.
      // Returns the report so the page can say what it could not add.
      reorderOrder: (order) => {
        const result = reorderLines(order, state.cart, state.stock);
        setState((s) => ({ ...s, cart: result.cart }));
        return result;
      },
      // Returns the placed order, or null if stock changed under us.
      placeOrder: (customer, reference) => {
        const prods = PRODUCTS.map((p) => ({ ...p, stock: state.stock[p.id] ?? 0 }));
        const nextStock = applyPurchase(state.cart, state.stock);
        if (!nextStock) return null;
        const summary = totals(state.cart, prods, state.promo, state.delivery);
        const order = {
          reference, customer, placedAt: new Date().toISOString(), promo: summary.promo ? state.promo.trim().toUpperCase() : null,
          lines: summary.lines.map((l) => ({ id: l.id, name: l.product.name, price: l.product.price, qty: l.qty })),
          delivery: { id: summary.delivery.id, label: summary.delivery.label, eta: summary.delivery.eta, fee: summary.delivery.fee },
          subtotal: summary.subtotal, discount: summary.discount, shipping: summary.shipping, tax: summary.tax, total: summary.total,
        };
        setState((s) => ({
          ...s,
          cart: [],
          promo: '',
          delivery: DEFAULT_DELIVERY,
          // The box is the promise: unticked means nothing is kept, and an
          // earlier record is cleared rather than quietly left behind.
          saved: detailsToSave(customer, state.remember),
          stock: nextStock,
          orders: [order, ...s.orders],
        }));
        return order;
      },
      resetDemo: () => setState({ cart: [], stock: initialStock(), orders: [], promo: '', delivery: DEFAULT_DELIVERY, saved: null, remember: true }),
    };
  }, [state]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
