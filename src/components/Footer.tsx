import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { PageType } from '../types';
import { STORE_LOCATIONS } from '../data/coffeeData';

interface FooterProps {
  onNavigate: (page: PageType) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="border-t border-[#1C1917]/10 bg-[#F6F4EF] text-[#1C1917] pt-16 sm:pt-20 pb-12">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 space-y-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-[#1C1917]/10">
          {/* Brand Manifesto (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="font-serif text-3xl sm:text-4xl font-light tracking-[0.14em] uppercase text-[#1C1917]">
              Aura
            </div>
            <p className="font-sans text-[14px] text-[#5C564E] leading-[1.7] max-w-sm">
              Single-origin micro-lots roasted in small convection batches and brewed with quiet precision across our tasting rooms.
            </p>
            <div className="font-sans text-[12px] text-[#5C564E] flex items-center gap-2">
              <span>Direct Trade</span>
              <span aria-hidden="true">·</span>
              <span>Small-Batch Roastery</span>
              <span aria-hidden="true">·</span>
              <span>Zero-Emission Drum</span>
            </div>
          </div>

          {/* Navigation Index (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="font-sans text-[12px] font-semibold text-[#8C6D46]">
              Explore
            </div>
            <ul className="space-y-2.5 text-[14px] font-sans text-[#5C564E]">
              {[
                { id: 'home' as PageType, label: 'Home' },
                { id: 'menu' as PageType, label: 'Menu & Ordering' },
                { id: 'checkout' as PageType, label: 'Checkout' },
              ].map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className="hover:text-[#1C1917] transition-colors text-left cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Tasting Rooms (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <div className="font-sans text-[12px] font-semibold text-[#8C6D46]">
              Tasting Rooms
            </div>
            <div className="space-y-4 text-[13px]">
              {STORE_LOCATIONS.map((loc) => (
                <div key={loc.id} className="space-y-0.5">
                  <div className="font-serif text-[16px] font-medium text-[#1C1917]">
                    {loc.name}
                  </div>
                  <p className="text-[#5C564E] font-sans">{loc.address}</p>
                  <p className="text-[12px] font-sans text-[#8C6D46]">{loc.hours}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Harvest Dispatch (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <div className="font-sans text-[12px] font-semibold text-[#8C6D46]">
              Harvest Dispatch
            </div>
            <p className="font-sans text-[13px] text-[#5C564E] leading-[1.65]">
              Receive seasonal release notes when limited Geisha micro-lots and fresh single-origin roasts drop.
            </p>

            <form onSubmit={handleSubscribe} className="space-y-2.5 pt-1">
              <div className="flex items-center gap-2">
                <input
                  type="email"
                  required
                  aria-label="Email address for harvest dispatch"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (subscribed) setSubscribed(false);
                  }}
                  className="flex-1 px-4 py-2.5 min-h-[42px] rounded-full bg-[#FCFBF8] border border-[#1C1917]/15 text-[13px] text-[#1C1917] placeholder:text-[#5C564E]/60 focus:outline-none focus:border-[#8C6D46] font-sans transition-colors"
                />
                <button
                  type="submit"
                  className="w-[42px] h-[42px] rounded-full bg-[#1C1917] text-[#FCFBF8] hover:bg-[#332E29] transition-colors flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label="Subscribe to harvest dispatch"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {subscribed && (
                <p className="text-[12px] font-sans text-[#2C5E46] flex items-center gap-1.5 font-medium">
                  <Check className="w-3.5 h-3.5" />
                  <span>You are subscribed to the seasonal dispatch.</span>
                </p>
              )}
            </form>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] font-sans text-[#5C564E]">
          <div>© 2026 Aura Artisanal Coffee Roastery</div>
          <div>Arts District · Downtown · Botanical Pavilion</div>
        </div>
      </div>
    </footer>
  );
};
