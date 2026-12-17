// Small helpers for showing orders (admin orders page and order drawer)

export const PAYMENT_LABELS = { simulated: 'Simulated', cod: 'Cash on delivery' };

export const SHIPPING_LABELS = { standard: 'Standard delivery', express: 'Express delivery' };

// Name typed at checkout, e.g. "Ali Raza"
export const getCustomerName = (order) =>
  `${order.shippingAddress.firstName} ${order.shippingAddress.lastName}`.trim();

// Number of pieces in the order (2 × tee + 1 × bag = 3)
export const countItems = (order) => order.items.reduce((sum, item) => sum + item.qty, 0);
