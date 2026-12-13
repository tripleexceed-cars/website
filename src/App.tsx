import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { FavoritesProvider } from './contexts/FavoritesContext';
import { SiteConfigProvider } from './contexts/SiteConfigContext';
import { CompareProvider } from './contexts/CompareContext';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import NetworkStatus from './components/common/NetworkStatus';
import RouteMeta from './components/common/RouteMeta';
import CompareBar from './components/common/CompareBar';

const Home = lazy(() => import('./pages/Home'));
const Marketplace = lazy(() => import('./pages/Marketplace'));
const VehicleDetail = lazy(() => import('./pages/VehicleDetail'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const AdminInventory = lazy(() => import('./pages/admin/Inventory'));
const Legal = lazy(() => import('./pages/Legal'));
const About = lazy(() => import('./pages/About'));
const HowItWorks = lazy(() => import('./pages/HowItWorks'));
const Services = lazy(() => import('./pages/Services'));
const FAQ = lazy(() => import('./pages/FAQ'));
const Contact = lazy(() => import('./pages/Contact'));
const Track = lazy(() => import('./pages/Track'));
const Compare = lazy(() => import('./pages/Compare'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppContent() {
  const location = useLocation();
  const isAuthPage = location.pathname.includes('/login') || location.pathname.includes('/signup') || location.pathname.includes('/forgot-password');
  const isDashboard = location.pathname.startsWith('/dashboard');
  const chromeless = isAuthPage || isDashboard;

  return (
    <div className="relative flex min-h-screen flex-col">
      <ScrollToTop />
      <RouteMeta />
      <NetworkStatus />
      {!chromeless && <Navbar />}
      <main className="flex-grow">
        <Suspense
          fallback={
            <div className="flex min-h-[60vh] items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand-primary border-t-transparent" />
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/services" element={<Services />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/track" element={<Track />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/vehicle/:id" element={<VehicleDetail />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/client/login" element={<Login />} />
            <Route path="/admin/login" element={<Login />} />
            <Route path="/client/signup" element={<Signup />} />
            <Route path="/admin/inventory" element={<AdminInventory />} />
            <Route path="/privacy" element={<Legal />} />
            <Route path="/terms" element={<Legal />} />
            <Route path="/cookies" element={<Legal />} />
          </Routes>
        </Suspense>
      </main>
      {!chromeless && <Footer />}
      {!chromeless && <CompareBar />}
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <SiteConfigProvider>
          <FavoritesProvider>
            <CompareProvider>
              <AppContent />
            </CompareProvider>
          </FavoritesProvider>
        </SiteConfigProvider>
      </AuthProvider>
    </Router>
  );
}
