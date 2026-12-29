import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { X, Plus, Check, Star } from 'lucide-react';
import { Product, RoastLevel } from '../types';
import { useCart } from '../context/CartContext';
import { getEffectiveUnitPrice, getHouseRecipe } from '../utils/pricingUtils';
import { handleImageError } from '../utils/imageFallback';

interface CoffeeModalProps {
  product: Product | null;
  onClose: () => void;
}

const ROAST_LEVELS: RoastLevel[] = ['Light', 'Medium-Light', 'Medium', 'Medium-Dark', 'Dark'];

const CATEGORY_LABELS: Record<Product['category'], string> = {
  signatures: 'Signature Infusion',
  espresso: 'Espresso Bar',
  pourover: 'Single-Origin Pour-Over',
  coldbrew: 'Cold Extraction & Draft',
  beans: 'Roastery Whole Bean',
  pastries: 'Morning Bakery',
};

const CRAFT_NOTES: Record<Product['category'], { heading: string; copy: string }> = {
  signatures: {
    heading: 'On the Bar',
    copy: 'Pulled as a double ristretto at 93°C and folded with house-made botanical infusions to preserve origin clarity alongside layered aromatics.',
  },
  espresso: {
    heading: 'Extraction Spec',
    copy: 'Dialed every morning on our brass group heads to a 1:2 extraction ratio with dense, naturally sweet 62°C microfoam.',
  },
  pourover: {
    heading: 'Brewing Method',
    copy: 'Hand-poured in three laminar pulses over a flat-bottom Kalita Wave using remineralized spring water at 93°C for tea-like clarity.',
  },
  coldbrew: {
    heading: 'Cold Extraction',
    copy: 'Extracted slowly at cellar temperature to eliminate bitter tannins and highlight cacao richness and crisp stone-fruit sweetness.',
  },
  beans: {
    heading: 'Roaster’s Dispatch',
    copy: 'Roasted weekly in small convection batches and packed in one-way valve bags. Rest 5–7 days post-roast for peak espresso or filter balance.',
  },
  pastries: {
    heading: 'From the Bakehouse',
    copy: 'Laminated and hand-shaped overnight using stone-milled flour and cultured Normandy-style butter, baked fresh each morning.',
  },
};

