import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { PageType } from '../types';
import { KineticTextRoll } from './KineticTypography';

interface StoryChapter {
  id: string;
  step: string;
  phase: string;
  title: string;
  subtitle: string;
  originLot: string;
  altitude: string;
  primaryMetricLabel: string;
  primaryMetricValue: string;
  secondaryMetricLabel: string;
  secondaryMetricValue: string;
  description: string;
  tastingImpact: string;
  coordinates: string;
}

const CHAPTERS: StoryChapter[] = [
  {
    id: 'terroir',
    step: '01',
    phase: 'Terroir',
    title: 'High-Altitude Canopies of Mount Guna',
    subtitle: 'Slow-ripening heirloom cherries grown at 2,150 meters above sea level.',
    originLot: 'Yirgacheffe Lot 449-B',
    altitude: '2,150m ASL',
    primaryMetricLabel: 'Diurnal Temperature Swing',
    primaryMetricValue: '18°C',
    secondaryMetricLabel: 'Soil Composition',
    secondaryMetricValue: 'Volcanic Basalt',
    description:
      'Steep, mist-shrouded slopes in the Southern Rift Valley cool sharply after sunset. This nine-month maturation concentrates complex organic acids and natural sucrose inside each dense seed.',
    tastingImpact: 'Sparkling Meyer lemon brightness lifted by delicate bergamot aromatics.',
    coordinates: '6°09\'44"N · 38°12\'18"E',
  },
  {
    id: 'fermentation',
    step: '02',
    phase: 'Fermentation',
    title: 'Anaerobic Wild Maceration',
    subtitle: '72 hours sealed in temperature-controlled stainless steel vessels.',
    originLot: 'Wild Yeast Batch 12',
    altitude: '16°C Cellar',
    primaryMetricLabel: 'Cherry Sugar Density',
    primaryMetricValue: '24.5° Bx',
    secondaryMetricLabel: 'Drying Window',
    secondaryMetricValue: '28 Days',
    description:
      'Hand-selected ripe cherries rest in oxygen-free vessels where ambient wild yeasts gently transform fruit sugars into aromatic esters before four weeks of shaded drying on raised beds.',
    tastingImpact: 'Wild blueberry sweetness, candied neroli blossom, and clean grape finish.',
    coordinates: 'Raised Beds · Shade Dried',
  },
  {
    id: 'roast',
    step: '03',
    phase: 'Roasting',
    title: 'Clean Convection Roasting',
    subtitle: 'Zero-emission small-batch profile dropped cleanly at 204.5°C.',
    originLot: 'Loring S35 Convection',
    altitude: 'Aura Roastery',
    primaryMetricLabel: 'Development Ratio',
    primaryMetricValue: '13.8%',
    secondaryMetricLabel: 'First Crack',
    secondaryMetricValue: '8m 42s',
    description:
      'Rather than scorching beans against hot cast iron, recirculating laminar airflow transfers heat evenly to the core—caramelizing sugars while preserving fragile floral oils.',
    tastingImpact: 'Transparent honey sweetness and jasmine florals with zero roasty bitterness.',
    coordinates: '58 RPM · 85% Airflow',
  },
  {
    id: 'extraction',
    step: '04',
    phase: 'Extraction',
    title: 'Calibrated Morning Dialing',
    subtitle: '93.5°C thermal stability, remineralized water, and optical refractometry.',
    originLot: 'Flagship Espresso Bar',
    altitude: 'Daily 6:00 AM',
    primaryMetricLabel: 'Extraction Yield',
    primaryMetricValue: '21.2%',
    secondaryMetricLabel: 'Brew Recipe',
    secondaryMetricValue: '19.5g → 42g',
    description:
      'Every morning our baristas dial grind microns and water chemistry by taste and optical refractometer before pulling the first guest shot—ensuring velvet texture and repeatable clarity.',
    tastingImpact: 'Bright floral entrance, silky cocoa body, and a sweet lingering finish.',
    coordinates: '9 Bar · 27 Seconds',
  },
];

interface TerroirStorylineProps {
  onNavigate: (page: PageType) => void;
}

