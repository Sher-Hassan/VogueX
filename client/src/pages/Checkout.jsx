import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ShieldCheck, Check } from 'lucide-react';
import api, { getErrorMessage } from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { Logo } from '../components/Navbar.jsx';
import FormField from '../components/FormField.jsx';
import { formatPrice } from '../utils/format.js';
import { getItemPrice, getShippingFee, EXPRESS_SHIPPING_FEE } from '../utils/pricing.js';

const COUNTRIES = ['Pakistan', 'United Kingdom', 'United States'];

// Checks the form. Returns { fieldName: 'error message' } for every problem.
const validate = (form) => {
  const errors = {};
  const required = {
    email: 'Email',
    firstName: 'First name',
    lastName: 'Last name',
    street: 'Street address',
    city: 'City',
    postalCode: 'Postal code',
    phone: 'Phone',
  };
  for (const [field, label] of Object.entries(required)) {
    if (!form[field].trim()) errors[field] = `${label} is required`;
  }
  if (!errors.email && !/^\S+@\S+\.\S+$/.test(form.email)) errors.email = 'Please enter a valid email';
  if (!errors.postalCode && !/^[A-Za-z0-9 -]{3,10}$/.test(form.postalCode.trim())) errors.postalCode = 'Please enter a valid postal code';
  if (!errors.phone && !/^\+?[\d\s-]{7,20}$/.test(form.phone.trim())) errors.phone = 'Please enter a valid phone number';
  return errors;
};

