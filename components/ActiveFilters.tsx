
import React from 'react';
import { XCircleIcon } from './Icons';

interface ActiveFiltersProps {
  selectedBrands: string[];
  onClearBrand: (brandName: string) => void;
  onClearAll: () => void;
}

export const ActiveFilters: React.FC<ActiveFiltersProps> = ({ selectedBrands, onClearBrand, onClearAll }) => {
  if (selectedBrands.length === 0) {
    return null;
  }

  return (
    <div className="mb-4 flex items-center flex-wrap gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200">
        <span className="text-sm font-semibold mr-2">Active Filters:</span>
        {selectedBrands.map(brand => (
            <div key={brand} className="flex items-center gap-1.5 bg-accenture-green text-accenture-text text-sm font-medium px-2 py-1 rounded-full">
                <span>{brand}</span>
                <button onClick={() => onClearBrand(brand)} aria-label={`Remove ${brand} filter`}>
                    <XCircleIcon className="w-4 h-4" />
                </button>
            </div>
        ))}
        {selectedBrands.length > 1 && (
            <button onClick={onClearAll} className="text-sm text-red-600 hover:underline ml-2">
                Clear All
            </button>
        )}
    </div>
  );
};
