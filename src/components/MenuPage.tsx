import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Category, Product } from '../types';
import { PRODUCTS } from '../data/coffeeData';
import { ProductCard } from './ProductCard';
import { KineticTextRoll } from './KineticTypography';
import { getEffectiveUnitPrice } from '../utils/pricingUtils';

const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'all', label: 'All Offerings' },
  { id: 'signatures', label: 'Signatures' },
  { id: 'espresso', label: 'Espresso Bar' },
  { id: 'pourover', label: 'Pour-Over' },
  { id: 'coldbrew', label: 'Cold Brew' },
  { id: 'beans', label: 'Whole Beans' },
  { id: 'pastries', label: 'Bakery' },
];

const CATEGORY_NOTES: Record<Category, string> = {
  all: 'Complete seasonal menu of hand-pulled espresso, single-origin pour-overs, cold drafts, whole beans, and warm pastries.',
  signatures: 'House-infused neroli, stone-ground black sesame, and smoked Bourbon vanilla paired with double ristretto.',
  espresso: 'Pulled at 9 bars with 6-second pre-infusion and paired with silk microfoam steamed to 62°C.',
  pourover: 'Hand-poured through Kalita Wave and ceramic V60 cones with remineralized water for origin clarity.',
  coldbrew: '18-to-24-hour cold extractions micro-filtered or nitrogen-infused for a velvet finish.',
  beans: 'Small-batch single-origin lots roasted weekly on our zero-emission convection drum.',
  pastries: 'Cultured-butter cardamom knots, copper-mold canelés, and citrus croissants baked fresh every morning.',
};

interface MenuPageProps {
  onSelectProduct: (product: Product) => void;
}

