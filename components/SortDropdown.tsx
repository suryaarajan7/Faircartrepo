import React, { useState, useRef, useEffect } from 'react';
import { FilterState } from '../types';
import { ChevronDownIcon } from './Icons';

interface SortDropdownProps {
  value: FilterState['sortBy'];
  onChange: (value: FilterState['sortBy']) => void;
}

export const SortDropdown: React.FC<SortDropdownProps> = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  type SortOption = { value: FilterState['sortBy'], label: string };
  const sortOptions: SortOption[] = [
    { value: 'trending', label: 'Trending' },
    { value: 'relevance', label: 'Relevance' },
    { value: 'price_asc', label: 'Price: Low to High' },
    { value: 'price_desc', label: 'Price: High to Low' },
    { value: 'rating', label: 'Highest Rating' },
    { value: 'best_discount', label: 'Best Discount' },
    { value: 'newest', label: 'Newest Arrivals' },
    { value: 'most_reviewed', label: 'Most Reviewed' },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSortChange = (option: FilterState['sortBy']) => {
    onChange(option);
    setIsOpen(false);
  };

  const selectedLabel = sortOptions.find(o => o.value === value)?.label || 'Relevance';

  return (
    <div className="relative" ref={sortRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        Sort by: <span className="font-semibold">{selectedLabel}</span>
        <ChevronDownIcon className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg py-1 z-20 ring-1 ring-black ring-opacity-5">
          {sortOptions.map(option => (
            <button
              key={option.value}
              onClick={() => handleSortChange(option.value)}
              className={`w-full text-left px-4 py-2 text-sm ${option.value === value ? 'font-semibold bg-slate-100 text-slate-800' : 'text-slate-700 hover:bg-slate-100'}`}
              role="menuitem"
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};