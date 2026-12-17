// The product categories come from DummyJSON (slugs like "mens-shirts").
// This maps each slug to the labels shown in the store.
//   label: used in the shop filter and admin forms ("Men's shirts")
//   short: used on product cards after the collection ("MEN · SHIRTS")
export const CATEGORIES = [
  { slug: 'mens-shirts', label: "Men's shirts", short: 'Shirts', group: 'clothing' },
  { slug: 'mens-shoes', label: "Men's shoes", short: 'Shoes', group: 'shoes' },
  { slug: 'tops', label: 'Tops', short: 'Tops', group: 'clothing' },
  { slug: 'womens-dresses', label: 'Dresses', short: 'Dresses', group: 'clothing' },
  { slug: 'womens-shoes', label: "Women's shoes", short: 'Shoes', group: 'shoes' },
  { slug: 'womens-bags', label: 'Bags', short: 'Bags', group: 'bags' },
];

const findCategory = (slug) => CATEGORIES.find((c) => c.slug === slug);

// "mens-shirts" → "Men's shirts" (unknown slugs are shown as they are)
export const getCategoryLabel = (slug) => findCategory(slug)?.label || slug;

// "clothing", "shoes" or "bags": used for size and fit texts
export const getCategoryGroup = (slug) => findCategory(slug)?.group || 'clothing';

// Text above the product name on cards, e.g. "MEN · SHIRTS"
export const getCardLabel = (product) => {
  const short = findCategory(product.category)?.short || product.category;
  return `${product.collection} · ${short}`.toUpperCase();
};
