import { Link } from 'react-router-dom';

// Shown for any address that doesn't match a page.
// admin = true → a version that fits inside the admin panel.
export default function NotFound({ admin = false }) {
  if (admin) {
    return (
      <div className="flex flex-col items-start gap-3">
        <span className="text-[12px] font-semibold tracking-[.12em] text-muted">ERROR 404</span>
        <h1 className="font-display text-[34px] font-semibold">Page not found</h1>
        <p className="text-[14px] text-muted">This admin page doesn't exist.</p>
        <Link to="/admin/products" className="btn-admin-dark mt-2 h-11 px-5">
          BACK TO PRODUCTS
        </Link>
      </div>
    );
  }

  return (
    <section className="container-vx flex flex-col items-center gap-5 py-28 text-center">
      <span className="section-label">ERROR 404</span>
      <h1 className="font-display text-[44px] font-semibold leading-tight">Page not found</h1>
      <p className="max-w-[460px] text-[16px] leading-[1.6] text-body">
        The page you are looking for doesn't exist or has been moved. Try the shop instead.
      </p>
      <div className="mt-3 flex flex-wrap justify-center gap-3">
        <Link to="/shop" className="btn-dark px-[26px] py-[15px] text-[12.5px]">
          CONTINUE SHOPPING
        </Link>
        <Link to="/" className="btn-outline px-[26px] py-[14px] text-[12.5px]">
          BACK TO HOME
        </Link>
      </div>
    </section>
  );
}
