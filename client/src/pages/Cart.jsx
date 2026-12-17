import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import QuantityStepper from '../components/QuantityStepper.jsx';
import { formatPrice } from '../utils/format.js';
import { getItemPrice, isOnSale, FREE_SHIPPING_THRESHOLD } from '../utils/pricing.js';

export default function Cart() {
  const { items, count, couponCode, updateQty, removeItem, applyCoupon, removeCoupon, getTotals, maxQtyFor } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [codeInput, setCodeInput] = useState(couponCode);
  const [couponError, setCouponError] = useState('');

  const { subtotal, discount, shippingFee, total } = getTotals('standard');
  const isEmpty = items.length === 0;

  // Free-shipping progress bar
  const freeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const shipPercent = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleApply = (e) => {
    e.preventDefault();
    if (couponCode) {
      // clicking "APPLIED" again removes the code
      removeCoupon();
      setCodeInput('');
      return;
    }
    setCouponError(codeInput.trim() ? applyCoupon(codeInput) : 'Enter a code');
  };

  return (
    <main className="container-vx pb-24 pt-12">
      <div className="mb-9 flex items-baseline gap-4">
        <h1 className="font-display text-[48px] font-semibold">Your cart</h1>
        <span className="text-[15px] text-muted">
          {count} {count === 1 ? 'item' : 'items'}
        </span>
      </div>

      <div className="flex flex-wrap items-start gap-14">
        {/* Cart lines */}
        <div className="flex min-w-0 flex-[999_1_600px] flex-col">
          {!isEmpty && (
            <div className="mb-2 flex flex-col gap-2.5 bg-card px-5 py-4">
              <span className="text-[14px]">
                {freeShipping
                  ? 'You’ve unlocked free shipping.'
                  : `Add ${formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} more for free shipping.`}
              </span>
              <div className="h-1.5 bg-[#DCD2C4]">
                <div className="h-1.5 bg-ink transition-all" style={{ width: `${shipPercent}%` }} />
              </div>
            </div>
          )}

          <div className="grid grid-cols-12 gap-4 border-b border-line py-[18px] text-[12px] font-semibold tracking-[.16em] text-muted">
            <span className="col-span-6">PRODUCT</span>
            <span className="col-span-3">QUANTITY</span>
            <span className="col-span-3 text-right">TOTAL</span>
          </div>

          {items.map((item) => {
            const unitPrice = getItemPrice(item);
            const meta = [item.color, item.size && `Size ${item.size}`].filter(Boolean).join(' · ');
            return (
              <div key={item.key} className="grid grid-cols-12 items-center gap-4 border-b border-line py-[26px]">
                <div className="col-span-6 flex items-center gap-5">
                  <Link to={`/product/${item.productId}`} className="flex h-[140px] w-28 shrink-0 items-center justify-center bg-card">
                    <img src={item.image} alt={item.title} className="h-full w-full object-contain p-3 mix-blend-multiply" />
                  </Link>
                  <div className="flex flex-col gap-1.5">
                    <Link to={`/product/${item.productId}`} className="text-[17px] font-medium">
                      {item.title}
                    </Link>
                    {meta && <span className="text-[14px] text-muted">{meta}</span>}
                    <span className="text-[14px] font-semibold">
                      {isOnSale(item) && <s className="mr-1.5 font-normal text-strike">{formatPrice(item.price)}</s>}
                      <span className={isOnSale(item) ? 'text-sale' : ''}>{formatPrice(unitPrice)}</span>
                    </span>
                  </div>
                </div>
                <div className="col-span-3 flex items-center gap-3.5">
                  <QuantityStepper size="sm" value={item.qty} max={maxQtyFor(item)} onChange={(qty) => updateQty(item.key, qty)} />
                  <button
                    aria-label={`Remove ${item.title}`}
                    onClick={() => {
                      removeItem(item.key);
                      showToast(`Removed from cart: ${item.title}`);
                    }}
                    className="flex h-11 w-11 items-center justify-center text-muted hover:text-danger"
                  >
                    <Trash2 size={20} strokeWidth={1.6} />
                  </button>
                </div>
                <span className="col-span-3 text-right text-[17px] font-semibold">{formatPrice(unitPrice * item.qty)}</span>
              </div>
            );
          })}

          {isEmpty && (
            <div className="flex flex-col items-center gap-4 border-b border-line py-14">
              <span className="font-display text-[26px]">Your cart is empty</span>
              <Link to="/shop" className="btn-dark px-[26px] py-[15px] text-[12.5px]">
                START SHOPPING
              </Link>
            </div>
          )}

          <Link to="/shop" className="mt-6 self-start text-[13px] font-semibold tracking-[.12em]">
            ← CONTINUE SHOPPING
          </Link>
        </div>

        {/* Order summary */}
        <aside className="flex flex-[1_1_426px] flex-col gap-[18px] border border-[#E7E0D5] bg-white p-8">
          <h2 className="font-display text-[26px] font-semibold">Order summary</h2>

          <form onSubmit={handleApply} className="flex flex-col gap-2">
            <label htmlFor="coupon" className="text-[12px] font-semibold tracking-[.14em]">
              DISCOUNT CODE
            </label>
            <div className="flex">
              <input
                id="coupon"
                value={codeInput}
                readOnly={!!couponCode}
                onChange={(e) => {
                  setCodeInput(e.target.value);
                  setCouponError('');
                }}
                placeholder="Enter code"
                className={`h-12 min-w-0 flex-1 border border-r-0 px-3.5 text-[14px] uppercase tracking-[.08em] outline-none ${
                  couponError ? 'border-danger' : 'border-line-strong'
                }`}
              />
              <button
                type="submit"
                title={couponCode ? 'Click to remove the code' : undefined}
                className="h-12 border-[1.5px] border-ink bg-white px-5 text-[12px] font-semibold tracking-[.12em] hover:bg-ink hover:text-white"
              >
                {couponCode ? 'APPLIED' : 'APPLY'}
              </button>
            </div>
            {couponError && <span className="text-[13px] text-danger">{couponError}</span>}
          </form>

          <div className="flex flex-col gap-3 border-t border-line pt-[18px] text-[15px]">
            <div className="flex justify-between">
              <span className="text-body">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {couponCode && (
              <div className="flex justify-between">
                <span className="text-body">Discount ({couponCode})</span>
                <span className="text-success">−{formatPrice(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-body">Shipping</span>
              <span>{isEmpty ? '—' : shippingFee === 0 ? 'Free' : formatPrice(shippingFee)}</span>
            </div>
          </div>

          <div className="flex items-baseline justify-between border-t border-line pt-[18px]">
            <span className="text-[15px] font-semibold">Total</span>
            <span className="text-[28px] font-semibold">{formatPrice(isEmpty ? 0 : total)}</span>
          </div>

          <button
            disabled={isEmpty}
            onClick={() => navigate('/checkout')}
            className="btn-dark flex h-14 items-center justify-center gap-2.5 tracking-[.14em] disabled:cursor-not-allowed disabled:bg-strike"
          >
            PROCEED TO CHECKOUT <ArrowRight size={18} strokeWidth={1.6} />
          </button>

          <span className="flex gap-2 text-[13px] leading-[1.5] text-muted">
            <ShieldCheck size={18} strokeWidth={1.6} className="shrink-0 text-gold-dark" />
            Demo store: checkout creates an order in MongoDB, but no payment is taken.
          </span>
        </aside>
      </div>
    </main>
  );
}
