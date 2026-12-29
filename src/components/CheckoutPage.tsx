import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  MapPin,
  Clock,
  CreditCard,
  Smartphone,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Trash2,
  Plus,
  Minus,
  Printer,
  Check,
  AlertTriangle,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useCart } from '../context/CartContext';
import { STORE_LOCATIONS } from '../data/coffeeData';
import { PageType, Order } from '../types';
import { handleImageError } from '../utils/imageFallback';
import { formatRecipeSummary, FREE_COURIER_THRESHOLD, COURIER_FEE } from '../utils/pricingUtils';
import {
  CardFormValues,
  CardFieldErrors,
  SavedCard,
  detectCardBrand,
  getCardBrandLabel,
  stripNonDigits,
  validateCardForm,
  validateCvv,
} from '../utils/cardUtils';
import { CardPaymentSection } from './CardPaymentSection';
import { KineticTextRoll, KineticCounter } from './KineticTypography';

interface CheckoutPageProps {
  onNavigate: (page: PageType) => void;
}

type CheckoutStep = 1 | 2 | 3;

const STEPS: { id: CheckoutStep; num: string; label: string }[] = [
  { id: 1, num: '01', label: 'Fulfillment' },
  { id: 2, num: '02', label: 'Guest & Gratuity' },
  { id: 3, num: '03', label: 'Payment' },
];

const SAVED_CARDS_STORAGE_KEY = 'aura_saved_cards_v1';

const DEFAULT_SAVED_CARDS: SavedCard[] = [
  {
    id: 'saved-visa-4242',
    brand: 'visa',
    last4: '4242',
    expiry: '08/29',
    cardholderName: 'Camille Laurent',
    postalCode: '90013',
    label: 'Visa •••• 4242',
  },
  {
    id: 'saved-amex-0005',
    brand: 'amex',
    last4: '0005',
    expiry: '11/28',
    cardholderName: 'Camille Laurent',
    postalCode: '90013',
    label: 'American Express •••• 0005',
  },
];

