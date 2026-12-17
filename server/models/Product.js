import mongoose from 'mongoose';
import { getItemPrice } from '../utils/pricing.js';

const colorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    hex: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Product name is required'], trim: true },
    description: { type: String, required: [true, 'Description is required'], trim: true },
    price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] },
    // Optional. The product is "on sale" only when salePrice is lower than price.
    salePrice: { type: Number, min: [0, 'Sale price cannot be negative'] },
    // The price a customer actually pays (salePrice if on sale, otherwise price).
    // Calculated automatically before saving, so the shop can filter and
    // sort by the real price without extra logic.
    finalPrice: { type: Number },
    category: { type: String, required: [true, 'Category is required'], trim: true },
    collection: { type: String, enum: ['Men', 'Women', 'Unisex'], default: 'Unisex' },
    sizes: [String],
    colors: [colorSchema],
    images: [String],
    thumbnail: { type: String },
    stock: { type: Number, default: 0, min: [0, 'Stock cannot be negative'] },
    sku: { type: String, required: [true, 'SKU is required'], unique: true, trim: true, uppercase: true },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    // DummyJSON product id. "sparse" lets products created by the admin
    // (which have no sourceId) exist without breaking the unique index.
    sourceId: { type: Number, unique: true, sparse: true },
    // When this product was last refreshed from DummyJSON (shown as "last sync")
    syncedAt: { type: Date },
  },
  {
    timestamps: true,
    // "collection" is a reserved word in Mongoose (it warns about it), but our
    // spec uses it for Men / Women / Unisex. It works fine for us, so we hide
    // the warning. Tested: create, update, delete and queries all work.
    suppressReservedKeysWarning: true,
  }
);

// Runs before validation on every save()/create():
// - removes an empty salePrice
// - uses the first image as the thumbnail if none was given
// - stores finalPrice
productSchema.pre('validate', function () {
  if (this.salePrice === null || this.salePrice === '') this.salePrice = undefined;
  if (!this.thumbnail && this.images?.length) this.thumbnail = this.images[0];
  this.finalPrice = getItemPrice(this);
});

const Product = mongoose.model('Product', productSchema);
export default Product;
