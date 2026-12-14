# Orbit Shop: a small online store

A demo storefront: browse products, build a cart, check out, get an order confirmation. It is the shop side of the "Orbit" pair; the back office is [Orbit Admin](https://github.com/abdoshawky1/orbit-admin) ([live](https://orbit-admin-cyan.vercel.app)).

**Live demo:** https://orbit-shop-one.vercel.app

Link previews use `public/og.jpg` (1200x630) plus the Open Graph tags in `index.html`, so a shared link shows a card rather than a bare URL.

![Shop](docs/shop.png)
![Cart](docs/cart.png)

## What it does

- **Shop:** search, category chips, sort, "in stock only". Filters live in the URL, so a filtered view survives refresh and can be shared.
- **Product page:** price, stock status ("Only 3 left", "Sold out"), quantity picker limited to what is still available.
- **Cart:** change quantity, remove, promo codes (`WELCOME10` for 10% off, `FREESHIP`), a hint when you are close to free shipping.
- **Checkout:** delivery form with clear field errors, a choice of standard (2 to 4 working days) or express (next working day) delivery, then an order confirmation with a reference like `OS-A5YWYT`.
- **Remembered details:** after an order the checkout can keep your delivery details on this device, so the next one is prefilled. There is a tick box to opt out and a "Forget my details" link next to the prefill note.
- **Orders:** every placed order is kept, newest first, with its reference, date, item count, delivery method and total. Open one to see the delivery details again.
- **Buy it again:** from an order, put the same items back in the cart. Anything sold out, short of stock, or already fully in the cart is named in a message instead of being dropped quietly.
- **Stock is real inside the demo:** buying reduces stock, and a cart can never hold more than what is in stock.
- **Phone friendly:** the cart and checkout stack on small screens.

## How it works

- **Money is integer cents.** No floats, so `0.1 + 0.2` style rounding bugs cannot reach a total. Discount and VAT are rounded once, to whole cents.
- **Only delivery details are remembered** (`src/lib/customer.js`): name, email, phone, address, city, trimmed, with the email lowercased. Nothing payment related is ever stored, the tick box is the promise (unticked means nothing is kept, and an earlier record is cleared), and whatever comes back out of storage is treated as untrusted and rebuilt field by field.
- **Buying an order again is a pure function** (`src/lib/reorder.js`): it merges into the existing cart, clamps each line to the stock that is actually left, and returns what it added and what it could not, with the reason. The page only prints the report.
- **Order history is pure functions too** (`src/lib/orders.js`): newest-first sorting that does not mutate, reference lookup that ignores case and stray spaces, readable dates built from date parts rather than the device locale, and a totals summary. All tested.
- **Cart logic is separate from the UI** (`src/lib/cart.js`) and tested: adding beyond stock, clamping quantities, shipping thresholds, promo codes, VAT, empty cart, purchase refused if stock ran short.
- **The cart stores only `{ id, qty }`.** Prices and stock are looked up when totals are calculated, so a cart can never hold a stale price.
- **Order of calculation:** subtotal, then discount, then delivery, then 14% VAT on the discounted amount. VAT is charged on the goods, never on the delivery fee.
- **Two delivery methods, one honest rule** (`DELIVERY` in `src/lib/cart.js`): standard is free from $75 after discount or with `FREESHIP`; express costs $12 every time, including on large orders. Paying for speed is the customer's choice, and the shop page promise is about standard delivery. The chosen method is saved on the order, so the confirmation and the order history can show what was actually bought.
- **Checkout validates Egyptian mobile numbers** (`010 1234 5678`, `+20 10 ...`, `0020 ...`) and stores one normalised form.
- **Placing an order checks stock again** and refuses if an item sold out meanwhile.
- **React + Vite + React Router.** No UI or state library.

## Tradeoffs and what I would do next

- **No backend.** Cart, stock and orders are in localStorage, so nothing is shared between devices or users. A real shop needs an API and a database, and stock must be checked on the server.
- **No online payment.** Checkout is cash on delivery on purpose: the demo never asks for card details. Real payments would go through a provider such as Stripe, never through my own form.
- **Product images are coloured tiles with simple SVG icons**, not photos.
- **Promo codes are checked in the browser**, so anyone can read them. Real codes are validated on a server.
- **Saved details belong to the device, not the person.** They are in localStorage, so they do not follow the customer to another phone, and anyone using this browser sees them until they forget them. A real shop keeps an account instead.
- **Next:** product reviews, an account so details follow the customer between devices, a real backend, and component tests (only the logic is tested now).

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # 48 tests on the logic in src/lib
npm run build
```

## Structure

```
src/
  pages/        Shop, Product, Cart, Checkout, Confirmation
  components/   Layout, ProductCard, ProductImage, Summary
  hooks/        useStore (cart, stock, orders + localStorage)
  lib/          cart (incl. delivery methods), reorder, customer, catalog, checkout, money, orders (+ tests)
  data/         product catalogue
```
