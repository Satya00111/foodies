import React from 'react';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { RestaurantConfig } from '../types';
import { formatPrice } from '../utils/formatters';

interface StickyCartBarProps {
  itemCount: number;
  totalAmount: number;
  config: RestaurantConfig;
  onOpenCart: () => void;
}

export const StickyCartBar: React.FC<StickyCartBarProps> = ({
  itemCount,
  totalAmount,
  config,
  onOpenCart,
}) => {
  if (itemCount === 0) return null;

  return (
    <div className="fixed bottom-4 left-0 right-0 z-30 px-4 max-w-lg mx-auto pointer-events-none">
      <div className="pointer-events-auto bg-stone-900 text-white rounded-2xl p-3 sm:p-3.5 shadow-xl border border-stone-800 flex items-center justify-between gap-3 animate-in slide-in-from-bottom duration-250">
        <div className="flex items-center gap-3 pl-1">
          <div className="relative w-9 h-9 rounded-xl bg-amber-600 flex items-center justify-center text-white shrink-0">
            <ShoppingBag className="w-4 h-4" />
            <span className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              {itemCount}
            </span>
          </div>

          <div>
            <div className="text-xs text-stone-300 font-medium">
              {itemCount} {itemCount === 1 ? 'item' : 'items'} in cart
            </div>
            <div className="text-sm font-extrabold text-white">
              {formatPrice(totalAmount, config.currency)}
            </div>
          </div>
        </div>

        <button
          onClick={onOpenCart}
          className="flex items-center gap-2 bg-amber-600 hover:bg-amber-500 active:scale-95 text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all shrink-0"
        >
          <span>View Cart</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
