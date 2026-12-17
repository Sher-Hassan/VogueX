import { createContext, useContext, useEffect, useState } from 'react';
import { getItemPrice, getCouponRate, calculateTotals } from '../utils/pricing.js';

// The cart (and the applied coupon) is kept in React state and copied to
// localStorage, so it survives a page refresh.
const STORAGE_KEY = 'voguex_cart';
const COUPON_KEY = 'voguex_coupon';
const MAX_QTY = 10;

const CartContext = createContext(null);

// The same product in a different size or colour is a separate cart line,
// so each line gets a key made of all three.
const makeKey = (productId, size, color) => `${productId}|${size || ''}|${color || ''}`;

const loadCart = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);
  const [couponCode, setCouponCode] = useState(() => localStorage.getItem(COUPON_KEY) || '');

  // Save to localStorage every time the cart or coupon changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);
  useEffect(() => {
    if (couponCode) localStorage.setItem(COUPON_KEY, couponCode);
    else localStorage.removeItem(COUPON_KEY);
  }, [couponCode]);

  // Highest quantity allowed for a line: 10, or the stock if lower
  const maxQtyFor = (item) => Math.max(1, Math.min(MAX_QTY, item.stock));

  // product: the product object from the API
  const addItem = (product, { size, color, qty = 1 }) => {
    const key = makeKey(product._id, size, color);
    setItems((current) => {
      const existing = current.find((item) => item.key === key);
      if (existing) {
        // already in the cart: just increase the quantity
        return current.map((item) =>
          item.key === key ? { ...item, qty: Math.min(maxQtyFor(item), item.qty + qty) } : item
        );
      }
      const newItem = {
        key,
        productId: product._id,
        title: product.title,
        image: product.thumbnail || product.images?.[0],
        category: product.category,
        collection: product.collection,
        price: product.price,
        salePrice: product.salePrice,
        stock: product.stock,
        size,
        color,
        qty,
      };
      return [...current, { ...newItem, qty: Math.min(maxQtyFor(newItem), qty) }];
    });
  };

  const updateQty = (key, qty) => {
    setItems((current) =>
      current.map((item) =>
        item.key === key ? { ...item, qty: Math.min(maxQtyFor(item), Math.max(1, qty)) } : item
      )
    );
  };

  const removeItem = (key) => setItems((current) => current.filter((item) => item.key !== key));

  // Empties the cart and removes the coupon (after an order is placed)
  const clearCart = () => {
    setItems([]);
    setCouponCode('');
  };

  // Check a coupon with the same rule as the server. Returns an error message, or '' if OK.
  const applyCoupon = (code) => {
    if (getCouponRate(code) === null) return 'Invalid code';
    setCouponCode(code.trim().toUpperCase());
    return '';
  };

  const removeCoupon = () => setCouponCode('');

  // Number shown on the cart badge (total quantity, not number of lines)
  const count = items.reduce((sum, item) => sum + item.qty, 0);

  // { subtotal, discount, shippingFee, total } using the shared price rules.
  // (The server recalculates everything from database prices when the order is placed.)
  const getTotals = (shippingMethod = 'standard') =>
    calculateTotals({
      items: items.map((item) => ({ price: getItemPrice(item), qty: item.qty })),
      couponCode,
      shippingMethod,
    });

  const value = {
    items,
    count,
    couponCode,
    addItem,
    updateQty,
    removeItem,
    clearCart,
    applyCoupon,
    removeCoupon,
    getTotals,
    maxQtyFor,
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// Shortcut so components can write: const { items, addItem } = useCart();
export const useCart = () => useContext(CartContext);
