import { Product } from './types';

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Burger',
    category: 'Food',
    image: '🍔',
    isPremium: false,
    barcode: 'BC001',
    variants: [
      { id: 'v1', name: 'Single', price: 8.99 },
      { id: 'v2', name: 'Double', price: 12.99 }
    ]
  },
  {
    id: 2,
    name: 'Pizza',
    category: 'Food',
    image: '🍕',
    isPremium: false,
    barcode: 'BC002',
    variants: [
      { id: 'v1', name: 'Small', price: 10.99 },
      { id: 'v2', name: 'Large', price: 14.99 }
    ]
  },
  {
    id: 3,
    name: 'Fries',
    category: 'Food',
    image: '🍟',
    isPremium: false,
    barcode: 'BC003',
    variants: [
      { id: 'v1', name: 'Regular', price: 4.99 },
      { id: 'v2', name: 'Large', price: 6.99 }
    ]
  },
  {
    id: 4,
    name: 'Coke',
    category: 'Drinks',
    image: '🥤',
    isPremium: false,
    barcode: 'BC004',
    variants: [
      { id: 'v1', name: 'Unit 1', price: 5.00 },
      { id: 'v2', name: 'Pack 12', price: 45.00 }
    ]
  },
  {
    id: 5,
    name: 'Coffee',
    category: 'Drinks',
    image: '☕',
    isPremium: false,
    barcode: 'BC005',
    variants: [
      { id: 'v1', name: 'Regular', price: 3.99 },
      { id: 'v2', name: 'Large', price: 5.99 }
    ]
  },
  {
    id: 6,
    name: 'Cake',
    category: 'Desserts',
    image: '🍰',
    isPremium: true,
    barcode: 'BC006',
    variants: [
      { id: 'v1', name: 'Slice', price: 6.99 },
      { id: 'v2', name: 'Whole', price: 24.99 }
    ]
  },
  {
    id: 7,
    name: 'Ice Cream',
    category: 'Desserts',
    image: '🍦',
    isPremium: false,
    barcode: 'BC007',
    variants: [
      { id: 'v1', name: 'Single', price: 5.99 },
      { id: 'v2', name: 'Double', price: 9.99 }
    ]
  },
  {
    id: 8,
    name: 'Salad',
    category: 'Food',
    image: '🥗',
    isPremium: true,
    barcode: '6154000086527',
    variants: [
      { id: 'v1', name: 'Regular', price: 7.99 },
      { id: 'v2', name: 'Premium', price: 10.99 }
    ]
  },
  {
    id: 9,
    name: 'Truffle Burger',
    category: 'Food',
    image: '🍔',
    isPremium: true,
    barcode: 'BC009',
    variants: [
      { id: 'v1', name: 'Single', price: 18.99 },
      { id: 'v2', name: 'Double', price: 28.99 }
    ]
  },
  {
    id: 10,
    name: 'Premium Coffee',
    category: 'Drinks',
    image: '☕',
    isPremium: true,
    barcode: 'BC010',
    variants: [
      { id: 'v1', name: 'Regular', price: 6.99 },
      { id: 'v2', name: 'Large', price: 8.99 }
    ]
  },
];