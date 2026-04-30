import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { store } from './store/store';

import ProtectedRoute from './router/ProtectedRoute';
import PublicRoute from './router/PublicRoute';
import AdminProtectedRoute from './router/AdminProtectedRoute';

import LoginFlow from './pages/LoginFlow';
import Register from './pages/Register';
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import Dashboard from './components/Dashboard';
import Toast from './components/Toast';
import DashboardOverview from './pages/DashboardOverview';
import DashboardSubmissions from './pages/DashboardSubmissions';
import Applications from './components/dashboard/Applications';
import Availability from './components/dashboard/Availability';
import Profile from './components/dashboard/Profile';
import TemplateManager from './components/TemplateManager';
import CaseFlow from './components/dashboard/CaseFlow';
import { clearToast, clearRedirect } from './store/authSlice';

function AuthNavigationHandler() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const redirectTo = useSelector((s) => s.auth.redirectTo);
  const token = useSelector((s) => s.auth.token);
  const adminToken = useSelector((s) => s.auth.adminToken);

  useEffect(() => {
    if (!redirectTo) return;
    if (redirectTo === '/dashboard' && !token) return;
    if (redirectTo === '/admin/dashboard' && !adminToken) return;
    navigate(redirectTo, { replace: true });
    dispatch(clearRedirect());
  }, [redirectTo, token, adminToken, navigate, dispatch]);
  return null;
}

function GlobalToast() {
  const dispatch = useDispatch();
  const toast = useSelector((s) => s.auth.toast);
  if (!toast) return null;
  return <Toast message={toast.message} type={toast.type} onClose={() => dispatch(clearToast())} />;
}

function AppRoutes() {
  return (
    <>
      <AuthNavigationHandler />
      <GlobalToast />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route element={<PublicRoute />}>
          <Route path="/verify" element={<LoginFlow />} />  
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin/login" element={<AdminLogin />} />
        </Route>

        {/* <Route element={<ProtectedRoute />}> */}
          <Route path="/dashboard" element={<Dashboard />}>
            <Route index element={<Navigate to="overview" replace />} />
            <Route path="overview" element={<DashboardOverview />} />
            {/* <Route path="applications" element={<Applications />} /> */}
            <Route path="templates" element={<TemplateManager />} />
            <Route path="submissions" element={<DashboardSubmissions />} />
            <Route path="availability" element={<Availability />} />
            <Route path="caseflow" element={<CaseFlow />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        {/* </Route> */}

        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </Provider>
  );
}
