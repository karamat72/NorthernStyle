/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CartDrawer } from './components/common/CartDrawer';
import { Footer } from './components/common/Footer';
import { Header } from './components/common/Header';
import { QuickViewModal } from './components/common/QuickViewModal';
import { ToastHost } from './components/common/ToastHost';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider, useStore } from './context/StoreContext';
import { AccountPage } from './pages/AccountPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AuthPage } from './pages/AuthPage';
import { CartPage } from './pages/CartPage';
import { CatalogPage } from './pages/CatalogPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage } from './pages/HomePage';
import { AboutPage, ContactPage, FaqPage, PolicyPage } from './pages/InfoPages';
import { MyOrdersPage, OrderConfirmationPage, OrderTrackingPage } from './pages/OrderPages';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { WishlistPage } from './pages/WishlistPage';

function AppRouter() {
  const { route } = useStore();

  const [rawPath, rawQuery = ''] = route.split('?');
  const path = rawPath.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(rawQuery);

  let page = <HomePage />;

  if (path === '/') {
    page = <HomePage />;
  } else if (path === '/shop') {
    page = (
      <CatalogPage
        initialSearch={params.get('search') || ''}
        initialSection={params.get('section') || ''}
      />
    );
  } else if (path.startsWith('/category/')) {
    const slug = path.replace('/category/', '').trim();
    page = <CatalogPage categorySlug={slug} />;
  } else if (path.startsWith('/product/')) {
    const slug = path.replace('/product/', '').trim();
    page = <ProductDetailPage slug={slug} />;
  } else if (path === '/cart') {
    page = <CartPage />;
  } else if (path === '/wishlist') {
    page = <WishlistPage />;
  } else if (path === '/checkout') {
    page = <CheckoutPage />;
  } else if (path === '/order-confirmation') {
    page = <OrderConfirmationPage />;
  } else if (path === '/track-order') {
    page = <OrderTrackingPage initialNumber={params.get('number') || ''} />;
  } else if (path === '/orders') {
    page = <MyOrdersPage />;
  } else if (path === '/login') {
    page = <AuthPage mode="login" />;
  } else if (path === '/register') {
    page = <AuthPage mode="register" />;
  } else if (path === '/account') {
    page = <AccountPage />;
  } else if (path === '/admin') {
    page = <AdminDashboardPage />;
  } else if (path === '/about') {
    page = <AboutPage />;
  } else if (path === '/contact') {
    page = <ContactPage />;
  } else if (path === '/faqs') {
    page = <FaqPage />;
  } else if (path === '/privacy') {
    page = <PolicyPage kind="privacy" />;
  } else if (path === '/terms') {
    page = <PolicyPage kind="terms" />;
  } else if (path === '/returns') {
    page = <PolicyPage kind="returns" />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] text-[#111114]">
      <Header />
      <main className="flex-1">{page}</main>
      <Footer />
      <CartDrawer />
      <QuickViewModal />
      <ToastHost />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <AppRouter />
      </StoreProvider>
    </AuthProvider>
  );
}
