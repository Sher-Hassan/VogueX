import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AnnouncementBar from './AnnouncementBar.jsx';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

// Shared layout of the storefront pages: announcement bar, navbar, page, footer.
// The home page uses the bigger announcement bar and footer from its mockup.
export default function StoreLayout() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const topBars = useRef(null);

  // When moving to another page, start at the top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Save the height of the announcement bar + navbar in a CSS variable
  // (--top-bars-height), so the home hero can fill the rest of the screen.
  // ResizeObserver updates it if the height changes (e.g. window resize).
  useEffect(() => {
    const element = topBars.current;
    const observer = new ResizeObserver(() => {
      document.documentElement.style.setProperty('--top-bars-height', `${element.offsetHeight}px`);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <div ref={topBars}>
        <AnnouncementBar full={isHome} />
        <Navbar />
      </div>
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer full={isHome} />
    </div>
  );
}
