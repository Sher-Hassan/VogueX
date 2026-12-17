import { createContext, useContext, useEffect, useState } from 'react';
import { getItemPrice } from '../utils/pricing.js';

// The cart is kept in React state and copied to localStorage,
// so it survives a page refresh.
const STORAGE_KEY = 'voguex_cart';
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

  // Save to localStorage every time the cart changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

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

  const clearCart = () => setItems([]);

  // Number shown on the cart badge (total quantity, not number of lines)
  const count = items.reduce((sum, item) => sum + item.qty, 0);

  // Subtotal using the sale price where there is one
  const subtotal = items.reduce((sum, item) => sum + getItemPrice(item) * item.qty, 0);

  const value = { items, count, subtotal, addItem, updateQty, removeItem, clearCart, maxQtyFor };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// Shortcut so components can write: const { items, addItem } = useCart();
export const useCart = () => useContext(CartContext);
