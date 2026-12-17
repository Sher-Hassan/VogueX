// Money is shown in USD with 2 decimals, e.g. 49 → "$49.00"
export const formatPrice = (value) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);
