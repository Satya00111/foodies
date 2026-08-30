import React from 'react';
import { ShoppingBag, QrCode, Shield, Search, Sparkles, Utensils, X, PhoneCall } from 'lucide-react';
import { RestaurantConfig } from '../types';

interface HeaderProps {
  config: RestaurantConfig;
  tableNumber: string | null;
  onSetTableNumber: (table: string | null) => void;
  cartItemCount: number;
  cartTotal: number;
  onOpenCart: () => void;
  onOpenAdmin: () => void;
  onOpenQR: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  isVegOnly: boolean;
  onToggleVegOnly: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  config,
  tableNumber,
  onSetTableNumber,
  cartItemCount,
  cartTotal,
  onOpenCart,
  onOpenAdmin,
  onOpenQR,
  searchQuery,
  onSearchChange,
  isVegOnly,
  onToggleVegOnly,
}) => {
  const [showSearch, setShowSearch] = React.useState(false);
  const [showTablePicker, setShowTablePicker] = React.useState(false);
  const [tempTable, setTempTable] = React.useState(tableNumber || '');

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-xs">
      <div className="max-w-4xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          {/* Brand info & Table badge */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center text-white shadow-sm shrink-0">
              <Utensils className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-serif-heading text-lg font-bold text-stone-900 truncate leading-tight">
                  {config.name}
                </h1>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 shrink-0">
                  Open
                </span>
              </div>
              
              <div className="flex items-center gap-2 text-xs text-stone-500 mt-0.5">
                {tableNumber ? (
                  <button
                    onClick={() => {
                      setTempTable(tableNumber);
                      setShowTablePicker(true);
                    }}
                    className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 hover:bg-amber-100 px-2 py-0.5 rounded-full font-medium transition-colors"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                    Table #{tableNumber}
                    <span className="text-[10px] text-amber-600 underline ml-0.5">Change</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setTempTable('');
                      setShowTablePicker(true);
                    }}
                    className="text-stone-500 hover:text-stone-800 text-[11px] underline"
                  >
                    Set Table No.
                  </button>
                )}
                <span>•</span>
                <span className="truncate hidden sm:inline">{config.openingHours}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Search Toggle */}
            <button
              onClick={() => setShowSearch(!showSearch)}
              className={`p-2 rounded-xl border transition-colors ${
                showSearch
                  ? 'bg-amber-50 border-amber-300 text-amber-700'
                  : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
              }`}
              title="Search menu"
              aria-label="Search menu"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* QR Code Standee Viewer / Generator */}
            <button
              onClick={onOpenQR}
              className="p-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-600 hover:bg-stone-100 transition-colors"
              title="View & Print Table QR Code"
              aria-label="Table QR Code"
            >
              <QrCode className="w-4 h-4 text-amber-700" />
            </button>

            {/* Admin Access */}
            <button
              onClick={onOpenAdmin}
              className="p-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-600 hover:bg-stone-100 transition-colors"
              title="Restaurant Admin Portal"
              aria-label="Admin Portal"
            >
              <Shield className="w-4 h-4" />
            </button>

            {/* Shopping Cart Button */}
            <button
              onClick={onOpenCart}
              className="relative flex items-center gap-2 bg-amber-600 hover:bg-amber-700 active:scale-95 text-white px-3 py-2 rounded-xl font-medium shadow-sm transition-all"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartItemCount > 0 && (
                <span className="hidden sm:inline text-xs font-semibold">
                  {cartItemCount} {cartItemCount === 1 ? 'item' : 'items'}
                </span>
              )}
              {cartItemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-rose-600 text-white text-[11px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                  {cartItemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Search & Filter bar expandable */}
        {showSearch && (
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center gap-2 animate-in fade-in duration-200">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search pizzas, biryani, starters, drinks..."
                className="w-full pl-9 pr-8 py-2 text-sm bg-stone-100 border border-stone-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all text-stone-800"
                autoFocus
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Quick Veg Only Switch */}
            <button
              onClick={onToggleVegOnly}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors shrink-0 ${
                isVegOnly
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
              }`}
            >
              <div
                className={`w-2.5 h-2.5 rounded-full ${
                  isVegOnly ? 'bg-white' : 'bg-emerald-600'
                }`}
              />
              Veg Only
            </button>
          </div>
        )}
      </div>

      {/* Table Picker Dialog */}
      {showTablePicker && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-5 max-w-xs w-full shadow-2xl border border-stone-100 animate-in zoom-in-95">
            <h3 className="font-serif-heading text-lg font-bold text-stone-900 mb-1">
              Set Table Number
            </h3>
            <p className="text-xs text-stone-500 mb-4">
              Enter your dine-in table number for seamless table service.
            </p>
            <input
              type="text"
              value={tempTable}
              onChange={(e) => setTempTable(e.target.value)}
              placeholder="e.g. 4 or T-12"
              className="w-full px-3 py-2 text-base font-semibold text-center border-2 border-amber-500 rounded-xl focus:outline-hidden mb-4"
              autoFocus
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onSetTableNumber(null);
                  setShowTablePicker(false);
                }}
                className="flex-1 py-2 text-xs font-medium text-stone-600 bg-stone-100 rounded-xl hover:bg-stone-200"
              >
                Clear / Not Seated
              </button>
              <button
                type="button"
                onClick={() => {
                  onSetTableNumber(tempTable.trim() || null);
                  setShowTablePicker(false);
                }}
                className="flex-1 py-2 text-xs font-bold text-white bg-amber-600 rounded-xl hover:bg-amber-700"
              >
                Save Table
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
