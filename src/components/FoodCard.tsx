import React from 'react';
import { Plus, Minus, Flame, Award, Clock, Flame as ChiliIcon } from 'lucide-react';
import { FoodItem, RestaurantConfig } from '../types';
import { VegBadge } from './VegBadge';
import { formatPrice } from '../utils/formatters';

interface FoodCardProps {
  item: FoodItem;
  quantity: number;
  config: RestaurantConfig;
  onAddToCart: (item: FoodItem) => void;
  onUpdateQuantity: (itemId: string, newQty: number) => void;
  onOpenDetails: (item: FoodItem) => void;
}

export const FoodCard: React.FC<FoodCardProps> = ({
  item,
  quantity,
  config,
  onAddToCart,
  onUpdateQuantity,
  onOpenDetails,
}) => {
  return (
    <div className="group relative bg-white border border-stone-200/90 rounded-2xl p-3.5 sm:p-4 hover:shadow-md transition-all flex flex-col justify-between overflow-hidden">
      {/* Top Details & Image Row */}
      <div className="flex gap-3.5">
        {/* Left text column */}
        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <VegBadge isVeg={item.isVeg} size="md" />

              {item.isBestseller && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900">
                  <Flame className="w-2.5 h-2.5 text-amber-600 fill-amber-600" /> Bestseller
                </span>
              )}

              {item.isChefSpecial && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-900">
                  <Award className="w-2.5 h-2.5 text-purple-600" /> Chef's Special
                </span>
              )}

              {item.spicyLevel && item.spicyLevel > 0 && (
                <span className="inline-flex items-center text-[10px] text-rose-600 font-medium" title={`Spicy Level: ${item.spicyLevel}/3`}>
                  {'🌶️'.repeat(item.spicyLevel)}
                </span>
              )}
            </div>

            {/* Title */}
            <h3
              onClick={() => onOpenDetails(item)}
              className="font-bold text-stone-900 text-base leading-snug group-hover:text-amber-700 transition-colors cursor-pointer line-clamp-2"
            >
              {item.name}
            </h3>

            {/* Price */}
            <div className="text-stone-900 font-extrabold text-sm sm:text-base mt-1">
              {formatPrice(item.price, config.currency)}
            </div>

            {/* Description */}
            <p
              onClick={() => onOpenDetails(item)}
              className="text-xs text-stone-500 mt-1 line-clamp-2 leading-relaxed cursor-pointer font-normal"
            >
              {item.description}
            </p>
          </div>

          {/* Timing / Calories info */}
          {(item.prepTime || item.calories) && (
            <div className="flex items-center gap-3 text-[11px] text-stone-400 mt-2">
              {item.prepTime && (
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {item.prepTime}
                </span>
              )}
              {item.calories && <span>• {item.calories}</span>}
            </div>
          )}
        </div>

        {/* Right Image column with Add Button */}
        <div className="relative shrink-0 flex flex-col items-center">
          <div
            onClick={() => onOpenDetails(item)}
            className="w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden bg-stone-100 cursor-pointer relative shadow-inner"
          >
            <img
              src={item.image}
              alt={item.name}
              loading="lazy"
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                !item.isAvailable ? 'grayscale opacity-60' : ''
              }`}
            />
            {!item.isAvailable && (
              <div className="absolute inset-0 bg-stone-900/60 flex items-center justify-center p-1 text-center">
                <span className="text-[10px] font-bold text-white uppercase tracking-wider bg-rose-700 px-2 py-0.5 rounded">
                  Sold Out
                </span>
              </div>
            )}
          </div>

          {/* Action button floating over lower part of image */}
          <div className="mt-[-16px] z-10">
            {!item.isAvailable ? (
              <span className="text-[11px] font-semibold text-stone-400 bg-stone-100 px-3 py-1 rounded-lg border border-stone-200">
                Unavailable
              </span>
            ) : quantity === 0 ? (
              <button
                onClick={() => onAddToCart(item)}
                className="flex items-center justify-center gap-1 bg-white hover:bg-amber-50 active:scale-95 text-amber-700 border-2 border-amber-600 px-4 py-1.5 rounded-xl font-bold text-xs shadow-md hover:shadow-lg transition-all"
              >
                <span>ADD</span>
                <Plus className="w-3.5 h-3.5" />
              </button>
            ) : (
              <div className="flex items-center bg-amber-600 text-white rounded-xl shadow-md overflow-hidden border border-amber-700">
                <button
                  onClick={() => onUpdateQuantity(item.id, quantity - 1)}
                  className="px-2.5 py-1.5 hover:bg-amber-700 active:bg-amber-800 transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-2.5 py-1 text-xs font-extrabold min-w-[22px] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => onUpdateQuantity(item.id, quantity + 1)}
                  className="px-2.5 py-1.5 hover:bg-amber-700 active:bg-amber-800 transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
