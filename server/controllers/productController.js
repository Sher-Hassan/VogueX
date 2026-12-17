import Product from '../models/Product.js';
import { syncProducts } from '../seed/seedProducts.js';

// Low stock = 1–5 units, out of stock = 0
const LOW_STOCK_LIMIT = 5;

// Escape characters like ( ) . * so user search text is used literally in a regex
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isAdmin = (req) => req.user?.role === 'admin';

// Sort options for GET /api/products. _id is added last so the order is
// always the same (otherwise pagination could show a product twice).
const SORTS = {
  featured: { isFeatured: -1, createdAt: 1, _id: 1 },
  newest: { createdAt: -1, _id: 1 },
  'price-asc': { finalPrice: 1, _id: 1 },
  'price-desc': { finalPrice: -1, _id: 1 },
};

// Fields the admin is allowed to set (sourceId, finalPrice, syncedAt are not)
const EDITABLE_FIELDS = [
  'title', 'description', 'price', 'salePrice', 'category', 'collection', 'sizes',
  'colors', 'images', 'thumbnail', 'stock', 'sku', 'isActive', 'isFeatured',
];

const pickEditableFields = (body) => {
  const data = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  // An empty sale price from the form means "not on sale"
  if (data.salePrice === '' || data.salePrice === null) data.salePrice = undefined;
  return data;
};

// GET /api/products  (public; admins can add ?all=true to include hidden products)
// Query params: q (name or SKU), category (comma list), collection, size, color, maxPrice,
//               sort, page, limit (default 9), featured=true
export const getProducts = async (req, res) => {
  const { q, category, collection, size, color, maxPrice, sort, featured, sale, all } = req.query;
  const filter = {};

  // Customers only see visible products
  if (!(all === 'true' && isAdmin(req))) filter.isActive = true;

  // Search matches the product name or the SKU (the admin table searches by SKU)
  if (q) {
    const regex = { $regex: escapeRegex(q.trim()), $options: 'i' };
    filter.$or = [{ title: regex }, { sku: regex }];
  }
  if (category) filter.category = { $in: category.split(',').map((c) => c.trim()) };
  if (collection) filter.collection = collection;
  if (size) filter.sizes = size;
  if (color) filter['colors.name'] = { $regex: `^${escapeRegex(color)}$`, $options: 'i' };
  // finalPrice = the price actually paid (sale price if on sale)
  if (maxPrice) filter.finalPrice = { $lte: Number(maxPrice) };
  if (featured === 'true') filter.isFeatured = true;
  // On sale = the price paid (finalPrice) is lower than the normal price
  if (sale === 'true') filter.$expr = { $lt: ['$finalPrice', '$price'] };

  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 9));

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(SORTS[sort] || SORTS.featured)
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({ products, page, pages: Math.ceil(total / limit), total });
};

// GET /api/products/filters  (public)
// Everything the shop filter sidebar needs, based on the visible products:
// { total, categories: [{ category, count }], sizes: [...], colors: [{ name, hex }], maxPrice }
export const getFilterOptions = async (req, res) => {
  const visible = { isActive: true };

  const [total, categories, sizes, colors, priceResult] = await Promise.all([
    Product.countDocuments(visible),
    Product.aggregate([
      { $match: visible },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Product.distinct('sizes', visible),
    Product.aggregate([
      { $match: visible },
      { $unwind: '$colors' },
      { $group: { _id: '$colors.name', hex: { $first: '$colors.hex' } } },
      { $sort: { _id: 1 } },
    ]),
    Product.aggregate([{ $match: visible }, { $group: { _id: null, max: { $max: '$finalPrice' } } }]),
  ]);

  res.json({
    total,
    categories: categories.map((c) => ({ category: c._id, count: c.count })),
    sizes,
    colors: colors.map((c) => ({ name: c._id, hex: c.hex })),
    // highest price rounded up to the next $10, used as the price slider maximum
    maxPrice: Math.ceil((priceResult[0]?.max || 0) / 10) * 10,
  });
};

// GET /api/products/:id  (public; hidden products only for admins)
export const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product || (!product.isActive && !isAdmin(req))) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.json(product);
};

// POST /api/products  (admin)
export const createProduct = async (req, res) => {
  const product = await Product.create(pickEditableFields(req.body));
  res.status(201).json(product);
};

// PUT /api/products/:id  (admin)
// We load the document and call save() (instead of findByIdAndUpdate) so the
// model's validation and the finalPrice calculation run.
export const updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  product.set(pickEditableFields(req.body));
  await product.save();
  res.json(product);
};

// DELETE /api/products/:id  (admin)
// Past orders keep working because they store a copy of the product details.
export const deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.json({ message: 'Product deleted', _id: product._id });
};

// POST /api/products/sync  (admin): re-import from DummyJSON
export const syncFromApi = async (req, res) => {
  const result = await syncProducts();
  res.json({ message: 'Products synced from DummyJSON', ...result });
};

// GET /api/products/stats  (admin): numbers for the admin stat cards
// inStock = more than 5 units, lowOrOut = 0–5 units (so they add up to total)
export const getProductStats = async (req, res) => {
  const [total, inStock, lowOrOut, lastSynced] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ stock: { $gt: LOW_STOCK_LIMIT } }),
    Product.countDocuments({ stock: { $lte: LOW_STOCK_LIMIT } }),
    Product.findOne({ syncedAt: { $exists: true } }).sort({ syncedAt: -1 }).select('syncedAt'),
  ]);
  res.json({ total, inStock, lowOrOut, lastSync: lastSynced?.syncedAt || null });
};
