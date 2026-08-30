import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import {
  signInWithPopup,
  signOut as fbSignOut,
  User,
  onAuthStateChanged,
} from 'firebase/auth';
import { db, auth, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import { Category, FoodItem, PlacedOrder, RestaurantConfig } from '../types';
import { INITIAL_CATEGORIES, INITIAL_CONFIG, INITIAL_FOOD_ITEMS } from '../data/initialData';

const RESTAURANT_CONFIG_DOC = 'restaurant/config';
const CATEGORIES_COLLECTION = 'categories';
const FOOD_ITEMS_COLLECTION = 'foodItems';
const ORDERS_COLLECTION = 'orders';

export const firebaseService = {
  // 1. Auth helpers
  onAuthChange(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, callback);
  },

  async loginWithGoogle(): Promise<{ user: User | null; cancelled?: boolean; error?: string }> {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return { user: result.user };
    } catch (error: unknown) {
      const err = error as { code?: string; message?: string };
      // User closed the popup window voluntarily or another popup was active
      if (
        err?.code === 'auth/popup-closed-by-user' ||
        err?.code === 'auth/cancelled-popup-request' ||
        err?.code === 'auth/user-cancelled'
      ) {
        return { user: null, cancelled: true };
      }
      if (err?.code === 'auth/popup-blocked') {
        return {
          user: null,
          error: 'Browser popup was blocked. Please allow popups to sign in with Google.',
        };
      }
      console.warn('Firebase Google Sign-In note:', err?.message || err);
      return {
        user: null,
        error: err?.message || 'Authentication could not be completed. Please try again.',
      };
    }
  },

  async logout(): Promise<void> {
    try {
      await fbSignOut(auth);
    } catch (error) {
      console.error('Firebase Sign-Out Error:', error);
      throw error;
    }
  },

  // 2. Restaurant Config
  async getRestaurantConfig(): Promise<RestaurantConfig | null> {
    const docPath = RESTAURANT_CONFIG_DOC;
    try {
      const docRef = doc(db, 'restaurant', 'config');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return snap.data() as RestaurantConfig;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, docPath);
    }
  },

  async saveRestaurantConfig(config: RestaurantConfig): Promise<void> {
    const docPath = RESTAURANT_CONFIG_DOC;
    try {
      const docRef = doc(db, 'restaurant', 'config');
      await setDoc(docRef, config, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
  },

  subscribeToConfig(onUpdate: (config: RestaurantConfig) => void, onError?: (err: Error) => void) {
    const docPath = RESTAURANT_CONFIG_DOC;
    const docRef = doc(db, 'restaurant', 'config');
    return onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          onUpdate(snap.data() as RestaurantConfig);
        }
      },
      (error) => {
        if (onError) onError(error);
        handleFirestoreError(error, OperationType.GET, docPath);
      }
    );
  },

  // 3. Categories
  async getCategories(): Promise<Category[]> {
    const colPath = CATEGORIES_COLLECTION;
    try {
      const snap = await getDocs(collection(db, colPath));
      if (!snap.empty) {
        const list: Category[] = [];
        snap.forEach((d) => list.push(d.data() as Category));
        return list.sort((a, b) => a.sortOrder - b.sortOrder);
      }
      return [];
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, colPath);
    }
  },

  async saveCategory(category: Category): Promise<void> {
    const docPath = `${CATEGORIES_COLLECTION}/${category.id}`;
    try {
      await setDoc(doc(db, CATEGORIES_COLLECTION, category.id), category);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
  },

  async deleteCategory(categoryId: string): Promise<void> {
    const docPath = `${CATEGORIES_COLLECTION}/${categoryId}`;
    try {
      await deleteDoc(doc(db, CATEGORIES_COLLECTION, categoryId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  },

  subscribeToCategories(onUpdate: (categories: Category[]) => void) {
    const colPath = CATEGORIES_COLLECTION;
    return onSnapshot(
      collection(db, colPath),
      (snap) => {
        const list: Category[] = [];
        snap.forEach((d) => list.push(d.data() as Category));
        list.sort((a, b) => a.sortOrder - b.sortOrder);
        onUpdate(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, colPath);
      }
    );
  },

  // 4. Food Items
  async getFoodItems(): Promise<FoodItem[]> {
    const colPath = FOOD_ITEMS_COLLECTION;
    try {
      const snap = await getDocs(collection(db, colPath));
      if (!snap.empty) {
        const list: FoodItem[] = [];
        snap.forEach((d) => list.push(d.data() as FoodItem));
        return list;
      }
      return [];
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, colPath);
    }
  },

  async saveFoodItem(item: FoodItem): Promise<void> {
    const docPath = `${FOOD_ITEMS_COLLECTION}/${item.id}`;
    try {
      await setDoc(doc(db, FOOD_ITEMS_COLLECTION, item.id), item);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
  },

  async deleteFoodItem(itemId: string): Promise<void> {
    const docPath = `${FOOD_ITEMS_COLLECTION}/${itemId}`;
    try {
      await deleteDoc(doc(db, FOOD_ITEMS_COLLECTION, itemId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  },

  subscribeToFoodItems(onUpdate: (items: FoodItem[]) => void) {
    const colPath = FOOD_ITEMS_COLLECTION;
    return onSnapshot(
      collection(db, colPath),
      (snap) => {
        const list: FoodItem[] = [];
        snap.forEach((d) => list.push(d.data() as FoodItem));
        onUpdate(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, colPath);
      }
    );
  },

  // 5. Orders
  async saveOrder(order: PlacedOrder): Promise<void> {
    const docPath = `${ORDERS_COLLECTION}/${order.id}`;
    try {
      await setDoc(doc(db, ORDERS_COLLECTION, order.id), order);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
  },

  async updateOrderStatus(orderId: string, status: PlacedOrder['status']): Promise<void> {
    const docPath = `${ORDERS_COLLECTION}/${orderId}`;
    try {
      await updateDoc(doc(db, ORDERS_COLLECTION, orderId), { status });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  },

  subscribeToOrders(onUpdate: (orders: PlacedOrder[]) => void) {
    const colPath = ORDERS_COLLECTION;
    const q = query(collection(db, colPath), orderBy('timestamp', 'desc'), limit(100));
    return onSnapshot(
      q,
      (snap) => {
        const list: PlacedOrder[] = [];
        snap.forEach((d) => list.push(d.data() as PlacedOrder));
        onUpdate(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, colPath);
      }
    );
  },

  // 6. Seed initial data to Firestore if empty
  async seedInitialDataIfEmpty(): Promise<void> {
    try {
      // Check config
      const currentConfig = await this.getRestaurantConfig();
      if (!currentConfig) {
        await this.saveRestaurantConfig(INITIAL_CONFIG);
      }

      // Check categories
      const currentCategories = await this.getCategories();
      if (currentCategories.length === 0) {
        for (const cat of INITIAL_CATEGORIES) {
          await this.saveCategory(cat);
        }
      }

      // Check food items
      const currentItems = await this.getFoodItems();
      if (currentItems.length === 0) {
        for (const item of INITIAL_FOOD_ITEMS) {
          await this.saveFoodItem(item);
        }
      }
    } catch (error) {
      console.warn('Initial Firestore seeding fallback:', error);
    }
  },
};
