import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import ProtectedRoute from './routes/ProtectedRoute';
import AdminLayout from './layouts/AdminLayouts';

// Landing Page
import HomePage from './pages/landing/HomePage';
import SimulasiQris from './pages/landing/SimulasiQris';
import PrivacyPolicy from './pages/landing/PrivacyPolicy';

// Authentication
import LoginPage from './auth/LoginPage';
import RegisterPage from './auth/Register';
import ForgotPasswordPage from './auth/ForgotPassword';

// Shared Profile & Settings Pages
import UserProfilePage from './components/common/UserPofile';
import UserSettingsPage from './components/common/UserSettings';

// Admin Pages
import DashboardPage from './pages/admin/DashboardPage';
import OrderPage from './pages/admin/OrderPage';
import ProductPage from './pages/admin/ProductPage';
import CategoryPage from './pages/admin/CategoryPage';
import CustomersPage from './pages/admin/CustomerPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page & Simulasi Pembayaran */}
        <Route path="/" element={<HomePage />} />
        <Route path="/simulasi-bayar/:invoice" element={<SimulasiQris />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />

        {/* Profile & Settings Pelanggan */}
        <Route path="/profile" element={<UserProfilePage isAdmin={false} />} />
        <Route path="/settings" element={<UserSettingsPage isAdmin={false} />} />

        {/* Authentication */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/admin/login" element={<LoginPage />} />

        {/* Redirect Admin */}
        <Route
          path="/admin"
          element={<Navigate to="/admin/dashboard" replace />}
        />

        {/* Protected Admin Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<DashboardPage />} />
            <Route path="/admin/orders" element={<OrderPage />} />
            <Route path="/admin/products" element={<ProductPage />} />
            <Route path="/admin/categories" element={<CategoryPage />} />
            <Route path="/admin/customer" element={<CustomersPage/>} />
            <Route
              path="/admin/profile"
              element={<UserProfilePage isAdmin={true} />}
            />
            <Route
              path="/admin/settings"
              element={<UserSettingsPage isAdmin={true} />}
            />
          </Route>
        </Route>

        {/* Halaman Tidak Ditemukan */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}