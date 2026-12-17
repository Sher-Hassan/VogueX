import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, User, Heart, ShoppingBag, LogOut } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

// The nav links. "match" decides which link gets the gold underline,
// based on the current page and the shop filters in the URL.
const NAV_LINKS = [
  { label: 'HOME', to: '/', match: (path) => path === '/' },
  { label: 'SHOP', to: '/shop', match: (path, p) => path.startsWith('/product') || (path === '/shop' && !p.get('collection') && !p.get('sale') && p.get('sort') !== 'newest') },
  { label: 'NEW ARRIVALS', to: '/shop?sort=newest', match: (path, p) => path === '/shop' && p.get('sort') === 'newest' && !p.get('collection') && !p.get('sale') },
  { label: 'MEN', to: '/shop?collection=Men', match: (path, p) => path === '/shop' && p.get('collection') === 'Men' },
  { label: 'WOMEN', to: '/shop?collection=Women', match: (path, p) => path === '/shop' && p.get('collection') === 'Women' },
  { label: 'SALE', to: '/shop?sale=true', match: (path, p) => path === '/shop' && p.get('sale') === 'true', sale: true },
];

const iconProps = { size: 22, strokeWidth: 1.6 };

export default function Navbar() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const { count } = useCart();
  const params = new URLSearchParams(search);

  return (
    <header className="border-b border-line-soft bg-white">
      <div className="container-wide flex flex-wrap items-center justify-between gap-6 py-[18px]">
        <Logo />

        <nav className="flex flex-wrap gap-[34px] text-[13.5px] font-medium tracking-[.06em]">
          {NAV_LINKS.map((link) => {
            const active = link.match(pathname, params);
            return (
              <Link
                key={link.label}
                to={link.to}
                className={`pb-1 ${active ? 'border-b-2 border-gold' : 'border-b-2 border-transparent'} ${link.sale ? 'text-sale' : ''}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5">
          {/* Search: opens the shop with the search box focused */}
          <button
            aria-label="Search"
            onClick={() => navigate('/shop', { state: { focusSearch: true } })}
            className="flex h-11 w-11 items-center justify-center hover:text-gold-dark"
          >
            <Search {...iconProps} />
          </button>
          <AccountButton from={pathname + search} />
          <button aria-label="Wishlist" className="flex h-11 w-11 items-center justify-center hover:text-gold-dark">
            <Heart {...iconProps} />
          </button>
          <Link
            to="/cart"
            aria-label={`Cart, ${count} items`}
            className="relative flex h-11 w-11 items-center justify-center"
          >
            <ShoppingBag {...iconProps} />
            {count > 0 && (
              <span className="absolute right-1 top-[5px] flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-ink">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}

// Account icon.
// Signed out: goes to /login (remembering this page, so login can return here).
// Signed in: opens a small menu with the user's name and "Sign out".
function AccountButton({ from }) {
  const { user, isAdmin, logout } = useAuth();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  // Close the menu when clicking anywhere outside it
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (!menuRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  if (!user) {
    return (
      <Link to="/login" state={{ from }} aria-label="Account" className="flex h-11 w-11 items-center justify-center">
        <User {...iconProps} />
      </Link>
    );
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        aria-label="Account menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex h-11 w-11 items-center justify-center hover:text-gold-dark"
      >
        <User {...iconProps} />
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-20 flex w-60 flex-col border border-line bg-white py-2 text-[14px] shadow-lg">
          <div className="border-b border-line px-4 pb-3 pt-1">
            <div className="font-semibold">{user.name}</div>
            <div className="truncate text-[13px] text-muted">{user.email}</div>
          </div>
          {isAdmin && (
            <Link to="/admin/products" onClick={() => setOpen(false)} className="px-4 py-2.5 hover:bg-card">
              Admin panel
            </Link>
          )}
          <button
            onClick={() => {
              logout();
              setOpen(false);
              showToast('You have been signed out');
            }}
            className="flex items-center gap-2 px-4 py-2.5 text-left hover:bg-card"
          >
            <LogOut size={16} strokeWidth={1.6} /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

// VOGUEX logo with the gold X and the small tagline
export function Logo() {
  return (
    <Link to="/" className="flex flex-col leading-none hover:text-ink">
      <span className="font-display text-[30px] font-semibold tracking-[.06em]">
        VOGUE<span className="text-gold">X</span>
      </span>
      <span className="mt-1 text-[9.5px] tracking-[.32em] text-muted-light">FASHION &amp; APPAREL</span>
    </Link>
  );
}
