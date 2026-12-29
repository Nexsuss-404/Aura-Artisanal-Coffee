import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Product, Order, OrderStatus, ToastData, OrderRecipe } from '../types';
import { STORE_LOCATIONS } from '../data/coffeeData';
import {
  getEffectiveUnitPrice,
  getHouseRecipe,
  buildCartItemId,
  calculateOrderTotals,
  roundCurrency,
} from '../utils/pricingUtils';

export { getEffectiveUnitPrice };

interface CartContextType {
  items: CartItem[];
  addItem: (product: Product, quantity?: number, customRecipe?: OrderRecipe) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  removeItem: (cartItemId: string) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  promoCode: string;
  applyPromoCode: (code: string) => { success: boolean; message: string };
  removePromoCode: () => void;
  tipPercent: number | null;
  setTipPercent: (percent: number | null) => void;
  calculatedTip: number;
  tax: number;
  bagEstimatedTotal: number;
  total: number;
  fulfillmentType: 'pickup' | 'delivery';
  setFulfillmentType: (type: 'pickup' | 'delivery') => void;
  selectedLocationId: string;
  setSelectedLocationId: (id: string) => void;
  deliveryAddress: string;
  setDeliveryAddress: (address: string) => void;
  customerInfo: { name: string; email: string; phone: string };
  setCustomerInfo: (info: { name: string; email: string; phone: string }) => void;
  activeOrder: Order | null;
  submitOrder: (
    paymentMethod: 'apple_pay' | 'google_pay' | 'card',
    paymentSummary?: string
  ) => Order;
  cancelOrder: (orderId: string) => void;
  dismissActiveOrder: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  lastAddedToast: ToastData | null;
  clearLastAddedToast: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'aura_coffee_cart_items';
const ORDER_STORAGE_KEY = 'aura_coffee_orders';

const normalizeCartItem = (it: unknown): CartItem | null => {
  if (!it || typeof it !== 'object') return null;
  const candidate = it as Partial<CartItem> & {
    customization?: { size?: string; temperature?: string };
  };
  if (
    !candidate.product ||
    typeof candidate.product.id !== 'string' ||
    typeof candidate.unitPrice !== 'number' ||
    Number.isNaN(candidate.unitPrice) ||
    typeof candidate.quantity !== 'number' ||
    candidate.quantity <= 0
  ) {
    return null;
  }

  const fallbackRecipe = getHouseRecipe(candidate.product);
  const recipe: OrderRecipe = candidate.recipe?.size
    ? candidate.recipe
    : {
        size: candidate.customization?.size || fallbackRecipe.size,
        preparation: candidate.customization?.temperature || fallbackRecipe.preparation,
        milk: fallbackRecipe.milk,
        shots: fallbackRecipe.shots,
        priceDelta: 0,
      };

  return {
    cartItemId: candidate.cartItemId || buildCartItemId(candidate.product.id, recipe),
    product: candidate.product,
    recipe,
    unitPrice: candidate.unitPrice,
    quantity: candidate.quantity,
    totalPrice:
      typeof candidate.totalPrice === 'number' && !Number.isNaN(candidate.totalPrice)
        ? candidate.totalPrice
        : roundCurrency(candidate.unitPrice * candidate.quantity),
  };
};

const safeHydrateItems = (): CartItem[] => {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeCartItem).filter((it): it is CartItem => it !== null);
      }
    }
  } catch {
    // Fallback to empty cart if storage is unavailable
  }
  return [];
};

