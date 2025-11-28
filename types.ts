export type PaymentMethod = 'POS' | 'Cash' | 'Transfer';

export interface Variant {
  id: string;
  name: string;
  price: number;
}

export interface Product {
  id: number;
  name: string;
  category: string;
  image: string;
  isPremium: boolean;
  barcode: string;
  variants: Variant[];
}

export interface CartItem {
  id: number; // product id
  productId: number;
  name: string;
  image: string;
  isPremium: boolean;
  variantId: string;
  variantName: string;
  price: number;
  quantity: number;
}

export interface Transaction {
  id: string;
  timestamp: number;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
}