/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Category,
  FoodItem,
  CartItem,
  RestaurantConfig,
  PlacedOrder,
} from './types';
import { storage } from './utils/storage';
import { testConnection } from './firebase';
import { firebaseService } from './services/firebaseService';
import { Header } from './components/Header';
import { BannerHero } from './components/BannerHero';
import { CategoryNav } from './components/CategoryNav';
import { FoodCard } from './components/FoodCard';
import { FoodDetailModal } from './components/FoodDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { OrderFormModal } from './components/OrderFormModal';
import { OrderSuccessModal } from './components/OrderSuccessModal';
import { StickyCartBar } from './components/StickyCartBar';
import { QRGeneratorModal } from './components/QRGeneratorModal';
import { AdminModal } from './components/AdminModal';
import { ShieldCheck, MessageSquare, QrCode, Lock, Utensils, Heart, CloudCheck } from 'lucide-react';

export default function App() {
  // 1. Restaurant Config, Categories, Items, and Orders State
  const [config, setConfig] = useState<RestaurantConfig>(() => storage.getConfig());
  const [categories, setCategories] = useState<Category[]>(() => storage.getCategories());
  const [foodItems, setFoodItems] = useState<FoodItem[]>(() => storage.getItems());
  const [orders, setOrders] = useState<PlacedOrder[]>(() => storage.getOrders());
  const [isCloudSynced, setIsCloudSynced] = useState<boolean>(false);

  // Initial Firestore Boot, Connection Test and Real-time Subscriptions
  useEffect(() => {
    let unsubConfig: (() => void) | undefined;
    let unsubCategories: (() => void) | undefined;
    let unsubItems: (() => void) | undefined;
    let unsubOrders: (() => void) | undefined;

    async function initFirebaseSync() {
      // 1. Test connection to Firestore as required
      await testConnection();

      // 2. Seed default items to Firestore if database is fresh
      await firebaseService.seedInitialDataIfEmpty();

      // 3. Real-time Listeners
      try {
        unsubConfig = firebaseService.subscribeToConfig((cloudConfig) => {
          if (cloudConfig) {
            setConfig(cloudConfig);
            storage.saveConfig(cloudConfig);
            setIsCloudSynced(true);
          }
        });

        unsubCategories = firebaseService.subscribeToCategories((cloudCats) => {
          if (cloudCats && cloudCats.length > 0) {
            setCategories(cloudCats);
            storage.saveCategories(cloudCats);
            setIsCloudSynced(true);
          }
        });

        unsubItems = firebaseService.subscribeToFoodItems((cloudItems) => {
          if (cloudItems && cloudItems.length > 0) {
            setFoodItems(cloudItems);
            storage.saveItems(cloudItems);
            setIsCloudSynced(true);
          }
        });

        unsubOrders = firebaseService.subscribeToOrders((cloudOrders) => {
          if (cloudOrders) {
            setOrders(cloudOrders);
          }
        });
      } catch (err) {
        console.warn('Real-time subscription notice:', err);
      }
    }

    initFirebaseSync();

    return () => {
      if (unsubConfig) unsubConfig();
      if (unsubCategories) unsubCategories();
      if (unsubItems) unsubItems();
      if (unsubOrders) unsubOrders();
    };
  }, []);

  // 2. Table detection from URL parameter (e.g. ?table=4)
  const [tableNumber, setTableNumber] = useState<string | null>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('table');
    } catch {
      return null;
    }
  });

  // 3. Cart State
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('qr_menu_cart_v1');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return [];
  });

  // Save Cart to local storage on change
  useEffect(() => {
    try {
      localStorage.setItem('qr_menu_cart_v1', JSON.stringify(cartItems));
    } catch (e) {
      console.error(e);
    }
  }, [cartItems]);

  // 4. Filtering & Search State
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isVegOnly, setIsVegOnly] = useState<boolean>(false);

  // 5. Modals State
  const [selectedDetailItem, setSelectedDetailItem] = useState<FoodItem | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrderFormOpen, setIsOrderFormOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<PlacedOrder | null>(null);
  const [isQROpen, setIsQROpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Sync state handlers for Admin
  const handleSaveConfig = async (newConfig: RestaurantConfig) => {
    setConfig(newConfig);
    storage.saveConfig(newConfig);
    try {
      await firebaseService.saveRestaurantConfig(newConfig);
    } catch (e) {
      console.warn('Firestore save config error (saved locally):', e);
    }
  };

  const handleSaveCategories = async (newCategories: Category[]) => {
    setCategories(newCategories);
    storage.saveCategories(newCategories);
    try {
      for (const cat of newCategories) {
        await firebaseService.saveCategory(cat);
      }
    } catch (e) {
      console.warn('Firestore save categories error (saved locally):', e);
    }
  };

  const handleSaveFoodItems = async (newItems: FoodItem[]) => {
    setFoodItems(newItems);
    storage.saveItems(newItems);
    try {
      for (const item of newItems) {
        await firebaseService.saveFoodItem(item);
      }
    } catch (e) {
      console.warn('Firestore save items error (saved locally):', e);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: PlacedOrder['status']) => {
    storage.updateOrderStatus(orderId, status);
    setOrders(storage.getOrders());
    try {
      await firebaseService.updateOrderStatus(orderId, status);
    } catch (e) {
      console.warn('Firestore update order status error (updated locally):', e);
    }
  };

  const handleResetDefaults = () => {
    storage.resetToDefault();
    setConfig(storage.getConfig());
    setCategories(storage.getCategories());
    setFoodItems(storage.getItems());
  };

  // Cart operations
  const handleAddToCart = (item: FoodItem) => {
    setCartItems((prev) => {
      const existing = prev.find((ci) => ci.item.id === item.id);
      if (existing) {
        return prev.map((ci) =>
          ci.item.id === item.id ? { ...ci, quantity: ci.quantity + 1 } : ci
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const handleAddToCartWithNote = (item: FoodItem, quantity: number, note: string) => {
    setCartItems((prev) => {
      const existing = prev.find((ci) => ci.item.id === item.id);
      if (existing) {
        return prev.map((ci) =>
          ci.item.id === item.id
            ? { ...ci, quantity, specialNote: note || ci.specialNote }
            : ci
        );
      }
      return [...prev, { item, quantity, specialNote: note || undefined }];
    });
  };

  const handleUpdateQuantity = (itemId: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveItem(itemId);
      return;
    }
    setCartItems((prev) =>
      prev.map((ci) => (ci.item.id === itemId ? { ...ci, quantity: newQty } : ci))
    );
  };

  const handleRemoveItem = (itemId: string) => {
    setCartItems((prev) => prev.filter((ci) => ci.item.id !== itemId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleOrderPlaced = async (order: PlacedOrder) => {
    // Record in local storage
    storage.saveOrder(order);
    setOrders(storage.getOrders());
    setLastPlacedOrder(order);

    // Save to Firebase Firestore
    try {
      await firebaseService.saveOrder(order);
    } catch (e) {
      console.warn('Firestore order save error (saved locally):', e);
    }

    // Clear shopping cart
    setCartItems([]);
    setIsOrderFormOpen(false);
    setIsCartOpen(false);
    // Open Success confirmation
    setIsSuccessModalOpen(true);
  };

  // Total cart stats
  const totalCartCount = useMemo(
    () => cartItems.reduce((sum, ci) => sum + ci.quantity, 0),
    [cartItems]
  );
  const totalCartSubtotal = useMemo(
    () => cartItems.reduce((sum, ci) => sum + ci.item.price * ci.quantity, 0),
    [cartItems]
  );

  // Item counts by category
  const itemCountsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of categories) {
      counts[cat.id] = foodItems.filter((it) => {
        if (it.categoryId !== cat.id) return false;
        if (isVegOnly && !it.isVeg) return false;
        return true;
      }).length;
    }
    return counts;
  }, [categories, foodItems, isVegOnly]);

  // Filtered Food Items based on search, veg toggle, category
  const filteredItems = useMemo(() => {
    return foodItems.filter((item) => {
      // Category filter
      if (activeCategory !== 'all' && item.categoryId !== activeCategory) {
        return false;
      }
      // Veg Only filter
      if (isVegOnly && !item.isVeg) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesDesc = item.description.toLowerCase().includes(q);
        const catObj = categories.find((c) => c.id === item.categoryId);
        const matchesCategory = catObj ? catObj.name.toLowerCase().includes(q) : false;
        if (!matchesName && !matchesDesc && !matchesCategory) {
          return false;
        }
      }
      return true;
    });
  }, [foodItems, activeCategory, isVegOnly, searchQuery, categories]);

  // Grouped items by category for "All Items" view
  const groupedCategories = useMemo(() => {
    if (activeCategory !== 'all') {
      const cat = categories.find((c) => c.id === activeCategory);
      return cat ? [cat] : [];
    }
    return categories;
  }, [categories, activeCategory]);

  return (
    <div className="min-h-screen bg-stone-100/70 text-stone-900 flex flex-col selection:bg-amber-500 selection:text-white">
      {/* Top App Header */}
      <Header
        config={config}
        tableNumber={tableNumber}
        onSetTableNumber={setTableNumber}
        cartItemCount={totalCartCount}
        cartTotal={totalCartSubtotal}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenQR={() => setIsQROpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        isVegOnly={isVegOnly}
        onToggleVegOnly={() => setIsVegOnly(!isVegOnly)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto pb-28">
        {/* Banner Hero */}
        <BannerHero
          config={config}
          tableNumber={tableNumber}
          onOpenQR={() => setIsQROpen(true)}
        />

        {/* Sticky Horizontal Category Pill Bar */}
        <CategoryNav
          categories={categories}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          itemCountsByCategory={itemCountsByCategory}
        />

        {/* Search / Filter Indicator Bar */}
        {(searchQuery || isVegOnly) && (
          <div className="px-4 py-2 flex items-center justify-between text-xs text-stone-600 bg-amber-50/70 border-b border-amber-200/60">
            <div className="flex items-center gap-2">
              <span>Filtering:</span>
              {searchQuery && (
                <span className="font-bold bg-white px-2 py-0.5 rounded-md border border-amber-200 text-amber-900">
                  "{searchQuery}"
                </span>
              )}
              {isVegOnly && (
                <span className="font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                  🌱 Veg Only
                </span>
              )}
            </div>
            <button
              onClick={() => {
                setSearchQuery('');
                setIsVegOnly(false);
              }}
              className="text-amber-800 font-semibold underline hover:text-amber-950"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Food Items Display Section */}
        <div className="px-4 py-4 space-y-6">
          {filteredItems.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-stone-200 shadow-2xs my-6">
              <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <Utensils className="w-8 h-8" />
              </div>
              <h3 className="font-serif-heading text-lg font-bold text-stone-800">
                No matching dishes found
              </h3>
              <p className="text-xs text-stone-500 max-w-xs mx-auto mt-1">
                Try searching for something else or clearing your dietary filters.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setIsVegOnly(false);
                  setActiveCategory('all');
                }}
                className="mt-4 px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-amber-700"
              >
                Show All Dishes
              </button>
            </div>
          ) : activeCategory === 'all' && !searchQuery ? (
            // Grouped by Category sections
            groupedCategories.map((cat) => {
              const catItems = foodItems.filter((item) => {
                if (item.categoryId !== cat.id) return false;
                if (isVegOnly && !item.isVeg) return false;
                return true;
              });

              if (catItems.length === 0) return null;

              return (
                <section
                  key={cat.id}
                  id={`category-section-${cat.id}`}
                  className="space-y-3 scroll-mt-28"
                >
                  <div className="flex items-center justify-between border-b border-stone-200 pb-1.5 pt-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{cat.icon}</span>
                      <h3 className="font-serif-heading text-xl font-bold text-stone-900">
                        {cat.name}
                      </h3>
                    </div>
                    <span className="text-xs text-stone-400 font-medium">
                      {catItems.length} {catItems.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {catItems.map((item) => {
                      const inCart = cartItems.find((ci) => ci.item.id === item.id);
                      const qty = inCart ? inCart.quantity : 0;

                      return (
                        <FoodCard
                          key={item.id}
                          item={item}
                          quantity={qty}
                          config={config}
                          onAddToCart={handleAddToCart}
                          onUpdateQuantity={handleUpdateQuantity}
                          onOpenDetails={setSelectedDetailItem}
                        />
                      );
                    })}
                  </div>
                </section>
              );
            })
          ) : (
            // Flat grid of filtered results
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredItems.map((item) => {
                const inCart = cartItems.find((ci) => ci.item.id === item.id);
                const qty = inCart ? inCart.quantity : 0;

                return (
                  <FoodCard
                    key={item.id}
                    item={item}
                    quantity={qty}
                    config={config}
                    onAddToCart={handleAddToCart}
                    onUpdateQuantity={handleUpdateQuantity}
                    onOpenDetails={setSelectedDetailItem}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Safe & Privacy-Friendly Ordering Guarantee Footer Card */}
        <div className="mx-4 my-6 p-5 bg-white rounded-3xl border border-stone-200 shadow-2xs space-y-3">
          <div className="flex items-center gap-2.5 text-emerald-800 font-bold text-sm">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>Privacy-Friendly & Safe Ordering</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-stone-600">
            <div className="bg-stone-50 p-3 rounded-2xl">
              <span className="font-bold text-stone-900 block mb-0.5">1. Scan & Customise</span>
              <span>Browse digital menu items and add dishes with custom cooking instructions.</span>
            </div>
            <div className="bg-stone-50 p-3 rounded-2xl">
              <span className="font-bold text-stone-900 block mb-0.5">2. WhatsApp Dispatch</span>
              <span>Your formatted order opens in WhatsApp. You explicitly review and send it.</span>
            </div>
            <div className="bg-stone-50 p-3 rounded-2xl">
              <span className="font-bold text-stone-900 block mb-0.5">3. Zero Data Abuse</span>
              <span>No spam. No automatic group enrollment. No unwanted phone number harvesting.</span>
            </div>
          </div>
        </div>
      </main>

      {/* Floating Bottom Sticky Cart Bar */}
      <StickyCartBar
        itemCount={totalCartCount}
        totalAmount={totalCartSubtotal}
        config={config}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* App Footer */}
      <footer className="border-t border-stone-200 bg-white py-6 text-center text-xs text-stone-500">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <span className="font-bold text-stone-800">{config.name}</span> • {config.tagline}
          </div>

          <div className="flex items-center gap-4 text-xs">
            <button
              onClick={() => setIsQROpen(true)}
              className="text-stone-600 hover:text-stone-900 font-medium flex items-center gap-1"
            >
              <QrCode className="w-3.5 h-3.5 text-amber-600" />
              <span>Table Standee QR</span>
            </button>

            <button
              onClick={() => setIsAdminOpen(true)}
              className="text-stone-600 hover:text-stone-900 font-medium flex items-center gap-1"
            >
              <Lock className="w-3.5 h-3.5 text-amber-600" />
              <span>Admin Management</span>
            </button>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      {/* 1. Food Detail Modal */}
      <FoodDetailModal
        item={selectedDetailItem}
        onClose={() => setSelectedDetailItem(null)}
        config={config}
        currentQuantity={
          selectedDetailItem
            ? cartItems.find((ci) => ci.item.id === selectedDetailItem.id)?.quantity || 0
            : 0
        }
        onAddToCartWithNote={handleAddToCartWithNote}
      />

      {/* 2. Shopping Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        config={config}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onProceedToOrder={() => {
          setIsCartOpen(false);
          setIsOrderFormOpen(true);
        }}
      />

      {/* 3. Order Form Modal (WhatsApp Checkout) */}
      <OrderFormModal
        isOpen={isOrderFormOpen}
        onClose={() => setIsOrderFormOpen(false)}
        items={cartItems}
        config={config}
        defaultTableNumber={tableNumber}
        onOrderPlaced={handleOrderPlaced}
      />

      {/* 4. Order Placed / Success Modal */}
      <OrderSuccessModal
        order={lastPlacedOrder}
        config={config}
        onClose={() => {
          setIsSuccessModalOpen(false);
          setLastPlacedOrder(null);
        }}
      />

      {/* 5. QR Code Studio & Standee Generator */}
      <QRGeneratorModal
        isOpen={isQROpen}
        onClose={() => setIsQROpen(false)}
        config={config}
        currentTable={tableNumber}
      />

      {/* 6. Admin Portal */}
      <AdminModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        config={config}
        onSaveConfig={handleSaveConfig}
        categories={categories}
        onSaveCategories={handleSaveCategories}
        foodItems={foodItems}
        onSaveFoodItems={handleSaveFoodItems}
        orders={orders}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onResetDefaults={handleResetDefaults}
      />
    </div>
  );
}
