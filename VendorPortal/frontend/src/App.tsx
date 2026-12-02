import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/layout/Layout';
import { AuthPage } from './pages/auth/AuthPage';
import { Dashboard } from './pages/Dashboard';
import { VendorList } from './pages/vendors/VendorList';
import { VendorDetail } from './pages/vendors/VendorDetail';
import { RFQList } from './pages/rfq/RFQList';
import { RFQDetail } from './pages/rfq/RFQDetail';
import { RFQForm } from './pages/rfq/RFQForm';
import { QuoteList } from './pages/quotes/QuoteList';
import { QuoteComparison } from './pages/quotes/QuoteComparison';
import { UserManagement } from './pages/admin/UserManagement';
import { VendorDashboard } from './pages/vendor/VendorDashboard';
import { VendorRFQBrowser } from './pages/vendor/VendorRFQBrowser';
import { VendorMyQuotes } from './pages/vendor/VendorMyQuotes';
import { VendorProducts } from './pages/vendor/VendorProducts';
import { ProductCatalog } from './pages/products/ProductCatalog';
import type { UserRole } from './types';

// ─── Protected Route ───────────────────────────────────────────────────────────
interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    // Redirect to their home page
    if (user.role === 'Admin') return <Navigate to="/admin/users" replace />;
    if (user.role === 'Vendor') return <Navigate to="/vendor/dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

// ─── Root redirect based on role ──────────────────────────────────────────────
const RootRedirect: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role === 'Admin') return <Navigate to="/admin/users" replace />;
  if (user?.role === 'Vendor') return <Navigate to="/vendor/dashboard" replace />;
  return <Navigate to="/dashboard" replace />;
};

// ─── App Routes ───────────────────────────────────────────────────────────────
const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<AuthPage />} />
      <Route path="/register" element={<AuthPage />} />

      {/* Root redirect */}
      <Route path="/" element={<RootRedirect />} />

      {/* Shared layout (Sidebar + Header) */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        {/* ── Admin routes ── */}
        <Route
          path="admin/users"
          element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <UserManagement />
            </ProtectedRoute>
          }
        />

        {/* ── Company routes ── */}
        <Route
          path="dashboard"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Company']}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="vendors"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Company']}>
              <VendorList />
            </ProtectedRoute>
          }
        />
        <Route
          path="vendors/new"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Company']}>
              <VendorList />
            </ProtectedRoute>
          }
        />
        <Route
          path="vendors/:id"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Company']}>
              <VendorDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="products"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Company']}>
              <ProductCatalog />
            </ProtectedRoute>
          }
        />
        <Route
          path="rfq"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Company']}>
              <RFQList />
            </ProtectedRoute>
          }
        />
        <Route
          path="rfq/new"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Company']}>
              <RFQForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="rfq/:id"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Company']}>
              <RFQDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="rfq/:id/edit"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Company']}>
              <RFQForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="rfq/:rfqId/compare"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Company']}>
              <QuoteComparison />
            </ProtectedRoute>
          }
        />
        <Route
          path="quotes"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Company']}>
              <QuoteList />
            </ProtectedRoute>
          }
        />

        {/* ── Vendor routes ── */}
        <Route
          path="vendor/dashboard"
          element={
            <ProtectedRoute allowedRoles={['Vendor']}>
              <VendorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="vendor/products"
          element={
            <ProtectedRoute allowedRoles={['Vendor']}>
              <VendorProducts />
            </ProtectedRoute>
          }
        />
        <Route
          path="vendor/rfqs"
          element={
            <ProtectedRoute allowedRoles={['Vendor']}>
              <VendorRFQBrowser />
            </ProtectedRoute>
          }
        />
        <Route
          path="vendor/rfqs/:id"
          element={
            <ProtectedRoute allowedRoles={['Vendor']}>
              <VendorRFQBrowser />
            </ProtectedRoute>
          }
        />
        <Route
          path="vendor/my-quotes"
          element={
            <ProtectedRoute allowedRoles={['Vendor']}>
              <VendorMyQuotes />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