const loadSavedCards = (): SavedCard[] => {
  try {
    const raw = localStorage.getItem(SAVED_CARDS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // ignore storage failures
  }
  return DEFAULT_SAVED_CARDS;
};

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ onNavigate }) => {
  const {
    items,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    discount,
    deliveryFee,
    tax,
    total,
    promoCode,
    applyPromoCode,
    removePromoCode,
    fulfillmentType,
    setFulfillmentType,
    selectedLocationId,
    setSelectedLocationId,
    deliveryAddress,
    setDeliveryAddress,
    customerInfo,
    setCustomerInfo,
    tipPercent,
    setTipPercent,
    calculatedTip,
    submitOrder,
    cancelOrder,
    dismissActiveOrder,
    activeOrder,
  } = useCart();

  const shouldReduceMotion = useReducedMotion();
  const [currentStep, setCurrentStep] = useState<CheckoutStep>(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple_pay' | 'google_pay'>('card');

  // Saved cards & new card form state
  const [savedCards, setSavedCards] = useState<SavedCard[]>(() => loadSavedCards());
  const [selectedSavedCardId, setSelectedSavedCardId] = useState<string | null>(null);
  const [savedCardCvv, setSavedCardCvv] = useState<string>('');
  const [savedCardCvvError, setSavedCardCvvError] = useState<string | undefined>(undefined);
  const [saveForFuture, setSaveForFuture] = useState<boolean>(true);

  const [cardValues, setCardValues] = useState<CardFormValues>({
    cardholderName: customerInfo.name || '',
    number: '',
    expiry: '',
    cvv: '',
    postalCode: '',
  });
  const [cardTouched, setCardTouched] = useState<Partial<Record<keyof CardFormValues, boolean>>>(
    {}
  );
  const [cardErrors, setCardErrors] = useState<CardFieldErrors>({});

  const [isProcessing, setIsProcessing] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [promoMsg, setPromoMsg] = useState<{ success: boolean; text: string } | null>(null);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [stepError, setStepError] = useState<string | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(600);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const selectedLocation =
    STORE_LOCATIONS.find((loc) => loc.id === selectedLocationId) || STORE_LOCATIONS[0];

  const activeReceipt =
    completedOrder || (activeOrder && activeOrder.status !== 'completed' ? activeOrder : null);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_CARDS_STORAGE_KEY, JSON.stringify(savedCards));
    } catch {
      // ignore
    }
  }, [savedCards]);

  // Keep cardholder synced if user updates name on Step 2 and hasn't manually edited cardholder
  useEffect(() => {
    if (!cardTouched.cardholderName && customerInfo.name) {
      setCardValues((prev) => ({ ...prev, cardholderName: customerInfo.name }));
    }
  }, [customerInfo.name, cardTouched.cardholderName]);

  useEffect(() => {
    if (!activeReceipt) return;
    if (
      activeReceipt.status === 'ready' ||
      activeReceipt.status === 'completed' ||
      activeReceipt.status === 'cancelled'
    ) {
      setSecondsRemaining(0);
      return;
    }
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [activeReceipt?.orderId, activeReceipt?.status]);

  useEffect(() => {
    if (!showCancelModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowCancelModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showCancelModal]);

  const formatCountdown = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins}:${remainder < 10 ? '0' : ''}${remainder}`;
  };

  const handleCopyOrderId = (id: string) => {
    try {
      navigator.clipboard.writeText(id);
      setCopiedOrderId(true);
      setTimeout(() => setCopiedOrderId(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const res = applyPromoCode(promoInput.trim());
    setPromoMsg({ success: res.success, text: res.message });
    if (res.success) setPromoInput('');
  };

  const goToStep = (target: CheckoutStep) => {
    setStepError(null);
    setDirection(target > currentStep ? 1 : -1);
    setCurrentStep(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNextFromStep1 = () => {
    setStepError(null);
    if (fulfillmentType === 'delivery' && !deliveryAddress.trim()) {
      setStepError('Please provide a street address for local courier delivery.');
      return;
    }
    goToStep(2);
  };

  const handleNextFromStep2 = () => {
    setStepError(null);
    if (!customerInfo.name.trim()) {
      setStepError('Please enter your name for bar pickup or delivery.');
      return;
    }
    if (!customerInfo.email.trim() || !customerInfo.email.includes('@')) {
      setStepError('Please enter a valid email address for your receipt.');
      return;
    }
    goToStep(3);
  };

  const handleCardFieldChange = (field: keyof CardFormValues, value: string) => {
    const nextValues = { ...cardValues, [field]: value };
    setCardValues(nextValues);
    if (stepError) setStepError(null);

    if (cardTouched[field]) {
      const validation = validateCardForm(nextValues);
      setCardErrors(validation.errors);
    }
  };

  const handleCardFieldBlur = (field: keyof CardFormValues) => {
    setCardTouched((prev) => ({ ...prev, [field]: true }));
    const validation = validateCardForm(cardValues);
    setCardErrors(validation.errors);
  };

  const handleSelectSavedCard = (cardId: string | null) => {
    setSelectedSavedCardId(cardId);
    setSavedCardCvv('');
    setSavedCardCvvError(undefined);
    setStepError(null);
  };

  const handleRemoveSavedCard = (cardId: string) => {
    setSavedCards((prev) => prev.filter((c) => c.id !== cardId));
    if (selectedSavedCardId === cardId) {
      setSelectedSavedCardId(null);
      setSavedCardCvv('');
      setSavedCardCvvError(undefined);
    }
  };

  const handlePlaceOrder = () => {
    setStepError(null);
    if (isProcessing) return;

    if (items.length === 0) {
      setStepError('Your bag is currently empty.');
      return;
    }
    if (typeof window !== 'undefined' && !window.navigator.onLine) {
      setStepError('You appear to be offline. Please reconnect to place your order.');
      return;
    }

    let paymentSummary =
      paymentMethod === 'apple_pay'
        ? 'Apple Pay'
        : paymentMethod === 'google_pay'
        ? 'Google Pay'
        : 'Card';

    if (paymentMethod === 'card') {
      const activeSavedCard = savedCards.find((c) => c.id === selectedSavedCardId);
      if (activeSavedCard) {
        const cvvCheck = validateCvv(savedCardCvv, activeSavedCard.brand);
        if (!cvvCheck.valid) {
          setSavedCardCvvError(cvvCheck.message);
          setStepError('Please enter the security code for your selected card.');
          return;
        }
        paymentSummary = `${getCardBrandLabel(activeSavedCard.brand)} •••• ${activeSavedCard.last4}`;
      } else {
        const allTouched: Record<keyof CardFormValues, boolean> = {
          cardholderName: true,
          number: true,
          expiry: true,
          cvv: true,
          postalCode: true,
        };
        setCardTouched(allTouched);
        const validation = validateCardForm(cardValues);
        setCardErrors(validation.errors);
        if (!validation.isValid) {
          setStepError('Please review the highlighted card fields before placing your order.');
          return;
        }
        const digits = stripNonDigits(cardValues.number);
        const last4 = digits.slice(-4);
        const brand = detectCardBrand(digits);
        paymentSummary = `${getCardBrandLabel(brand)} •••• ${last4}`;

        if (saveForFuture) {
          const alreadyExists = savedCards.some(
            (c) => c.brand === brand && c.last4 === last4 && c.expiry === cardValues.expiry
          );
          if (!alreadyExists) {
            const newSaved: SavedCard = {
              id: `saved-${brand}-${last4}-${Date.now()}`,
              brand,
              last4,
              expiry: cardValues.expiry,
              cardholderName: cardValues.cardholderName.trim(),
              postalCode: cardValues.postalCode.trim(),
              label: `${getCardBrandLabel(brand)} •••• ${last4}`,
            };
            setSavedCards((prev) => [newSaved, ...prev].slice(0, 4));
          }
        }
      }
    }

    setIsProcessing(true);

    setTimeout(() => {
      if (typeof window !== 'undefined' && !window.navigator.onLine) {
        setIsProcessing(false);
        setStepError('Connection was interrupted during processing. Please try again.');
        return;
      }

      const order = submitOrder(paymentMethod, paymentSummary);
      setIsProcessing(false);
      setCompletedOrder(order);
      setSecondsRemaining(order.estimatedMinutes * 60);

      try {
        confetti({
          particleCount: 55,
          spread: 60,
          origin: { y: 0.55 },
          colors: ['#1C1917', '#8C6D46', '#D8C3A5', '#EFECE5'],
        });
      } catch {
        // Safe fallback
      }
    }, 850);
  };

  const stepVariants = {
    enter: (dir: number) =>
      shouldReduceMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: dir * 20 },
    center: { opacity: 1, x: 0 },
    exit: (dir: number) =>
      shouldReduceMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: dir * -20 },
  };

  // 1. ORDER CONFIRMATION RECEIPT VIEW
  if (activeReceipt) {
    const currentLevel =
      activeReceipt.status === 'placed'
        ? 1
        : activeReceipt.status === 'grinding'
        ? 2
        : activeReceipt.status === 'brewing'
        ? 3
        : 4;

    return (
      <div className="py-12 sm:py-16 px-5 sm:px-10 max-w-4xl mx-auto space-y-10">
        <div className="text-center max-w-xl mx-auto space-y-2.5">
          <div className="text-[12px] font-sans font-medium text-[#2C5E46]">
            {activeReceipt.status === 'cancelled' ? 'Order Cancelled' : 'Order Confirmed'}
          </div>
          <h1 className="font-serif font-light text-4xl sm:text-5xl text-[#1C1917]">
            Thank you, {activeReceipt.customer.name}
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-2 font-sans text-[13px] text-[#5C564E]">
            <span>
              Order <strong className="font-mono text-[#1C1917]">#{activeReceipt.orderId}</strong> ·{' '}
              {activeReceipt.date}
            </span>
            {activeReceipt.paymentSummary && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[12px] text-[#1C1917]">
                  {activeReceipt.paymentSummary}
                </span>
              </>
            )}
            <button
              type="button"
              onClick={() => handleCopyOrderId(activeReceipt.orderId)}
              className="text-[12px] font-medium text-[#8C6D46] hover:underline cursor-pointer"
            >
              {copiedOrderId ? 'Copied' : 'Copy ID'}
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-[#FCFBF8] border border-[#1C1917]/10 overflow-hidden">
          <div className="p-6 sm:p-8 bg-[#F6F4EF] border-b border-[#1C1917]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#FCFBF8] border border-[#1C1917]/12 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-[#8C6D46]" />
              </div>
              <div>
                <div className="text-[12px] font-sans text-[#5C564E]">
                  Estimated Ready Time
                </div>
                <div className="font-mono tabular-nums text-3xl font-normal text-[#1C1917]">
                  {formatCountdown(secondsRemaining)}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 font-sans text-[13px] text-[#5C564E]">
              <MapPin className="w-4 h-4 text-[#8C6D46] shrink-0" />
              <span>
                {activeReceipt.fulfillmentType === 'pickup'
                  ? `Pickup · ${activeReceipt.pickupLocation}`
                  : `Courier · ${activeReceipt.customer.address}`}
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-8">
            {activeReceipt.status === 'cancelled' ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-center justify-between font-sans text-[13px]">
                <span className="font-medium">
                  Order cancelled prior to preparation. Authorization has been voided.
                </span>
                <span className="font-mono text-[12px]">Refunded</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {[
                  { title: 'Order Received', subtitle: 'Sent to bar queue', stepLevel: 1 },
                  { title: 'Grinding', subtitle: 'Freshly dosed beans', stepLevel: 2 },
                  { title: 'Brewing', subtitle: 'Espresso & microfoam', stepLevel: 3 },
                  { title: 'Ready', subtitle: 'At pickup counter', stepLevel: 4 },
                ].map((step) => {
                  const isCurrent = currentLevel === step.stepLevel;
                  const isDone =
                    currentLevel > step.stepLevel ||
                    activeReceipt.status === 'ready' ||
                    activeReceipt.status === 'completed';

                  return (
                    <div
                      key={step.title}
                      className={`pt-3 border-t-2 space-y-1 transition-opacity ${
                        isDone
                          ? 'border-[#2C5E46] opacity-100'
                          : isCurrent
                          ? 'border-[#8C6D46] opacity-100'
                          : 'border-[#1C1917]/10 opacity-45'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-[#8C6D46]">0{step.stepLevel}</span>
                        {isDone ? (
                          <Check className="w-3.5 h-3.5 text-[#2C5E46]" />
                        ) : isCurrent ? (
                          <span className="text-[#8C6D46] font-sans font-medium">In progress</span>
                        ) : null}
                      </div>
                      <h4 className="font-serif text-[18px] font-normal text-[#1C1917]">
                        {step.title}
                      </h4>
                      <p className="font-sans text-[12px] text-[#5C564E]">{step.subtitle}</p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-6 border-t border-[#1C1917]/10 space-y-4">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-serif text-2xl font-light text-[#1C1917]">Order Receipt</h3>
                {activeReceipt.paymentSummary && (
                  <span className="text-[12px] font-sans text-[#5C564E]">
                    Paid with{' '}
                    <strong className="font-mono text-[#1C1917]">
                      {activeReceipt.paymentSummary}
                    </strong>
                  </span>
                )}
              </div>
              <div className="divide-y divide-[#1C1917]/8">
                {activeReceipt.items.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        onError={handleImageError}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-lg object-cover bg-[#EFECE5] shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="font-serif text-[17px] text-[#1C1917] truncate">
                          {item.product.name}
                        </h4>
                        <p className="font-sans text-[12px] text-[#5C564E]">
                          Qty {item.quantity} · {formatRecipeSummary(item.recipe)}
                        </p>
                        {item.recipe?.notes && (
                          <p className="font-serif italic text-[12px] text-[#8C6D46]">
                            Note: &ldquo;{item.recipe.notes}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="font-mono tabular-nums text-[13px] text-[#1C1917] shrink-0">
                      ${item.totalPrice.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#1C1917]/10 space-y-1.5 font-sans text-[13px] text-[#5C564E]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums text-[#1C1917]">
                    ${activeReceipt.subtotal.toFixed(2)}
                  </span>
                </div>
                {activeReceipt.discount > 0 && (
                  <div className="flex justify-between text-[#2C5E46]">
                    <span>Discount</span>
                    <span className="font-mono tabular-nums">
                      -${activeReceipt.discount.toFixed(2)}
                    </span>
                  </div>
                )}
                {activeReceipt.deliveryFee > 0 && (
                  <div className="flex justify-between">
                    <span>Local Courier</span>
                    <span className="font-mono tabular-nums text-[#1C1917]">
                      ${activeReceipt.deliveryFee.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span className="font-mono tabular-nums text-[#1C1917]">
                    ${activeReceipt.tax.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Barista Gratuity</span>
                  <span className="font-mono tabular-nums text-[#1C1917]">
                    ${activeReceipt.tip.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-baseline text-[#1C1917] pt-3 border-t border-[#1C1917]/10">
                  <span className="font-serif text-xl">Total Paid</span>
                  <span className="font-mono tabular-nums text-xl font-medium">
                    ${activeReceipt.total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#1C1917]/10">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    try {
                      window.print();
                    } catch {
                      // ignore
                    }
                  }}
                  className="px-5 py-2.5 min-h-[42px] rounded-full border border-[#1C1917]/20 text-[12px] font-sans font-medium text-[#1C1917] hover:border-[#1C1917] transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Receipt</span>
                </button>

                {activeReceipt.status !== 'cancelled' &&
                  activeReceipt.status !== 'ready' &&
                  activeReceipt.status !== 'completed' && (
                    <button
                      type="button"
                      onClick={() => setShowCancelModal(true)}
                      className="px-4 py-2.5 min-h-[42px] rounded-full border border-red-200 text-red-700 hover:bg-red-50 text-[12px] font-sans font-medium transition-colors cursor-pointer"
                    >
                      Cancel Order
                    </button>
                  )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setCompletedOrder(null);
                  dismissActiveOrder();
                  setCurrentStep(1);
                  onNavigate('menu');
                }}
                className="px-6 py-2.5 min-h-[42px] rounded-full bg-[#1C1917] text-[#FCFBF8] hover:bg-[#332E29] text-[12px] font-sans font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>Order Again</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#D8C3A5]" />
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {showCancelModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCancelModal(false)}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1917]/60 backdrop-blur-xs"
              role="dialog"
              aria-modal="true"
            >
              <motion.div
                onClick={(e) => e.stopPropagation()}
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.97, y: 8 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-md bg-[#FCFBF8] rounded-2xl p-6 sm:p-7 border border-[#1C1917]/15 shadow-[0_24px_60px_rgba(28,25,23,0.3)] space-y-5"
              >
                <div className="flex items-start justify-between">
                  <div className="w-11 h-11 rounded-full bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCancelModal(false)}
                    className="p-1.5 text-[#5C564E] hover:text-[#1C1917] rounded-full cursor-pointer"
                    aria-label="Close modal"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-serif text-2xl font-light text-[#1C1917]">
                    Cancel this order?
                  </h3>
                  <p className="font-sans text-[13px] text-[#5C564E] leading-relaxed">
                    Cancelling order{' '}
                    <span className="font-mono text-[#1C1917] font-medium">
                      #{activeReceipt.orderId}
                    </span>{' '}
                    will remove it from the bar queue and reverse your payment authorization.
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowCancelModal(false)}
                    className="flex-1 py-2.5 min-h-[42px] rounded-full border border-[#1C1917]/20 text-[#1C1917] hover:border-[#1C1917] text-[12px] font-sans font-medium transition-colors cursor-pointer"
                  >
                    Keep Order
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      cancelOrder(activeReceipt.orderId);
                      setShowCancelModal(false);
                    }}
                    className="flex-1 py-2.5 min-h-[42px] rounded-full bg-red-700 text-white hover:bg-red-800 text-[12px] font-sans font-medium transition-colors cursor-pointer"
                  >
                    Cancel Order
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // 2. EMPTY BAG VIEW
  if (items.length === 0) {
    return (
      <div className="py-20 sm:py-28 px-5 sm:px-10 max-w-lg mx-auto text-center space-y-5">
        <div className="text-[12px] font-sans font-medium text-[#8C6D46]">Checkout</div>
        <h1 className="font-serif font-light text-4xl sm:text-5xl text-[#1C1917]">
          Your bag is empty
        </h1>
        <p className="font-sans text-[14px] text-[#5C564E] leading-relaxed">
          Browse our seasonal menu of single-origin pour-overs, signature espresso drinks, and fresh whole-bean roasts to begin an order.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="px-7 py-3 min-h-[44px] rounded-full bg-[#1C1917] text-[#FCFBF8] hover:bg-[#332E29] text-[13px] font-sans font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span>Explore the Menu</span>
            <ArrowRight className="w-4 h-4 text-[#D8C3A5]" />
          </button>
        </div>
      </div>
    );
  }

  // 3. GUIDED 3-STEP ANIMATED CHECKOUT VIEW
  return (
    <div className="py-10 sm:py-16 px-5 sm:px-10 max-w-[1440px] mx-auto space-y-10">
      <div className="max-w-3xl space-y-2 pb-6 border-b border-[#1C1917]/10">
        <div className="text-[12px] font-sans font-medium text-[#8C6D46]">
          Guided Checkout · Step 0{currentStep} of 03
        </div>
        <h1 className="font-serif font-light text-4xl sm:text-5xl text-[#1C1917]">
          <KineticTextRoll text="Complete Your Order" />
        </h1>
        <p className="font-sans text-[15px] text-[#5C564E]">
          Three quiet steps from bar selection to direct roastery dispatch.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column (7 cols): Single-elevation guided 3-step studio */}
        <div className="lg:col-span-7 bg-[#FCFBF8] border border-[#1C1917]/10 rounded-2xl overflow-hidden">
          {/* Animated Progress Hairline */}
          <div className="w-full h-[2px] bg-[#1C1917]/8">
            <motion.div
              className="h-full bg-[#8C6D46]"
              initial={false}
              animate={{ width: `${(currentStep / 3) * 100}%` }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>

          {/* Interactive Stepper Rail */}
          <nav
            aria-label="Checkout steps"
            className="grid grid-cols-3 border-b border-[#1C1917]/10 bg-[#F6F4EF]/60"
          >
            {STEPS.map((step) => {
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;
              const canJump = isCompleted;

              return (
                <button
                  key={step.id}
                  type="button"
                  disabled={!canJump && !isActive}
                  onClick={() => canJump && goToStep(step.id)}
                  className={`relative px-4 sm:px-6 py-4 text-left flex items-center gap-2.5 transition-colors disabled:opacity-100 ${
                    canJump ? 'cursor-pointer hover:bg-[#EFECE5]/70' : 'cursor-default'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full text-[11px] font-mono tabular-nums flex items-center justify-center shrink-0 transition-colors ${
                      isCompleted
                        ? 'bg-[#2C5E46] text-[#FCFBF8]'
                        : isActive
                        ? 'bg-[#1C1917] text-[#FCFBF8]'
                        : 'border border-[#1C1917]/18 text-[#5C564E]'
                    }`}
                  >
                    {isCompleted ? <Check className="w-3.5 h-3.5" /> : step.num}
                  </span>
                  <span
                    className={`text-[12px] sm:text-[13px] font-sans truncate ${
                      isActive
                        ? 'font-semibold text-[#1C1917]'
                        : isCompleted
                        ? 'font-medium text-[#1C1917]'
                        : 'text-[#5C564E]'
                    }`}
                  >
                    {step.label}
                  </span>

                  {isActive && (
                    <motion.span
                      layoutId="activeCheckoutStepLine"
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#8C6D46]"
                      transition={{ type: 'spring', stiffness: 420, damping: 35 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Animated Step Stage */}
          <div className="p-6 sm:p-9 min-h-[420px] flex flex-col justify-between gap-8 overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              {/* STEP 1: FULFILLMENT */}
              {currentStep === 1 && (
                <motion.div
                  key="step-1"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-6"
                >
                  <div className="space-y-1">
                    <h2 className="font-serif text-3xl font-light text-[#1C1917]">
                      How would you like to receive your order?
                    </h2>
                    <p className="font-sans text-[13px] text-[#5C564E]">
                      Choose an espresso bar for freshly pulled pickup or insulated local courier delivery.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <button
                      type="button"
                      aria-pressed={fulfillmentType === 'pickup'}
                      onClick={() => {
                        setFulfillmentType('pickup');
                        setStepError(null);
                      }}
                      className={`p-4.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        fulfillmentType === 'pickup'
                          ? 'border-[#1C1917] bg-[#F6F4EF]'
                          : 'border-[#1C1917]/12 bg-[#FCFBF8] hover:border-[#8C6D46]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-[14px] font-sans font-semibold text-[#1C1917]">
                          <MapPin className="w-4 h-4 text-[#8C6D46]" />
                          <span>Bar Pickup</span>
                        </div>
                        <span className="font-mono text-[11px] text-[#2C5E46]">Complimentary</span>
                      </div>
                      <p className="text-[12px] text-[#5C564E] mt-1.5">
                        Ready in 8–14 minutes at the tasting counter
                      </p>
                    </button>

                    <button
                      type="button"
                      aria-pressed={fulfillmentType === 'delivery'}
                      onClick={() => {
                        setFulfillmentType('delivery');
                        setStepError(null);
                      }}
                      className={`p-4.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        fulfillmentType === 'delivery'
                          ? 'border-[#1C1917] bg-[#F6F4EF]'
                          : 'border-[#1C1917]/12 bg-[#FCFBF8] hover:border-[#8C6D46]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-[14px] font-sans font-semibold text-[#1C1917]">
                          <Clock className="w-4 h-4 text-[#8C6D46]" />
                          <span>Local Courier</span>
                        </div>
                        <span className="font-mono text-[11px] text-[#8C6D46]">
                          {subtotal >= FREE_COURIER_THRESHOLD
                            ? 'Complimentary'
                            : `$${COURIER_FEE.toFixed(2)} · Free $35+`}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#5C564E] mt-1.5">
                        Delivered warm in thermal-sealed ceramic carriers
                      </p>
                    </button>
                  </div>

                  {fulfillmentType === 'pickup' ? (
                    <div className="space-y-3 pt-1">
                      <div className="text-[12px] font-sans font-medium text-[#5C564E]">
                        Select Tasting Room
                      </div>
                      <div className="space-y-2.5">
                        {STORE_LOCATIONS.map((loc) => {
                          const selected = selectedLocationId === loc.id;
                          return (
                            <button
                              key={loc.id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => setSelectedLocationId(loc.id)}
                              className={`w-full p-4 rounded-xl border text-left flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                                selected
                                  ? 'border-[#1C1917] bg-[#F6F4EF]'
                                  : 'border-[#1C1917]/12 bg-[#FCFBF8] hover:border-[#8C6D46]'
                              }`}
                            >
                              <div className="space-y-0.5">
                                <div className="font-sans text-[13px] font-semibold text-[#1C1917]">
                                  {loc.name}
                                </div>
                                <div className="text-[12px] text-[#5C564E]">
                                  {loc.address} · {loc.hours}
                                </div>
                              </div>
                              <span className="font-mono tabular-nums text-[12px] text-[#8C6D46] shrink-0">
                                ~{loc.currentWaitMins}m
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 pt-1">
                      <label
                        htmlFor="delivery-address-input"
                        className="text-[12px] font-sans font-medium text-[#5C564E] block"
                      >
                        Delivery Address & Unit
                      </label>
                      <input
                        id="delivery-address-input"
                        type="text"
                        required
                        placeholder="Street address, apartment or suite..."
                        value={deliveryAddress}
                        onChange={(e) => {
                          setDeliveryAddress(e.target.value);
                          if (stepError) setStepError(null);
                        }}
                        className="w-full px-4 py-3 rounded-xl bg-[#F6F4EF] border border-[#1C1917]/15 text-[13px] text-[#1C1917] placeholder:text-[#5C564E]/60 focus:outline-none focus:border-[#8C6D46]"
                      />
                    </div>
                  )}
                </motion.div>
              )}

              {/* STEP 2: GUEST & GRATUITY */}
              {currentStep === 2 && (
                <motion.div
                  key="step-2"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-7"
                >
                  <div className="space-y-1">
                    <h2 className="font-serif text-3xl font-light text-[#1C1917]">
                      Guest details & barista gratuity
                    </h2>
                    <p className="font-sans text-[13px] text-[#5C564E]">
                      We use your contact details exclusively for pickup notifications and your receipt.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="checkout-name-input"
                        className="text-[12px] font-sans font-medium text-[#5C564E] block"
                      >
                        Full Name
                      </label>
                      <input
                        id="checkout-name-input"
                        type="text"
                        value={customerInfo.name}
                        onChange={(e) => {
                          setCustomerInfo({ ...customerInfo, name: e.target.value });
                          if (stepError) setStepError(null);
                        }}
                        placeholder="Your name"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#F6F4EF] border border-[#1C1917]/15 text-[13px] text-[#1C1917] focus:outline-none focus:border-[#8C6D46]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="checkout-phone-input"
                        className="text-[12px] font-sans font-medium text-[#5C564E] block"
                      >
                        Mobile Number
                      </label>
                      <input
                        id="checkout-phone-input"
                        type="tel"
                        value={customerInfo.phone}
                        onChange={(e) =>
                          setCustomerInfo({ ...customerInfo, phone: e.target.value })
                        }
                        placeholder="(555) 000-0000"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#F6F4EF] border border-[#1C1917]/15 text-[13px] text-[#1C1917] focus:outline-none focus:border-[#8C6D46]"
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-1.5">
                      <label
                        htmlFor="checkout-email-input"
                        className="text-[12px] font-sans font-medium text-[#5C564E] block"
                      >
                        Email Address (for receipt)
                      </label>
                      <input
                        id="checkout-email-input"
                        type="email"
                        value={customerInfo.email}
                        onChange={(e) => {
                          setCustomerInfo({ ...customerInfo, email: e.target.value });
                          if (stepError) setStepError(null);
                        }}
                        placeholder="you@example.com"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#F6F4EF] border border-[#1C1917]/15 text-[13px] text-[#1C1917] focus:outline-none focus:border-[#8C6D46]"
                      />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-[#1C1917]/10 space-y-4">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-serif text-2xl font-normal text-[#1C1917]">
                        Barista Gratuity
                      </h3>
                      <span className="text-[12px] font-sans text-[#8C6D46]">
                        100% goes to the bar team
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2.5">
                      {[15, 18, 20, 25].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          aria-pressed={tipPercent === pct}
                          onClick={() => setTipPercent(pct)}
                          className={`py-2.5 px-2 rounded-xl border text-center transition-colors cursor-pointer ${
                            tipPercent === pct
                              ? 'border-[#1C1917] bg-[#1C1917] text-[#FCFBF8]'
                              : 'border-[#1C1917]/12 bg-[#FCFBF8] text-[#1C1917] hover:border-[#8C6D46]'
                          }`}
                        >
                          <div className="font-mono tabular-nums text-[13px] font-medium">
                            {pct}%
                          </div>
                          <div className="font-mono tabular-nums text-[11px] opacity-75 mt-0.5">
                            ${(((subtotal - discount) * pct) / 100).toFixed(2)}
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center justify-between text-[12px] font-sans">
                      <button
                        type="button"
                        onClick={() => setTipPercent(null)}
                        className={`underline cursor-pointer ${
                          tipPercent === null
                            ? 'text-[#1C1917] font-semibold'
                            : 'text-[#5C564E] hover:text-[#1C1917]'
                        }`}
                      >
                        No tip
                      </button>
                      <span className="font-mono tabular-nums text-[#1C1917]">
                        Selected Gratuity: ${calculatedTip.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP 3: PAYMENT & FINAL REVIEW */}
              {currentStep === 3 && (
                <motion.div
                  key="step-3"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-6"
                >
                  <div className="space-y-1">
                    <h2 className="font-serif text-3xl font-light text-[#1C1917]">
                      Payment & final review
                    </h2>
                    <p className="font-sans text-[13px] text-[#5C564E]">
                      Confirm your order details and authorize securely with card or express wallet.
                    </p>
                  </div>

                  {/* Compact Hairline Recap Strip with Quick Edit Links */}
                  <div className="rounded-xl bg-[#F6F4EF] border border-[#1C1917]/10 divide-y divide-[#1C1917]/8 text-[13px] font-sans">
                    <div className="px-4 py-3 flex items-center justify-between gap-4">
                      <div className="min-w-0 flex flex-wrap items-baseline gap-x-2">
                        <span className="text-[#5C564E]">Fulfillment</span>
                        <span className="font-medium text-[#1C1917]">
                          {fulfillmentType === 'pickup'
                            ? `Bar Pickup · ${selectedLocation.name}`
                            : `Local Courier · ${deliveryAddress}`}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => goToStep(1)}
                        className="text-[12px] font-medium text-[#8C6D46] hover:underline shrink-0 cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                    <div className="px-4 py-3 flex items-center justify-between gap-4">
                      <div className="min-w-0 flex flex-wrap items-baseline gap-x-2 truncate">
                        <span className="text-[#5C564E]">Guest</span>
                        <span className="font-medium text-[#1C1917] truncate">
                          {customerInfo.name} · {customerInfo.email}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => goToStep(2)}
                        className="text-[12px] font-medium text-[#8C6D46] hover:underline shrink-0 cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                  </div>

                  {/* Payment Method Selector */}
                  <div className="grid grid-cols-3 gap-2.5" role="tablist" aria-label="Payment methods">
                    {[
                      { id: 'card' as const, label: 'Card', icon: CreditCard },
                      { id: 'apple_pay' as const, label: 'Apple Pay', icon: Smartphone },
                      { id: 'google_pay' as const, label: 'Google Pay', icon: Smartphone },
                    ].map((m) => {
                      const Icon = m.icon;
                      const active = paymentMethod === m.id;
                      return (
                        <button
                          key={m.id}
                          id={`payment-method-${m.id}`}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            setPaymentMethod(m.id);
                            setStepError(null);
                          }}
                          className={`py-3 px-3 rounded-xl border flex items-center justify-center gap-2 text-[12px] font-sans font-medium whitespace-nowrap transition-colors cursor-pointer ${
                            active
                              ? 'border-[#1C1917] bg-[#1C1917] text-[#FCFBF8]'
                              : 'border-[#1C1917]/12 bg-[#FCFBF8] text-[#1C1917] hover:border-[#8C6D46]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {paymentMethod === 'card' ? (
                    <CardPaymentSection
                      values={cardValues}
                      errors={cardErrors}
                      touched={cardTouched}
                      savedCards={savedCards}
                      selectedSavedCardId={selectedSavedCardId}
                      savedCardCvv={savedCardCvv}
                      savedCardCvvError={savedCardCvvError}
                      saveForFuture={saveForFuture}
                      onChangeField={handleCardFieldChange}
                      onBlurField={handleCardFieldBlur}
                      onSelectSavedCard={handleSelectSavedCard}
                      onRemoveSavedCard={handleRemoveSavedCard}
                      onChangeSavedCardCvv={(cvv) => {
                        setSavedCardCvv(cvv);
                        if (savedCardCvvError) setSavedCardCvvError(undefined);
                        if (stepError) setStepError(null);
                      }}
                      onToggleSaveForFuture={setSaveForFuture}
                    />
                  ) : (
                    <div className="p-5 rounded-xl bg-[#F6F4EF] border border-[#1C1917]/10 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-[13px] font-sans font-semibold text-[#1C1917]">
                          <ShieldCheck className="w-4 h-4 text-[#2C5E46]" />
                          <span>
                            {paymentMethod === 'apple_pay'
                              ? 'Apple Pay Express Ready'
                              : 'Google Pay Express Ready'}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-[#2C5E46]">Biometric</span>
                      </div>
                      <p className="text-[12px] font-sans text-[#5C564E] leading-relaxed">
                        Your order will be authorized securely using your saved{' '}
                        {paymentMethod === 'apple_pay' ? 'Apple Pay' : 'Google Pay'} wallet when you click Place Order below.
                      </p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Step Validation Error & Navigation Footer */}
            <div className="space-y-4 pt-6 border-t border-[#1C1917]/10">
              {stepError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-[12px] font-sans flex items-center justify-between gap-2"
                >
                  <span>{stepError}</span>
                  <button
                    type="button"
                    onClick={() => setStepError(null)}
                    className="text-red-700 hover:text-red-900 cursor-pointer"
                    aria-label="Dismiss error"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between gap-4">
                {currentStep > 1 ? (
                  <button
                    type="button"
                    onClick={() => goToStep((currentStep - 1) as CheckoutStep)}
                    className="px-5 py-3 min-h-[44px] rounded-full border border-[#1C1917]/20 text-[#1C1917] hover:border-[#1C1917] text-[12px] font-sans font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate('menu')}
                    className="text-[12px] font-sans font-medium text-[#5C564E] hover:text-[#1C1917] transition-colors cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                )}

                {currentStep === 1 && (
                  <button
                    type="button"
                    id="checkout-step1-next"
                    onClick={handleNextFromStep1}
                    className="px-7 py-3 min-h-[46px] rounded-full bg-[#1C1917] text-[#FCFBF8] hover:bg-[#332E29] text-[13px] font-sans font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Continue to Details</span>
                    <ArrowRight className="w-4 h-4 text-[#D8C3A5]" />
                  </button>
                )}

                {currentStep === 2 && (
                  <button
                    type="button"
                    id="checkout-step2-next"
                    onClick={handleNextFromStep2}
                    className="px-7 py-3 min-h-[46px] rounded-full bg-[#1C1917] text-[#FCFBF8] hover:bg-[#332E29] text-[13px] font-sans font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Continue to Payment</span>
                    <ArrowRight className="w-4 h-4 text-[#D8C3A5]" />
                  </button>
                )}

                {currentStep === 3 && (
                  <button
                    id="checkout-place-order-btn"
                    type="button"
                    disabled={isProcessing}
                    onClick={handlePlaceOrder}
                    className="px-8 py-3 min-h-[46px] rounded-full bg-[#1C1917] text-[#FCFBF8] hover:bg-[#332E29] text-[13px] font-sans font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {isProcessing ? (
                      <span>Authorizing Order...</span>
                    ) : (
                      <>
                        <span>Place Order</span>
                        <span aria-hidden="true" className="opacity-40">
                          ·
                        </span>
                        <span className="font-mono tabular-nums">${total.toFixed(2)}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Sticky Order Summary */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="p-6 sm:p-8 rounded-2xl bg-[#FCFBF8] border border-[#1C1917]/10 space-y-6">
            <div className="flex items-baseline justify-between pb-4 border-b border-[#1C1917]/10">
              <h2 className="font-serif text-2xl font-normal text-[#1C1917]">
                Order Summary ({items.reduce((acc, i) => acc + i.quantity, 0)})
              </h2>
              <button
                type="button"
                onClick={clearCart}
                className="text-[12px] font-sans text-[#5C564E] hover:text-red-700 transition-colors cursor-pointer"
              >
                Clear bag
              </button>
            </div>

            <div className="divide-y divide-[#1C1917]/8 max-h-80 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.cartItemId} className="py-3.5 first:pt-0 space-y-2.5">
                  <div className="flex items-start gap-3">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      onError={handleImageError}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-lg object-cover bg-[#EFECE5] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <h4 className="font-serif text-[17px] text-[#1C1917] truncate">
                          {item.product.name}
                        </h4>
                        <span className="font-mono tabular-nums text-[13px] font-medium text-[#1C1917] shrink-0">
                          ${item.totalPrice.toFixed(2)}
                        </span>
                      </div>
                      <div className="text-[12px] font-sans text-[#5C564E] mt-0.5 leading-snug">
                        {formatRecipeSummary(item.recipe)}
                      </div>
                      {item.recipe?.notes && (
                        <p className="font-serif italic text-[12px] text-[#8C6D46] mt-0.5">
                          Note: &ldquo;{item.recipe.notes}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="font-mono tabular-nums text-[11px] text-[#5C564E]">
                      ${item.unitPrice.toFixed(2)} each
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center border border-[#1C1917]/15 bg-[#F6F4EF] rounded-full p-0.5">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.product.name}`}
                          onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                          className="w-6 h-6 rounded-full flex items-center justify-center text-[#1C1917] hover:bg-[#1C1917]/10 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center font-mono tabular-nums text-[12px] text-[#1C1917]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.product.name}`}
                          onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                          className="w-6 h-6 rounded-full flex items-center justify-center text-[#1C1917] hover:bg-[#1C1917]/10 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.cartItemId)}
                        className="p-1 text-[#5C564E] hover:text-red-700 transition-colors cursor-pointer"
                        aria-label={`Remove ${item.product.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#1C1917]/10 space-y-2">
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <input
                  type="text"
                  aria-label="Promo code"
                  placeholder="Promo code (FIRSTROAST / BARISTA5)"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  className="flex-1 px-4 py-2 min-h-[40px] text-[12px] rounded-full bg-[#F6F4EF] border border-[#1C1917]/15 font-sans uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal placeholder:text-[#5C564E]/60 focus:outline-none focus:border-[#8C6D46]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 min-h-[40px] rounded-full border border-[#1C1917] text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FCFBF8] text-[12px] font-sans font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  Apply
                </button>
              </form>

              {promoMsg && (
                <p
                  className={`text-[12px] font-sans ${
                    promoMsg.success ? 'text-[#2C5E46] font-medium' : 'text-red-700'
                  }`}
                >
                  {promoMsg.text}
                </p>
              )}

              {promoCode && (
                <div className="flex items-center justify-between text-[12px] text-[#8C6D46]">
                  <span className="font-medium">Applied: {promoCode}</span>
                  <button
                    type="button"
                    onClick={() => {
                      removePromoCode();
                      setPromoMsg(null);
                    }}
                    className="underline hover:text-[#1C1917] cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#1C1917]/10 space-y-1.5 font-sans text-[13px] text-[#5C564E]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#1C1917]">
                  <KineticCounter value={subtotal} prefix="$" decimals={2} />
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#2C5E46] font-medium">
                  <span>Promo Discount</span>
                  <span className="font-mono tabular-nums">
                    -<KineticCounter value={discount} prefix="$" decimals={2} />
                  </span>
                </div>
              )}
              {fulfillmentType === 'delivery' && (
                <div className="flex justify-between">
                  <span>Local Courier</span>
                  <span className="font-mono tabular-nums text-[#1C1917]">
                    {deliveryFee === 0 ? (
                      <span className="text-[#2C5E46] font-medium">Free</span>
                    ) : (
                      <KineticCounter value={deliveryFee} prefix="$" decimals={2} />
                    )}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Tax (8.75%)</span>
                <span className="font-mono tabular-nums text-[#1C1917]">
                  <KineticCounter value={tax} prefix="$" decimals={2} />
                </span>
              </div>
              <div className="flex justify-between">
                <span>Barista Gratuity</span>
                <span className="font-mono tabular-nums text-[#1C1917]">
                  <KineticCounter value={calculatedTip} prefix="$" decimals={2} />
                </span>
              </div>

              <div className="flex justify-between items-baseline text-[#1C1917] pt-3 mt-1 border-t border-[#1C1917]/10">
                <span className="font-serif text-xl">Total Due</span>
                <span className="font-mono tabular-nums text-xl font-medium">
                  <KineticCounter value={total} prefix="$" decimals={2} />
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] font-sans text-[#5C564E] pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#8C6D46]" />
              <span>Encrypted checkout · Direct roastery dispatch</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
