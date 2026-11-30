export type OrderType = 'asporto' | 'domicilio';

export type OrderStatus = 'ricevuto' | 'in_preparazione' | 'pronto' | 'completato' | 'annullato';

export type PaymentMethod = 'stripe' | 'apple_pay' | 'cash' | 'card' | 'paypal' | 'pos_delivery';

export interface ExtraTopping {
  name: string;
  price: number;
}

export interface SizeOption {
  label: string;
  priceDelta: number;
  default?: boolean;
}

export interface Product {
  id: string;
  category: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  badge?: string;
  badgeColor?: string;
  calories?: string;
  available: boolean;
  image: string;
  removableIngredients?: string[];
  extraToppings?: ExtraTopping[];
  sizeOptions?: SizeOption[];
}

export interface CartItem {
  cartId: string;
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  size?: string | null;
  removed: string[];
  extras: string[];
  notes?: string;
}

export interface OrderItem {
  name: string;
  quantity: number;
  size?: string | null;
  removed: string[];
  extras: string[];
  notes?: string;
  price: number;
}

export interface Order {
  id: string;
  storeId?: string;
  storeName?: string;
  createdAt: string;
  orderType: OrderType;
  isScheduled?: boolean;
  scheduledSlot?: string | null;
  tableNumber?: string | null;
  address?: string | null;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: 'PAID' | 'PAY_ON_DELIVERY' | 'PENDING' | 'PENDING_STRIPE_VERIFICATION' | 'REFUNDED' | 'PARTIAL_REFUNDED';
  status: OrderStatus;
  total: number;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  items: OrderItem[];
}
