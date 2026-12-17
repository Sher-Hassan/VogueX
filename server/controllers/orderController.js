import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { calculateTotals, getItemPrice } from '../utils/pricing.js';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const FIRST_ORDER_NUMBER = 10001;

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Next order number: take the newest order's number and add 1 (VX-10001, VX-10002, ...)
const getNextOrderNumber = async () => {
  const last = await Order.findOne().sort({ createdAt: -1 }).select('orderNumber');
  const lastNumber = last ? parseInt(last.orderNumber.replace('VX-', ''), 10) : FIRST_ORDER_NUMBER - 1;
  return `VX-${lastNumber + 1}`;
};

// Put stock back (used if placing the order fails halfway)
const restoreStock = (reserved) =>
  Promise.all(reserved.map(({ productId, qty }) => Product.updateOne({ _id: productId }, { $inc: { stock: qty } })));

// POST /api/orders  (signed-in user)
// Body: { items: [{ product, size, color, qty }], shippingAddress, shippingMethod,
//         paymentMethod: 'simulated' | 'cod', couponCode }
export const createOrder = async (req, res) => {
  const { items, shippingAddress, shippingMethod = 'standard', paymentMethod, couponCode } = req.body;

  // 1. Basic checks on the cart lines
  if (!Array.isArray(items) || items.length === 0) {
    res.status(400);
    throw new Error('Your cart is empty');
  }
  for (const item of items) {
    if (!mongoose.isValidObjectId(item.product) || !Number.isInteger(item.qty) || item.qty < 1) {
      res.status(400);
      throw new Error('Each item needs a valid product id and a quantity of at least 1');
    }
  }

  // 2. Load the products from MongoDB. We use DATABASE prices only, never
  //    prices sent by the browser (they could be changed by the user).
  const productIds = [...new Set(items.map((i) => String(i.product)))];
  const products = await Product.find({ _id: { $in: productIds }, isActive: true });
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  // 3. Check stock. The same product can be in the cart twice (e.g. sizes M and L),
  //    so we add up the quantity per product first.
  const qtyPerProduct = {};
  for (const item of items) {
    const product = productMap.get(String(item.product));
    if (!product) {
      res.status(400);
      throw new Error('A product in your cart is no longer available');
    }
    qtyPerProduct[item.product] = (qtyPerProduct[item.product] || 0) + item.qty;
  }
  for (const [productId, qty] of Object.entries(qtyPerProduct)) {
    const product = productMap.get(productId);
    if (product.stock < qty) {
      res.status(400);
      throw new Error(
        product.stock === 0
          ? `"${product.title}" is out of stock`
          : `Only ${product.stock} left of "${product.title}" (you asked for ${qty})`
      );
    }
  }

  // 4. Copy the product details into the order items, with the database price
  const orderItems = items.map((item) => {
    const product = productMap.get(String(item.product));
    return {
      product: product._id,
      title: product.title,
      image: product.thumbnail || product.images[0],
      size: item.size,
      color: item.color,
      price: getItemPrice(product),
      qty: item.qty,
    };
  });

  // 5. Totals (subtotal, coupon discount, shipping, total) from utils/pricing.js
  let totals;
  try {
    totals = calculateTotals({ items: orderItems, couponCode, shippingMethod });
  } catch (error) {
    res.status(400);
    throw error; // "Invalid code"
  }

  const isSimulated = paymentMethod === 'simulated';
  const order = new Order({
    user: req.user._id,
    orderNumber: await getNextOrderNumber(),
    items: orderItems,
    shippingAddress,
    shippingMethod,
    paymentMethod,
    isPaid: isSimulated,
    couponCode: couponCode ? couponCode.trim().toUpperCase() : undefined,
    ...totals,
    status: isSimulated ? 'processing' : 'pending',
  });

  // 6. Validate the address etc. BEFORE touching stock (throws a 400 if invalid)
  await order.validate();

  // 7. Reduce stock. The filter "stock >= qty" makes each update safe even if
  //    two people buy the last item at the same moment: only one succeeds.
  const reserved = [];
  for (const [productId, qty] of Object.entries(qtyPerProduct)) {
    const result = await Product.updateOne(
      { _id: productId, stock: { $gte: qty } },
      { $inc: { stock: -qty } }
    );
    if (result.modifiedCount === 0) {
      await restoreStock(reserved);
      res.status(400);
      throw new Error(`Not enough stock for "${productMap.get(productId).title}"`);
    }
    reserved.push({ productId, qty });
  }

  // 8. Save the order (if this fails, give the stock back)
  try {
    await order.save();
  } catch (error) {
    await restoreStock(reserved);
    throw error;
  }

  res.status(201).json(order);
};

