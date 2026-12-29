import { Product, OrderRecipe, CartItem } from '../types';

export interface CustomizationOption {
  id: string;
  label: string;
  detail?: string;
  priceDelta: number;
}

export interface ProductCustomizationConfig {
  sizes: CustomizationOption[];
  preparations: CustomizationOption[];
  milks?: CustomizationOption[];
  shots?: CustomizationOption[];
  grinds?: CustomizationOption[];
}

export const FREE_COURIER_THRESHOLD = 35;
export const COURIER_FEE = 4.5;
export const TAX_RATE = 0.0875;

export const roundCurrency = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export const getEffectiveUnitPrice = (product: Product): number => {
  const base =
    product.isDailySpecial && product.specialDiscountPercent
      ? product.price * (1 - product.specialDiscountPercent / 100)
      : product.price;
  return roundCurrency(base);
};

export const getProductCustomizationConfig = (
  product: Product
): ProductCustomizationConfig => {
  if (product.category === 'beans') {
    const standardWeight = product.id === 'bean-aura-reserve-blend' ? '340g Bag' : '250g Bag';
    return {
      sizes: [
        { id: 'standard', label: standardWeight, detail: 'Weekly roast', priceDelta: 0 },
        { id: 'tin-1kg', label: '1kg Roaster Tin', detail: 'Save 15%', priceDelta: 24.0 },
      ],
      preparations: [
        { id: 'whole', label: 'Whole Bean', detail: 'Peak aromatics', priceDelta: 0 },
        { id: 'espresso', label: 'Espresso Fine', detail: '9-bar dial', priceDelta: 0 },
        { id: 'pourover', label: 'Pour-Over Medium', detail: 'V60 / Kalita', priceDelta: 0 },
        { id: 'coldbrew', label: 'Cold Brew Coarse', detail: 'Immersion', priceDelta: 0 },
      ],
    };
  }

  if (product.category === 'pastries') {
    const pairDelta = roundCurrency(getEffectiveUnitPrice(product) * 0.85);
    return {
      sizes: [
        { id: 'single', label: 'Single Pastry', detail: 'Parchment wrap', priceDelta: 0 },
        { id: 'pair', label: 'Pair of Two', detail: '15% off second', priceDelta: pairDelta },
      ],
      preparations: [
        { id: 'warmed', label: 'Warmed in Hearth', detail: 'Crisp crust', priceDelta: 0 },
        { id: 'room', label: 'Room Temperature', detail: 'As baked', priceDelta: 0 },
      ],
    };
  }

  if (product.category === 'pourover') {
    return {
      sizes: [
        { id: 'carafe-10', label: '10oz Carafe', detail: 'Single glass', priceDelta: 0 },
        { id: 'carafe-16', label: '16oz Shared Carafe', detail: 'Two tasting cups', priceDelta: 3.5 },
      ],
      preparations: [
        { id: 'hot-kalita', label: 'Hand-Poured Hot', detail: '93°C spring water', priceDelta: 0 },
        { id: 'flash-iced', label: 'Japanese Flash Iced', detail: 'Over crystal ice', priceDelta: 0.5 },
      ],
    };
  }

  if (product.category === 'coldbrew' || product.name.toLowerCase().includes('tonic')) {
    return {
      sizes: [
        { id: '12oz', label: '12oz Crystal Glass', detail: 'House pour', priceDelta: 0 },
        { id: '16oz', label: '16oz Tall Glass', detail: 'Extended pour', priceDelta: 1.0 },
      ],
      preparations: [
        { id: 'crystal-ice', label: 'Over Crystal Ice', detail: 'Hand-cut cube', priceDelta: 0 },
        { id: 'neat', label: 'Chilled Neat', detail: 'No ice', priceDelta: 0 },
      ],
      shots: [
        { id: 'standard', label: 'House Standard', priceDelta: 0 },
        { id: 'extra-shot', label: '+ Ristretto Float', priceDelta: 1.25 },
      ],
    };
  }

  // Signatures & Espresso Bar
  const defaultMilk = product.description.toLowerCase().includes('oat')
    ? 'Barista Oat Milk'
    : 'Organic Whole Milk';

  return {
    sizes: [
      { id: '8oz', label: '8oz House', detail: 'Balanced ratio', priceDelta: 0 },
      { id: '12oz', label: '12oz Tall', detail: 'Silky pull', priceDelta: 0.75 },
      { id: '16oz', label: '16oz Large', detail: 'Generous pour', priceDelta: 1.5 },
    ],
    preparations: [
      { id: 'hot', label: 'Steamed Hot', detail: '62°C microfoam', priceDelta: 0 },
      { id: 'iced', label: 'Over Crystal Ice', detail: 'Chilled pour', priceDelta: 0.5 },
    ],
    milks: [
      { id: 'oat', label: 'Barista Oat Milk', priceDelta: 0 },
      { id: 'whole', label: 'Organic Whole Milk', priceDelta: 0 },
      { id: 'almond', label: 'House Almond Milk', priceDelta: 0.5 },
      { id: 'none', label: defaultMilk === 'Barista Oat Milk' ? 'Light Foam' : 'No Milk / Black', priceDelta: 0 },
    ],
    shots: [
      { id: 'double', label: 'Double Ristretto', priceDelta: 0 },
      { id: 'triple', label: 'Triple Ristretto', priceDelta: 1.25 },
      { id: 'decaf', label: 'Swiss Water Decaf', priceDelta: 0 },
    ],
  };
};