export const TerroirStoryline: React.FC<TerroirStorylineProps> = ({ onNavigate }) => {
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  const activeChapter = CHAPTERS[activeStepIndex];

  return (
    <section className="max-w-[1440px] mx-auto px-5 sm:px-10 space-y-10">
      {/* Header + Clean Segmented Chapter Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#1C1917]/10">
        <div className="space-y-2 max-w-2xl">
          <div className="text-[12px] font-sans font-medium text-[#8C6D46]">
            Our Craft
          </div>
          <h2 className="font-serif text-3xl sm:text-[2.75rem] font-light text-[#1C1917] leading-tight">
            <KineticTextRoll text="From Volcanic Soil to Finished Cup" />
          </h2>
          <p className="font-sans text-[15px] text-[#5C564E] max-w-[54ch]">
            Trace the quiet discipline behind every single-origin harvest—from high-altitude picking to our morning espresso dial.
          </p>
        </div>

        {/* Segmented Chapter Selector */}
        <div
          className="inline-flex items-center p-1 rounded-full bg-[#EFECE5] border border-[#1C1917]/8 self-start lg:self-auto overflow-x-auto max-w-full no-scrollbar"
          role="tablist"
          aria-label="Craftsmanship chapters"
        >
          {CHAPTERS.map((ch, idx) => {
            const isActive = idx === activeStepIndex;
            return (
              <button
                key={ch.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveStepIndex(idx)}
                className={`relative px-4 py-2 min-h-[38px] rounded-full text-[12px] font-sans whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? 'text-[#FCFBF8] font-medium'
                    : 'text-[#5C564E] hover:text-[#1C1917]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeCraftChapter"
                    className="absolute inset-0 bg-[#1C1917] rounded-full"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative z-10 font-mono text-[11px] opacity-75">
                  {ch.step}.
                </span>
                <span className="relative z-10">{ch.phase}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Single-Elevation Architectural Editorial Spread */}
      <div className="rounded-2xl bg-[#FCFBF8] border border-[#1C1917]/10 overflow-hidden">
        {/* Progress Hairline */}
        <div className="w-full h-[2px] bg-[#1C1917]/6">
          <motion.div
            className="h-full bg-[#8C6D46]"
            initial={false}
            animate={{ width: `${((activeStepIndex + 1) / CHAPTERS.length) * 100}%` }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Narrative Column (7 cols) */}
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-14 flex flex-col justify-between gap-10 border-b lg:border-b-0 lg:border-r border-[#1C1917]/10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeChapter.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                {/* Clean unboxed metadata row */}
                <div className="flex flex-wrap items-center gap-2 text-[12px] font-sans text-[#5C564E]">
                  <span className="font-mono text-[#8C6D46] font-medium">
                    Chapter {activeChapter.step}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeChapter.originLot}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[11px]">{activeChapter.coordinates}</span>
                </div>

                <div className="space-y-2.5">
                  <h3 className="font-serif text-3xl sm:text-[2.35rem] font-light text-[#1C1917] leading-tight">
                    {activeChapter.title}
                  </h3>
                  <p className="font-serif italic text-lg sm:text-xl text-[#8C6D46]">
                    {activeChapter.subtitle}
                  </p>
                </div>

                <p className="font-sans text-[15px] text-[#5C564E] leading-[1.75] max-w-[60ch]">
                  {activeChapter.description}
                </p>

                <div className="pt-5 border-t border-[#1C1917]/8 space-y-1">
                  <div className="text-[12px] font-sans font-medium text-[#8C6D46]">
                    In the Cup
                  </div>
                  <p className="font-sans text-[14px] text-[#1C1917] font-medium">
                    {activeChapter.tastingImpact}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Chapter Controls */}
            <div className="pt-6 border-t border-[#1C1917]/10 flex items-center justify-between gap-4">
              <button
                type="button"
                disabled={activeStepIndex === 0}
                onClick={() => setActiveStepIndex((prev) => Math.max(0, prev - 1))}
                className="px-4 py-2 min-h-[40px] rounded-full border border-[#1C1917]/20 text-[12px] font-sans font-medium text-[#1C1917] hover:border-[#1C1917] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <span className="font-mono text-[12px] tabular-nums text-[#5C564E]">
                {activeChapter.step} / 0{CHAPTERS.length}
              </span>

              {activeStepIndex < CHAPTERS.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setActiveStepIndex((prev) => Math.min(CHAPTERS.length - 1, prev + 1))
                  }
                  className="px-5 py-2 min-h-[40px] rounded-full bg-[#1C1917] text-[#FCFBF8] hover:bg-[#332E29] text-[12px] font-sans font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <span>Next Chapter</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#D8C3A5]" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('menu')}
                  className="px-5 py-2 min-h-[40px] rounded-full bg-[#8C6D46] text-[#FCFBF8] hover:bg-[#755A38] text-[12px] font-sans font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <span>Taste This Harvest</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Right Provenance & Calibration Ledger (5 cols — clean hairlines, zero nested boxes) */}
          <div className="lg:col-span-5 p-6 sm:p-10 lg:p-14 bg-[#F6F4EF]/65 flex flex-col justify-between gap-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeChapter.id}
                initial={shouldReduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between pb-4 border-b border-[#1C1917]/10 text-[12px] font-sans">
                  <span className="font-medium text-[#8C6D46]">Harvest Ledger</span>
                  <span className="font-mono text-[#5C564E]">{activeChapter.altitude}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-7">
                  <div className="pb-6 border-b border-[#1C1917]/8 space-y-1">
                    <div className="text-[12px] font-sans text-[#5C564E]">
                      {activeChapter.primaryMetricLabel}
                    </div>
                    <div className="font-serif text-4xl font-light text-[#1C1917] tabular-nums">
                      {activeChapter.primaryMetricValue}
                    </div>
                  </div>

                  <div className="pb-6 border-b border-[#1C1917]/8 space-y-1">
                    <div className="text-[12px] font-sans text-[#5C564E]">
                      {activeChapter.secondaryMetricLabel}
                    </div>
                    <div className="font-serif text-3xl font-light text-[#1C1917] tabular-nums">
                      {activeChapter.secondaryMetricValue}
                    </div>
                  </div>
                </div>

                {/* Sourcing Standards List */}
                <dl className="space-y-3 text-[13px] font-sans">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#5C564E]">Traceability</dt>
                    <dd className="font-medium text-[#1C1917] text-right">100% Direct Farm Gate</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#5C564E]">Producer Premium</dt>
                    <dd className="font-mono font-medium text-[#8C6D46] tabular-nums text-right">
                      +280% vs. C-Market
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#5C564E]">Roasting Method</dt>
                    <dd className="font-medium text-[#1C1917] text-right">Net-Zero Convection</dd>
                  </div>
                </dl>
              </motion.div>
            </AnimatePresence>

            <div className="pt-5 border-t border-[#1C1917]/10 flex items-center justify-end text-[13px] font-sans">
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="group inline-flex items-center gap-1.5 font-medium text-[#1C1917] hover:text-[#8C6D46] transition-colors cursor-pointer"
              >
                <span>Explore the Menu</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
