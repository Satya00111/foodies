import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import {
  X,
  Lock,
  LogOut,
  Utensils,
  Plus,
  Edit2,
  Trash2,
  Check,
  ToggleLeft,
  ToggleRight,
  Settings,
  ClipboardList,
  QrCode,
  Save,
  RotateCcw,
  Download,
  Upload,
  AlertCircle,
  Eye,
  Flame,
  Award,
  DollarSign,
  Phone,
  MapPin,
  Clock,
  Printer,
  Sparkles,
  Cloud,
  User as UserIcon,
  LogIn,
} from 'lucide-react';
import { Category, FoodItem, PlacedOrder, RestaurantConfig } from '../types';
import { VegBadge } from './VegBadge';
import { formatPrice } from '../utils/formatters';
import { firebaseService } from '../services/firebaseService';
import { User } from 'firebase/auth';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: RestaurantConfig;
  onSaveConfig: (config: RestaurantConfig) => void;
  categories: Category[];
  onSaveCategories: (categories: Category[]) => void;
  foodItems: FoodItem[];
  onSaveFoodItems: (items: FoodItem[]) => void;
  orders: PlacedOrder[];
  onUpdateOrderStatus: (orderId: string, status: PlacedOrder['status']) => void;
  onResetDefaults: () => void;
}

