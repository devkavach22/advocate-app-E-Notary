import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';

export default function AdminProtectedRoute() {
  const { adminToken } = useSelector((s) => s.auth);
  return adminToken ? <Outlet /> : <Navigate to="/admin/login" replace />;
}
