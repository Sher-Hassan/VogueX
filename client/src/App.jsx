import { Routes, Route, Navigate } from 'react-router-dom';
import StoreLayout from './components/StoreLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminRoute from './components/AdminRoute.jsx';
import AdminLayout from './components/AdminLayout.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Cart from './pages/Cart.jsx';
import Login from './pages/Login.jsx';
import Checkout from './pages/Checkout.jsx';
import AdminProducts from './pages/admin/AdminProducts.jsx';
import ProductForm from './pages/admin/ProductForm.jsx';
import AdminOrders from './pages/admin/AdminOrders.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      {/* Storefront pages share the announcement bar, navbar and footer */}
      <Route element={<StoreLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        {/* Any other address → 404 page */}
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Pages with their own layout (as in the mockups) */}
      <Route path="/login" element={<Login />} />

      {/* Only for signed-in users: otherwise redirected to /login */}
      <Route element={<ProtectedRoute />}>
        <Route path="/checkout" element={<Checkout />} />
      </Route>

      {/* Admin panel: only for admins, with the dark sidebar layout */}
      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<Navigate to="/admin/products" replace />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          {/* The same form creates and edits. The keys make React start a
              fresh form when moving from "new" to "edit" (after saving). */}
          <Route path="/admin/products/new" element={<ProductForm key="new" />} />
          <Route path="/admin/products/:id/edit" element={<ProductForm key="edit" />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
          <Route path="/admin/*" element={<NotFound admin />} />
        </Route>
      </Route>
    </Routes>
  );
}
