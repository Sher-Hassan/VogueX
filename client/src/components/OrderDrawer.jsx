import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import api, { getErrorMessage } from '../api/axios.js';
import StatusChip, { ORDER_STATUSES, getOrderStatus } from './StatusChip.jsx';
import { formatPrice, formatDateTime } from '../utils/format.js';
import { PAYMENT_LABELS, SHIPPING_LABELS, getCustomerName } from '../utils/orders.js';

// Panel that slides in from the right when "View" is clicked on the orders page.
// Shows the whole order and lets the admin change its status
// (PUT /api/orders/:id/status).
export default function OrderDrawer({ order, onClose, onUpdated }) {
  const [status, setStatus] = useState(order.status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const closeButton = useRef(null);

  const isCancelled = order.status === 'cancelled';
  const chip = getOrderStatus(order.status);
  const address = order.shippingAddress;

  // Opening another order resets the select
  useEffect(() => {
    setStatus(order.status);
    setError('');
  }, [order._id, order.status]);

  // Focus the close button when opened; Escape closes the drawer
  useEffect(() => {
    closeButton.current?.focus();
  }, []);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const res = await api.put(`/orders/${order._id}/status`, { status });
      onUpdated(res.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update the status'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[rgba(26,24,22,.45)]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Order ${order.orderNumber}`}
        className="flex h-full w-[480px] max-w-full flex-col overflow-y-auto bg-white shadow-[0_24px_60px_rgba(0,0,0,.2)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-line-row px-7 py-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-[22px] font-semibold">Order #{order.orderNumber}</h2>
            <span className="text-[13.5px] text-muted">Placed {formatDateTime(order.createdAt)}</span>
          </div>
          <button
            ref={closeButton}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-md hover:bg-page-admin"
          >
            <X size={20} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-6 px-7 py-6">
          {/* Status */}
          <DrawerSection title="STATUS">
            <div>
              <StatusChip tone={chip.tone}>{chip.label}</StatusChip>
            </div>
            {isCancelled ? (
              <p className="text-[13.5px] text-muted">
                Cancelled orders are final. Their items were put back into stock.
              </p>
            ) : (
              <>
                <div className="flex gap-2">
                  <label htmlFor="order-status" className="sr-only">
                    New status
                  </label>
                  <select
                    id="order-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="admin-input flex-1 !px-[10px] !text-[14.5px]"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving || status === order.status}
                    className="btn-admin-dark h-[46px] px-5"
                  >
                    {saving ? 'SAVING…' : 'UPDATE'}
                  </button>
                </div>
                {status === 'cancelled' && (
                  <p className="text-[13.5px] text-danger">
                    Cancelling puts the items back into stock and can't be undone.
                  </p>
                )}
              </>
            )}
            {error && <p className="text-[13.5px] text-danger">{error}</p>}
          </DrawerSection>

          {/* Customer and delivery */}
          <DrawerSection title="CUSTOMER">
            <p className="text-[14.5px] leading-[1.6]">
              <span className="font-medium">{getCustomerName(order)}</span>
              <br />
              {address.email}
              <br />
              {address.phone}
              {order.user && (
                <>
                  <br />
                  <span className="text-muted">Account: {order.user.email}</span>
                </>
              )}
            </p>
          </DrawerSection>

          <DrawerSection title="DELIVERY">
            <p className="text-[14.5px] leading-[1.6]">
              {address.street}
              <br />
              {address.city} {address.postalCode}
              <br />
              {address.country}
              <br />
              <span className="text-muted">{SHIPPING_LABELS[order.shippingMethod]}</span>
            </p>
          </DrawerSection>

          <DrawerSection title="PAYMENT">
            <p className="text-[14.5px]">
              {PAYMENT_LABELS[order.paymentMethod]} · {order.isPaid ? 'Paid' : 'Not paid yet'}
            </p>
          </DrawerSection>

          {/* Items, with the prices saved when the order was placed */}
          <DrawerSection title="ITEMS">
            <ul className="flex flex-col gap-3">
              {order.items.map((item, index) => (
                <li key={index} className="flex items-center gap-3">
                  <div className="flex h-[54px] w-[46px] shrink-0 items-center justify-center rounded bg-card">
                    {item.image && (
                      <img src={item.image} alt="" className="h-full w-full object-contain p-1 mix-blend-multiply" />
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
                    <span className="text-[14.5px] font-medium">{item.title}</span>
                    <span className="text-[12.5px] text-muted">
                      {[item.size, item.color].filter(Boolean).join(' · ')}
                      {(item.size || item.color) && ' · '}
                      {item.qty} × {formatPrice(item.price)}
                    </span>
                  </div>
                  <span className="text-[14.5px] font-semibold">{formatPrice(item.price * item.qty)}</span>
                </li>
              ))}
            </ul>
          </DrawerSection>

          {/* Totals */}
          <div className="flex flex-col gap-2 border-t border-line-row pt-4 text-[14.5px]">
            <TotalRow label="Subtotal" value={formatPrice(order.subtotal)} />
            {order.discount > 0 && (
              <TotalRow label={`Discount (${order.couponCode})`} value={`−${formatPrice(order.discount)}`} />
            )}
            <TotalRow label="Shipping" value={order.shippingFee === 0 ? 'Free' : formatPrice(order.shippingFee)} />
            <div className="flex justify-between pt-1 text-[16px] font-semibold">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DrawerSection({ title, children }) {
  return (
    <section className="flex flex-col gap-[10px]">
      <h3 className="text-[11.5px] font-semibold tracking-[.14em] text-muted">{title}</h3>
      {children}
    </section>
  );
}

function TotalRow({ label, value }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted">{label}</span>
      <span>{value}</span>
    </div>
  );
}