export default function Checkout() {
  const { user } = useAuth();
  const { items, couponCode, getTotals, clearCart } = useCart();

  // Pre-fill the contact details from the signed-in account
  const [firstName, ...rest] = (user?.name || '').split(' ');
  const [form, setForm] = useState({
    email: user?.email || '',
    firstName: firstName || '',
    lastName: rest.join(' '),
    street: '',
    city: '',
    postalCode: '',
    country: COUNTRIES[0],
    phone: '',
    shippingMethod: 'standard',
    paymentMethod: 'simulated',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState(null); // the saved order, once placed

  // Nothing to check out (and no order just placed) → back to the cart
  if (items.length === 0 && !order) return <Navigate to="/cart" replace />;

  const totals = getTotals(form.shippingMethod);
  const standardFee = getShippingFee(totals.subtotal, 'standard');

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    setApiError('');
    const formErrors = validate(form);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    setBusy(true);
    try {
      const { shippingMethod, paymentMethod, ...address } = form;
      // Only ids, sizes, colours and quantities are sent: the server uses its own prices
      const res = await api.post('/orders', {
        items: items.map((item) => ({ product: item.productId, size: item.size, color: item.color, qty: item.qty })),
        shippingAddress: address,
        shippingMethod,
        paymentMethod,
        couponCode: couponCode || undefined,
      });
      setOrder(res.data);
      clearCart();
      window.scrollTo(0, 0);
    } catch (err) {
      setApiError(getErrorMessage(err)); // e.g. "Only 2 left of ..."
    } finally {
      setBusy(false);
    }
  };

  // The summary shows the cart while filling in the form, and the saved order afterwards
  const summaryItems = order
    ? order.items.map((i) => ({ key: `${i.product}${i.size}${i.color}`, title: i.title, image: i.image, size: i.size, color: i.color, qty: i.qty, unitPrice: i.price }))
    : items.map((i) => ({ ...i, unitPrice: getItemPrice(i) }));
  const summary = order
    ? { subtotal: order.subtotal, discount: order.discount, shippingFee: order.shippingFee, total: order.total, couponCode: order.couponCode }
    : { ...totals, couponCode };

  return (
    <div className="min-h-screen">
      <CheckoutHeader done={!!order} />

      <main className="container-vx flex flex-wrap items-start gap-14 pb-24 pt-12">
        <div className="min-w-0 flex-[999_1_600px]">
          {order ? (
            <Confirmation order={order} />
          ) : (
            <form onSubmit={placeOrder} className="flex flex-col gap-9" noValidate>
              <h1 className="font-display text-[44px] font-semibold">Checkout</h1>

              <fieldset className="flex flex-col gap-4">
                <legend className="mb-4 text-[13px] font-semibold tracking-[.16em]">CONTACT</legend>
                <FormField id="email" label="Email" name="email" type="email" value={form.email} onChange={change} error={errors.email} autoComplete="email" />
              </fieldset>

              <fieldset className="flex flex-col gap-4">
                <legend className="mb-4 text-[13px] font-semibold tracking-[.16em]">SHIPPING ADDRESS</legend>
                <div className="grid grid-cols-2 gap-4">
                  <FormField id="fn" label="First name" name="firstName" value={form.firstName} onChange={change} error={errors.firstName} autoComplete="given-name" />
                  <FormField id="ln" label="Last name" name="lastName" value={form.lastName} onChange={change} error={errors.lastName} autoComplete="family-name" />
                  <FormField id="addr" className="col-span-2" label="Street address" name="street" placeholder="House, street, area" value={form.street} onChange={change} error={errors.street} autoComplete="street-address" />
                  <FormField id="city" label="City" name="city" value={form.city} onChange={change} error={errors.city} autoComplete="address-level2" />
                  <FormField id="zip" label="Postal code" name="postalCode" placeholder="44000" value={form.postalCode} onChange={change} error={errors.postalCode} autoComplete="postal-code" />
                  <FormField id="country" label="Country" name="country" value={form.country} onChange={change}>
                    {COUNTRIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </FormField>
                  <FormField id="phone" label="Phone" name="phone" type="tel" placeholder="+92 3xx xxxxxxx" value={form.phone} onChange={change} error={errors.phone} autoComplete="tel" />
                </div>
              </fieldset>

              <fieldset className="flex flex-col gap-3">
                <legend className="mb-4 text-[13px] font-semibold tracking-[.16em]">SHIPPING METHOD</legend>
                <RadioCard name="shippingMethod" value="standard" form={form} onChange={change} price={standardFee === 0 ? 'Free' : formatPrice(standardFee)}>
                  <b className="font-semibold">Standard</b> · 3–5 business days
                </RadioCard>
                <RadioCard name="shippingMethod" value="express" form={form} onChange={change} price={formatPrice(EXPRESS_SHIPPING_FEE)}>
                  <b className="font-semibold">Express</b> · 1–2 business days
                </RadioCard>
              </fieldset>

              <fieldset className="flex flex-col gap-3">
                <legend className="mb-4 text-[13px] font-semibold tracking-[.16em]">PAYMENT</legend>
                <RadioCard name="paymentMethod" value="simulated" form={form} onChange={change}>
                  <b className="font-semibold">Simulated payment</b> — the order is marked as paid in the database
                </RadioCard>
                <RadioCard name="paymentMethod" value="cod" form={form} onChange={change}>
                  <b className="font-semibold">Cash on delivery</b> — order saved as pending
                </RadioCard>
                <span className="text-[13.5px] text-muted">No card details are collected. This is a student demo.</span>
              </fieldset>

              {apiError && (
                <div role="alert" className="border border-danger/30 bg-[#FBEAE8] px-4 py-3 text-[14px] text-danger">
                  {apiError}
                </div>
              )}
              {Object.keys(errors).some((k) => errors[k]) && (
                <span className="text-[14px] text-danger">Please fix the highlighted fields.</span>
              )}

              <button type="submit" disabled={busy} className="btn-dark h-[58px] text-[13.5px] tracking-[.14em] disabled:opacity-70">
                {busy ? 'PLACING ORDER…' : `PLACE ORDER · ${formatPrice(totals.total)}`}
              </button>
            </form>
          )}
        </div>

        <OrderSummary items={summaryItems} summary={summary} />
      </main>
    </div>
  );
}

// Slim header with the logo, the steps and the "demo checkout" badge
function CheckoutHeader({ done }) {
  const active = 'text-ink';
  const inactive = 'text-[#7A726A]';
  return (
    <header className="border-b border-line-soft bg-white">
      <div className="container-wide flex flex-wrap items-center justify-between gap-6 py-[22px]">
        <Logo />
        <ol className="flex items-center gap-3.5 text-[13px] font-semibold tracking-[.1em]">
          <li>
            <Link to="/cart" className="text-muted">
              1 CART
            </Link>
          </li>
          <li className={inactive}>—</li>
          <li className={done ? inactive : active}>2 DETAILS</li>
          <li className={inactive}>—</li>
          <li className={done ? active : inactive}>3 CONFIRMATION</li>
        </ol>
        <span className="flex items-center gap-2 bg-[#F4ECDD] px-3.5 py-2 text-[12.5px] font-semibold tracking-[.08em] text-[#6E5228]">
          <ShieldCheck size={16} strokeWidth={1.6} />
          DEMO CHECKOUT · NO REAL PAYMENT
        </span>
      </div>
    </header>
  );
}

// A radio button styled as a bordered card (shipping method / payment)
function RadioCard({ name, value, form, onChange, price, children }) {
  const checked = form[name] === value;
  return (
    <label
      className={`flex cursor-pointer items-center gap-3.5 bg-white px-5 py-[18px] text-[15px] ${
        checked ? 'border-[1.5px] border-ink' : 'border border-line-strong hover:border-ink'
      }`}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="m-[3px] h-[18px] w-[18px] accent-ink" />
      <span className="flex-1">{children}</span>
      {price && <span className="font-semibold">{price}</span>}
    </label>
  );
}

// Shown after the order was saved
function Confirmation({ order }) {
  const isSimulated = order.paymentMethod === 'simulated';
  const delivery = `${order.shippingMethod === 'express' ? 'Express' : 'Standard'} · ${
    order.shippingFee === 0 ? 'Free' : formatPrice(order.shippingFee)
  }`;
  return (
    <div className="flex flex-col items-start gap-5 border border-[#E7E0D5] bg-white p-14">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E5EFE6] text-success">
        <Check size={32} strokeWidth={2} />
      </div>
      <h1 className="font-display text-[44px] font-semibold">Order placed</h1>
      <p className="max-w-[520px] text-[16px] leading-[1.6] text-body">
        Thanks, {order.shippingAddress.firstName}! Your order <b className="text-ink">#{order.orderNumber}</b> has been
        saved. Since this is a demo, nothing will be shipped and you haven't been charged.
      </p>
      <div className="my-2 grid w-full grid-cols-3 gap-6 border-y border-line py-[22px]">
        {[
          ['STATUS', isSimulated ? 'Paid (simulated)' : 'Pending (cash on delivery)'],
          ['DELIVERY', delivery],
          ['TOTAL', formatPrice(order.total)],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col gap-[5px]">
            <span className="text-[12px] font-semibold tracking-[.14em] text-muted">{label}</span>
            <span className="text-[15px] font-medium">{value}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <Link to="/shop" className="btn-dark px-[26px] py-4 text-[12.5px]">
          CONTINUE SHOPPING
        </Link>
        <Link to="/" className="btn-outline flex h-[50px] items-center px-6 text-[12.5px]">
          BACK TO HOME
        </Link>
      </div>
    </div>
  );
}

// "In your bag" panel on the right
function OrderSummary({ items, summary }) {
  return (
    <aside className="flex flex-[1_1_444px] flex-col gap-5 bg-card p-8">
      <h2 className="font-display text-[24px] font-semibold">In your bag</h2>
      {items.map((item) => (
        <div key={item.key} className="flex items-center gap-4">
          <div className="relative flex h-[88px] w-[72px] shrink-0 items-center justify-center bg-page">
            <img src={item.image} alt={item.title} className="h-full w-full object-contain p-1.5 mix-blend-multiply" />
            <span className="absolute -right-2 -top-2 flex h-[22px] w-[22px] items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white">
              {item.qty}
            </span>
          </div>
          <div className="flex flex-1 flex-col gap-1">
            <span className="text-[15px] font-medium">{item.title}</span>
            <span className="text-[13px] text-muted">{[item.color, item.size].filter(Boolean).join(' · ')}</span>
          </div>
          <span className="text-[15px] font-semibold">{formatPrice(item.unitPrice * item.qty)}</span>
        </div>
      ))}
      <div className="flex flex-col gap-3 border-t border-[#DCD2C4] pt-[18px] text-[15px]">
        <div className="flex justify-between">
          <span className="text-body">Subtotal</span>
          <span>{formatPrice(summary.subtotal)}</span>
        </div>
        {summary.couponCode && (
          <div className="flex justify-between">
            <span className="text-body">Discount ({summary.couponCode})</span>
            <span className="text-success">−{formatPrice(summary.discount)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-body">Shipping</span>
          <span>{summary.shippingFee === 0 ? 'Free' : formatPrice(summary.shippingFee)}</span>
        </div>
      </div>
      <div className="flex items-baseline justify-between border-t border-[#DCD2C4] pt-[18px]">
        <span className="text-[15px] font-semibold">Total</span>
        <span className="text-[28px] font-semibold">{formatPrice(summary.total)}</span>
      </div>
    </aside>
  );
}
