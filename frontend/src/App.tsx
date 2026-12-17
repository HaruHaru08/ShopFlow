import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import RequireRole from './components/RequireRole';
import StorefrontLayout from './components/StorefrontLayout';
import ShopLayout from './components/ShopLayout';
import AdminLayout from './components/AdminLayout';

import HomePage from './pages/storefront/HomePage';
import ProductListPage from './pages/storefront/ProductListPage';
import ProductDetailPage from './pages/storefront/ProductDetailPage';
import ShopPage from './pages/storefront/ShopPage';
import CartPage from './pages/storefront/CartPage';
import CheckoutPage from './pages/storefront/CheckoutPage';
import MyOrdersPage from './pages/storefront/MyOrdersPage';
import ProfilePage from './pages/storefront/ProfilePage';
import LoginPage from './pages/storefront/LoginPage';
import RegisterPage from './pages/storefront/RegisterPage';

import ShopDashboardPage from './pages/shop/ShopDashboardPage';
import RegisterShopPage from './pages/shop/RegisterShopPage';
import ShopProductsPage from './pages/shop/ShopProductsPage';
import ShopInventoryPage from './pages/shop/ShopInventoryPage';
import ShopOrdersPage from './pages/shop/ShopOrdersPage';
import ShopPromotionsPage from './pages/shop/ShopPromotionsPage';
import ShopReportsPage from './pages/shop/ShopReportsPage';
import ShopSettingsPage from './pages/shop/ShopSettingsPage';
import ShopChatPage from './pages/shop/ShopChatPage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminShopsPage from './pages/admin/AdminShopsPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminVouchersPage from './pages/admin/AdminVouchersPage';
import AdminReviewsPage from './pages/admin/AdminReviewsPage';
import AdminAuditPage from './pages/admin/AdminAuditPage';
import AdminCommissionPage from './pages/admin/AdminCommissionPage';
import AdminActivityLogPage from './pages/admin/AdminActivityLogPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Khu storefront cho khach (F62) */}
          <Route path="/" element={<StorefrontLayout />}>
            <Route index element={<HomePage />} />
            <Route path="products" element={<ProductListPage />} />
            <Route path="products/:id" element={<ProductDetailPage />} />
            <Route path="shops/:id" element={<ShopPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="orders" element={<MyOrdersPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Kenh chu shop (F63) - yeu cau vai tro SELLER/ADMIN */}
          <Route
            path="/shop"
            element={
              <RequireRole roles={["SELLER", "ADMIN"]}>
                <ShopLayout />
              </RequireRole>
            }
          >
            <Route index element={<ShopDashboardPage />} />
            <Route path="register" element={<RegisterShopPage />} />
            <Route path="products" element={<ShopProductsPage />} />
            <Route path="inventory" element={<ShopInventoryPage />} />
            <Route path="orders" element={<ShopOrdersPage />} />
            <Route path="promotions" element={<ShopPromotionsPage />} />
            <Route path="reports" element={<ShopReportsPage />} />
            <Route path="settings" element={<ShopSettingsPage />} />
            <Route path="chat" element={<ShopChatPage />} />
          </Route>

          {/* Khu Admin (F64) - chi ADMIN */}
          <Route
            path="/admin"
            element={
              <RequireRole roles={["ADMIN"]}>
                <AdminLayout />
              </RequireRole>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="shops" element={<AdminShopsPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="vouchers" element={<AdminVouchersPage />} />
            <Route path="reviews" element={<AdminReviewsPage />} />
            <Route path="audit" element={<AdminAuditPage />} />
            <Route path="commission" element={<AdminCommissionPage />} />
            <Route path="activity-log" element={<AdminActivityLogPage />} />
          </Route>

          {/* Trang dang nhap/dang ky nam ngoai StorefrontLayout de full-man hinh split-screen theo Figma */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
