import { isOnSale, getDiscountPercent } from '../utils/pricing.js';

// Pill-shaped status label with a soft background (colours from the mockups)
const TONES = {
  success: 'bg-[#E5EFE6] text-success', // Active, Delivered
  gold: 'bg-[#F4ECDD] text-[#6E5228]', // On sale, Shipped
  warning: 'bg-[#F6EBD6] text-[#7A5416]', // Low stock, Pending
  danger: 'bg-[#F6E1DE] text-danger', // Out of stock, Cancelled
  info: 'bg-[#E4EAF4] text-[#2B4A7A]', // Processing
  neutral: 'bg-sand text-muted', // Hidden
};

export default function StatusChip({ tone = 'neutral', children }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-[10px] py-[5px] text-[12.5px] font-semibold ${TONES[tone]}`}>
      {children}
    </span>
  );
}

const LOW_STOCK_LIMIT = 5; // low stock = 1–5 units, out of stock = 0

// The one status shown for a product in the admin table.
// The most important problem wins: hidden → out of stock → low stock → on sale → active.
export const getProductStatus = (product) => {
  if (!product.isActive) return { label: 'Hidden', tone: 'neutral' };
  if (product.stock === 0) return { label: 'Out of stock', tone: 'danger' };
  if (product.stock <= LOW_STOCK_LIMIT) return { label: 'Low stock', tone: 'warning' };
  if (isOnSale(product)) return { label: `On sale −${getDiscountPercent(product)}%`, tone: 'gold' };
  return { label: 'Active', tone: 'success' };
};

// Order status → label and colour
export const ORDER_STATUSES = [
  { value: 'pending', label: 'Pending', tone: 'warning' },
  { value: 'processing', label: 'Processing', tone: 'info' },
  { value: 'shipped', label: 'Shipped', tone: 'gold' },
  { value: 'delivered', label: 'Delivered', tone: 'success' },
  { value: 'cancelled', label: 'Cancelled', tone: 'danger' },
];

export const getOrderStatus = (status) =>
  ORDER_STATUSES.find((s) => s.value === status) || { label: status, tone: 'neutral' };