export const MenuPage: React.FC<MenuPageProps> = ({ onSelectProduct }) => {
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating' | 'caffeine'>('featured');
  const [activeFilterTag, setActiveFilterTag] = useState<'all' | 'special' | 'single-origin' | 'cold'>('all');
  const shouldReduceMotion = useReducedMotion();

  const filteredProducts = useMemo(() => {
    let list = PRODUCTS.filter((item) => {
      const matchCat = selectedCategory === 'all' || item.category === selectedCategory;
      const query = searchQuery.toLowerCase().trim();
      const matchSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.subtitle.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        (item.origin && item.origin.toLowerCase().includes(query)) ||
        item.tastingNotes.some((n) => n.toLowerCase().includes(query));

      const matchTag =
        activeFilterTag === 'all' ||
        (activeFilterTag === 'special' && Boolean(item.isDailySpecial)) ||
        (activeFilterTag === 'single-origin' &&
          Boolean(item.origin) &&
          !item.origin!.toLowerCase().includes('blend') &&
          !item.origin!.includes('&')) ||
        (activeFilterTag === 'cold' &&
          (item.category === 'coldbrew' ||
            item.name.toLowerCase().includes('iced') ||
            item.name.toLowerCase().includes('tonic') ||
            item.name.toLowerCase().includes('cold')));

      return matchCat && matchSearch && matchTag;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => getEffectiveUnitPrice(a) - getEffectiveUnitPrice(b));
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => getEffectiveUnitPrice(b) - getEffectiveUnitPrice(a));
    } else if (sortBy === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'caffeine') {
      list = [...list].sort((a, b) => (b.caffeineMg || 0) - (a.caffeineMg || 0));
    }

    return list;
  }, [selectedCategory, searchQuery, activeFilterTag, sortBy]);

  return (
    <div className="py-10 sm:py-16 px-5 sm:px-10 max-w-[1440px] mx-auto space-y-10">
      <div className="max-w-3xl space-y-2.5 pb-6 border-b border-[#1C1917]/10">
        <div className="text-[12px] font-sans font-medium text-[#8C6D46]">
          Roastery Menu
        </div>
        <h1 className="font-serif font-light text-4xl sm:text-5xl text-[#1C1917] leading-tight">
          <KineticTextRoll text="Handcrafted Drinks & Roasts" />
        </h1>
        <AnimatePresence mode="wait">
          <motion.p
            key={selectedCategory}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="font-sans text-[15px] text-[#5C564E] leading-[1.65] max-w-[60ch]"
          >
            {CATEGORY_NOTES[selectedCategory]}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="space-y-5">
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar border-b border-[#1C1917]/10"
          role="tablist"
          aria-label="Coffee menu categories"
        >
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                id={`cat-btn-${cat.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(cat.id)}
                className={`relative px-4 py-3 min-h-[44px] text-[13px] font-sans whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isSelected
                    ? 'text-[#1C1917] font-semibold'
                    : 'text-[#5C564E] hover:text-[#1C1917] font-medium'
                }`}
              >
                <span className="relative z-10">{cat.label}</span>
                {isSelected && (
                  <motion.span
                    layoutId="menuCategoryUnderline"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#8C6D46]"
                    transition={{ type: 'spring', stiffness: 420, damping: 35 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative w-full lg:max-w-sm">
            <Search className="w-4 h-4 text-[#5C564E] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="menu-search-input"
              type="text"
              aria-label="Search drinks, origins, or tasting notes"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search drinks, origins, or notes..."
              className="w-full pl-11 pr-10 py-2.5 min-h-[42px] rounded-full bg-[#FCFBF8] border border-[#1C1917]/15 text-[13px] text-[#1C1917] placeholder:text-[#5C564E]/60 focus:outline-none focus:border-[#8C6D46] font-sans transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="p-1.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5C564E] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
            <div className="inline-flex items-center p-1 rounded-full bg-[#EFECE5] border border-[#1C1917]/8 overflow-x-auto max-w-full no-scrollbar">
              {[
                { id: 'all', label: 'All' },
                { id: 'special', label: 'Seasonal' },
                { id: 'single-origin', label: 'Single-Origin' },
                { id: 'cold', label: 'Cold' },
              ].map((tag) => {
                const isSelected = activeFilterTag === tag.id;
                return (
                  <button
                    key={tag.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setActiveFilterTag(tag.id as typeof activeFilterTag)}
                    className={`relative px-3.5 py-1.5 min-h-[34px] rounded-full text-[12px] font-sans whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isSelected ? 'text-[#FCFBF8] font-medium' : 'text-[#5C564E] hover:text-[#1C1917]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="quickFilterSurface"
                        className="absolute inset-0 bg-[#1C1917] rounded-full"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="relative z-10">{tag.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 text-[12px] font-sans">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#8C6D46] shrink-0" />
              <select
                aria-label="Sort offerings"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="px-3.5 py-2 min-h-[40px] rounded-full bg-[#FCFBF8] border border-[#1C1917]/15 text-[12px] text-[#1C1917] focus:outline-none focus:border-[#8C6D46] cursor-pointer"
              >
                <option value="featured">Sort: Curated</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="caffeine">Caffeine Level</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 text-[12px] font-mono tabular-nums text-[#5C564E]">
          <span>
            Showing {filteredProducts.length}{' '}
            {filteredProducts.length === 1 ? 'offering' : 'offerings'}
          </span>
          {(searchQuery || selectedCategory !== 'all' || activeFilterTag !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setActiveFilterTag('all');
              }}
              className="font-sans text-[12px] font-medium text-[#8C6D46] hover:underline cursor-pointer"
            >
              Reset active filters
            </button>
          )}
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="py-16 px-6 text-center space-y-4 bg-[#FCFBF8] border border-[#1C1917]/10 rounded-2xl max-w-lg mx-auto"
        >
          <h3 className="font-serif text-2xl font-light text-[#1C1917]">
            {searchQuery
              ? `No offerings matching "${searchQuery}"`
              : 'No offerings match the current filters'}
          </h3>
          <p className="font-sans text-[13px] text-[#5C564E]">
            Try searching for Ethiopia, Geisha, Cold Brew, or reset your active filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setActiveFilterTag('all');
            }}
            className="px-6 py-2.5 min-h-[42px] rounded-full bg-[#1C1917] text-[#FCFBF8] hover:bg-[#332E29] text-[12px] font-sans font-medium transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </motion.div>
      ) : (
        <motion.div
          layout={!shouldReduceMotion}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 sm:gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                index={idx}
                onSelect={onSelectProduct}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
};
