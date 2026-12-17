import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import PageSpinner from './PageSpinner.jsx';

// Wrap routes that only admins may see (the admin panel).
//   not signed in        → /login (and back here after signing in)
//   signed in, customer  → home page
// The server checks the role again on every admin API call (admin middleware),
// so this guard only decides what the browser shows.
export default function AdminRoute() {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageSpinner />; // still checking the saved token

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (!isAdmin) return <Navigate to="/" replace />;

  return <Outlet />;
}