export const CoffeeModal: React.FC<CoffeeModalProps> = ({ product, onClose }) => {
  const { addItem } = useCart();
  const shouldReduceMotion = useReducedMotion();
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setJustAdded(false);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = originalOverflow;
    };
  }, [product, onClose]);

  const effectivePrice = product ? getEffectiveUnitPrice(product) : 0;
  const hasDiscount = Boolean(
    product?.isDailySpecial && product?.specialDiscountPercent && effectivePrice < product.price
  );
  const roastIndex = product?.roastLevel ? ROAST_LEVELS.indexOf(product.roastLevel) : -1;
  const houseRecipe = product ? getHouseRecipe(product) : null;
  const craftNote = product ? CRAFT_NOTES[product.category] : null;

  const quietTag =
    product?.isDailySpecial && product?.specialDiscountPercent
      ? `Seasonal · -${product.specialDiscountPercent}%`
      : product?.isFeatured
      ? 'Limited Lot'
      : null;

  const photoCaptionParts: string[] = [];
  if (product?.origin) photoCaptionParts.push(product.origin);
  if (product?.altitude) photoCaptionParts.push(product.altitude);
  if (photoCaptionParts.length === 0 && product) {
    photoCaptionParts.push(CATEGORY_LABELS[product.category]);
  }

  const handleAddToBag = () => {
    if (!product || justAdded) return;
    setJustAdded(true);
    addItem(product, 1);
    setTimeout(() => {
      onClose();
    }, 280);
  };

  return (
    <AnimatePresence>
      {product && houseRecipe && craftNote && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="coffee-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1C1917]/60 backdrop-blur-xs"
          />

          {/* Pure Coffee Information Dossier Modal */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.98, y: 10 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full sm:max-w-3xl max-h-[92dvh] sm:max-h-[88vh] bg-[#FCFBF8] rounded-t-2xl sm:rounded-2xl border border-[#1C1917]/12 shadow-[0_28px_80px_-20px_rgba(28,25,23,0.45)] flex flex-col lg:grid lg:grid-cols-12 overflow-hidden"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close coffee details"
              className="absolute top-3.5 right-3.5 z-30 w-9 h-9 rounded-full bg-[#FCFBF8]/94 backdrop-blur-xs border border-[#1C1917]/15 text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FCFBF8] transition-colors flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Desktop Left Column (5 cols): Editorial Portrait Photography */}
            <div className="hidden lg:block lg:col-span-5 relative bg-[#EFECE5] border-r border-[#1C1917]/10 overflow-hidden min-h-[460px]">
              <img
                src={product.image}
                alt={product.name}
                onError={handleImageError}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/75 via-[#1C1917]/10 to-transparent pointer-events-none" />

              {quietTag && (
                <span className="absolute top-4 left-4 px-2.5 py-1 rounded-sm bg-[#FCFBF8]/94 text-[#1C1917] text-[11px] font-sans font-medium">
                  {quietTag}
                </span>
              )}

              <div className="absolute bottom-5 left-5 right-5 text-[#FCFBF8] space-y-1">
                <div className="text-[11px] font-sans uppercase tracking-[0.12em] text-[#E6D5BC]">
                  {CATEGORY_LABELS[product.category]}
                </div>
                <div className="text-[13px] font-sans font-medium text-[#FCFBF8]/95">
                  {photoCaptionParts.join(' · ')}
                </div>
              </div>
            </div>

            {/* Right Column (Desktop 7 cols) / Unified Scroll Container (Mobile) */}
            <div className="lg:col-span-7 flex flex-col min-h-0 max-h-[92dvh] sm:max-h-[88vh]">
              <div className="flex-1 overflow-y-auto">
                {/* Mobile Hero Photo Banner */}
                <div className="lg:hidden relative aspect-[16/10] bg-[#EFECE5] w-full overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    onError={handleImageError}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1C1917]/55 to-transparent pointer-events-none" />
                  {quietTag && (
                    <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-sm bg-[#FCFBF8]/94 text-[#1C1917] text-[11px] font-sans font-medium">
                      {quietTag}
                    </span>
                  )}
                </div>

                {/* Editorial Coffee Information Body */}
                <div className="p-5 sm:p-6 space-y-4">
                  {/* Header & Description */}
                  <div className="space-y-1 lg:pr-8">
                    <div className="text-[12px] font-sans font-medium text-[#8C6D46]">
                      {CATEGORY_LABELS[product.category]}
                    </div>
                    <h2
                      id="coffee-modal-title"
                      className="font-serif text-3xl sm:text-[1.95rem] font-light text-[#1C1917] leading-tight"
                    >
                      {product.name}
                    </h2>
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 pt-0.5 font-mono tabular-nums">
                      {hasDiscount && (
                        <span className="text-[13px] text-[#5C564E]/60 line-through">
                          ${product.price.toFixed(2)}
                        </span>
                      )}
                      <span className="text-[17px] font-medium text-[#1C1917]">
                        ${effectivePrice.toFixed(2)}
                      </span>
                      <span className="text-[12px] font-sans text-[#5C564E]">
                        · {product.subtitle}
                      </span>
                    </div>
                    <p className="font-sans text-[13.5px] text-[#5C564E] leading-[1.65] pt-1">
                      {product.description}
                    </p>
                  </div>

                  {/* Tasting Profile */}
                  <div className="pt-3.5 border-t border-[#1C1917]/10 space-y-0.5">
                    <div className="text-[11px] font-sans font-semibold text-[#8C6D46]">
                      Tasting Profile
                    </div>
                    <p className="font-serif italic text-[18px] text-[#1C1917] leading-snug">
                      {product.tastingNotes.join(' · ')}
                    </p>
                  </div>

                  {/* Roast Level Spectrum */}
                  {roastIndex >= 0 && (
                    <div className="pt-3.5 border-t border-[#1C1917]/10 space-y-1.5">
                      <div className="flex items-center justify-between text-[12px] font-sans">
                        <span className="text-[#5C564E]">Roast Profile</span>
                        <span className="font-medium text-[#1C1917]">{product.roastLevel}</span>
                      </div>
                      <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
                        {ROAST_LEVELS.map((lvl, idx) => (
                          <div
                            key={lvl}
                            className={`h-1.5 rounded-full ${
                              idx <= roastIndex ? 'bg-[#8C6D46]' : 'bg-[#1C1917]/10'
                            }`}
                          />
                        ))}
                      </div>
                      <div className="flex justify-between text-[10px] font-mono text-[#5C564E]">
                        <span>Light</span>
                        <span>Medium</span>
                        <span>Dark</span>
                      </div>
                    </div>
                  )}

                  {/* Coffee Provenance & Nutrition Ledger */}
                  <dl className="pt-3.5 border-t border-[#1C1917]/10 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-[12px] font-sans">
                    {product.origin && (
                      <div className="flex items-baseline justify-between gap-2 pb-1.5 border-b border-[#1C1917]/6">
                        <dt className="text-[#5C564E] shrink-0">Origin</dt>
                        <dd className="font-medium text-[#1C1917] text-right">{product.origin}</dd>
                      </div>
                    )}
                    {product.altitude && (
                      <div className="flex items-baseline justify-between gap-2 pb-1.5 border-b border-[#1C1917]/6">
                        <dt className="text-[#5C564E] shrink-0">Elevation</dt>
                        <dd className="font-mono tabular-nums text-[#1C1917] text-right">
                          {product.altitude}
                        </dd>
                      </div>
                    )}
                    <div className="flex items-baseline justify-between gap-2 pb-1.5 border-b border-[#1C1917]/6">
                      <dt className="text-[#5C564E] shrink-0">House Serving</dt>
                      <dd className="font-medium text-[#1C1917] text-right">
                        {houseRecipe.size}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-2 pb-1.5 border-b border-[#1C1917]/6">
                      <dt className="text-[#5C564E] shrink-0">Preparation</dt>
                      <dd className="font-medium text-[#1C1917] text-right">
                        {houseRecipe.preparation}
                      </dd>
                    </div>
                    {typeof product.caffeineMg === 'number' && (
                      <div className="flex items-baseline justify-between gap-2 pb-1.5 border-b border-[#1C1917]/6">
                        <dt className="text-[#5C564E] shrink-0">Caffeine</dt>
                        <dd className="font-mono tabular-nums text-[#1C1917] text-right">
                          {product.caffeineMg} mg
                        </dd>
                      </div>
                    )}
                    {typeof product.calories === 'number' && (
                      <div className="flex items-baseline justify-between gap-2 pb-1.5 border-b border-[#1C1917]/6">
                        <dt className="text-[#5C564E] shrink-0">Calories</dt>
                        <dd className="font-mono tabular-nums text-[#1C1917] text-right">
                          {product.calories} kcal
                        </dd>
                      </div>
                    )}
                    <div className="flex items-baseline justify-between gap-2 pb-1.5 border-b border-[#1C1917]/6 sm:col-span-2">
                      <dt className="text-[#5C564E]">Guest Rating</dt>
                      <dd className="inline-flex items-center gap-1 font-mono tabular-nums text-[#1C1917]">
                        <Star className="w-3.5 h-3.5 fill-[#8C6D46] text-[#8C6D46]" />
                        <span>{product.rating.toFixed(2)}</span>
                        <span className="text-[#5C564E]/60">/ 5.0</span>
                      </dd>
                    </div>
                  </dl>

                  {/* Roaster / Craft Note */}
                  <div className="p-3.5 rounded-xl bg-[#F6F4EF] border border-[#1C1917]/8 space-y-1">
                    <div className="text-[11px] font-sans font-semibold text-[#8C6D46]">
                      {craftNote.heading}
                    </div>
                    <p className="font-sans text-[12px] text-[#5C564E] leading-[1.55]">
                      {craftNote.copy}
                    </p>
                  </div>
                </div>
              </div>

              {/* Clean Footer Bar */}
              <div className="px-6 sm:px-7 py-4 border-t border-[#1C1917]/10 bg-[#F6F4EF] flex items-center justify-between gap-3 shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 min-h-[44px] rounded-full border border-[#1C1917]/18 bg-[#FCFBF8] text-[#1C1917] hover:border-[#1C1917] text-[13px] font-sans font-medium transition-colors cursor-pointer"
                >
                  Close
                </button>

                <button
                  id="modal-add-to-bag-btn"
                  type="button"
                  onClick={handleAddToBag}
                  className={`flex-1 sm:flex-none sm:min-w-[220px] py-2.5 px-6 min-h-[44px] rounded-full text-[13px] font-sans font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                    justAdded
                      ? 'bg-[#2C5E46] text-[#FCFBF8]'
                      : 'bg-[#1C1917] text-[#FCFBF8] hover:bg-[#332E29]'
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 text-[#D8C3A5]" />
                      <span>Add to Bag</span>
                      <span aria-hidden="true" className="opacity-45">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-[#E6D5BC]">
                        ${effectivePrice.toFixed(2)}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
