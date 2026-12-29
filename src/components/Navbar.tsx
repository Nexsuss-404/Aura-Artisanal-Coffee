import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useSpring, useReducedMotion } from 'motion/react';
import { ShoppingBag, Menu as MenuIcon, X } from 'lucide-react';
import { PageType } from '../types';
import { useCart } from '../context/CartContext';

interface NavbarProps {
  currentPage: PageType;
  onNavigate: (page: PageType) => void;
}

const NAV_LINKS: { id: PageType; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'menu', label: 'Menu' },
  { id: 'checkout', label: 'Checkout' },
];

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  const { itemCount, setIsCartOpen } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileMenuOpen]);

  const handleNav = (page: PageType) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F6F4EF]/92 backdrop-blur-md border-b border-[#1C1917]/10">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 h-16 sm:h-[72px] flex items-center justify-between gap-8">
        <button
          id="nav-brand-logo"
          type="button"
          onClick={() => handleNav('home')}
          className="font-serif text-[1.85rem] sm:text-[2.1rem] tracking-[0.14em] uppercase font-normal text-[#1C1917] leading-none whitespace-nowrap shrink-0 cursor-pointer hover:text-[#8C6D46] transition-colors duration-200"
        >
          Aura
        </button>

        <nav className="hidden md:flex items-center gap-8" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                id={`nav-link-${item.id}`}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNav(item.id)}
                className={`relative py-2 text-[13px] font-sans tracking-[0.02em] whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
                  isActive
                    ? 'text-[#1C1917] font-semibold'
                    : 'text-[#5C564E] hover:text-[#1C1917] font-medium'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="activeNavHairline"
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#8C6D46]"
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <motion.button
            id="nav-cart-btn"
            type="button"
            whileHover={shouldReduceMotion ? undefined : { y: -1 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            onClick={() => setIsCartOpen(true)}
            className="px-4 py-2 min-h-[40px] rounded-full bg-[#1C1917] text-[#FCFBF8] hover:bg-[#332E29] transition-colors duration-200 text-[12px] font-sans font-medium tracking-[0.02em] flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={itemCount > 0 ? `Open Bag (${itemCount} items)` : 'Open Bag'}
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#D8C3A5]" />
            <span>Bag</span>
            {itemCount > 0 && (
              <motion.span
                key={itemCount}
                initial={shouldReduceMotion ? false : { scale: 0.8, opacity: 0.6 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.18 }}
                className="font-mono tabular-nums text-[11px] text-[#E6D5BC] pl-1.5 border-l border-[#FCFBF8]/20"
              >
                {itemCount}
              </motion.span>
            )}
          </motion.button>

          <button
            id="nav-mobile-toggle"
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden w-11 h-11 -mr-2 flex items-center justify-center text-[#1C1917] hover:text-[#8C6D46] transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {!shouldReduceMotion && (
        <motion.div
          style={{ scaleX }}
          className="h-[1.5px] bg-[#8C6D46]/70 origin-left pointer-events-none"
        />
      )}

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-t border-[#1C1917]/10 bg-[#FCFBF8] px-5 py-4"
          >
            <div className="flex flex-col divide-y divide-[#1C1917]/8">
              {NAV_LINKS.map((item) => {
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    id={`mobile-nav-${item.id}`}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`text-left text-sm font-sans py-3.5 min-h-[44px] flex items-center justify-between transition-colors cursor-pointer ${
                      isActive
                        ? 'text-[#1C1917] font-semibold'
                        : 'text-[#5C564E] hover:text-[#1C1917]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="font-mono text-[11px] text-[#8C6D46]">Current</span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
