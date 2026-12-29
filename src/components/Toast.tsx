import React, { useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { X, Check } from 'lucide-react';
import { ToastData } from '../types';
import { handleImageError } from '../utils/imageFallback';

interface ToastProps {
  toast: ToastData | null;
  onClose: () => void;
  onOpenCart: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onClose, onOpenCart }) => {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose();
    }, 4200);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-4 right-4 sm:left-auto sm:right-6 z-50 pointer-events-none flex justify-end"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto w-full sm:w-[370px] p-3.5 bg-[#FCFBF8] border border-[#1C1917]/15 rounded-xl shadow-[0_18px_40px_-14px_rgba(28,25,23,0.22)] flex items-center gap-3.5"
          >
            <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#EFECE5] shrink-0">
              <img
                src={toast.product.image}
                alt={toast.product.name}
                onError={handleImageError}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 min-w-0 font-sans">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#2C5E46]">
                <Check className="w-3.5 h-3.5" />
                <span>Added to Bag</span>
              </div>
              <h4 className="font-serif text-[16px] font-normal text-[#1C1917] truncate">
                {toast.product.name}
              </h4>
              <p className="text-[12px] text-[#5C564E] font-mono tabular-nums truncate">
                {toast.label} · ${toast.price.toFixed(2)}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onOpenCart}
                className="px-3.5 py-2 rounded-full bg-[#1C1917] text-[#FCFBF8] hover:bg-[#332E29] text-[12px] font-sans font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                View Bag
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-[#5C564E] hover:text-[#1C1917] rounded-full transition-colors cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
