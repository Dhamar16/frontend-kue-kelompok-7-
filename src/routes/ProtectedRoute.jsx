import { Outlet } from 'react-router-dom';

export default function ProtectedRoute() {
  // Nanti saat tahap fetching API, ganti dengan:
  // const token = localStorage.getItem('token');
  // return token ? <Outlet /> : <Navigate to="/admin/login" replace />;
  return <Outlet />;
}