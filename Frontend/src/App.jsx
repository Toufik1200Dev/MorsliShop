import { BrowserRouter, Route, Routes } from "react-router-dom";
import { useEffect, lazy, Suspense } from "react";

import Header1 from "./components/header/Header1";
import ScrollToTop from "./scroll/ScrollToTop";
import { LanguageProvider, useLanguage } from "./LanguageContext";
import { AdminAuthProvider } from "./context/AdminAuthContext";

// Lazy load components for code splitting with error handling
const lazyLoadWithRetry = (importFn, retries = 3) => {
  return lazy(async () => {
    for (let i = 0; i < retries; i++) {
      try {
        return await importFn();
      } catch (error) {
        const isNetworkError = error.message && (
          error.message.includes('Failed to fetch') || 
          error.message.includes('ERR_ABORTED') ||
          error.message.includes('404')
        );
        
        console.error(`Failed to load module (attempt ${i + 1}/${retries}):`, error);
        
        // If it's a network/404 error (stale build), force hard reload
        if (isNetworkError && i === retries - 1) {
          const urlParams = new URLSearchParams(window.location.search);
          const hasReloaded = urlParams.has('reload') || sessionStorage.getItem('moduleReloadAttempted');
          
          if (!hasReloaded) {
            console.warn('Module load failed (likely stale build). Forcing hard reload...');
            sessionStorage.setItem('moduleReloadAttempted', 'true');
            // Force hard reload to get fresh index.html
            window.location.reload(true);
            // Wait a bit before throwing to allow reload
            await new Promise(resolve => setTimeout(resolve, 500));
          } else {
            // Already tried reloading, clear flag and show error
            sessionStorage.removeItem('moduleReloadAttempted');
            throw new Error(`Module not found. Please clear browser cache (Ctrl+Shift+Delete) and reload the page.`);
          }
        }
        
        if (i === retries - 1 && !isNetworkError) {
          // Last attempt failed for non-network error
          throw new Error(`Failed to load module after ${retries} attempts: ${error.message}`);
        }
        
        // Wait before retrying (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, i)));
      }
    }
  });
};

const SportHome = lazyLoadWithRetry(() => import("./components/SportHome"));
const Contact = lazyLoadWithRetry(() => import("./components/Contact"));
const ClientReviews = lazyLoadWithRetry(() => import("./components/ClientReviews"));
const ProductDetailsPage = lazyLoadWithRetry(() => import("./components/main/ProductDetailsPage"));
const AdminLayout = lazyLoadWithRetry(() => import("./components/admin/AdminLayout"));
const AdminLogin = lazyLoadWithRetry(() => import("./components/admin/AdminLogin"));
const ProductsManagement = lazyLoadWithRetry(() => import("./components/admin/ProductsManagement"));
const OrdersManagement = lazyLoadWithRetry(() => import("./components/admin/OrdersManagement"));
const AnalysesManagement = lazyLoadWithRetry(() => import("./components/admin/AnalysesManagement"));
const Footer = lazyLoadWithRetry(() => import("./components/footer/Footer"));

// Loading component with Tailwind CSS
const LoadingFallback = () => (
  <div className="flex justify-center items-center min-h-[50vh] bg-gradient-to-br from-black via-gray-900 to-black">
    <div className="text-center">
      <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
    </div>
  </div>
);

function App() {
  const { currentLanguage } = useLanguage();
  const direction = currentLanguage === 'ar' ? 'rtl' : 'ltr';

  // Set body class for Arabic font and direction
  useEffect(() => {
    if (currentLanguage === 'ar') {
      document.body.classList.add('arabic-font');
      document.documentElement.setAttribute('dir', 'rtl');
      document.documentElement.setAttribute('lang', 'ar');
    } else {
      document.body.classList.remove('arabic-font');
      document.documentElement.setAttribute('dir', 'ltr');
      document.documentElement.setAttribute('lang', currentLanguage);
    }
  }, [currentLanguage]);

  // Order cleanup is now handled by backend automatically

  return (
    <AdminAuthProvider>
      <div 
        className="min-h-screen bg-white"
        dir={direction}
        lang={currentLanguage}
        style={{ fontFamily: currentLanguage === 'ar' ? 'Cairo, Arial, sans-serif' : 'inherit' }}
      >
        <BrowserRouter>
          <ScrollToTop />
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              {/* Admin Routes */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route path="products" element={<ProductsManagement />} />
                <Route path="orders" element={<OrdersManagement />} />
                <Route path="analyses" element={<AnalysesManagement />} />
                <Route index element={<ProductsManagement />} />
              </Route>

              {/* Public Routes */}
              <Route
                path="/*"
                element={
                  <div className="min-h-screen bg-white">
                    <Header1 />
                    <Suspense fallback={<LoadingFallback />}>
                      <Routes>
                        <Route path="/" element={<SportHome />} />
                        <Route path="/contact" element={<Contact />} />
                        <Route path="/avis-client" element={<ClientReviews />} />
                        <Route path="/product/:productId" element={<ProductDetailsPage />} />
                      </Routes>
                    </Suspense>
                    <Suspense fallback={null}>
                      <Footer />
                    </Suspense>
                  </div>
                }
              />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </div>
    </AdminAuthProvider>
  );
}

export default App;
