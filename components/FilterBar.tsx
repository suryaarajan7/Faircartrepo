import React from 'react';
import { FilterState } from '../types';
import { FilterIcon, XCircleIcon } from './Icons';

interface FilterBarProps {
  filters: FilterState;
  onOpenModal: (modalType: string) => void;
  onClearFilters: () => void;
  isFiltered: boolean;
  productCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({ filters, onOpenModal, onClearFilters, isFiltered, productCount }) => {
  const filterOptions = ['price', 'brand', 'sellers', 'discount', 'rating', 'deliveryTime', 'availability'];
  
  const getActiveFilterCount = (filterName: string) => {
    switch(filterName) {
      case 'price':
        return filters.priceRange.min !== null || filters.priceRange.max !== null ? 1 : 0;
      case 'brand':
        return filters.brands.length;
      case 'sellers':
        return filters.sellers.length;
      case 'discount':
        return filters.minDiscount !== null ? 1 : 0;
      case 'rating':
        return filters.minRating !== null ? 1 : 0;
      case 'deliveryTime':
        return filters.deliveryTime.length;
      case 'availability':
        return filters.inStockOnly ? 1 : 0;
      default:
        return 0;
    }
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-2 p-2 bg-slate-100/80 backdrop-blur-sm rounded-lg border border-slate-200 sticky top-[70px] z-10">
      <div className="flex items-center gap-2 overflow-x-auto category-filter-scroll">
        {filterOptions.map(filter => {
          const count = getActiveFilterCount(filter);
          const isActive = count > 0;
          return (
            <button 
              key={filter}
              onClick={() => onOpenModal(filter)}
              className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-accenture-green text-accenture-text'
                  : 'bg-white text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span className="capitalize">{filter.replace('Time', ' Time')}</span>
              {isActive && (
                <span className="bg-accenture-text text-white text-xs font-bold rounded-full px-1.5 py-0.5">
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>
      
      {isFiltered && (
        <button onClick={onClearFilters} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-100 rounded-full hover:bg-red-200 transition-colors flex-shrink-0">
          <XCircleIcon className="w-4 h-4" /> Clear All
        </button>
      )}
    </div>
  );
};
