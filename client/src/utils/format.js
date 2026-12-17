// Money is shown in USD with 2 decimals, e.g. 49 → "$49.00"
export const formatPrice = (value) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);

// Dates are shown like the admin mockups: "16 Dec 2026"
export const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// "16 Dec 2026, 10:02"
export const formatDateTime = (value) =>
  new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

// "Shahaab Khan" → "SK" (used in the round avatars)
export const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.match(/\p{L}/u)?.[0].toUpperCase() || '') // first letter, skipping symbols
    .join('');
