// Copy of server/utils/pricing.js: the same price rules, used by the React app
// to show prices and cart totals. The server always recalculates the real
// total when an order is placed, so these are for display only.

export const FREE_SHIPPING_THRESHOLD = 50;
export const STANDARD_SHIPPING_FEE = 5.99;
export const EXPRESS_SHIPPING_FEE = 9.99;

export const COUPONS = {
  WELCOME10: 0.1,
};

export const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

export const isOnSale = (product) =>
  product.salePrice != null && product.salePrice < product.price;

export const getItemPrice = (product) => (isOnSale(product) ? product.salePrice : product.price);

// e.g. price 59.99, sale 47.99 → 20 (percent off)
export const getDiscountPercent = (product) =>
  isOnSale(product) ? Math.round(((product.price - product.salePrice) / product.price) * 100) : 0;

export const getCouponRate = (code) => {
  if (!code) return null;
  return COUPONS[code.trim().toUpperCase()] ?? null;
};

export const getShippingFee = (subtotal, shippingMethod) => {
  if (shippingMethod === 'express') return EXPRESS_SHIPPING_FEE;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
};

export const calculateTotals = ({ items, couponCode, shippingMethod = 'standard' }) => {
  const subtotal = round2(items.reduce((sum, item) => sum + item.price * item.qty, 0));

  let discount = 0;
  if (couponCode) {
    const rate = getCouponRate(couponCode);
    if (rate === null) throw new Error('Invalid code');
    discount = round2(subtotal * rate);
  }

  const shippingFee = getShippingFee(subtotal, shippingMethod);
  const total = round2(subtotal - discount + shippingFee);

  return { subtotal, discount, shippingFee, total };
};
