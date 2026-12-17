import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import PageSpinner from './PageSpinner.jsx';

// Wrap routes that need a signed-in user (e.g. checkout).
// Not signed in → go to /login, remembering this page so login can send
// the user back here afterwards.
export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageSpinner />; // still checking the saved token

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return <Outlet />;
}
