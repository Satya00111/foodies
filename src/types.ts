export type OrderType = 'dine-in' | 'takeaway' | 'delivery';

export interface Category {
  id: string;
  name: string;
  icon: string;
  description?: string;
  sortOrder: number;
}

export interface FoodItem {
  id: string;
  name: string;
  categoryId: string;
  description: string;
  price: number;
  isVeg: boolean;
  image: string;
  isAvailable: boolean;
  isChefSpecial?: boolean;
  isBestseller?: boolean;
  spicyLevel?: 0 | 1 | 2 | 3;
  prepTime?: string;
  calories?: string;
}

export interface CartItem {
  item: FoodItem;
  quantity: number;
  specialNote?: string;
}

export interface OrderDetails {
  customerName: string;
  orderType: OrderType;
  tableNumber?: string;
  deliveryAddress?: string;
  phone?: string;
  specialInstructions?: string;
  marketingConsent: boolean;
}

export interface RestaurantConfig {
  name: string;
  tagline: string;
  whatsappNumber: string; // international digits without + e.g. 919876543210
  displayPhone: string;
  menuUrl: string;
  currency: string;
  address: string;
  openingHours: string;
  taxRatePercent: number; // e.g. 5 for 5% GST
  deliveryFee: number;
  packagingFee: number;
  offersCommunityLink: string;
  adminPin: string;
  isDeliveryAvailable: boolean;
  isDineInAvailable: boolean;
  isTakeawayAvailable: boolean;
  headerImageUrl?: string;
}

export interface PlacedOrder {
  id: string;
  timestamp: number;
  items: {
    name: string;
    quantity: number;
    price: number;
    isVeg: boolean;
  }[];
  details: OrderDetails;
  subtotal: number;
  tax: number;
  extraFee: number;
  total: number;
  status: 'sent_to_whatsapp' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled';
  whatsappMessage: string;
}
