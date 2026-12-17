import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Package, Plus, ShoppingBag, ExternalLink, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

// Main links. "match" decides when a link is highlighted.
const LINKS = [
  {
    to: '/admin/products',
    label: 'Products',
    Icon: Package,
    // the list and the edit form
    match: (path) => path === '/admin/products' || path.endsWith('/edit'),
  },
  { to: '/admin/products/new', label: 'Add product', Icon: Plus, match: (path) => path === '/admin/products/new' },
  { to: '/admin/orders', label: 'Orders', Icon: ShoppingBag, match: (path) => path.startsWith('/admin/orders') },
];

const itemClass = 'flex items-center gap-3 rounded-md p-3';

// The dark sidebar on the left of every admin page
export default function AdminSidebar() {
  const { pathname } = useLocation();
  const { logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    showToast('You have been signed out');
    navigate('/login');
  };

  return (
    <aside className="w-[248px] shrink-0 bg-ink text-stone">
      {/* sticky: the sidebar stays in view while a long page scrolls */}
      <div className="sticky top-0 flex h-screen min-h-[560px] flex-col gap-8 px-[18px] py-7">
        <Link to="/" className="flex flex-col px-[10px] leading-none text-white hover:text-white">
          <span className="font-display text-[26px] font-semibold tracking-[.06em]">
            VOGUE<span className="text-gold-light">X</span>
          </span>
          <span className="mt-[5px] text-[10px] tracking-[.3em] text-[#A69E93]">ADMIN PANEL</span>
        </Link>

        <nav className="flex flex-col gap-1 text-[14.5px]">
          {LINKS.map(({ to, label, Icon, match }) => {
            const active = match(pathname);
            return (
              <Link
                key={to}
                to={to}
                aria-current={active ? 'page' : undefined}
                className={`${itemClass} ${active ? 'bg-ink-soft text-white hover:text-white' : 'hover:text-white'}`}
              >
                <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-1 border-t border-[#3A3530] pt-[18px] text-[14.5px]">
          <Link to="/" className={`${itemClass} hover:text-white`}>
            <ExternalLink size={20} strokeWidth={1.6} aria-hidden="true" />
            View store
          </Link>
          <button type="button" onClick={handleLogout} className={`${itemClass} text-left hover:text-white`}>
            <LogOut size={20} strokeWidth={1.6} aria-hidden="true" />
            Log out
          </button>
        </div>
      </div>
    </aside>
  );
}
