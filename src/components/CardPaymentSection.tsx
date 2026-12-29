import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Lock, Check, Eye, EyeOff, RotateCw, AlertCircle, Plus, Trash2 } from 'lucide-react';
import {
  CardBrand,
  CardFormValues,
  CardFieldErrors,
  SavedCard,
  detectCardBrand,
  formatCardNumber,
  formatExpiry,
  formatCvv,
  getCardBrandLabel,
  getCardPreviewGroups,
  getExpectedCvvLength,
  getMaxCardDigits,
  stripNonDigits,
  validateLuhn,
} from '../utils/cardUtils';

interface CardPaymentSectionProps {
  values: CardFormValues;
  errors: CardFieldErrors;
  touched: Partial<Record<keyof CardFormValues, boolean>>;
  savedCards: SavedCard[];
  selectedSavedCardId: string | null;
  savedCardCvv: string;
  savedCardCvvError?: string;
  saveForFuture: boolean;
  onChangeField: (field: keyof CardFormValues, value: string) => void;
  onBlurField: (field: keyof CardFormValues) => void;
  onSelectSavedCard: (cardId: string | null) => void;
  onRemoveSavedCard: (cardId: string) => void;
  onChangeSavedCardCvv: (cvv: string) => void;
  onToggleSaveForFuture: (checked: boolean) => void;
}

export const CardBrandLogo: React.FC<{ brand: CardBrand; light?: boolean; compact?: boolean }> = ({
  brand,
  light = true,
  compact = false,
}) => {
  const heightClass = compact ? 'h-4' : 'h-5';

  if (brand === 'visa') {
    return (
      <svg
        viewBox="0 0 64 20"
        className={`${heightClass} w-auto`}
        aria-label="Visa"
        role="img"
      >
        <text
          x="0"
          y="16"
          fill={light ? '#FCFBF8' : '#1C1917'}
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="700"
          fontStyle="italic"
          fontSize="18"
          letterSpacing="1.2"
        >
          VISA
        </text>
      </svg>
    );
  }

  if (brand === 'mastercard') {
    return (
      <svg
        viewBox="0 0 38 24"
        className={`${heightClass} w-auto`}
        aria-label="Mastercard"
        role="img"
      >
        <circle cx="14" cy="12" r="9.5" fill="#C45335" fillOpacity="0.92" />
        <circle cx="24" cy="12" r="9.5" fill="#D99B38" fillOpacity="0.88" />
      </svg>
    );
  }

  if (brand === 'amex') {
    return (
      <svg
        viewBox="0 0 66 22"
        className={`${heightClass} w-auto`}
        aria-label="American Express"
        role="img"
      >
        <rect
          x="0.75"
          y="0.75"
          width="64.5"
          height="20.5"
          rx="3"
          fill="none"
          stroke={light ? '#E6D5BC' : '#8C6D46'}
          strokeWidth="1.25"
        />
        <text
          x="33"
          y="15"
          textAnchor="middle"
          fill={light ? '#FCFBF8' : '#1C1917'}
          fontFamily="IBM Plex Mono, monospace"
          fontWeight="600"
          fontSize="11"
          letterSpacing="1.5"
        >
          AMEX
        </text>
      </svg>
    );
  }

  if (brand === 'discover') {
    return (
      <svg
        viewBox="0 0 78 20"
        className={`${heightClass} w-auto`}
        aria-label="Discover"
        role="img"
      >
        <text
          x="0"
          y="14.5"
          fill={light ? '#FCFBF8' : '#1C1917'}
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="600"
          fontSize="11.5"
          letterSpacing="1"
        >
          DISC
        </text>
        <circle cx="40.5" cy="10.5" r="4.8" fill="#C88647" />
        <text
          x="47"
          y="14.5"
          fill={light ? '#FCFBF8' : '#1C1917'}
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="600"
          fontSize="11.5"
          letterSpacing="1"
        >
          VER
        </text>
      </svg>
    );
  }

  return (
    <span
      className={`font-serif tracking-[0.18em] uppercase ${
        compact ? 'text-[10px]' : 'text-[12px]'
      } ${light ? 'text-[#E6D5BC]' : 'text-[#8C6D46]'}`}
    >
      Aura Pay
    </span>
  );
};

