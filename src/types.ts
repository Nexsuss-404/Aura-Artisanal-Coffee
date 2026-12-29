export type PageType = 'home' | 'menu' | 'checkout';

export type Category =
  | 'all'
  | 'espresso'
  | 'pourover'
  | 'coldbrew'
  | 'signatures'
  | 'beans'
  | 'pastries';

export type RoastLevel = 'Light' | 'Medium-Light' | 'Medium' | 'Medium-Dark' | 'Dark';

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: 'espresso' | 'pourover' | 'coldbrew' | 'signatures' | 'beans' | 'pastries';
  price: number;
  description: string;
  image: string;
  origin?: string;
  altitude?: string;
  roastLevel?: RoastLevel;
  tastingNotes: string[];
  calories?: number;
  caffeineMg?: number;
  isDailySpecial?: boolean;
  specialDiscountPercent?: number;
  isFeatured?: boolean;
  rating: number;
}

export interface OrderRecipe {
  size: string;
  preparation: string;
  milk?: string;
  shots?: string;
  notes?: string;
  priceDelta?: number;
}

export interface CartItem {
  cartItemId: string;
  product: Product;
  recipe: OrderRecipe;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

export type OrderStatus = 'placed' | 'grinding' | 'brewing' | 'ready' | 'completed' | 'cancelled';

export interface Order {
  orderId: string;
  date: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tax: number;
  tip: number;
  total: number;
  status: OrderStatus;
  fulfillmentType: 'pickup' | 'delivery';
  pickupLocation: string;
  estimatedMinutes: number;
  customer: {
    name: string;
    email: string;
    phone: string;
    address?: string;
  };
  paymentMethod: 'apple_pay' | 'google_pay' | 'card';
  paymentSummary?: string;
}

export interface ToastData {
  id: string;
  product: Product;
  price: number;
  label: string;
  timestamp: number;
}
