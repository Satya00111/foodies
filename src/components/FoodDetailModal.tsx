import React, { useState } from 'react';
import { X, Clock, Flame, Award, Plus, Minus, Check, MessageSquare } from 'lucide-react';
import { FoodItem, RestaurantConfig } from '../types';
import { VegBadge } from './VegBadge';
import { formatPrice } from '../utils/formatters';

interface FoodDetailModalProps {
  item: FoodItem | null;
  onClose: () => void;
  config: RestaurantConfig;
  currentQuantity: number;
  onAddToCartWithNote: (item: FoodItem, quantity: number, note: string) => void;
}

export const FoodDetailModal: React.FC<FoodDetailModalProps> = ({
  item,
  onClose,
  config,
  currentQuantity,
  onAddToCartWithNote,
}) => {
  if (!item) return null;

  const [quantity, setQuantity] = useState(currentQuantity > 0 ? currentQuantity : 1);
  const [note, setNote] = useState('');
  const [addedAnimation, setAddedAnimation] = useState(false);

  const handleAdd = () => {
    onAddToCartWithNote(item, quantity, note.trim());
    setAddedAnimation(true);
    setTimeout(() => {
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border border-stone-100 max-h-[92vh] flex flex-col animate-in slide-in-from-bottom duration-250">
        {/* Header Image with close button */}
        <div className="relative h-64 sm:h-72 w-full bg-stone-900 shrink-0">
          <img
            src={item.image}
            alt={item.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-black/30" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-xs transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Badge overlays on image */}
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-white/90 backdrop-blur-xs px-2 py-1 rounded-md shadow-xs">
                <VegBadge isVeg={item.isVeg} size="md" showLabel />
              </div>
              {item.isBestseller && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-amber-500 text-stone-950 shadow-xs">
                  <Flame className="w-3 h-3 fill-stone-950" /> Bestseller
                </span>
              )}
              {item.isChefSpecial && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-purple-600 text-white shadow-xs">
                  <Award className="w-3 h-3" /> Chef's Signature
                </span>
              )}
            </div>

            <div className="text-white font-extrabold text-xl sm:text-2xl drop-shadow-md">
              {formatPrice(item.price, config.currency)}
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          <div>
            <h2 className="font-serif-heading text-2xl font-bold text-stone-900 leading-tight">
              {item.name}
            </h2>
            <p className="text-sm text-stone-600 mt-2 leading-relaxed font-normal">
              {item.description}
            </p>
          </div>

          {/* Highlights (prep time, calories, spice level) */}
          <div className="grid grid-cols-3 gap-2 py-2 border-y border-stone-100 text-center">
            <div className="bg-stone-50 rounded-xl p-2">
              <span className="text-[10px] uppercase font-semibold text-stone-400 block">Prep Time</span>
              <span className="text-xs font-bold text-stone-800">{item.prepTime || '12-15 mins'}</span>
            </div>
            <div className="bg-stone-50 rounded-xl p-2">
              <span className="text-[10px] uppercase font-semibold text-stone-400 block">Calories</span>
              <span className="text-xs font-bold text-stone-800">{item.calories || 'Chef Crafted'}</span>
            </div>
            <div className="bg-stone-50 rounded-xl p-2">
              <span className="text-[10px] uppercase font-semibold text-stone-400 block">Spice Level</span>
              <span className="text-xs font-bold text-stone-800">
                {item.spicyLevel ? `${item.spicyLevel}/3 🌶️` : 'Mild'}
              </span>
            </div>
          </div>

          {/* Optional item cooking instructions */}
          <div>
            <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5 mb-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-amber-600" />
              Special Item Customization (Optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Less spicy, no mayo, extra crispy, sauce on the side"
              className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all text-stone-800"
            />
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center gap-3 shrink-0">
          {/* Quantity Selector */}
          <div className="flex items-center bg-white rounded-2xl border border-stone-300 shadow-xs px-1">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-9 h-9 flex items-center justify-center text-stone-700 hover:text-amber-700 active:scale-95 transition-all"
              aria-label="Decrease quantity"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center font-bold text-sm text-stone-900">{quantity}</span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-9 h-9 flex items-center justify-center text-stone-700 hover:text-amber-700 active:scale-95 transition-all"
              aria-label="Increase quantity"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Add to Cart CTA */}
          <button
            onClick={handleAdd}
            disabled={!item.isAvailable}
            className={`flex-1 flex items-center justify-between px-5 py-3.5 rounded-2xl font-bold text-sm shadow-md transition-all ${
              !item.isAvailable
                ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                : addedAnimation
                ? 'bg-emerald-600 text-white'
                : 'bg-amber-600 hover:bg-amber-700 active:scale-98 text-white'
            }`}
          >
            <div className="flex items-center gap-2">
              {addedAnimation ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{addedAnimation ? 'Added to Cart!' : currentQuantity > 0 ? 'Update Cart' : 'Add to Cart'}</span>
            </div>
            <span>{formatPrice(item.price * quantity, config.currency)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
