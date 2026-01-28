import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { LandingView } from './views/LandingView';
import { BrowsePage } from './pages/customer/BrowsePage';
import { CartPage } from './pages/customer/CartPage';
import { CheckoutPage } from './pages/customer/CheckoutPage';
import { ProfilePage as CustomerProfilePage } from './pages/customer/ProfilePage';
import { LocationSelectionPage } from './pages/customer/LocationSelectionPage';
import { CustomerOrdersPage } from './pages/customer/OrdersPage';
import { FavoritesPage } from './pages/customer/FavoritesPage';
import { DashboardPage } from './pages/store/DashboardPage';
import { AddListingPage } from './pages/store/AddListingPage';
import { ListingsPage } from './pages/store/ListingsPage';
import { OrdersPage } from './pages/store/OrdersPage';
import { StoreProfilePage } from './pages/store/ProfilePage';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Toaster position="top-right" />
        <BrowserRouter>
          <Routes>
            {/* Landing Page */}
            <Route
              path="/"
              element={
                <LandingView />
              }
            />

            {/* Customer Routes - Protected */}
            <Route
              path="/customer"
              element={
                <ProtectedRoute requiredUserType="customer">
                  <BrowsePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/location"
              element={
                <ProtectedRoute requiredUserType="customer">
                  <LocationSelectionPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/cart"
              element={
                <ProtectedRoute requiredUserType="customer">
                  <CartPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/checkout"
              element={
                <ProtectedRoute requiredUserType="customer">
                  <CheckoutPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/favorites"
              element={
                <ProtectedRoute requiredUserType="customer">
                  <FavoritesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/orders"
              element={
                <ProtectedRoute requiredUserType="customer">
                  <CustomerOrdersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/profile"
              element={
                <ProtectedRoute requiredUserType="customer">
                  <CustomerProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Store Routes - Protected */}
            <Route
              path="/store"
              element={
                <ProtectedRoute requiredUserType="store">
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/store/listings/new"
              element={
                <ProtectedRoute requiredUserType="store">
                  <AddListingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/store/listings/:id/edit"
              element={
                <ProtectedRoute requiredUserType="store">
                  <AddListingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/store/listings"
              element={
                <ProtectedRoute requiredUserType="store">
                  <ListingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/store/orders"
              element={
                <ProtectedRoute requiredUserType="store">
                  <OrdersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/store/profile"
              element={
                <ProtectedRoute requiredUserType="store">
                  <StoreProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Default redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
