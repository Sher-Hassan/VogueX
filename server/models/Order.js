import mongoose from 'mongoose';

// Each item is a copy of the product at the time of purchase, so the order
// still shows the right title/price even if the product changes later.
const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    title: { type: String, required: true },
    image: { type: String },
    size: { type: String },
    color: { type: String },
    price: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const required = (field) => [true, `${field} is required`];

const shippingAddressSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: required('First name'), trim: true },
    lastName: { type: String, required: required('Last name'), trim: true },
    email: { type: String, required: required('Email'), trim: true, lowercase: true },
    street: { type: String, required: required('Street address'), trim: true },
    city: { type: String, required: required('City'), trim: true },
    postalCode: { type: String, required: required('Postal code'), trim: true },
    country: { type: String, required: required('Country'), trim: true },
    phone: { type: String, required: required('Phone'), trim: true },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderNumber: { type: String, required: true, unique: true }, // e.g. VX-10001
    items: {
      type: [orderItemSchema],
      validate: [(items) => items.length > 0, 'Order must contain at least one item'],
    },
    shippingAddress: { type: shippingAddressSchema, required: true },
    shippingMethod: { type: String, enum: ['standard', 'express'], default: 'standard' },
    paymentMethod: { type: String, enum: ['simulated', 'cod'], required: true },
    isPaid: { type: Boolean, default: false },
    couponCode: { type: String },
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    shippingFee: { type: Number, default: 0 },
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

const Order = mongoose.model('Order', orderSchema);
export default Order;
