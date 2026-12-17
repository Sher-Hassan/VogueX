// All price rules of the store live in this one file.
// The server uses it when an order is placed, and the cart page in the
// React app uses the same rules (a copy in client/src/utils/pricing.js).

export const FREE_SHIPPING_THRESHOLD = 50; // standard shipping is free from $50
export const STANDARD_SHIPPING_FEE = 5.99;
export const EXPRESS_SHIPPING_FEE = 9.99;

// Coupon code → discount rate (0.1 = 10% off the subtotal)
export const COUPONS = {
  WELCOME10: 0.1,
};

// Round to 2 decimals (cents), e.g. 10.005 → 10.01
export const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

// A product is on sale when it has a salePrice lower than its normal price
export const isOnSale = (product) =>
  product.salePrice != null && product.salePrice < product.price;

// The price a customer pays for one unit
export const getItemPrice = (product) => (isOnSale(product) ? product.salePrice : product.price);

// Returns the discount rate for a code, or null if the code is invalid
export const getCouponRate = (code) => {
  if (!code) return null;
  return COUPONS[code.trim().toUpperCase()] ?? null;
};

export const getShippingFee = (subtotal, shippingMethod) => {
  if (shippingMethod === 'express') return EXPRESS_SHIPPING_FEE;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
};

// items: [{ price, qty }] where price is already the per-unit price.
// Returns { subtotal, discount, shippingFee, total }.
// Throws "Invalid code" if a coupon was given but is not valid.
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
