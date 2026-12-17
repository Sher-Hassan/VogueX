import Product from '../models/Product.js';
import { round2 } from '../utils/pricing.js';

// Imports clothing products from the DummyJSON API into MongoDB.
// Used by "npm run seed" (seed/index.js) and by POST /api/products/sync.

const DUMMYJSON_URL = 'https://dummyjson.com/products/category';
const CATEGORIES = ['mens-shirts', 'mens-shoes', 'tops', 'womens-dresses', 'womens-shoes', 'womens-bags'];

const CLOTHING_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const SHOE_SIZES = ['39', '40', '41', '42', '43', '44'];
const BAG_SIZES = ['One size'];

// Colour palette taken from the design
const PALETTE = [
  { name: 'Black', hex: '#1D1B19' },
  { name: 'Sand', hex: '#D9C3A5' },
  { name: 'Grey', hex: '#9A958F' },
  { name: 'Navy', hex: '#2B3445' },
  { name: 'Olive', hex: '#6B6B4E' },
];

const FEATURED_COUNT = 8; // the 8 best-rated products are featured on the home page

const getSizes = (category) => {
  if (category.includes('shoes')) return SHOE_SIZES;
  if (category.includes('bags')) return BAG_SIZES;
  return CLOTHING_SIZES;
};

// Pick 2–4 colours from the palette. Based on the product id (not random),
// so the same product always gets the same colours.
const getColors = (id) => {
  const count = 2 + (id % 3); // 2, 3 or 4
  const start = id % PALETTE.length;
  return Array.from({ length: count }, (_, i) => PALETTE[(start + i) % PALETTE.length]);
};

// Only treat a product as "on sale" when the discount is 10% or more
const getSalePrice = (price, discountPercentage) =>
  discountPercentage >= 10 ? round2(price * (1 - discountPercentage / 100)) : undefined;

// Download all products of the 6 categories from DummyJSON
const fetchDummyProducts = async () => {
  const all = [];
  for (const category of CATEGORIES) {
    const response = await fetch(`${DUMMYJSON_URL}/${category}?limit=0`);
    if (!response.ok) throw new Error(`DummyJSON request failed for ${category} (${response.status})`);
    const data = await response.json();
    all.push(...data.products);
  }
  return all;
};

// Upsert by sourceId: update the product if it is already in MongoDB,
// otherwise create it. Running this twice never creates duplicates.
//
// On UPDATE we only refresh the data that comes from DummyJSON
// (title, description, prices, images, category), so admin changes to
// stock, SKU, sizes, colours, collection, Featured and Visible are kept.
// On CREATE we also set those fields with their starting values.
export const syncProducts = async () => {
  const dummyProducts = await fetchDummyProducts();

  // ids of the best-rated products (only used when a product is created)
  const featuredIds = [...dummyProducts]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, FEATURED_COUNT)
    .map((p) => p.id);

  const now = new Date();
  let created = 0;
  let updated = 0;

  for (const p of dummyProducts) {
    const fromApi = {
      title: p.title,
      description: p.description,
      price: p.price,
      salePrice: getSalePrice(p.price, p.discountPercentage),
      images: p.images,
      thumbnail: p.thumbnail,
      category: p.category,
      syncedAt: now,
    };

    const existing = await Product.findOne({ sourceId: p.id });

    if (existing) {
      existing.set(fromApi);
      await existing.save();
      updated++;
    } else {
      await Product.create({
        ...fromApi,
        sourceId: p.id,
        stock: p.stock,
        sku: `VX-${1000 + p.id}`,
        sizes: getSizes(p.category),
        colors: getColors(p.id),
        collection: p.category.startsWith('mens-') ? 'Men' : 'Women',
        isFeatured: featuredIds.includes(p.id),
        isActive: true,
      });
      created++;
    }
  }

  return { created, updated, total: dummyProducts.length };
};
