import React from 'react';
import { MapPin, Clock, MessageSquare, Gift, ShieldCheck, Sparkles } from 'lucide-react';
import { RestaurantConfig } from '../types';

interface BannerHeroProps {
  config: RestaurantConfig;
  tableNumber: string | null;
  onOpenQR: () => void;
}

export const BannerHero: React.FC<BannerHeroProps> = ({ config, tableNumber, onOpenQR }) => {
  return (
    <div className="relative overflow-hidden bg-stone-900 text-stone-100 rounded-3xl mx-4 my-3 shadow-md">
      {/* Background with warm moody overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={config.headerImageUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&auto=format&fit=crop&q=80'}
          alt={config.name}
          className="w-full h-full object-cover opacity-35 filter saturate-120"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/80 to-transparent" />
      </div>

      <div className="relative z-10 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 backdrop-blur-xs">
                <Sparkles className="w-3 h-3" /> Digital QR Menu
              </span>

              {tableNumber ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-500 text-stone-950 shadow-sm animate-pulse">
                  📍 Table #{tableNumber} Dine-In
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-stone-800/80 text-stone-300 border border-stone-700">
                  Dine-in • Takeaway • Delivery
                </span>
              )}
            </div>

            <h2 className="font-serif-heading text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {config.name}
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 max-w-lg leading-relaxed font-light">
              {config.tagline}
            </p>

            <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 text-xs text-stone-400 pt-1">
              <div className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate max-w-xs">{config.address}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{config.openingHours}</span>
              </div>
            </div>
          </div>

          {/* Quick Ordering Perks Banner */}
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3 sm:max-w-[240px] text-xs space-y-1.5 shrink-0">
            <div className="flex items-center gap-2 text-amber-300 font-semibold">
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              <span>Instant WhatsApp Ordering</span>
            </div>
            <p className="text-[11px] text-stone-300 leading-tight">
              Order directly to the kitchen via official WhatsApp. No app download or account creation needed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
