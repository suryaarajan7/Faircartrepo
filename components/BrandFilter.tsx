
import React, { useState } from 'react';
import { Brand } from '../types';
import { ChevronDownIcon } from './Icons';

interface BrandFilterProps {
  brands: Brand[];
  selectedBrands: string[];
  onBrandChange: (brandName: string) => void;
}

export const BrandFilter: React.FC<BrandFilterProps> = ({ brands, selectedBrands, onBrandChange }) => {
  const [isOpen, setIsOpen] = useState(true);

  if (brands.length === 0) {
    return null;
  }

  return (
    <div className="bg-white p-4 rounded-lg shadow-md border border-slate-200">
      <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center text-left">
        <h3 className="font-semibold text-slate-800">Filter by Brand</h3>
        <ChevronDownIcon className={`w-5 h-5 text-slate-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-screen mt-3' : 'max-h-0'}`}>
        <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
            {brands.map(brand => (
                <label key={brand.name} className="flex items-center justify-between gap-2 cursor-pointer p-1 rounded-md hover:bg-slate-100">
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={selectedBrands.includes(brand.name)}
                            onChange={() => onBrandChange(brand.name)}
                            className="h-4 w-4 rounded border-slate-300 text-accenture-green focus:ring-accenture-green"
                        />
                        <span className="text-sm">{brand.name}</span>
                    </div>
                    <span className="text-xs text-slate-500 bg-slate-200 px-1.5 py-0.5 rounded-full">{brand.productCount}</span>
                </label>
            ))}
        </div>
      </div>
    </div>
  );
};
