export type Language = 'EN' | 'MS';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  user_type: 'customer' | 'store';
  latitude: number | null;
  longitude: number | null;
  address: string | null;
  created_at: string;
}

export interface FoodItem {
  id: string;
  name: string;
  description: string;
  image: string;
  originalPrice: number;
  discountedPrice: number;
  discount: number;
  store: {
    id: string;
    name: string;
    image: string;
    rating: number;
    distance: string;
  };
  category: string;
  availableUntil: string;
  quantity: number;
  tags: string[];
}

export interface CartItem extends FoodItem {
  cartQuantity: number;
}

export interface Store {
  id: string;
  name: string;
  image: string;
  rating: number;
  distance: string;
  category: string;
  isOpen: boolean;
  deliveryTime: string;
  minimumOrder: number;
  address?: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
  email?: string;
  description?: string;
  opening_time?: string;
  closing_time?: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  createdAt: string;
  pickupTime: string;
}

export interface Translations {
  loginSignup: string;
  heroTitle: string;
  heroSubtitle: string;
  heroDesc: string;
  startSaving: string;
  storesList: string;
  storesListDesc: string;
  customersReserve: string;
  customersReserveDesc: string;
  storesGraded: string;
  storesGradedDesc: string;
}
