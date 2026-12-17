import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, User, Heart, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';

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
          <Link to="/login" aria-label="Account" className="flex h-11 w-11 items-center justify-center">
            <User {...iconProps} />
          </Link>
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
