import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Plus, Check, Info } from 'lucide-react';
import { Product } from '../types';
import { useCart, getEffectiveUnitPrice } from '../context/CartContext';
import { handleImageError } from '../utils/imageFallback';

interface ProductCardProps {
  product: Product;
  index?: number;
  onSelect: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, index = 0, onSelect }) => {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!justAdded) return;
    const timer = setTimeout(() => setJustAdded(false), 1500);
    return () => clearTimeout(timer);
  }, [justAdded]);

  const displayPrice = getEffectiveUnitPrice(product);
  const hasDiscount =
    Boolean(product.isDailySpecial) &&
    Boolean(product.specialDiscountPercent) &&
    displayPrice < product.price;

  const handleAddToBag = () => {
    if (justAdded) return;
    addItem(product, 1);
    setJustAdded(true);
  };

  const quietTag =
    product.isDailySpecial && product.specialDiscountPercent
      ? `Seasonal · -${product.specialDiscountPercent}%`
      : product.isFeatured
      ? 'Limited Lot'
      : null;

  const metaParts: string[] = [];
  if (product.origin) metaParts.push(product.origin);
  if (product.roastLevel) metaParts.push(product.roastLevel);
  if (metaParts.length === 0) {
    metaParts.push(product.category === 'pastries' ? 'Morning Bakery' : 'Small Batch');
    if (product.calories) metaParts.push(`${product.calories} kcal`);
  }

  return (
    <motion.article
      layout={!shouldReduceMotion}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.97 }}
      transition={{
        duration: 0.32,
        delay: Math.min(index * 0.035, 0.2),
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={shouldReduceMotion ? undefined : { y: -3 }}
      className="group bg-[#FCFBF8] border border-[#1C1917]/10 hover:border-[#8C6D46]/45 rounded-xl flex flex-col justify-between overflow-hidden transition-[border-color,box-shadow] duration-200 hover:shadow-[0_18px_38px_-16px_rgba(28,25,23,0.12)]"
    >
      {/* Clickable Visual & Editorial Body opens Coffee Detail Modal */}
      <button
        type="button"
        onClick={() => onSelect(product)}
        aria-label={`Inspect ${product.name}`}
        className="text-left flex-1 flex flex-col cursor-pointer w-full"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFECE5]">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onError={handleImageError}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />

          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1C1917]/40 to-transparent opacity-65 group-hover:opacity-80 transition-opacity duration-300 pointer-events-none" />

          {quietTag && (
            <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-sm bg-[#FCFBF8]/92 backdrop-blur-xs text-[#1C1917] text-[11px] font-sans font-medium tracking-[0.01em] pointer-events-none">
              {quietTag}
            </span>
          )}

          <span className="absolute bottom-3 right-3.5 text-[11px] font-sans font-medium text-[#FCFBF8]/95 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 pointer-events-none">
            View Notes →
          </span>
        </div>

        <div className="p-5 sm:p-6 pb-4 flex-1 flex flex-col justify-between gap-3 w-full">
          <div className="space-y-2.5">
            <div className="text-[12px] font-sans text-[#5C564E] truncate">
              {metaParts.slice(0, 2).join(' · ')}
            </div>

            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-serif text-[1.4rem] sm:text-[1.5rem] font-normal leading-snug text-[#1C1917] group-hover:text-[#8C6D46] transition-colors duration-200 line-clamp-1">
                {product.name}
              </h3>

              <div className="flex items-baseline gap-1.5 shrink-0 font-mono tabular-nums">
                {hasDiscount && (
                  <span className="text-[12px] text-[#5C564E]/60 line-through">
                    ${product.price.toFixed(2)}
                  </span>
                )}
                <span className="text-[15px] font-medium text-[#1C1917]">
                  ${displayPrice.toFixed(2)}
                </span>
              </div>
            </div>

            <p className="font-sans text-[13px] text-[#5C564E] line-clamp-2 leading-[1.6]">
              {product.description}
            </p>

            <div className="text-[12px] font-serif italic text-[#8C6D46] truncate pt-0.5">
              {product.tastingNotes.slice(0, 3).join(' · ')}
            </div>
          </div>
        </div>
      </button>

      {/* Action Bar: Details (opens info modal) + Quick Add */}
      <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-3.5 border-t border-[#1C1917]/8 flex items-center gap-2.5">
        <button
          type="button"
          id={`details-btn-${product.id}`}
          onClick={() => onSelect(product)}
          aria-label={`View details for ${product.name}`}
          className="px-4 py-2.5 min-h-[42px] rounded-full border border-[#1C1917]/16 text-[#1C1917] hover:border-[#1C1917] hover:bg-[#F6F4EF] text-[12px] font-sans font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer"
        >
          <Info className="w-3.5 h-3.5 text-[#8C6D46]" />
          <span>Details</span>
        </button>

        <button
          type="button"
          id={`quick-add-btn-${product.id}`}
          onClick={handleAddToBag}
          aria-label={`Add ${product.name} to bag`}
          className={`flex-1 px-4 py-2.5 min-h-[42px] rounded-full text-[12px] font-sans font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors duration-200 cursor-pointer ${
            justAdded
              ? 'bg-[#2C5E46] text-[#FCFBF8]'
              : 'bg-[#1C1917] text-[#FCFBF8] hover:bg-[#332E29]'
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {justAdded ? (
              <motion.span
                key="added"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="inline-flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </motion.span>
            ) : (
              <motion.span
                key="add"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5 text-[#D8C3A5]" />
                <span>Add to Bag</span>
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.article>
  );
};
