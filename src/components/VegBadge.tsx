import React from 'react';

interface VegBadgeProps {
  isVeg: boolean;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export const VegBadge: React.FC<VegBadgeProps> = ({ isVeg, size = 'md', showLabel = false }) => {
  const sizeClasses = {
    sm: 'w-3.5 h-3.5 p-[2px]',
    md: 'w-4 h-4 p-[2.5px]',
    lg: 'w-5 h-5 p-[3px]',
  };

  const dotSizeClasses = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-2.5 h-2.5',
  };

  return (
    <div className="inline-flex items-center gap-1.5 shrink-0" title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}>
      <div
        className={`border rounded-sm flex items-center justify-center ${sizeClasses[size]} ${
          isVeg ? 'border-emerald-600 bg-emerald-50/60' : 'border-rose-700 bg-rose-50/60'
        }`}
      >
        {isVeg ? (
          <div className={`rounded-full bg-emerald-600 ${dotSizeClasses[size]}`} />
        ) : (
          <div
            className={`w-0 h-0 border-l-[3.5px] border-l-transparent border-r-[3.5px] border-r-transparent border-b-[6px] border-b-rose-700 ${
              size === 'lg' ? 'border-l-[4.5px] border-r-[4.5px] border-b-[8px]' : ''
            }`}
          />
        )}
      </div>
      {showLabel && (
        <span className={`font-medium ${isVeg ? 'text-emerald-700' : 'text-rose-700'} ${size === 'sm' ? 'text-xs' : 'text-sm'}`}>
          {isVeg ? 'Veg' : 'Non-Veg'}
        </span>
      )}
    </div>
  );
};
