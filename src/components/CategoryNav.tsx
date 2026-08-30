import React from 'react';
import { Category } from '../types';

interface CategoryNavProps {
  categories: Category[];
  activeCategory: string;
  onSelectCategory: (categoryId: string) => void;
  itemCountsByCategory: Record<string, number>;
}

export const CategoryNav: React.FC<CategoryNavProps> = ({
  categories,
  activeCategory,
  onSelectCategory,
  itemCountsByCategory,
}) => {
  const containerRef = React.useRef<HTMLDivElement>(null);

  const handleCategoryClick = (categoryId: string) => {
    onSelectCategory(categoryId);
    // Smooth scroll to section if needed
    const targetElement = document.getElementById(`category-section-${categoryId}`);
    if (targetElement) {
      const headerOffset = 130;
      const elementPosition = targetElement.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className="sticky top-[61px] z-30 bg-stone-50/95 backdrop-blur-md py-2 px-4 border-b border-stone-200 shadow-2xs">
      <div
        ref={containerRef}
        className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth max-w-4xl mx-auto"
      >
        <button
          onClick={() => handleCategoryClick('all')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shrink-0 ${
            activeCategory === 'all'
              ? 'bg-amber-600 text-white shadow-xs scale-102'
              : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100 hover:border-stone-300'
          }`}
        >
          <span>🍽️</span>
          <span>All Items</span>
        </button>

        {categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          const count = itemCountsByCategory[cat.id] || 0;

          return (
            <button
              key={cat.id}
              onClick={() => handleCategoryClick(cat.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shrink-0 ${
                isActive
                  ? 'bg-amber-600 text-white shadow-xs scale-102'
                  : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100 hover:border-stone-300'
              }`}
            >
              <span className="text-sm">{cat.icon}</span>
              <span>{cat.name}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isActive ? 'bg-amber-800 text-amber-100' : 'bg-stone-100 text-stone-500'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
