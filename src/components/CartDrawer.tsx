import React from 'react';
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag, Receipt, ShieldCheck } from 'lucide-react';
import { CartItem, RestaurantConfig } from '../types';
import { VegBadge } from './VegBadge';
import { formatPrice } from '../utils/formatters';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  config: RestaurantConfig;
  onUpdateQuantity: (itemId: string, newQty: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearCart: () => void;
  onProceedToOrder: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  config,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onProceedToOrder,
}) => {
  if (!isOpen) return null;

  const subtotal = items.reduce((sum, ci) => sum + ci.item.price * ci.quantity, 0);
  const taxAmount = Math.round((subtotal * config.taxRatePercent) / 100);
  const estimatedTotal = subtotal + taxAmount;

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex justify-end">
      {/* Backdrop tap to close */}
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-250">
        {/* Cart Header */}
        <div className="p-4 border-b border-stone-200 flex items-center justify-between bg-stone-50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center text-amber-800">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-stone-900 text-base leading-tight">Your Order Cart</h2>
              <p className="text-xs text-stone-500">
                {items.length} {items.length === 1 ? 'item' : 'items'} added
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                onClick={onClearCart}
                className="text-xs text-rose-600 hover:text-rose-700 font-medium px-2 py-1 rounded-lg hover:bg-rose-50 transition-colors"
              >
                Clear
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-stone-200/70 hover:bg-stone-200 flex items-center justify-center text-stone-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-stone-400">
              <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mb-3">
                <ShoppingBag className="w-8 h-8 text-stone-300" />
              </div>
              <h3 className="font-serif-heading text-lg font-bold text-stone-700">Your cart is empty</h3>
              <p className="text-xs text-stone-500 max-w-xs mt-1">
                Explore our wood-fired pizzas, starters, and signature mains to add your favorite dishes.
              </p>
              <button
                onClick={onClose}
                className="mt-5 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
              >
                Explore Menu
              </button>
            </div>
          ) : (
            items.map((ci) => {
              const itemTotal = ci.item.price * ci.quantity;

              return (
                <div
                  key={ci.item.id}
                  className="bg-white border border-stone-200 rounded-2xl p-3 shadow-2xs hover:border-stone-300 transition-all flex items-center gap-3"
                >
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-stone-100 shrink-0">
                    <img
                      src={ci.item.image}
                      alt={ci.item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-1 left-1 bg-white/90 rounded-xs p-0.5 shadow-2xs">
                      <VegBadge isVeg={ci.item.isVeg} size="sm" />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-bold text-stone-900 truncate leading-tight">
                        {ci.item.name}
                      </h4>
                      <button
                        onClick={() => onRemoveItem(ci.item.id)}
                        className="text-stone-400 hover:text-rose-600 transition-colors p-0.5"
                        title="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-xs font-bold text-amber-800 mt-0.5">
                      {formatPrice(ci.item.price, config.currency)}
                    </div>

                    {ci.specialNote && (
                      <p className="text-[10px] text-stone-500 italic truncate mt-0.5">
                        Note: {ci.specialNote}
                      </p>
                    )}

                    <div className="flex items-center justify-between mt-2 pt-1 border-t border-stone-100">
                      {/* Quantity counter */}
                      <div className="flex items-center bg-stone-100 rounded-lg p-0.5 border border-stone-200">
                        <button
                          onClick={() => onUpdateQuantity(ci.item.id, ci.quantity - 1)}
                          className="w-6 h-6 flex items-center justify-center text-stone-600 hover:text-amber-700 active:scale-95 transition-all"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-stone-800">
                          {ci.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(ci.item.id, ci.quantity + 1)}
                          className="w-6 h-6 flex items-center justify-center text-stone-600 hover:text-amber-700 active:scale-95 transition-all"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="text-xs font-extrabold text-stone-900">
                        {formatPrice(itemTotal, config.currency)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Bill Summary & Proceed to Order */}
        {items.length > 0 && (
          <div className="p-4 bg-stone-50 border-t border-stone-200 shrink-0 space-y-3">
            {/* Bill breakdown */}
            <div className="bg-white rounded-xl p-3 border border-stone-200 space-y-1.5 text-xs text-stone-600">
              <div className="flex justify-between">
                <span>Item Subtotal</span>
                <span className="font-semibold text-stone-800">
                  {formatPrice(subtotal, config.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>GST / Taxes ({config.taxRatePercent}%)</span>
                <span className="font-semibold text-stone-800">
                  {formatPrice(taxAmount, config.currency)}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-stone-400">
                <span>Delivery / Packaging</span>
                <span>Calculated in next step</span>
              </div>
              <div className="border-t border-dashed border-stone-200 pt-1.5 flex justify-between font-bold text-stone-900 text-sm">
                <span>Grand Total</span>
                <span className="text-amber-800 font-extrabold">
                  {formatPrice(estimatedTotal, config.currency)}
                </span>
              </div>
            </div>

            {/* Privacy trust badge */}
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-800 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Safe & direct WhatsApp ordering. No hidden charges.</span>
            </div>

            {/* Proceed CTA */}
            <button
              onClick={onProceedToOrder}
              className="w-full flex items-center justify-between bg-amber-600 hover:bg-amber-700 active:scale-98 text-white px-5 py-3.5 rounded-2xl font-bold text-sm shadow-md transition-all"
            >
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4" />
                <span>Proceed to Order</span>
              </div>
              <div className="flex items-center gap-1">
                <span>{formatPrice(estimatedTotal, config.currency)}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
