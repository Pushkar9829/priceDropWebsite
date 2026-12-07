import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { RequireAdmin } from './components/Guards';
import { Spinner } from './components/ui';
import ErrorBoundary from './components/ErrorBoundary';
import { Login, Register } from './pages/site/Auth';
import { SiteConfigProvider } from './context/SiteConfigContext';
import TravelShell from './components/travel/TravelShell';
import Explore from './pages/travel/Explore';
import { About, Contact, Cookies, Disclaimer, Privacy, Terms } from './pages/travel/Legal';
import './travel.css';

// Admin console is code-split so shoppers never download it
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const Scraper = lazy(() => import('./pages/admin/Scraper'));
const Listings = lazy(() => import('./pages/admin/Listings'));
const Health = lazy(() => import('./pages/admin/Health'));
const AdminProducts = lazy(() => import('./pages/admin/Catalog').then((m) => ({ default: m.Products })));
const AdminStores = lazy(() => import('./pages/admin/Catalog').then((m) => ({ default: m.Stores })));
const AdminHistory = lazy(() => import('./pages/admin/Records').then((m) => ({ default: m.PriceHistory })));
const AdminDeals = lazy(() => import('./pages/admin/Records').then((m) => ({ default: m.Deals })));
const AdminUsers = lazy(() => import('./pages/admin/Records').then((m) => ({ default: m.Users })));
const AdminNotifications = lazy(() => import('./pages/admin/Records').then((m) => ({ default: m.Notifications })));
const AffiliateSettings = lazy(() => import('./pages/admin/Affiliate').then((m) => ({ default: m.AffiliateSettings })));
const PartnerStores = lazy(() => import('./pages/admin/Affiliate').then((m) => ({ default: m.PartnerStores })));
const AffiliateOffers = lazy(() => import('./pages/admin/Affiliate').then((m) => ({ default: m.AffiliateOffers })));

/** The old price-comparison pages now land on the travel home. */
const OLD_PAGES = ['search', 'products/*', 'deals', 'brands/*', 'offers', 'stores', 'stores/*', 'travel', 'watchlist', 'alerts', 'notifications', 'account'];

function TravelNotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="text-sm font-semibold tv-primary">404</p>
      <h1 className="mt-2 text-3xl font-bold">This page took a different route.</h1>
      <p className="mt-3 text-sm tv-muted">The link may be old or mistyped.</p>
      <Link to="/" className="tv-btn tv-btn-primary mt-6">Explore offers</Link>
    </div>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    // Links to a section (#alert) scroll themselves once the page has rendered
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

/** Error boundary that resets when the route changes. */
function RoutedBoundary({ children }) {
  const { pathname } = useLocation();
  return <ErrorBoundary resetKey={pathname}>{children}</ErrorBoundary>;
}

const Loading = (
  <div className="grid min-h-[60vh] place-items-center">
    <Spinner className="size-7" />
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <SiteConfigProvider>
          <ScrollToTop />
          <RoutedBoundary>
          <Suspense fallback={Loading}>
            <Routes>
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />

              <Route element={<TravelShell />}>
                <Route index element={<Explore />} />
                <Route path="about" element={<About />} />
                <Route path="contact" element={<Contact />} />
                <Route path="privacy" element={<Privacy />} />
                <Route path="terms" element={<Terms />} />
                <Route path="cookies" element={<Cookies />} />
                <Route path="disclaimer" element={<Disclaimer />} />
                <Route path="affiliate-disclosure" element={<Navigate to="/disclaimer" replace />} />
                {OLD_PAGES.map((path) => (
                  <Route key={path} path={path} element={<Navigate to="/" replace />} />
                ))}
                <Route path="*" element={<TravelNotFound />} />
              </Route>

              <Route path="admin" element={<RequireAdmin />}>
                <Route element={<AdminLayout />}>
                  <Route index element={<Dashboard />} />
                  <Route path="scraper" element={<Scraper />} />
                  <Route path="listings" element={<Listings />} />
                  <Route path="health" element={<Health />} />
                  <Route path="products" element={<AdminProducts />} />
                  <Route path="stores" element={<AdminStores />} />
                  <Route path="price-history" element={<AdminHistory />} />
                  <Route path="deals" element={<AdminDeals />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="notifications" element={<AdminNotifications />} />
                  <Route path="affiliate" element={<AffiliateSettings />} />
                  <Route path="partner-stores" element={<PartnerStores />} />
                  <Route path="offers" element={<AffiliateOffers />} />
                </Route>
              </Route>
            </Routes>
          </Suspense>
          </RoutedBoundary>
          </SiteConfigProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
