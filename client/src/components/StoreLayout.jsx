import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AnnouncementBar from './AnnouncementBar.jsx';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

// Shared layout of the storefront pages: announcement bar, navbar, page, footer.
// The home page uses the bigger announcement bar and footer from its mockup.
export default function StoreLayout() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  // When moving to another page, start at the top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <AnnouncementBar full={isHome} />
      <Navbar />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer full={isHome} />
    </div>
  );
}
