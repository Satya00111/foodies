import { Category, FoodItem, PlacedOrder, RestaurantConfig } from '../types';
import { INITIAL_CATEGORIES, INITIAL_CONFIG, INITIAL_FOOD_ITEMS } from '../data/initialData';

const STORAGE_KEYS = {
  CONFIG: 'qr_menu_restaurant_config_v1',
  CATEGORIES: 'qr_menu_categories_v1',
  ITEMS: 'qr_menu_food_items_v1',
  CART: 'qr_menu_cart_v1',
  ORDERS: 'qr_menu_orders_history_v1',
  ADMIN_AUTH: 'qr_menu_admin_auth_session',
};

export const storage = {
  getConfig(): RestaurantConfig {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CONFIG);
      if (data) return { ...INITIAL_CONFIG, ...JSON.parse(data) };
    } catch (e) {
      console.warn('Storage read error for config', e);
    }
    return INITIAL_CONFIG;
  },

  saveConfig(config: RestaurantConfig): void {
    try {
      localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(config));
    } catch (e) {
      console.error('Storage write error for config', e);
    }
  },

  getCategories(): Category[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn('Storage read error for categories', e);
    }
    return INITIAL_CATEGORIES;
  },

  saveCategories(categories: Category[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    } catch (e) {
      console.error('Storage write error for categories', e);
    }
  },

  getItems(): FoodItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ITEMS);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn('Storage read error for items', e);
    }
    return INITIAL_FOOD_ITEMS;
  },

  saveItems(items: FoodItem[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
    } catch (e) {
      console.error('Storage write error for items', e);
    }
  },

  getOrders(): PlacedOrder[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn('Storage read error for orders', e);
    }
    return [];
  },

  saveOrder(order: PlacedOrder): void {
    try {
      const orders = storage.getOrders();
      orders.unshift(order);
      // Keep up to 200 orders in local storage
      const capped = orders.slice(0, 200);
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(capped));
    } catch (e) {
      console.error('Storage write error for order', e);
    }
  },

  updateOrderStatus(orderId: string, status: PlacedOrder['status']): void {
    try {
      const orders = storage.getOrders();
      const updated = orders.map((ord) => (ord.id === orderId ? { ...ord, status } : ord));
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
    } catch (e) {
      console.error('Storage write error for order update', e);
    }
  },

  resetToDefault(): void {
    localStorage.removeItem(STORAGE_KEYS.CONFIG);
    localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
    localStorage.removeItem(STORAGE_KEYS.ITEMS);
  },
};
