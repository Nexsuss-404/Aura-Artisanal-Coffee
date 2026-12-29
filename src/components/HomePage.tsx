import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { ArrowRight, Plus, Check } from 'lucide-react';
import { Product, PageType } from '../types';
import { PRODUCTS, HERO_ATELIER_IMAGE } from '../data/coffeeData';
import { useCart, getEffectiveUnitPrice } from '../context/CartContext';
import { ProductCard } from './ProductCard';
import { TerroirStoryline } from './TerroirStoryline';
import { handleImageError } from '../utils/imageFallback';
import {
  KineticHeroHeadline,
  KineticParagraphReveal,
  KineticTextRoll,
} from './KineticTypography';

interface HomePageProps {
  onNavigate: (page: PageType) => void;
  onSelectProduct: (product: Product) => void;
}

const CURATED_IDS = [
  'sig-orange-blossom',
  'esp-flat-white',
  'pour-panama-geisha',
  'cold-nitro-draft',
  'bean-aura-reserve-blend',
  'pastry-cardamom-croissant',
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onSelectProduct }) => {
  const heroRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { addItem } = useCart();
  const [heroAdded, setHeroAdded] = useState(false);

  useEffect(() => {
    if (!heroAdded) return;
    const timer = setTimeout(() => setHeroAdded(false), 1500);
    return () => clearTimeout(timer);
  }, [heroAdded]);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const heroImageY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);
  const heroImageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.09]);

  const curatedCollection = CURATED_IDS.map((id) =>
    PRODUCTS.find((p) => p.id === id)
  ).filter((p): p is Product => Boolean(p));

  const dailySpecial = PRODUCTS.find((p) => p.isDailySpecial) || PRODUCTS[0];
  const dailySpecialPrice = getEffectiveUnitPrice(dailySpecial);

  const handleAddDailySpecial = () => {
    if (heroAdded) return;
    addItem(dailySpecial, 1);
    setHeroAdded(true);
  };

  return (
    <div className="pb-20 sm:pb-28 space-y-20 sm:space-y-28">
      {/* SECTION 1: Split-Frame Flagship Hero */}
      <section ref={heroRef} className="border-b border-[#1C1917]/10 bg-[#F6F4EF]">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[calc(86vh-4.5rem)]">
          {/* Left Editorial Column (6 cols) */}
          <div className="lg:col-span-6 px-5 sm:px-10 lg:px-14 xl:px-16 py-12 sm:py-16 lg:py-20 flex flex-col justify-between gap-12 border-b lg:border-b-0 lg:border-r border-[#1C1917]/10">
            <div className="space-y-7 my-auto">
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-2.5 text-[12px] font-sans font-medium text-[#5C564E]"
              >
                <span className="text-[#8C6D46]">Autumn Harvest</span>
                <span aria-hidden="true">·</span>
                <span>Single-Origin Roastery</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[11px]">No. 08</span>
              </motion.div>

              <KineticHeroHeadline
                firstLine="Dialed for"
                accentWord="clarity."
                className="hero-display-headline text-[#1C1917] font-light"
                delay={0.05}
              />

              <KineticParagraphReveal
                text="High-elevation anaerobic micro-lots and velvety hand-pulled espresso, roasted in small batches and crafted to order on our travertine bar."
                className="font-sans text-[15px] sm:text-[16px] text-[#5C564E] leading-[1.7] max-w-[44ch]"
                delay={0.18}
              />

              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="pt-2"
              >
                <motion.button
                  id="hero-order-menu-btn"
                  type="button"
                  whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                  onClick={() => onNavigate('menu')}
                  className="px-7 py-3.5 min-h-[46px] rounded-full bg-[#1C1917] text-[#FCFBF8] hover:bg-[#332E29] transition-colors duration-200 font-sans text-[13px] font-medium tracking-[0.02em] inline-flex items-center gap-2.5 whitespace-nowrap cursor-pointer"
                >
                  <span>Explore the Menu</span>
                  <ArrowRight className="w-4 h-4 text-[#D8C3A5]" />
                </motion.button>
              </motion.div>
            </div>

            <div className="pt-8 border-t border-[#1C1917]/10 grid grid-cols-3 gap-6">
              <div>
                <div className="font-serif text-[1.75rem] sm:text-[2.1rem] font-light text-[#1C1917] leading-none tabular-nums">
                  89.5+
                </div>
                <div className="font-sans text-[12px] text-[#5C564E] mt-1.5">
                  SCA Cupping Avg.
                </div>
              </div>
              <div>
                <div className="font-serif text-[1.75rem] sm:text-[2.1rem] font-light text-[#1C1917] leading-none tabular-nums">
                  100%
                </div>
                <div className="font-sans text-[12px] text-[#5C564E] mt-1.5">
                  Direct-Trade Lots
                </div>
              </div>
              <div>
                <div className="font-serif text-[1.75rem] sm:text-[2.1rem] font-light text-[#1C1917] leading-none tabular-nums">
                  10 min
                </div>
                <div className="font-sans text-[12px] text-[#5C564E] mt-1.5">
                  Bar Pickup Wait
                </div>
              </div>
            </div>
          </div>

          {/* Right Photographic Column (6 cols) with Scroll Parallax */}
          <div className="lg:col-span-6 relative min-h-[420px] sm:min-h-[520px] lg:min-h-0 overflow-hidden bg-[#EFECE5]">
            <motion.img
              src={HERO_ATELIER_IMAGE}
              alt="Sunlit travertine coffee bar counter with ceramic latte cup and glass pour-over server at Aura Roastery"
              onError={handleImageError}
              referrerPolicy="no-referrer"
              style={
                shouldReduceMotion
                  ? undefined
                  : { y: heroImageY, scale: heroImageScale }
              }
              className="w-full h-full object-cover will-change-transform"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/75 via-[#1C1917]/15 to-transparent pointer-events-none" />

            <div className="absolute bottom-6 left-6 right-6 sm:bottom-10 sm:left-10 sm:right-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-[#FCFBF8]">
              <div className="space-y-1.5 max-w-md">
                <div className="flex items-center gap-2 text-[12px] font-sans text-[#E6D5BC]">
                  <span>Today on Bar</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {dailySpecial.specialDiscountPercent
                      ? `${dailySpecial.specialDiscountPercent}% Seasonal Feature`
                      : dailySpecial.origin}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectProduct(dailySpecial)}
                  aria-label={`Inspect ${dailySpecial.name}`}
                  className="text-left group cursor-pointer"
                >
                  <h2 className="font-serif text-2xl sm:text-3xl font-light tracking-[-0.015em] text-[#FCFBF8] group-hover:text-[#E6D5BC] transition-colors">
                    {dailySpecial.name}
                  </h2>
                </button>
                <p className="font-sans text-[13px] text-[#FCFBF8]/80 line-clamp-2">
                  {dailySpecial.subtitle}
                </p>
              </div>

              <div className="flex items-center gap-2.5 self-start sm:self-end shrink-0">
                <button
                  type="button"
                  onClick={() => onSelectProduct(dailySpecial)}
                  className="px-4 py-2.5 min-h-[42px] rounded-full border border-[#FCFBF8]/35 bg-[#1C1917]/40 backdrop-blur-xs text-[#FCFBF8] hover:bg-[#FCFBF8]/15 transition-colors text-[12px] font-sans font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Details
                </button>
                <motion.button
                  type="button"
                  whileHover={shouldReduceMotion ? undefined : { y: -1 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                  onClick={handleAddDailySpecial}
                  className={`px-5 py-2.5 min-h-[42px] rounded-full transition-colors text-[12px] font-sans font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                    heroAdded
                      ? 'bg-[#2C5E46] text-[#FCFBF8]'
                      : 'bg-[#FCFBF8] text-[#1C1917] hover:bg-[#EFECE5]'
                  }`}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {heroAdded ? (
                      <motion.span
                        key="added"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.15 }}
                        className="inline-flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Added to Bag</span>
                      </motion.span>
                    ) : (
                      <motion.span
                        key="add"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.15 }}
                        className="inline-flex items-center gap-2"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#8C6D46]" />
                        <span>Add to Bag</span>
                        <span className="font-mono tabular-nums text-[#8C6D46]">
                          ${dailySpecialPrice.toFixed(2)}
                        </span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Curated Seasonal Collection */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-10 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#1C1917]/10">
          <div className="space-y-2">
            <div className="text-[12px] font-sans font-medium text-[#8C6D46]">
              Seasonal Collection
            </div>
            <h2 className="font-serif text-3xl sm:text-[2.75rem] font-light text-[#1C1917] leading-tight">
              <KineticTextRoll text="Curated Roaster Offerings" />
            </h2>
            <p className="font-sans text-[15px] text-[#5C564E] max-w-[54ch]">
              Signature botanical espressos, single-origin pour-overs, cold drafts, whole bean reserves, and morning viennoiserie.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="group inline-flex items-center gap-2 self-start sm:self-auto py-2 text-[13px] font-sans font-medium text-[#1C1917] hover:text-[#8C6D46] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="border-b border-[#1C1917]/25 group-hover:border-[#8C6D46] pb-0.5 transition-colors">
              View Full Menu
            </span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 sm:gap-8">
          {curatedCollection.map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              index={idx}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      </section>

      {/* SECTION 3: From Volcanic Soil to Finished Cup */}
      <TerroirStoryline onNavigate={onNavigate} />
    </div>
  );
};