export const getHouseRecipe = (product: Product): OrderRecipe => {
  const config = getProductCustomizationConfig(product);
  const defaultMilk =
    config.milks && product.description.toLowerCase().includes('oat')
      ? config.milks[0].label
      : config.milks?.[1]?.label;

  return {
    size: config.sizes[0].label,
    preparation: config.preparations[0].label,
    milk: defaultMilk,
    shots: config.shots?.[0]?.label,
    priceDelta: 0,
  };
};

export const buildCartItemId = (productId: string, recipe: OrderRecipe): string => {
  const keyParts = [
    productId,
    recipe.size,
    recipe.preparation,
    recipe.milk || '',
    recipe.shots || '',
    (recipe.notes || '').trim().toLowerCase(),
  ];
  return keyParts.join('::');
};

export const formatRecipeSummary = (recipe?: OrderRecipe): string => {
  if (!recipe) return 'House Standard · Barista Recipe';
  return [recipe.size, recipe.preparation, recipe.milk, recipe.shots]
    .filter(Boolean)
    .join(' · ');
};

export interface OrderTotalsInput {
  items: Pick<CartItem, 'totalPrice'>[];
  promoDiscountPercent: number;
  tipPercent: number | null;
  fulfillmentType: 'pickup' | 'delivery';
}

export interface OrderTotals {
  subtotal: number;
  discount: number;
  discountedSubtotal: number;
  deliveryFee: number;
  tax: number;
  tip: number;
  bagEstimatedTotal: number;
  total: number;
}

export const calculateOrderTotals = ({
  items,
  promoDiscountPercent,
  tipPercent,
  fulfillmentType,
}: OrderTotalsInput): OrderTotals => {
  const subtotal = roundCurrency(items.reduce((acc, curr) => acc + curr.totalPrice, 0));
  const discount = Math.min(
    subtotal,
    roundCurrency((subtotal * promoDiscountPercent) / 100)
  );
  const discountedSubtotal = Math.max(0, roundCurrency(subtotal - discount));
  const deliveryFee =
    fulfillmentType === 'delivery' && subtotal > 0 && subtotal < FREE_COURIER_THRESHOLD
      ? COURIER_FEE
      : 0;
  const tax = roundCurrency(discountedSubtotal * TAX_RATE);
  const tip =
    tipPercent !== null && tipPercent > 0
      ? roundCurrency(discountedSubtotal * (tipPercent / 100))
      : 0;
  const bagEstimatedTotal = roundCurrency(discountedSubtotal + tax);
  const total = roundCurrency(discountedSubtotal + deliveryFee + tax + tip);

  return {
    subtotal,
    discount,
    discountedSubtotal,
    deliveryFee,
    tax,
    tip,
    bagEstimatedTotal,
    total,
  };
};