// GET /api/orders/mine  (signed-in user): the user's own orders, newest first
export const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
};

// GET /api/orders  (admin)
// ?status=pending|processing|shipped|delivered|cancelled
// ?q=  search by order number or customer name
// ?page=&limit=  (default 8 per page; limit=0 returns all, used for CSV export)
export const getOrders = async (req, res) => {
  const { status, q } = req.query;
  const filter = {};

  if (status && status !== 'all') filter.status = status;

  if (q) {
    const regex = { $regex: escapeRegex(q.trim()), $options: 'i' };
    // users whose account name matches, e.g. "Ali Raza"
    const users = await User.find({ name: regex }).select('_id');
    filter.$or = [
      { orderNumber: regex },
      { 'shippingAddress.firstName': regex },
      { 'shippingAddress.lastName': regex },
      { user: { $in: users.map((u) => u._id) } },
    ];
  }

  const limit = req.query.limit === '0' ? 0 : Math.max(1, parseInt(req.query.limit) || 8);
  const page = limit === 0 ? 1 : Math.max(1, parseInt(req.query.page) || 1);

  let query = Order.find(filter).sort({ createdAt: -1 }).populate('user', 'name email');
  if (limit > 0) query = query.skip((page - 1) * limit).limit(limit);

  const [orders, total] = await Promise.all([query, Order.countDocuments(filter)]);
  res.json({ orders, page, pages: limit === 0 ? 1 : Math.ceil(total / limit), total });
};

// GET /api/orders/stats  (admin): numbers for the admin stat cards
export const getOrderStats = async (req, res) => {
  const [totalOrders, revenueResult, toFulfil, customerIds] = await Promise.all([
    Order.countDocuments(),
    // demo revenue = sum of all order totals except cancelled orders
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, revenue: { $sum: '$total' } } },
    ]),
    // orders still waiting to be shipped
    Order.countDocuments({ status: { $in: ['pending', 'processing'] } }),
    // number of different customers who placed an order
    Order.distinct('user'),
  ]);

  const revenue = Math.round((revenueResult[0]?.revenue || 0) * 100) / 100;
  res.json({ totalOrders, revenue, toFulfil, customers: customerIds.length });
};

// PUT /api/orders/:id/status  (admin)  Body: { status }
export const updateOrderStatus = async (req, res) => {
  const { status } = req.body;
  if (!STATUSES.includes(status)) {
    res.status(400);
    throw new Error(`Status must be one of: ${STATUSES.join(', ')}`);
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // A cancelled order is final: its stock has already been put back,
  // so reopening it would make the stock count wrong.
  if (order.status === 'cancelled' && status !== 'cancelled') {
    res.status(400);
    throw new Error('A cancelled order cannot be reopened');
  }

  // Cancelling puts the items back into stock. (If a product was deleted
  // since, updateOne simply finds nothing to update.)
  if (status === 'cancelled' && order.status !== 'cancelled') {
    await restoreStock(order.items.map((item) => ({ productId: item.product, qty: item.qty })));
  }

  order.status = status;
  await order.save();
  await order.populate('user', 'name email');
  res.json(order);
};
