import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { WifiOff, Wifi, RefreshCw } from 'lucide-react';
import { PageType, Product } from './types';
import { CartProvider, useCart } from './context/CartContext';
import { Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { MenuPage } from './components/MenuPage';
import { CheckoutPage } from './components/CheckoutPage';
import { CartDrawer } from './components/CartDrawer';
import { CoffeeModal } from './components/CoffeeModal';
import { Toast } from './components/Toast';
import { Footer } from './components/Footer';

const checkConnectivity = async (): Promise<boolean> => {
  if (typeof window === 'undefined') return true;
  if (!window.navigator.onLine) return false;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`/favicon.ico?_t=${Date.now()}`, {
      method: 'HEAD',
      signal: controller.signal,
      cache: 'no-store',
    });
    clearTimeout(timeoutId);
    return res.ok || res.status < 500;
  } catch {
    return window.navigator.onLine;
  }
};

const AppContent: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<PageType>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { lastAddedToast, clearLastAddedToast, setIsCartOpen } = useCart();
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [showRestored, setShowRestored] = useState<boolean>(false);
  const [isReconnecting, setIsReconnecting] = useState<boolean>(false);

  const restoreTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowRestored(true);
      if (restoreTimerRef.current) clearTimeout(restoreTimerRef.current);
      restoreTimerRef.current = setTimeout(() => setShowRestored(false), 3500);
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    if (typeof window !== 'undefined') {
      setIsOnline(window.navigator.onLine);
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (restoreTimerRef.current) clearTimeout(restoreTimerRef.current);
    };
  }, []);

  const handleManualReconnect = async () => {
    setIsReconnecting(true);
    try {
      const active = await checkConnectivity();
      setIsOnline(active);
      if (active) {
        setShowRestored(true);
        if (restoreTimerRef.current) clearTimeout(restoreTimerRef.current);
        restoreTimerRef.current = setTimeout(() => setShowRestored(false), 3000);
      }
    } finally {
      setIsReconnecting(false);
    }
  };

  const handleNavigate = (page: PageType) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4EF] text-[#1C1917] font-sans selection:bg-[#8C6D46] selection:text-[#FCFBF8] overflow-x-hidden">
      <AnimatePresence>
        {!isOnline && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="bg-[#1C1917] text-[#FCFBF8] border-b border-[#8C6D46]/30 text-xs px-5 py-2.5 z-50"
          >
            <div className="max-w-[1440px] mx-auto w-full flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <WifiOff className="w-3.5 h-3.5 text-[#D8C3A5] shrink-0" />
                <span className="text-[12px]">
                  <strong className="font-semibold">Offline mode:</strong> Menu browsing and saved bag items remain available.
                </span>
              </div>
              <button
                type="button"
                onClick={handleManualReconnect}
                disabled={isReconnecting}
                className="px-3 py-1 rounded-full border border-[#FCFBF8]/25 text-[11px] font-medium text-[#FCFBF8] hover:bg-[#FCFBF8]/10 transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <RefreshCw className={`w-3 h-3 ${isReconnecting ? 'animate-spin' : ''}`} />
                <span>{isReconnecting ? 'Checking...' : 'Reconnect'}</span>
              </button>
            </div>
          </motion.div>
        )}

        {showRestored && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="bg-[#2C5E46] text-[#FCFBF8] text-xs px-5 py-2 z-50 flex items-center justify-center gap-2 text-center"
          >
            <Wifi className="w-3.5 h-3.5" />
            <span className="text-[12px] font-medium">
              Connection restored — Roastery catalog synchronized.
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <Navbar currentPage={currentPage} onNavigate={handleNavigate} />

      <main className="flex-1 w-full overflow-x-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            {currentPage === 'home' && (
              <HomePage onNavigate={handleNavigate} onSelectProduct={setSelectedProduct} />
            )}
            {currentPage === 'menu' && <MenuPage onSelectProduct={setSelectedProduct} />}
            {currentPage === 'checkout' && <CheckoutPage onNavigate={handleNavigate} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <CoffeeModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />

      <CartDrawer
        onProceedToCheckout={() => handleNavigate('checkout')}
        onExploreMenu={() => handleNavigate('menu')}
      />

      <Toast
        toast={lastAddedToast}
        onClose={clearLastAddedToast}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <Footer onNavigate={handleNavigate} />
    </div>
  );
};

export default function App() {
  return (
    <CartProvider>
      <AppContent />
    </CartProvider>
  );
}