const getCardSurfaceTheme = (brand: CardBrand): string => {
  switch (brand) {
    case 'visa':
      return 'bg-gradient-to-br from-[#1C1B1A] via-[#262320] to-[#151413] border-[#E6D5BC]/18';
    case 'mastercard':
      return 'bg-gradient-to-br from-[#231D1A] via-[#2C221D] to-[#171311] border-[#D8C3A5]/20';
    case 'amex':
      return 'bg-gradient-to-br from-[#352E26] via-[#28221C] to-[#1A1612] border-[#E6D5BC]/28';
    case 'discover':
      return 'bg-gradient-to-br from-[#24201C] via-[#312921] to-[#191613] border-[#D8C3A5]/22';
    default:
      return 'bg-gradient-to-br from-[#1C1917] via-[#27231F] to-[#141210] border-[#FCFBF8]/14';
  }
};

export const CardPaymentSection: React.FC<CardPaymentSectionProps> = ({
  values,
  errors,
  touched,
  savedCards,
  selectedSavedCardId,
  savedCardCvv,
  savedCardCvvError,
  saveForFuture,
  onChangeField,
  onBlurField,
  onSelectSavedCard,
  onRemoveSavedCard,
  onChangeSavedCardCvv,
  onToggleSaveForFuture,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [isCvvFocused, setIsCvvFocused] = useState(false);
  const [manualFlip, setManualFlip] = useState(false);
  const [showCvv, setShowCvv] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const selectedSavedCard = savedCards.find((c) => c.id === selectedSavedCardId) || null;
  const isNewCardMode = !selectedSavedCard;

  const activeBrand: CardBrand = selectedSavedCard
    ? selectedSavedCard.brand
    : detectCardBrand(values.number);
  const expectedCvvLen = getExpectedCvvLength(activeBrand);

  const digits = stripNonDigits(values.number);
  const isCardNumberValid =
    digits.length === getMaxCardDigits(activeBrand) && validateLuhn(digits);

  const previewGroups = selectedSavedCard
    ? selectedSavedCard.brand === 'amex'
      ? ['••••', '••••••', `•${selectedSavedCard.last4}`]
      : ['••••', '••••', '••••', selectedSavedCard.last4]
    : getCardPreviewGroups(values.number, activeBrand);

  const previewHolder = selectedSavedCard
    ? selectedSavedCard.cardholderName
    : values.cardholderName.trim() || 'CARDHOLDER NAME';

  const previewExpiry = selectedSavedCard
    ? selectedSavedCard.expiry
    : values.expiry || 'MM/YY';

  const activeCvvValue = selectedSavedCard ? savedCardCvv : values.cvv;
  const isFlipped = isCvvFocused || manualFlip;

  const cvvPreviewText = activeCvvValue
    ? showCvv || isCvvFocused
      ? activeCvvValue.padEnd(expectedCvvLen, '•')
      : '•'.repeat(activeCvvValue.length).padEnd(expectedCvvLen, '·')
    : '•'.repeat(expectedCvvLen);

  return (
    <div className="space-y-5">
      {/* Saved Cards & Add New Card Strip */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-[12px] font-sans">
          <span className="font-medium text-[#5C564E]">Select Card</span>
          <span className="text-[11px] text-[#8C6D46] font-mono">
            {savedCards.length} saved on this device
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {savedCards.map((card) => {
            const isSelected = selectedSavedCardId === card.id;
            return (
              <div
                key={card.id}
                className={`relative rounded-xl border transition-colors ${
                  isSelected
                    ? 'border-[#1C1917] bg-[#F6F4EF]'
                    : 'border-[#1C1917]/12 bg-[#FCFBF8] hover:border-[#8C6D46]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectSavedCard(card.id);
                    setManualFlip(false);
                  }}
                  aria-pressed={isSelected}
                  className="w-full p-3 pr-8 text-left cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <CardBrandLogo brand={card.brand} light={false} compact />
                    {isSelected && (
                      <span className="w-4 h-4 rounded-full bg-[#1C1917] text-[#FCFBF8] flex items-center justify-center shrink-0">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>
                  <div className="font-mono tabular-nums text-[12px] font-medium text-[#1C1917] mt-2">
                    •••• {card.last4}
                  </div>
                  <div className="font-sans text-[11px] text-[#5C564E] mt-0.5 truncate">
                    Exp {card.expiry}
                  </div>
                </button>
                {savedCards.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onRemoveSavedCard(card.id)}
                    aria-label={`Remove saved ${getCardBrandLabel(card.brand)} ending in ${card.last4}`}
                    className="absolute bottom-2.5 right-2.5 p-1 text-[#5C564E]/70 hover:text-red-700 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}

          <button
            type="button"
            id="checkout-new-card-btn"
            aria-pressed={isNewCardMode}
            onClick={() => {
              onSelectSavedCard(null);
              setManualFlip(false);
            }}
            className={`p-3 rounded-xl border text-left flex flex-col justify-between min-h-[82px] transition-colors cursor-pointer ${
              isNewCardMode
                ? 'border-[#1C1917] bg-[#1C1917] text-[#FCFBF8]'
                : 'border-dashed border-[#1C1917]/25 bg-[#FCFBF8] text-[#1C1917] hover:border-[#8C6D46]'
            }`}
          >
            <Plus
              className={`w-4 h-4 ${isNewCardMode ? 'text-[#E6D5BC]' : 'text-[#8C6D46]'}`}
            />
            <div>
              <div className="text-[12px] font-sans font-medium">New Card</div>
              <div
                className={`text-[11px] font-sans ${
                  isNewCardMode ? 'text-[#FCFBF8]/70' : 'text-[#5C564E]'
                }`}
              >
                Debit or Credit
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Interactive 3D Brushed Metallic Card Preview */}
      <div className="space-y-2">
        <div className="card-perspective w-full max-w-[380px] mx-auto">
          <motion.div
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={
              shouldReduceMotion
                ? { duration: 0.01 }
                : { type: 'spring', stiffness: 220, damping: 24 }
            }
            className="card-preserve-3d relative w-full aspect-[1.586/1]"
          >
            {/* FRONT FACE */}
            <div
              className={`card-backface-hidden absolute inset-0 rounded-2xl border p-5 sm:p-6 text-[#FCFBF8] flex flex-col justify-between overflow-hidden shadow-[0_22px_45px_-20px_rgba(28,25,23,0.65)] ${getCardSurfaceTheme(
                activeBrand
              )}`}
            >
              {/* Subtle metallic sheen overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[radial-gradient(circle,rgba(230,213,188,0.14)_0%,transparent_70%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-28 -left-20 w-56 h-56 rounded-full bg-[radial-gradient(circle,rgba(140,109,70,0.16)_0%,transparent_70%)]"
              />

              {/* Top Row: EMV Chip + Contactless + Detected Brand */}
              <div className="relative z-10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {/* Metallic EMV Chip SVG */}
                  <svg
                    viewBox="0 0 42 32"
                    className="w-10 h-7.5 shrink-0"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="auraChipGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#E6D5BC" />
                        <stop offset="50%" stopColor="#B89668" />
                        <stop offset="100%" stopColor="#8C6D46" />
                      </linearGradient>
                    </defs>
                    <rect
                      x="1"
                      y="1"
                      width="40"
                      height="30"
                      rx="5"
                      fill="url(#auraChipGrad)"
                      stroke="#FCFBF8"
                      strokeOpacity="0.25"
                      strokeWidth="1"
                    />
                    <path
                      d="M14 1v30M28 1v30M1 11h13M28 11h13M1 21h13M28 21h13"
                      stroke="#1C1917"
                      strokeOpacity="0.38"
                      strokeWidth="1.1"
                      fill="none"
                    />
                  </svg>

                  {/* Contactless Wave Icon */}
                  <svg
                    viewBox="0 0 20 20"
                    className="w-4 h-4 text-[#E6D5BC]/65"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M7.5 13.5a4.8 4.8 0 0 0 0-7" />
                    <path d="M10.5 15.5a7.8 7.8 0 0 0 0-11" />
                    <path d="M13.5 17.5a10.8 10.8 0 0 0 0-15" />
                  </svg>
                </div>

                <div className="flex items-center gap-2">
                  <CardBrandLogo brand={activeBrand} light />
                </div>
              </div>

              {/* Middle Row: Grouped Card Number */}
              <div
                className={`relative z-10 flex items-center justify-between gap-2 font-mono tabular-nums text-[17px] sm:text-[20px] tracking-[0.12em] rounded-lg px-2 py-1.5 -mx-2 transition-colors ${
                  focusedField === 'number' ? 'bg-[#FCFBF8]/10' : ''
                }`}
              >
                {previewGroups.map((group, idx) => (
                  <span key={`${activeBrand}-g-${idx}`} className="text-[#FCFBF8]">
                    {group}
                  </span>
                ))}
              </div>

              {/* Bottom Row: Cardholder & Expiry */}
              <div className="relative z-10 flex items-end justify-between gap-4">
                <div
                  className={`min-w-0 rounded-md px-1.5 py-0.5 -mx-1.5 transition-colors ${
                    focusedField === 'cardholderName' ? 'bg-[#FCFBF8]/10' : ''
                  }`}
                >
                  <div className="text-[9px] font-sans uppercase tracking-[0.14em] text-[#E6D5BC]/65">
                    Cardholder
                  </div>
                  <div className="font-sans text-[12px] sm:text-[13px] font-medium uppercase tracking-[0.08em] text-[#FCFBF8] truncate max-w-[205px] mt-0.5">
                    {previewHolder}
                  </div>
                </div>

                <div
                  className={`shrink-0 text-right rounded-md px-1.5 py-0.5 -mx-1.5 transition-colors ${
                    focusedField === 'expiry' ? 'bg-[#FCFBF8]/10' : ''
                  }`}
                >
                  <div className="text-[9px] font-sans uppercase tracking-[0.14em] text-[#E6D5BC]/65">
                    Expires
                  </div>
                  <div className="font-mono tabular-nums text-[13px] tracking-[0.08em] text-[#FCFBF8] mt-0.5">
                    {previewExpiry}
                  </div>
                </div>
              </div>
            </div>

            {/* BACK FACE */}
            <div
              className={`card-backface-hidden card-rotate-y-180 absolute inset-0 rounded-2xl border text-[#FCFBF8] flex flex-col justify-between overflow-hidden shadow-[0_22px_45px_-20px_rgba(28,25,23,0.65)] ${getCardSurfaceTheme(
                activeBrand
              )}`}
            >
              {/* Magnetic Stripe */}
              <div className="w-full h-11 bg-[#0B0A09] mt-5 border-y border-[#FCFBF8]/8" />

              {/* Signature & CVV Strip */}
              <div className="px-5 sm:px-6 space-y-2">
                <div className="flex items-center justify-between text-[9px] font-sans uppercase tracking-[0.14em] text-[#E6D5BC]/65">
                  <span>Authorized Signature</span>
                  <span>{activeBrand === 'amex' ? '4-Digit CID' : 'Security Code'}</span>
                </div>
                <div className="flex items-center rounded-md overflow-hidden border border-[#FCFBF8]/15">
                  <div className="flex-1 h-9 bg-[#EFECE5] px-3 flex items-center">
                    <span className="font-serif italic text-[14px] text-[#1C1917]/75 truncate">
                      {previewHolder}
                    </span>
                  </div>
                  <div className="w-20 h-9 bg-[#FCFBF8] border-l border-[#1C1917]/15 flex items-center justify-center">
                    <span className="font-mono tabular-nums text-[14px] font-semibold tracking-[0.16em] text-[#1C1917]">
                      {cvvPreviewText}
                    </span>
                  </div>
                </div>
              </div>

              {/* Back Footer */}
              <div className="px-5 sm:px-6 pb-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-[10px] font-sans text-[#FCFBF8]/65">
                  <Lock className="w-3 h-3 text-[#E6D5BC]" />
                  <span>Encrypted 256-bit TLS · Tokenized</span>
                </div>
                <CardBrandLogo brand={activeBrand} light compact />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Subtle Flip Control */}
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => setManualFlip((prev) => !prev)}
            className="text-[11px] font-sans text-[#5C564E] hover:text-[#1C1917] inline-flex items-center gap-1.5 py-1 px-2.5 rounded-full transition-colors cursor-pointer"
          >
            <RotateCw className="w-3 h-3 text-[#8C6D46]" />
            <span>{isFlipped ? 'Show card front' : 'Flip to inspect security code'}</span>
          </button>
        </div>
      </div>

      {/* SAVED CARD SECURITY CODE CONFIRMATION OR FULL NEW CARD FORM */}
      {selectedSavedCard ? (
        <div className="p-4 sm:p-5 rounded-xl bg-[#F6F4EF] border border-[#1C1917]/10 space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[13px] font-sans font-semibold text-[#1C1917]">
                {getCardBrandLabel(selectedSavedCard.brand)} ending in {selectedSavedCard.last4}
              </div>
              <div className="text-[12px] font-sans text-[#5C564E]">
                {selectedSavedCard.cardholderName} · Expires {selectedSavedCard.expiry}
              </div>
            </div>
            <span className="text-[11px] font-mono text-[#2C5E46] font-medium">Verified</span>
          </div>

          <div className="space-y-1.5 max-w-[240px]">
            <label
              htmlFor="saved-card-cvv"
              className="text-[12px] font-sans font-medium text-[#5C564E] block"
            >
              Confirm {expectedCvvLen}-digit Security Code
            </label>
            <div className="relative">
              <input
                id="saved-card-cvv"
                type={showCvv ? 'text' : 'password'}
                inputMode="numeric"
                autoComplete="cc-csc"
                maxLength={expectedCvvLen}
                placeholder={'•'.repeat(expectedCvvLen)}
                value={savedCardCvv}
                onFocus={() => {
                  setIsCvvFocused(true);
                  setFocusedField('cvv');
                }}
                onBlur={() => {
                  setIsCvvFocused(false);
                  setFocusedField(null);
                }}
                onChange={(e) =>
                  onChangeSavedCardCvv(formatCvv(e.target.value, selectedSavedCard.brand))
                }
                aria-invalid={Boolean(savedCardCvvError)}
                className={`w-full pl-4 pr-10 py-2.5 rounded-xl bg-[#FCFBF8] border font-mono tabular-nums text-[13px] text-[#1C1917] focus:outline-none transition-colors ${
                  savedCardCvvError
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-[#1C1917]/16 focus:border-[#8C6D46]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowCvv((prev) => !prev)}
                aria-label={showCvv ? 'Hide security code' : 'Show security code'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C564E] hover:text-[#1C1917] cursor-pointer"
              >
                {showCvv ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {savedCardCvvError && (
              <p className="text-[11px] font-sans text-red-700 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{savedCardCvvError}</span>
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Cardholder Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="checkout-card-holder"
              className="text-[12px] font-sans font-medium text-[#5C564E] block"
            >
              Name on Card
            </label>
            <input
              id="checkout-card-holder"
              type="text"
              autoComplete="cc-name"
              placeholder="Camille Laurent"
              value={values.cardholderName}
              onFocus={() => setFocusedField('cardholderName')}
              onBlur={() => {
                setFocusedField(null);
                onBlurField('cardholderName');
              }}
              onChange={(e) => onChangeField('cardholderName', e.target.value)}
              aria-invalid={Boolean(touched.cardholderName && errors.cardholderName)}
              className={`w-full px-4 py-2.5 rounded-xl bg-[#F6F4EF] border text-[13px] font-sans text-[#1C1917] placeholder:text-[#5C564E]/55 focus:outline-none transition-colors ${
                touched.cardholderName && errors.cardholderName
                  ? 'border-red-500 focus:border-red-600'
                  : 'border-[#1C1917]/15 focus:border-[#8C6D46]'
              }`}
            />
            {touched.cardholderName && errors.cardholderName && (
              <p className="text-[11px] font-sans text-red-700 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.cardholderName}</span>
              </p>
            )}
          </div>

          {/* Card Number with Live Brand Detection + Luhn Validity Check */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="checkout-card-number"
                className="text-[12px] font-sans font-medium text-[#5C564E]"
              >
                Card Number
              </label>
              {activeBrand !== 'unknown' && (
                <span className="text-[11px] font-sans text-[#8C6D46] font-medium">
                  {getCardBrandLabel(activeBrand)} detected
                </span>
              )}
            </div>
            <div className="relative">
              <input
                id="checkout-card-number"
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="0000 0000 0000 0000"
                value={values.number}
                onFocus={() => setFocusedField('number')}
                onBlur={() => {
                  setFocusedField(null);
                  onBlurField('number');
                }}
                onChange={(e) => onChangeField('number', formatCardNumber(e.target.value))}
                aria-invalid={Boolean(touched.number && errors.number)}
                className={`w-full pl-4 pr-24 py-2.5 rounded-xl bg-[#F6F4EF] border font-mono tabular-nums text-[13px] tracking-[0.06em] text-[#1C1917] placeholder:text-[#5C564E]/50 focus:outline-none transition-colors ${
                  touched.number && errors.number
                    ? 'border-red-500 focus:border-red-600'
                    : isCardNumberValid
                    ? 'border-[#2C5E46]/60 focus:border-[#2C5E46]'
                    : 'border-[#1C1917]/15 focus:border-[#8C6D46]'
                }`}
              />

              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 pointer-events-none">
                {activeBrand !== 'unknown' && (
                  <CardBrandLogo brand={activeBrand} light={false} compact />
                )}
                {isCardNumberValid && (
                  <span
                    className="w-4 h-4 rounded-full bg-[#2C5E46] text-[#FCFBF8] flex items-center justify-center"
                    aria-label="Valid card number"
                  >
                    <Check className="w-2.5 h-2.5" />
                  </span>
                )}
              </div>
            </div>
            {touched.number && errors.number && (
              <p className="text-[11px] font-sans text-red-700 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.number}</span>
              </p>
            )}
          </div>

          {/* Expiry, Security Code, Billing ZIP */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="checkout-card-expiry"
                className="text-[12px] font-sans font-medium text-[#5C564E] block"
              >
                Expiration
              </label>
              <input
                id="checkout-card-expiry"
                type="text"
                inputMode="numeric"
                autoComplete="cc-exp"
                maxLength={5}
                placeholder="MM/YY"
                value={values.expiry}
                onFocus={() => setFocusedField('expiry')}
                onBlur={() => {
                  setFocusedField(null);
                  onBlurField('expiry');
                }}
                onChange={(e) => onChangeField('expiry', formatExpiry(e.target.value))}
                aria-invalid={Boolean(touched.expiry && errors.expiry)}
                className={`w-full px-3.5 py-2.5 rounded-xl bg-[#F6F4EF] border font-mono tabular-nums text-[13px] text-[#1C1917] placeholder:text-[#5C564E]/50 focus:outline-none transition-colors ${
                  touched.expiry && errors.expiry
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-[#1C1917]/15 focus:border-[#8C6D46]'
                }`}
              />
              {touched.expiry && errors.expiry && (
                <p className="text-[11px] font-sans text-red-700 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.expiry}</span>
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="checkout-card-cvv"
                className="text-[12px] font-sans font-medium text-[#5C564E] block"
              >
                {activeBrand === 'amex' ? 'CID (4 digits)' : 'CVC / CVV'}
              </label>
              <div className="relative">
                <input
                  id="checkout-card-cvv"
                  type={showCvv ? 'text' : 'password'}
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  maxLength={expectedCvvLen}
                  placeholder={'•'.repeat(expectedCvvLen)}
                  value={values.cvv}
                  onFocus={() => {
                    setIsCvvFocused(true);
                    setFocusedField('cvv');
                  }}
                  onBlur={() => {
                    setIsCvvFocused(false);
                    setFocusedField(null);
                    onBlurField('cvv');
                  }}
                  onChange={(e) => onChangeField('cvv', formatCvv(e.target.value, activeBrand))}
                  aria-invalid={Boolean(touched.cvv && errors.cvv)}
                  className={`w-full pl-3.5 pr-9 py-2.5 rounded-xl bg-[#F6F4EF] border font-mono tabular-nums text-[13px] text-[#1C1917] placeholder:text-[#5C564E]/50 focus:outline-none transition-colors ${
                    touched.cvv && errors.cvv
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-[#1C1917]/15 focus:border-[#8C6D46]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowCvv((prev) => !prev)}
                  aria-label={showCvv ? 'Hide security code' : 'Show security code'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5C564E] hover:text-[#1C1917] cursor-pointer"
                >
                  {showCvv ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              {touched.cvv && errors.cvv && (
                <p className="text-[11px] font-sans text-red-700 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.cvv}</span>
                </p>
              )}
            </div>

            <div className="col-span-2 sm:col-span-1 space-y-1.5">
              <label
                htmlFor="checkout-card-zip"
                className="text-[12px] font-sans font-medium text-[#5C564E] block"
              >
                Billing ZIP
              </label>
              <input
                id="checkout-card-zip"
                type="text"
                autoComplete="postal-code"
                maxLength={10}
                placeholder="90013"
                value={values.postalCode}
                onFocus={() => setFocusedField('postalCode')}
                onBlur={() => {
                  setFocusedField(null);
                  onBlurField('postalCode');
                }}
                onChange={(e) => onChangeField('postalCode', e.target.value)}
                aria-invalid={Boolean(touched.postalCode && errors.postalCode)}
                className={`w-full px-3.5 py-2.5 rounded-xl bg-[#F6F4EF] border font-mono tabular-nums text-[13px] text-[#1C1917] placeholder:text-[#5C564E]/50 focus:outline-none transition-colors ${
                  touched.postalCode && errors.postalCode
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-[#1C1917]/15 focus:border-[#8C6D46]'
                }`}
              />
              {touched.postalCode && errors.postalCode && (
                <p className="text-[11px] font-sans text-red-700 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.postalCode}</span>
                </p>
              )}
            </div>
          </div>

          {/* Save Card Checkbox */}
          <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={saveForFuture}
              onChange={(e) => onToggleSaveForFuture(e.target.checked)}
              className="w-4 h-4 rounded accent-[#1C1917] cursor-pointer"
            />
            <span className="text-[12px] font-sans text-[#5C564E]">
              Save this card securely for faster roastery pickup
            </span>
          </label>
        </div>
      )}

      {/* Accepted Networks Footer */}
      <div className="pt-3 border-t border-[#1C1917]/8 flex flex-wrap items-center justify-between gap-2 text-[11px] font-sans text-[#5C564E]">
        <div className="flex items-center gap-1.5">
          <Lock className="w-3 h-3 text-[#8C6D46]" />
          <span>256-bit TLS encrypted · Instant bar authorization</span>
        </div>
        <div className="flex items-center gap-3 opacity-80">
          <CardBrandLogo brand="visa" light={false} compact />
          <CardBrandLogo brand="mastercard" light={false} compact />
          <CardBrandLogo brand="amex" light={false} compact />
          <CardBrandLogo brand="discover" light={false} compact />
        </div>
      </div>
    </div>
  );
};
