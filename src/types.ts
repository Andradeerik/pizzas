export type PizzaSize = 'Chica' | 'Personal' | 'Mediana' | 'Grande' | 'Familiar';

export interface SizeInfo {
  size: PizzaSize;
  slices: number;
  description: string;
  priceModifier: number; // multiplier or direct base price
}

export interface Pizza {
  id: string;
  name: string;
  ingredients: string[];
  description: string;
  image: string;
  category: 'Clásicas' | 'Especiales' | 'Mexicanas' | 'Vegetarianas';
  prices: Record<PizzaSize, number>;
  popular?: boolean;
}

export interface CartItem {
  id: string; // unique item instance ID (e.g. combination of pizza.id + size + removedIngredients)
  pizza: Pizza;
  selectedSize: PizzaSize;
  removedIngredients: string[];
  addedIngredients: string[]; // for extra toppings added by the user
  orillaDeQueso?: boolean;
  quesoExtra?: boolean;
  quantity: number;
  notes: string;
  unitPrice: number;
  totalPrice: number;
}

export interface BusinessInfo {
  name: string;
  address: string;
  googleMapsUrl: string;
  coordinates: { lat: number; lng: number };
  hours: { days: string; time: string }[];
  phone: string;
  whatsappNumber: string;
  clabe?: string;
  clabeOwner?: string;
}

export interface SimulatedOrder {
  id: string;
  customerName: string;
  pickupTime: string;
  items: CartItem[];
  subtotal: number;
  status: 'pending' | 'cooking' | 'ready' | 'delivered' | 'cancelled';
  createdAt: string;
  paymentMethod?: 'cash' | 'transfer';
  receiptImage?: string; // Base64 data URL of uploaded transfer proof
  origin?: string;
}