const safeHydrateOrders = (): Order[] => {
  try {
    const saved = localStorage.getItem(ORDER_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed
          .filter((o) => o && typeof o === 'object' && o.orderId && o.status && Array.isArray(o.items))
          .map((o) => ({
            ...o,
            deliveryFee: typeof o.deliveryFee === 'number' ? o.deliveryFee : 0,
            items: o.items.map(normalizeCartItem).filter((it: CartItem | null): it is CartItem => it !== null),
          }));
      }
    }
  } catch {
    // Fallback to empty order list
  }
  return [];
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => safeHydrateItems());
  const [promoCode, setPromoCode] = useState<string>('');
  const [promoDiscountPercent, setPromoDiscountPercent] = useState<number>(0);
  const [tipPercent, setTipPercent] = useState<number | null>(18);
  const [fulfillmentType, setFulfillmentType] = useState<'pickup' | 'delivery'>('pickup');
  const [selectedLocationId, setSelectedLocationId] = useState<string>(STORE_LOCATIONS[0].id);
  const [deliveryAddress, setDeliveryAddress] = useState<string>('');
  const [customerInfo, setCustomerInfo] = useState({
    name: 'Camille Laurent',
    email: 'camille.coffee@example.com',
    phone: '(555) 892-4190',
  });
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [lastAddedToast, setLastAddedToast] = useState<ToastData | null>(null);
  const [orderHistory, setOrderHistory] = useState<Order[]>(() => safeHydrateOrders());

  const [activeOrder, setActiveOrder] = useState<Order | null>(() => {
    const initialOrders = safeHydrateOrders();
    if (
      initialOrders.length > 0 &&
      initialOrders[0].status !== 'completed' &&
      initialOrders[0].status !== 'cancelled'
    ) {
      return initialOrders[0];
    }
    return null;
  });

  const clearLastAddedToast = () => setLastAddedToast(null);
  const dismissActiveOrder = () => setActiveOrder(null);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === CART_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) {
            setItems(parsed.map(normalizeCartItem).filter((it): it is CartItem => it !== null));
          }
        } catch {
          // ignore
        }
      }
      if (e.key === ORDER_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) {
            const normalizedOrders = parsed
              .filter((o) => o && typeof o === 'object' && o.orderId && o.status && Array.isArray(o.items))
              .map((o) => ({
                ...o,
                deliveryFee: typeof o.deliveryFee === 'number' ? o.deliveryFee : 0,
                items: o.items.map(normalizeCartItem).filter((it: CartItem | null): it is CartItem => it !== null),
              }));
            setOrderHistory(normalizedOrders);
            if (
              normalizedOrders.length > 0 &&
              normalizedOrders[0].status !== 'completed' &&
              normalizedOrders[0].status !== 'cancelled'
            ) {
              setActiveOrder(normalizedOrders[0]);
            }
          }
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(orderHistory));
    } catch {
      // ignore
    }
  }, [orderHistory]);

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setActiveOrder((prev) => (prev && prev.orderId === orderId ? { ...prev, status } : prev));
    setOrderHistory((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, status } : o))
    );
  };

  useEffect(() => {
    if (
      !activeOrder ||
      activeOrder.status === 'completed' ||
      activeOrder.status === 'cancelled' ||
      activeOrder.status === 'ready'
    ) {
      return;
    }

    const timer1 = setTimeout(() => {
      updateOrderStatus(activeOrder.orderId, 'grinding');
    }, 12000);

    const timer2 = setTimeout(() => {
      updateOrderStatus(activeOrder.orderId, 'brewing');
    }, 28000);

    const timer3 = setTimeout(() => {
      updateOrderStatus(activeOrder.orderId, 'ready');
    }, 55000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [activeOrder?.orderId, activeOrder?.status]);

  const cancelOrder = (orderId: string) => {
    updateOrderStatus(orderId, 'cancelled');
  };

  const addItem = (product: Product, quantity = 1, customRecipe?: OrderRecipe) => {
    const recipe = customRecipe || getHouseRecipe(product);
    const baseUnitPrice = getEffectiveUnitPrice(product);
    const unitPrice = roundCurrency(baseUnitPrice + (recipe.priceDelta || 0));
    const cartItemId = buildCartItemId(product.id, recipe);

    setItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.cartItemId === cartItemId);
      if (existingIndex > -1) {
        const updated = [...prev];
        const existing = updated[existingIndex];
        const newQty = existing.quantity + quantity;
        updated[existingIndex] = {
          ...existing,
          quantity: newQty,
          totalPrice: roundCurrency(existing.unitPrice * newQty),
        };
        return updated;
      }

      const newItem: CartItem = {
        cartItemId,
        product,
        recipe,
        unitPrice,
        quantity,
        totalPrice: roundCurrency(unitPrice * quantity),
      };
      return [...prev, newItem];
    });

    setLastAddedToast({
      id: `${cartItemId}-${Date.now()}`,
      product,
      price: roundCurrency(unitPrice * quantity),
      label: quantity > 1 ? `${quantity} × ${recipe.size}` : recipe.size,
      timestamp: Date.now(),
    });
  };

  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(cartItemId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId
          ? {
              ...item,
              quantity,
              totalPrice: roundCurrency(item.unitPrice * quantity),
            }
          : item
      )
    );
  };

  const removeItem = (cartItemId: string) => {
    setItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const clearCart = () => {
    setItems([]);
    setPromoCode('');
    setPromoDiscountPercent(0);
  };

  const applyPromoCode = (code: string): { success: boolean; message: string } => {
    const clean = code.trim().toUpperCase();
    if (clean === 'FIRSTROAST') {
      setPromoCode('FIRSTROAST');
      setPromoDiscountPercent(15);
      return { success: true, message: '15% welcome discount applied.' };
    }
    if (clean === 'BARISTA5') {
      setPromoCode('BARISTA5');
      setPromoDiscountPercent(10);
      return { success: true, message: '10% roastery discount applied.' };
    }
    if (clean === 'GEISHA') {
      setPromoCode('GEISHA');
      setPromoDiscountPercent(20);
      return { success: true, message: '20% seasonal harvest discount applied.' };
    }
    return { success: false, message: 'Invalid code. Try FIRSTROAST, BARISTA5, or GEISHA.' };
  };

  const removePromoCode = () => {
    setPromoCode('');
    setPromoDiscountPercent(0);
  };

  const itemCount = items.reduce((acc, curr) => acc + curr.quantity, 0);
  const {
    subtotal,
    discount,
    deliveryFee,
    tax,
    tip: calculatedTip,
    bagEstimatedTotal,
    total,
  } = calculateOrderTotals({
    items,
    promoDiscountPercent,
    tipPercent,
    fulfillmentType,
  });

  const submitOrder = (
    paymentMethod: 'apple_pay' | 'google_pay' | 'card',
    paymentSummary?: string
  ): Order => {
    const orderNumber = Math.floor(1000 + Math.random() * 9000).toString();
    const orderId = `AURA-${orderNumber}`;
    const selectedLocation =
      STORE_LOCATIONS.find((l) => l.id === selectedLocationId) || STORE_LOCATIONS[0];

    const fallbackSummary =
      paymentMethod === 'apple_pay'
        ? 'Apple Pay'
        : paymentMethod === 'google_pay'
        ? 'Google Pay'
        : 'Credit / Debit Card';

    const newOrder: Order = {
      orderId,
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      items: [...items],
      subtotal,
      discount,
      deliveryFee,
      tax,
      tip: calculatedTip,
      total,
      status: 'placed',
      fulfillmentType,
      pickupLocation: selectedLocation.name,
      estimatedMinutes: fulfillmentType === 'pickup' ? selectedLocation.currentWaitMins : 25,
      customer: {
        ...customerInfo,
        address: fulfillmentType === 'delivery' ? deliveryAddress : undefined,
      },
      paymentMethod,
      paymentSummary: paymentSummary || fallbackSummary,
    };

    setActiveOrder(newOrder);
    setOrderHistory((prev) => [newOrder, ...prev]);
    clearCart();

    return newOrder;
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        itemCount,
        subtotal,
        discount,
        deliveryFee,
        promoCode,
        applyPromoCode,
        removePromoCode,
        tipPercent,
        setTipPercent,
        calculatedTip,
        tax,
        bagEstimatedTotal,
        total,
        fulfillmentType,
        setFulfillmentType,
        selectedLocationId,
        setSelectedLocationId,
        deliveryAddress,
        setDeliveryAddress,
        customerInfo,
        setCustomerInfo,
        activeOrder,
        submitOrder,
        cancelOrder,
        dismissActiveOrder,
        isCartOpen,
        setIsCartOpen,
        lastAddedToast,
        clearLastAddedToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
