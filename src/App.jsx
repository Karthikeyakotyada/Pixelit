import React, { Suspense, lazy, useState, useCallback } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SplashScreen from './components/SplashScreen';
import ScrollToTop from './components/ScrollToTop';
import { Loader2 } from 'lucide-react';

// Route-level Code Splitting via React.lazy
const Home = lazy(() => import('./pages/Home'));
const Register = lazy(() => import('./pages/Register'));
const Payment = lazy(() => import('./pages/Payment'));
const Success = lazy(() => import('./pages/Success'));
const VerifyStatus = lazy(() => import('./pages/VerifyStatus'));
const AdminDashboard = lazy(() => import('./admin/AdminDashboard'));
const NotFound = lazy(() => import('./pages/NotFound'));
import AdminRoute from './admin/AdminRoute';

// Clean minimalist loading fallback for suspense boundary
function RouteLoadingFallback() {
  return (
    <div
      className="min-h-[65vh] flex flex-col items-center justify-center px-4"
      role="status"
      aria-live="polite"
      aria-label="Loading page content"
    >
      <div className="flex items-center justify-center mb-3 text-indigo-400">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
      </div>
      <p className="text-xs font-medium tracking-wider uppercase text-zinc-400 font-mono">
        Loading...
      </p>
    </div>
  );
}

function AppLayout() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const isRegister = location.pathname.includes('/register');
  const showHeader = !isAdmin && !isRegister;

  return (
    <div className="flex flex-col min-h-screen bg-transparent text-zinc-100 selection:bg-indigo-500/30 selection:text-white relative overflow-x-hidden print:bg-white print:overflow-visible print:min-h-0">
      {/* Static Background Placeholder */}
      <div
        className="fixed inset-0 -z-50 print:hidden bg-cover bg-center"
        style={{ backgroundImage: "url('https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR5kIFQs9SNRQ7pwOdlz2bphQqbZ65KqChty11IyO-Dhw&s=10')" }}
      >
        <div className="absolute inset-0 bg-neutral-950/70 backdrop-blur-sm"></div>
      </div>

      {showHeader && <div className="print:hidden"><Navbar /></div>}
      <main className="flex-1 print:p-0 print:m-0">
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/register" element={<Register />} />
            <Route path="/register/:eventId" element={<Register />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/success" element={<Success />} />
            <Route path="/verify-status" element={<VerifyStatus />} />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      {!isAdmin && <div className="print:hidden"><Footer /></div>}
    </div>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  return (
    <>
      <AnimatePresence mode="wait">
        {showSplash && (
          <SplashScreen onComplete={handleSplashComplete} />
        )}
      </AnimatePresence>

      <BrowserRouter>
        <ScrollToTop />
        <AppLayout />
      </BrowserRouter>
    </>
  );
}
