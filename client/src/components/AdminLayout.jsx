import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AdminSidebar from './AdminSidebar.jsx';

// Layout of the admin pages: dark sidebar on the left, page on the right
export default function AdminLayout() {
  const { pathname } = useLocation();

  // When moving to another admin page, start at the top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen bg-page-admin">
      <AdminSidebar />
      <main className="flex min-w-0 flex-1 flex-col gap-6 px-10 pb-12 pt-8">
        <Outlet />
      </main>
    </div>
  );
}
