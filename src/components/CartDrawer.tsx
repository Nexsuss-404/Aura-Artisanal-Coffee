import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { X, Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { handleImageError } from '../utils/imageFallback';
import { formatRecipeSummary } from '../utils/pricingUtils';
import { KineticCounter } from './KineticTypography';

interface CartDrawerProps {
  onProceedToCheckout: () => void;
  onExploreMenu: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  onProceedToCheckout,
  onExploreMenu,
}) => {
  const {
    items,
    itemCount,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    discount,
    tax,
    bagEstimatedTotal,
    promoCode,
    applyPromoCode,
    removePromoCode,
    isCartOpen,
    setIsCartOpen,
    clearLastAddedToast,
  } = useCart();

  const [inputCode, setInputCode] = useState('');
  const [promoMessage, setPromoMessage] = useState<{ success: boolean; text: string } | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isCartOpen) return;
    clearLastAddedToast();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isCartOpen, setIsCartOpen, clearLastAddedToast]);

  const handleApplyCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    const result = applyPromoCode(inputCode.trim());
    setPromoMessage({ success: result.success, text: result.message });
    if (result.success) setInputCode('');
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label="Shopping Bag">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setIsCartOpen(false)}
            className="absolute inset-0 bg-[#1C1917]/55 backdrop-blur-xs"
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
            <motion.div
              initial={shouldReduceMotion ? false : { x: '100%' }}
              animate={{ x: 0 }}
              exit={shouldReduceMotion ? undefined : { x: '100%' }}
              transition={{ type: 'spring', damping: 32, stiffness: 340 }}
              className="w-screen max-w-md bg-[#FCFBF8] border-l border-[#1C1917]/12 shadow-[0_0_60px_rgba(28,25,23,0.28)] flex flex-col justify-between h-full"
            >
              {/* Header */}
              <div className="px-6 py-5 border-b border-[#1C1917]/10 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] font-sans font-medium text-[#8C6D46]">
                    Order Summary
                  </div>
                  <h2 className="font-serif text-[1.75rem] font-light text-[#1C1917] leading-tight">
                    Your Bag
                  </h2>
                  <p className="font-sans text-[12px] text-[#5C564E] mt-0.5">
                    {itemCount} {itemCount === 1 ? 'item' : 'items'} selected
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {items.length > 0 && (
                    <button
                      type="button"
                      onClick={clearCart}
                      className="text-[12px] font-sans text-[#5C564E] hover:text-red-700 px-2 py-1 transition-colors cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(false)}
                    className="w-9 h-9 rounded-full border border-[#1C1917]/12 text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FCFBF8] transition-colors flex items-center justify-center cursor-pointer"
                    aria-label="Close bag"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                {/* Complimentary Courier Progress Hairline */}
                {items.length > 0 && (
                  <div className="pb-4 border-b border-[#1C1917]/8 space-y-2">
                    <div className="flex items-baseline justify-between gap-2 text-[12px] font-sans">
                      <span className="text-[#1C1917]">
                        {subtotal >= 35 ? (
                          <span className="text-[#2C5E46] font-medium">
                            Complimentary local courier unlocked
                          </span>
                        ) : (
                          <>
                            Add{' '}
                            <span className="font-mono font-medium">
                              ${(35 - subtotal).toFixed(2)}
                            </span>{' '}
                            for complimentary courier
                          </>
                        )}
                      </span>
                      <span className="font-mono tabular-nums text-[11px] text-[#5C564E] shrink-0">
                        ${subtotal.toFixed(2)} / $35
                      </span>
                    </div>
                    <div className="w-full h-[3px] bg-[#1C1917]/10 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-[#8C6D46]"
                        initial={false}
                        animate={{ width: `${Math.min(100, (subtotal / 35) * 100)}%` }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                  </div>
                )}

                {items.length === 0 ? (
                  <div className="py-20 text-center space-y-4">
                    <h3 className="font-serif text-2xl font-light text-[#1C1917]">
                      Your bag is empty
                    </h3>
                    <p className="font-sans text-[13px] text-[#5C564E] max-w-xs mx-auto leading-relaxed">
                      Explore single-origin pour-overs, signature espresso infusions, whole beans, and morning bakery pairings.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCartOpen(false);
                        onExploreMenu();
                      }}
                      className="px-6 py-2.5 min-h-[42px] rounded-full bg-[#1C1917] text-[#FCFBF8] hover:bg-[#332E29] text-[12px] font-sans font-medium transition-colors cursor-pointer"
                    >
                      Explore the Menu
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-[#1C1917]/10">
                    <AnimatePresence initial={false}>
                      {items.map((item) => (
                        <motion.div
                          key={item.cartItemId}
                          layout={!shouldReduceMotion}
                          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                          transition={{ duration: 0.2 }}
                          className="py-4 first:pt-0 space-y-3"
                        >
                          <div className="flex items-start gap-3.5">
                            <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#EFECE5] shrink-0">
                              <img
                                src={item.product.image}
                                alt={item.product.name}
                                onError={handleImageError}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-baseline justify-between gap-2">
                                <h4 className="font-serif text-[17px] font-normal text-[#1C1917] truncate">
                                  {item.product.name}
                                </h4>
                                <span className="font-mono tabular-nums text-[13px] font-medium text-[#1C1917] shrink-0">
                                  <KineticCounter value={item.totalPrice} prefix="$" decimals={2} />
                                </span>
                              </div>

                              <div className="font-sans text-[12px] text-[#5C564E] mt-1 leading-snug">
                                {formatRecipeSummary(item.recipe)}
                              </div>
                              {item.recipe?.notes && (
                                <p className="font-serif italic text-[12px] text-[#8C6D46] mt-1">
                                  Note: &ldquo;{item.recipe.notes}&rdquo;
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <span className="font-mono tabular-nums text-[11px] text-[#5C564E]">
                              ${item.unitPrice.toFixed(2)} each
                            </span>

                            <div className="flex items-center gap-2">
                              <div className="flex items-center border border-[#1C1917]/15 bg-[#F6F4EF] rounded-full p-0.5">
                                <button
                                  type="button"
                                  aria-label={`Decrease quantity of ${item.product.name}`}
                                  onClick={() =>
                                    updateQuantity(item.cartItemId, item.quantity - 1)
                                  }
                                  className="w-7 h-7 rounded-full flex items-center justify-center text-[#1C1917] hover:bg-[#1C1917]/10 transition-colors cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-6 text-center font-mono tabular-nums text-[12px] font-medium text-[#1C1917]">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Increase quantity of ${item.product.name}`}
                                  onClick={() =>
                                    updateQuantity(item.cartItemId, item.quantity + 1)
                                  }
                                  className="w-7 h-7 rounded-full flex items-center justify-center text-[#1C1917] hover:bg-[#1C1917]/10 transition-colors cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => removeItem(item.cartItemId)}
                                className="p-1.5 text-[#5C564E] hover:text-red-700 transition-colors cursor-pointer"
                                aria-label={`Remove ${item.product.name}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>

                    {/* Promo Code Section */}
                    <div className="pt-5 space-y-2.5">
                      <form onSubmit={handleApplyCode} className="flex gap-2">
                        <input
                          type="text"
                          aria-label="Promo code"
                          placeholder="Promo code (FIRSTROAST / BARISTA5)"
                          value={inputCode}
                          onChange={(e) => setInputCode(e.target.value)}
                          className="flex-1 px-4 py-2.5 min-h-[40px] text-[12px] rounded-full bg-[#F6F4EF] border border-[#1C1917]/15 font-sans uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal placeholder:text-[#5C564E]/60 focus:outline-none focus:border-[#8C6D46]"
                        />
                        <button
                          type="submit"
                          className="px-5 py-2.5 min-h-[40px] rounded-full border border-[#1C1917] text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FCFBF8] text-[12px] font-sans font-medium transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Apply
                        </button>
                      </form>

                      {promoMessage && (
                        <p
                          className={`text-[12px] font-sans ${
                            promoMessage.success ? 'text-[#2C5E46] font-medium' : 'text-red-700'
                          }`}
                        >
                          {promoMessage.text}
                        </p>
                      )}

                      {promoCode && (
                        <div className="flex items-center justify-between text-[12px] text-[#8C6D46] pt-1 font-sans">
                          <span className="font-medium">Applied code: {promoCode}</span>
                          <button
                            type="button"
                            onClick={() => {
                              removePromoCode();
                              setPromoMessage(null);
                            }}
                            className="text-[12px] underline hover:text-[#1C1917] cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Financial Footer */}
              {items.length > 0 && (
                <div className="px-6 py-5 border-t border-[#1C1917]/10 bg-[#F6F4EF] space-y-4">
                  <div className="space-y-1.5 text-[13px] font-sans text-[#5C564E]">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-mono tabular-nums text-[#1C1917]">
                        <KineticCounter value={subtotal} prefix="$" decimals={2} />
                      </span>
                    </div>

                    {discount > 0 && (
                      <div className="flex justify-between text-[#2C5E46] font-medium">
                        <span>Discount</span>
                        <span className="font-mono tabular-nums">
                          -<KineticCounter value={discount} prefix="$" decimals={2} />
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between">
                      <span>Estimated Tax (8.75%)</span>
                      <span className="font-mono tabular-nums text-[#1C1917]">
                        <KineticCounter value={tax} prefix="$" decimals={2} />
                      </span>
                    </div>

                    <div className="flex justify-between items-baseline text-[#1C1917] pt-3 mt-1 border-t border-[#1C1917]/10">
                      <div>
                        <span className="font-serif text-xl font-normal block">Estimated Total</span>
                        <span className="text-[11px] font-sans text-[#5C564E]">
                          Gratuity & courier selected at checkout
                        </span>
                      </div>
                      <span className="font-mono tabular-nums text-lg font-medium">
                        <KineticCounter value={bagEstimatedTotal} prefix="$" decimals={2} />
                      </span>
                    </div>
                  </div>

                  <button
                    id="cart-proceed-checkout-btn"
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      onProceedToCheckout();
                    }}
                    className="group w-full py-3.5 min-h-[46px] rounded-full bg-[#1C1917] text-[#FCFBF8] hover:bg-[#332E29] text-[13px] font-sans font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-4 h-4 text-[#D8C3A5] transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
