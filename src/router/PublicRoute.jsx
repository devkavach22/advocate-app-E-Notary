import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';

// Redirect logged-in advocates away from public pages
// Admin-only users (adminToken but no token) are not affected
export default function PublicRoute() {
  const { token, adminToken } = useSelector((s) => s.auth);

  // If visiting /admin/login and already has adminToken → go to admin dashboard
  if (adminToken && window.location.pathname === '/admin/login') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  // If advocate is logged in → go to advocate dashboard
  return token ? <Navigate to="/dashboard" replace /> : <Outlet />;
}
