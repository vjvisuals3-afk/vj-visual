import { Navigate, Outlet } from 'react-router-dom';

export default function ProtectedRoute() {
  const token = localStorage.getItem('vj_admin_token');
  return token ? <Outlet /> : <Navigate to="/admin/login" replace />;
}