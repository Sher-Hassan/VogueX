import { Routes, Route } from 'react-router-dom';
import StoreLayout from './components/StoreLayout.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import ComingSoon from './pages/ComingSoon.jsx';

export default function App() {
  return (
    <Routes>
      {/* Storefront pages share the announcement bar, navbar and footer */}
      <Route element={<StoreLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:id" element={<ProductDetail />} />

        {/* Built in Phase 4 / Phase 5 */}
        <Route path="/cart" element={<ComingSoon title="Cart" />} />
        <Route path="/login" element={<ComingSoon title="Sign in" />} />
        <Route path="/checkout" element={<ComingSoon title="Checkout" />} />
        <Route path="/admin/*" element={<ComingSoon title="Admin panel" />} />
      </Route>
    </Routes>
  );
}