type AdminTab = 'items' | 'categories' | 'settings' | 'orders' | 'batch-qr';

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig,
  categories,
  onSaveCategories,
  foodItems,
  onSaveFoodItems,
  orders,
  onUpdateOrderStatus,
  onResetDefaults,
}) => {
  if (!isOpen) return null;

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authErrorMsg, setAuthErrorMsg] = useState<string | null>(null);

  // Track Firebase Auth User
  useEffect(() => {
    const unsub = firebaseService.onAuthChange((user) => {
      setCurrentUser(user);
      if (user) {
        setIsAuthenticated(true);
      }
    });
    return () => unsub();
  }, []);

  // Google Login Handler
  const handleGoogleLogin = async () => {
    try {
      setIsSigningIn(true);
      setAuthErrorMsg(null);
      const res = await firebaseService.loginWithGoogle();
      if (res.user) {
        setIsAuthenticated(true);
      } else if (res.error) {
        setAuthErrorMsg(res.error);
      }
    } catch (e) {
      console.warn('Google Sign-In notice:', e);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleLogout = async () => {
    if (currentUser) {
      try {
        await firebaseService.logout();
      } catch (e) {
        console.error('Logout error:', e);
      }
    }
    setIsAuthenticated(false);
  };

  // Active Tab
  const [activeTab, setActiveTab] = useState<AdminTab>('items');

  // Config Form State
  const [configForm, setConfigForm] = useState<RestaurantConfig>({ ...config });
  const [configSaved, setConfigSaved] = useState(false);

  // Item Form / Modal state (for Add or Edit)
  const [editingItem, setEditingItem] = useState<FoodItem | null>(null);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  // Category Form State
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  // Batch QR generator table count
  const [batchCount, setBatchCount] = useState(10);
  const [batchQrList, setBatchQrList] = useState<{ table: number; qrUrl: string }[]>([]);
  const [isGeneratingBatch, setIsGeneratingBatch] = useState(false);

  // Save Restaurant Configuration
  const handleSaveConfigSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig(configForm);
    setConfigSaved(true);
    setTimeout(() => setConfigSaved(false), 2500);
  };

  // Toggle item availability
  const handleToggleAvailability = (itemId: string) => {
    const updated = foodItems.map((it) =>
      it.id === itemId ? { ...it, isAvailable: !it.isAvailable } : it
    );
    onSaveFoodItems(updated);
  };

  // Delete item
  const handleDeleteItem = (itemId: string) => {
    if (window.confirm('Are you sure you want to remove this dish from the menu?')) {
      const updated = foodItems.filter((it) => it.id !== itemId);
      onSaveFoodItems(updated);
    }
  };

  // Save Add/Edit Item
  const handleSaveItem = (itemToSave: FoodItem) => {
    if (editingItem && foodItems.some((it) => it.id === itemToSave.id)) {
      // update
      const updated = foodItems.map((it) => (it.id === itemToSave.id ? itemToSave : it));
      onSaveFoodItems(updated);
    } else {
      // create new
      onSaveFoodItems([itemToSave, ...foodItems]);
    }
    setIsItemModalOpen(false);
    setEditingItem(null);
  };

  // Save Category
  const handleSaveCategory = (catToSave: Category) => {
    if (editingCategory && categories.some((c) => c.id === catToSave.id)) {
      const updated = categories.map((c) => (c.id === catToSave.id ? catToSave : c));
      onSaveCategories(updated);
    } else {
      onSaveCategories([...categories, catToSave]);
    }
    setIsCategoryModalOpen(false);
    setEditingCategory(null);
  };

  // Delete Category
  const handleDeleteCategory = (catId: string) => {
    if (window.confirm('Delete this category? Items in this category will still exist.')) {
      const updated = categories.filter((c) => c.id !== catId);
      onSaveCategories(updated);
    }
  };

  // Generate Batch QR codes for tables
  const handleGenerateBatchQRs = async () => {
    setIsGeneratingBatch(true);
    const list: { table: number; qrUrl: string }[] = [];
    const base = config.menuUrl || window.location.origin;

    for (let t = 1; t <= batchCount; t++) {
      const url = `${base}?table=${t}`;
      try {
        const qrUrl = await QRCode.toDataURL(url, {
          width: 300,
          margin: 2,
          color: { dark: '#1c1917', light: '#ffffff' },
        });
        list.push({ table: t, qrUrl });
      } catch (e) {
        console.error(e);
      }
    }
    setBatchQrList(list);
    setIsGeneratingBatch(false);
  };

  // Filtered Food Items for admin table
  const displayedItems = selectedCategoryFilter === 'all'
    ? foodItems
    : foodItems.filter((it) => it.categoryId === selectedCategoryFilter);

  // If not authenticated, show Google Auth Screen
  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-stone-100 text-center animate-in zoom-in-95">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-800 mx-auto mb-3 shadow-xs">
            <Lock className="w-6 h-6" />
          </div>

          <h2 className="font-serif-heading text-xl font-bold text-stone-900">
            Restaurant Admin Portal
          </h2>
          <p className="text-xs text-stone-500 mt-1 mb-5">
            Sign in with your Google Account to manage dishes, menu pricing, and real-time orders.
          </p>

          {/* Google Sign-In Option */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isSigningIn}
            className="w-full flex items-center justify-center gap-2.5 py-3 px-4 bg-amber-600 hover:bg-amber-700 text-white rounded-2xl text-xs font-bold shadow-xs hover:shadow-md transition-all disabled:opacity-50 mb-3 cursor-pointer"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            <span>{isSigningIn ? 'Connecting to Google...' : 'Sign in with Google Account'}</span>
          </button>

          {authErrorMsg && (
            <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2 mb-3 text-left">
              {authErrorMsg}
            </p>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 text-xs font-semibold text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors"
          >
            Cancel
          </button>

          <div className="mt-5 pt-3 border-t border-stone-100 flex items-center justify-center gap-1.5 text-[11px] text-stone-500">
            <Cloud className="w-3.5 h-3.5 text-emerald-600" />
            <span>Secured with Firebase Cloud Auth</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl border border-stone-100 max-h-[95vh] flex flex-col animate-in zoom-in-95">
        {/* Admin Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-900 text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center text-white shadow-xs shrink-0">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-serif-heading font-bold text-lg sm:text-xl">
                  {config.name} Management
                </h2>
                <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-mono">
                  Owner Portal
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full">
                  <Cloud className="w-2.5 h-2.5" />
                  Cloud Synced
                </span>
              </div>
              <p className="text-xs text-stone-400 mt-0.5">
                {currentUser ? (
                  <span>Signed in as: <strong className="text-stone-200">{currentUser.displayName || currentUser.email}</strong></span>
                ) : (
                  <span>WhatsApp Orders: {config.whatsappNumber} • Currency: {config.currency}</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white transition-colors flex items-center gap-1 text-xs"
              title="Lock / Sign Out"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-stone-100 px-4 py-2 border-b border-stone-200 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          <button
            onClick={() => setActiveTab('items')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
              activeTab === 'items'
                ? 'bg-white text-amber-700 shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>Menu Dishes ({foodItems.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
              activeTab === 'categories'
                ? 'bg-white text-amber-700 shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
            }`}
          >
            <span>🏷️</span>
            <span>Categories ({categories.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
              activeTab === 'settings'
                ? 'bg-white text-amber-700 shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Restaurant Config</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
              activeTab === 'orders'
                ? 'bg-white text-amber-700 shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>Order Log ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('batch-qr')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
              activeTab === 'batch-qr'
                ? 'bg-white text-amber-700 shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>Batch Table QRs</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-stone-50/50">
          {/* TAB 1: FOOD ITEMS MANAGEMENT */}
          {activeTab === 'items' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-stone-200 shadow-2xs">
                {/* Category filter */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                  <span className="text-xs font-semibold text-stone-500 whitespace-nowrap">
                    Filter:
                  </span>
                  <button
                    onClick={() => setSelectedCategoryFilter('all')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      selectedCategoryFilter === 'all'
                        ? 'bg-stone-900 text-white'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    All ({foodItems.length})
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setSelectedCategoryFilter(c.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        selectedCategoryFilter === c.id
                          ? 'bg-amber-600 text-white'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {c.icon} {c.name}
                    </button>
                  ))}
                </div>

                {/* Add New Dish button */}
                <button
                  onClick={() => {
                    setEditingItem({
                      id: `item-${Date.now()}`,
                      name: '',
                      categoryId: categories[0]?.id || 'pizza',
                      description: '',
                      price: 250,
                      isVeg: true,
                      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80',
                      isAvailable: true,
                      isChefSpecial: false,
                      isBestseller: false,
                      prepTime: '15 mins',
                    });
                    setIsItemModalOpen(true);
                  }}
                  className="flex items-center justify-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-xs transition-colors shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Dish</span>
                </button>
              </div>

              {/* Items Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {displayedItems.map((item) => (
                  <div
                    key={item.id}
                    className={`bg-white border rounded-2xl p-3.5 flex gap-3 items-center justify-between shadow-2xs transition-all ${
                      item.isAvailable ? 'border-stone-200' : 'border-rose-200 bg-rose-50/20 opacity-80'
                    }`}
                  >
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-stone-100 shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-1 left-1 bg-white/90 p-0.5 rounded-xs shadow-2xs">
                        <VegBadge isVeg={item.isVeg} size="sm" />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 pr-2">
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-bold text-xs text-stone-900 truncate">
                          {item.name}
                        </h4>
                        {item.isBestseller && (
                          <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-bold">
                            Hot
                          </span>
                        )}
                      </div>

                      <div className="text-xs font-extrabold text-amber-800 mt-0.5">
                        {formatPrice(item.price, config.currency)}
                      </div>

                      <p className="text-[11px] text-stone-400 truncate mt-0.5">
                        {item.description}
                      </p>
                    </div>

                    {/* Action Controls */}
                    <div className="flex items-center gap-1 shrink-0">
                      {/* Availability Toggle */}
                      <button
                        onClick={() => handleToggleAvailability(item.id)}
                        className={`p-1.5 rounded-xl border text-xs transition-colors ${
                          item.isAvailable
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                        }`}
                        title={item.isAvailable ? 'Mark Sold Out' : 'Mark Available'}
                      >
                        {item.isAvailable ? (
                          <span className="text-[11px] font-bold">In Stock</span>
                        ) : (
                          <span className="text-[11px] font-bold">Sold Out</span>
                        )}
                      </button>

                      {/* Edit */}
                      <button
                        onClick={() => {
                          setEditingItem({ ...item });
                          setIsItemModalOpen(true);
                        }}
                        className="p-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors"
                        title="Edit dish"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="p-1.5 rounded-xl bg-stone-100 hover:bg-rose-100 text-stone-400 hover:text-rose-600 transition-colors"
                        title="Delete dish"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: CATEGORIES MANAGEMENT */}
          {activeTab === 'categories' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-white p-3.5 rounded-2xl border border-stone-200">
                <span className="text-xs text-stone-500 font-medium">
                  Organize categories displayed in the digital menu
                </span>
                <button
                  onClick={() => {
                    setEditingCategory({
                      id: `cat-${Date.now()}`,
                      name: '',
                      icon: '🍴',
                      description: '',
                      sortOrder: categories.length + 1,
                    });
                    setIsCategoryModalOpen(true);
                  }}
                  className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-xs transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Category</span>
                </button>
              </div>

              <div className="space-y-2">
                {categories.map((cat, idx) => (
                  <div
                    key={cat.id}
                    className="bg-white border border-stone-200 rounded-2xl p-3.5 flex items-center justify-between shadow-2xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl p-1 bg-stone-100 rounded-xl">{cat.icon}</span>
                      <div>
                        <h4 className="font-bold text-sm text-stone-900">{cat.name}</h4>
                        <p className="text-xs text-stone-400">
                          {cat.description || 'No description'} • {foodItems.filter((it) => it.categoryId === cat.id).length} dishes
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditingCategory({ ...cat });
                          setIsCategoryModalOpen(true);
                        }}
                        className="p-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="p-1.5 bg-stone-100 hover:bg-rose-100 text-stone-400 hover:text-rose-600 rounded-xl transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: RESTAURANT SETTINGS */}
          {activeTab === 'settings' && (
            <form onSubmit={handleSaveConfigSubmit} className="space-y-5 bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <div>
                  <h3 className="font-bold text-sm text-stone-900">
                    Restaurant Profile & WhatsApp Details
                  </h3>
                  <p className="text-xs text-stone-500">
                    All updates apply instantly across the QR menu and WhatsApp messaging.
                  </p>
                </div>

                {configSaved && (
                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full animate-in fade-in">
                    <Check className="w-3.5 h-3.5" /> Settings Saved!
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Restaurant Name */}
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Restaurant Name
                  </label>
                  <input
                    type="text"
                    value={configForm.name}
                    onChange={(e) => setConfigForm({ ...configForm, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden text-stone-800"
                    required
                  />
                </div>

                {/* WhatsApp Number */}
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Official WhatsApp Number (Country Code + Digits)
                  </label>
                  <input
                    type="text"
                    value={configForm.whatsappNumber}
                    onChange={(e) => setConfigForm({ ...configForm, whatsappNumber: e.target.value })}
                    placeholder="e.g. 919876543210"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden font-mono text-stone-800"
                    required
                  />
                  <span className="text-[10px] text-stone-400">
                    All customer orders will be sent directly to this WhatsApp number.
                  </span>
                </div>

                {/* Display Phone */}
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Customer Display Phone
                  </label>
                  <input
                    type="text"
                    value={configForm.displayPhone}
                    onChange={(e) => setConfigForm({ ...configForm, displayPhone: e.target.value })}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden text-stone-800"
                  />
                </div>

                {/* Currency Symbol */}
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Currency Symbol
                  </label>
                  <input
                    type="text"
                    value={configForm.currency}
                    onChange={(e) => setConfigForm({ ...configForm, currency: e.target.value })}
                    placeholder="e.g. ₹ or $ or €"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden font-bold text-stone-800"
                  />
                </div>

                {/* Menu URL */}
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Digital Menu Domain / URL
                  </label>
                  <input
                    type="url"
                    value={configForm.menuUrl}
                    onChange={(e) => setConfigForm({ ...configForm, menuUrl: e.target.value })}
                    placeholder="https://restaurant-domain.com/menu"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden text-stone-800"
                  />
                </div>

                {/* Tax Rate % */}
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Tax / GST Percentage (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={configForm.taxRatePercent}
                    onChange={(e) =>
                      setConfigForm({ ...configForm, taxRatePercent: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden text-stone-800"
                  />
                </div>

                {/* Delivery & Packaging Fees */}
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Delivery Fee ({configForm.currency})
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={configForm.deliveryFee}
                    onChange={(e) =>
                      setConfigForm({ ...configForm, deliveryFee: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden text-stone-800"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Takeaway Packaging Fee ({configForm.currency})
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={configForm.packagingFee}
                    onChange={(e) =>
                      setConfigForm({ ...configForm, packagingFee: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden text-stone-800"
                  />
                </div>

                {/* Address */}
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Restaurant Address
                  </label>
                  <input
                    type="text"
                    value={configForm.address}
                    onChange={(e) => setConfigForm({ ...configForm, address: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden text-stone-800"
                  />
                </div>

                {/* Operating Hours */}
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Operating Hours
                  </label>
                  <input
                    type="text"
                    value={configForm.openingHours}
                    onChange={(e) => setConfigForm({ ...configForm, openingHours: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden text-stone-800"
                  />
                </div>

                {/* Voluntary Offers Community WhatsApp link */}
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Voluntary Offers WhatsApp Community / Channel Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={configForm.offersCommunityLink}
                    onChange={(e) =>
                      setConfigForm({ ...configForm, offersCommunityLink: e.target.value })
                    }
                    placeholder="https://chat.whatsapp.com/..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden text-stone-800"
                  />
                  <span className="text-[10px] text-stone-400">
                    Customers who give consent can voluntarily tap this link to join your VIP deals channel.
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Reset all menu items and settings to initial factory demo values?')) {
                      onResetDefaults();
                    }
                  }}
                  className="flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Demo Menu</span>
                </button>

                <button
                  type="submit"
                  className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-xs transition-colors"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Configuration</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 4: ORDERS HISTORY & STATUS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-white p-3.5 rounded-2xl border border-stone-200">
                <div>
                  <h3 className="font-bold text-xs text-stone-800 uppercase tracking-wider">
                    Recent WhatsApp Orders
                  </h3>
                  <p className="text-[11px] text-stone-500">
                    Orders generated by customers from the digital menu
                  </p>
                </div>
                <span className="text-xs font-semibold text-stone-600 bg-stone-100 px-3 py-1 rounded-xl">
                  Total Orders: {orders.length}
                </span>
              </div>

              {orders.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 text-center text-stone-400 border border-stone-200">
                  <ClipboardList className="w-10 h-10 mx-auto text-stone-300 mb-2" />
                  <p className="text-sm font-semibold text-stone-600">No orders placed yet</p>
                  <p className="text-xs text-stone-400 mt-1">
                    When customers generate orders via WhatsApp, they will be logged here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="bg-white border border-stone-200 rounded-2xl p-4 shadow-2xs space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-stone-900 bg-stone-100 px-2 py-0.5 rounded">
                            {ord.id}
                          </span>
                          <span className="text-xs text-stone-400">
                            {new Date(ord.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>

                        {/* Status selector */}
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] text-stone-400">Status:</span>
                          <select
                            value={ord.status}
                            onChange={(e) =>
                              onUpdateOrderStatus(ord.id, e.target.value as PlacedOrder['status'])
                            }
                            className="text-xs font-bold rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 text-stone-800"
                          >
                            <option value="sent_to_whatsapp">Sent to WhatsApp</option>
                            <option value="preparing">🍳 Preparing</option>
                            <option value="ready">🔔 Ready</option>
                            <option value="served">✅ Served / Completed</option>
                            <option value="cancelled">❌ Cancelled</option>
                          </select>
                        </div>
                      </div>

                      {/* Customer info & Type */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                        <div className="bg-stone-50 p-2 rounded-xl">
                          <span className="text-[10px] text-stone-400 block uppercase font-semibold">Customer</span>
                          <span className="font-bold text-stone-800">{ord.details.customerName}</span>
                          {ord.details.phone && (
                            <span className="text-stone-500 block text-[11px]">📞 {ord.details.phone}</span>
                          )}
                        </div>

                        <div className="bg-stone-50 p-2 rounded-xl">
                          <span className="text-[10px] text-stone-400 block uppercase font-semibold">Type & Table/Address</span>
                          <span className="font-bold text-stone-800 capitalize">
                            {ord.details.orderType}
                          </span>
                          <span className="text-stone-500 block text-[11px] truncate">
                            {ord.details.tableNumber ? `Table #${ord.details.tableNumber}` : ord.details.deliveryAddress || 'Pickup'}
                          </span>
                        </div>

                        <div className="bg-stone-50 p-2 rounded-xl">
                          <span className="text-[10px] text-stone-400 block uppercase font-semibold">Amount</span>
                          <span className="font-extrabold text-amber-800 text-sm">
                            {formatPrice(ord.total, config.currency)}
                          </span>
                        </div>
                      </div>

                      {/* Items list */}
                      <div className="text-xs text-stone-600 bg-stone-50/60 p-2.5 rounded-xl space-y-1">
                        {ord.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>
                              {it.quantity} x {it.name}
                            </span>
                            <span className="font-medium">
                              {formatPrice(it.price * it.quantity, config.currency)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: BATCH TABLE QR GENERATOR */}
          {activeTab === 'batch-qr' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-2xl border border-stone-200 space-y-3">
                <div>
                  <h3 className="font-bold text-sm text-stone-900">
                    Batch Print Table QR Standees
                  </h3>
                  <p className="text-xs text-stone-500">
                    Generate printable QR codes for all tables at once (e.g. Table 1 to Table {batchCount}).
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-bold text-stone-700">Number of Tables:</label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={batchCount}
                      onChange={(e) => setBatchCount(Math.max(1, Number(e.target.value) || 1))}
                      className="w-20 px-3 py-1.5 text-xs font-bold rounded-xl border border-stone-200 bg-stone-50 text-center"
                    />
                  </div>

                  <button
                    onClick={handleGenerateBatchQRs}
                    disabled={isGeneratingBatch}
                    className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isGeneratingBatch ? 'Generating...' : 'Generate All Table QRs'}</span>
                  </button>

                  {batchQrList.length > 0 && (
                    <button
                      onClick={() => window.print()}
                      className="flex items-center gap-1.5 bg-stone-900 hover:bg-stone-800 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-colors ml-auto"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print All Standees</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Generated QRs Grid */}
              {batchQrList.length > 0 && (
                <div id="printable-qr-zone" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {batchQrList.map((item) => (
                    <div
                      key={item.table}
                      className="bg-white border-2 border-stone-800 rounded-2xl p-4 text-center shadow-xs flex flex-col items-center justify-between"
                    >
                      <div className="w-full">
                        <div className="text-[10px] uppercase font-extrabold tracking-wider text-amber-700">
                          {config.name}
                        </div>
                        <div className="my-1 py-0.5 px-2 bg-stone-900 text-white rounded-md text-xs font-black">
                          TABLE #{item.table}
                        </div>
                      </div>

                      <img
                        src={item.qrUrl}
                        alt={`Table ${item.table} QR`}
                        className="w-28 h-28 object-contain my-2"
                      />

                      <div className="text-[9px] text-stone-600 font-medium">
                        Scan for Digital Menu & Order
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between shrink-0">
          <span className="text-xs text-stone-400">
            {config.name} Digital Management
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
          >
            Exit Dashboard
          </button>
        </div>
      </div>

      {/* SUB-MODAL: ADD / EDIT ITEM */}
      {isItemModalOpen && editingItem && (
        <div className="fixed inset-0 z-60 bg-stone-950/80 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white w-full max-w-lg rounded-3xl p-5 shadow-2xl border border-stone-200 max-h-[92vh] overflow-y-auto space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-bold text-base text-stone-900">
                {editingItem.id && foodItems.some((it) => it.id === editingItem.id)
                  ? 'Edit Food Item'
                  : 'Add New Food Item'}
              </h3>
              <button
                onClick={() => setIsItemModalOpen(false)}
                className="w-7 h-7 rounded-lg bg-stone-100 text-stone-500 hover:text-stone-900 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Name */}
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">Dish Name</label>
                <input
                  type="text"
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  placeholder="e.g. Truffle Mushroom Pizza"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 text-stone-800 font-semibold focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  required
                />
              </div>

              {/* Category & Price */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">Category</label>
                  <select
                    value={editingItem.categoryId}
                    onChange={(e) => setEditingItem({ ...editingItem, categoryId: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 text-stone-800 focus:outline-hidden"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.icon} {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Price ({config.currency})
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editingItem.price}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, price: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 text-stone-800 font-bold focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {/* Veg / Non-Veg toggle */}
              <div className="flex items-center gap-4 py-1">
                <label className="text-xs font-bold text-stone-700">Dietary Type:</label>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                    <input
                      type="radio"
                      name="itemDiet"
                      checked={editingItem.isVeg}
                      onChange={() => setEditingItem({ ...editingItem, isVeg: true })}
                      className="text-emerald-600"
                    />
                    <VegBadge isVeg={true} size="sm" showLabel />
                  </label>
                  <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                    <input
                      type="radio"
                      name="itemDiet"
                      checked={!editingItem.isVeg}
                      onChange={() => setEditingItem({ ...editingItem, isVeg: false })}
                      className="text-rose-600"
                    />
                    <VegBadge isVeg={false} size="sm" showLabel />
                  </label>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editingItem.description}
                  onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                  placeholder="Ingredients, culinary notes, flavor profile..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 text-stone-800 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Image URL with preview */}
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  Food Photo URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={editingItem.image}
                    onChange={(e) => setEditingItem({ ...editingItem, image: e.target.value })}
                    placeholder="https://..."
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 text-stone-800 focus:outline-hidden"
                  />
                  <div className="w-10 h-10 rounded-xl overflow-hidden bg-stone-100 border shrink-0">
                    <img
                      src={editingItem.image}
                      alt="preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Badges & Spice */}
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-stone-700 block mb-1">
                    Spice Level
                  </label>
                  <select
                    value={editingItem.spicyLevel || 0}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        spicyLevel: Number(e.target.value) as 0 | 1 | 2 | 3,
                      })
                    }
                    className="w-full px-2 py-1.5 text-xs rounded-xl border border-stone-200 bg-stone-50 text-stone-800"
                  >
                    <option value={0}>Mild (0)</option>
                    <option value={1}>Medium (🌶️)</option>
                    <option value={2}>Spicy (🌶️🌶️)</option>
                    <option value={3}>Fiery (🌶️🌶️🌶️)</option>
                  </select>
                </div>

                <div className="flex items-center pt-4">
                  <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingItem.isBestseller || false}
                      onChange={(e) =>
                        setEditingItem({ ...editingItem, isBestseller: e.target.checked })
                      }
                      className="rounded text-amber-600"
                    />
                    <span>🔥 Bestseller</span>
                  </label>
                </div>

                <div className="flex items-center pt-4">
                  <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingItem.isChefSpecial || false}
                      onChange={(e) =>
                        setEditingItem({ ...editingItem, isChefSpecial: e.target.checked })
                      }
                      className="rounded text-purple-600"
                    />
                    <span>👑 Chef's Pick</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-3 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setIsItemModalOpen(false)}
                className="flex-1 py-2 text-xs font-semibold text-stone-600 bg-stone-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveItem(editingItem)}
                className="flex-1 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-xs"
              >
                Save Food Dish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUB-MODAL: ADD / EDIT CATEGORY */}
      {isCategoryModalOpen && editingCategory && (
        <div className="fixed inset-0 z-60 bg-stone-950/80 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white w-full max-w-sm rounded-3xl p-5 shadow-2xl border border-stone-200 space-y-4 animate-in zoom-in-95">
            <h3 className="font-bold text-base text-stone-900">
              {editingCategory.id && categories.some((c) => c.id === editingCategory.id)
                ? 'Edit Category'
                : 'Add Category'}
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">Category Name</label>
                <input
                  type="text"
                  value={editingCategory.name}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  placeholder="e.g. Pizza or Mocktails"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 text-stone-800 font-semibold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">Emoji Icon</label>
                <input
                  type="text"
                  value={editingCategory.icon}
                  onChange={(e) => setEditingCategory({ ...editingCategory, icon: e.target.value })}
                  placeholder="e.g. 🍕 or 🍹"
                  className="w-full px-3 py-2 text-base text-center rounded-xl border border-stone-200 bg-stone-50 text-stone-800"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">Short Tagline</label>
                <input
                  type="text"
                  value={editingCategory.description || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                  placeholder="e.g. Handcrafted fresh sourdough"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 text-stone-800"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="flex-1 py-2 text-xs font-semibold text-stone-600 bg-stone-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveCategory(editingCategory)}
                className="flex-1 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-xs"
              >
                Save Category
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
