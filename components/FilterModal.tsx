import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Product, FilterState, DeliveryTimeOption, ProductCategory } from '../types';
import { useAuth } from '../context/AuthContext';
import { CloseIcon, SearchIcon } from './Icons';

interface FilterModalProps {
  activeFilter: string;
  onClose: () => void;
  filters: FilterState;
  onApplyFilters: (newFilters: Partial<FilterState>) => void;
  allProducts: Product[];
  categoryId: ProductCategory;
}

const ratingOptions = [4, 3, 2];
const discountOptions = [50, 30, 10];
const deliveryOptions: { id: DeliveryTimeOption; label: string }[] = [
    { id: 'same_day', label: 'Same Day' },
    { id: '1_2_days', label: '1-2 Days' },
    { id: '3_5_days', label: '3-5 Days' },
    { id: '5_plus_days', label: '5+ Days' },
];

const PriceRangeSlider: React.FC<{
  min: number; max: number;
  values: { min: number; max: number };
  onChange: (values: { min: number; max: number }) => void;
  currencySymbol: string;
}> = ({ min, max, values, onChange, currencySymbol }) => {
    const minValRef = useRef<HTMLInputElement>(null);
    const maxValRef = useRef<HTMLInputElement>(null);
    const range = useRef<HTMLDivElement>(null);

    const getPercent = useCallback((value: number) => Math.round(((value - min) / (max - min)) * 100), [min, max]);

    useEffect(() => {
        if (maxValRef.current) {
            const minPercent = getPercent(values.min);
            const maxPercent = getPercent(values.max);
            if (range.current) {
                range.current.style.left = `${minPercent}%`;
                range.current.style.width = `${maxPercent - minPercent}%`;
            }
        }
    }, [values, getPercent]);

    return (
        <div>
             <div className="range-slider">
                <input type="range" min={min} max={max} value={values.min} ref={minValRef}
                    onChange={(event) => {
                        const value = Math.min(Number(event.target.value), values.max - 1);
                        onChange({ ...values, min: value });
                    }}
                    className="thumb thumb--zindex-3"
                />
                <input type="range" min={min} max={max} value={values.max} ref={maxValRef}
                    onChange={(event) => {
                        const value = Math.max(Number(event.target.value), values.min + 1);
                        onChange({ ...values, max: value });
                    }}
                    className="thumb thumb--zindex-4"
                />
                <div className="range-slider-track" />
                <div ref={range} className="range-slider-progress" />
            </div>
            <div className="flex justify-between items-center mt-4">
                <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400">{currencySymbol}</span><input type="number" value={Math.round(values.min)} onChange={e => onChange({...values, min: Number(e.target.value)})} className="w-24 pl-6 pr-2 py-2 text-sm border-slate-300 border-2 rounded-md" /></div>
                <div className="relative"><span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400">{currencySymbol}</span><input type="number" value={Math.round(values.max)} onChange={e => onChange({...values, max: Number(e.target.value)})} className="w-24 pl-6 pr-2 py-2 text-sm border-slate-300 border-2 rounded-md" /></div>
            </div>
        </div>
    );
};


export const FilterModal: React.FC<FilterModalProps> = ({ activeFilter, onClose, filters, onApplyFilters, allProducts, categoryId }) => {
  const [tempFilters, setTempFilters] = useState(filters);
  const [search, setSearch] = useState('');
  const { user } = useAuth();
  
  useEffect(() => {
    setTempFilters(filters);
  }, [filters, activeFilter]);

  const currencySymbol = useMemo(() => user?.currency === 'INR' ? '₹' : '$', [user]);

  const { availableBrands, availableSellers, priceStats } = useMemo(() => {
    const brands = new Map<string, number>();
    const sellers = new Map<string, number>();
    let minPrice = Infinity, maxPrice = 0;

    for (const p of allProducts) {
        brands.set(p.brand, (brands.get(p.brand) || 0) + 1);
        p.listings.forEach(l => sellers.set(l.sellerSite, (sellers.get(l.sellerSite) || 0) + 1));
        minPrice = Math.min(minPrice, p.priceRange.min);
        maxPrice = Math.max(maxPrice, p.priceRange.max);
    }
    
    // FIX: When there are no products, minPrice is Infinity and maxPrice is 0,
    // which crashes the range slider. Provide a safe default range.
    // Added a check to provide a default price range when no products are available.
    if (allProducts.length === 0) {
        minPrice = 0;
        maxPrice = 1000;
    }
    
    const sortMap = (map: Map<string,number>) => Array.from(map.entries()).sort((a,b) => b[1] - a[1]);

    return {
      availableBrands: sortMap(brands),
      availableSellers: sortMap(sellers),
      priceStats: { min: Math.floor(minPrice), max: Math.ceil(maxPrice) }
    };
  }, [allProducts]);

  const handleApply = () => onApplyFilters(tempFilters);
  const handleClear = () => {
    const clearedState = {...tempFilters};
    switch (activeFilter) {
      case 'price': clearedState.priceRange = { min: null, max: null }; break;
      case 'brand': clearedState.brands = []; break;
      case 'sellers': clearedState.sellers = []; break;
      case 'discount': clearedState.minDiscount = null; break;
      case 'rating': clearedState.minRating = null; break;
      case 'deliveryTime': clearedState.deliveryTime = []; break;
      case 'availability': clearedState.inStockOnly = false; break;
    }
    setTempFilters(clearedState);
  };

  const renderContent = () => {
    switch (activeFilter) {
      case 'price':
        return (
          <>
            <PriceRangeSlider 
              min={priceStats.min} max={priceStats.max}
              values={{ min: tempFilters.priceRange.min ?? priceStats.min, max: tempFilters.priceRange.max ?? priceStats.max }}
              onChange={(newValues) => setTempFilters(f => ({...f, priceRange: newValues}))}
              currencySymbol={currencySymbol}
            />
            <div className="flex items-center gap-2 pt-4 mt-4 border-t border-slate-200">
                <button onClick={() => setTempFilters(f => ({...f, priceRange: {min: 0, max: 500}}))} className="text-xs px-2 py-1 bg-slate-200 rounded-full hover:bg-slate-300">Budget</button>
                <button onClick={() => setTempFilters(f => ({...f, priceRange: {min: 500, max: 5000}}))} className="text-xs px-2 py-1 bg-slate-200 rounded-full hover:bg-slate-300">Mid-Range</button>
                <button onClick={() => setTempFilters(f => ({...f, priceRange: {min: 5000, max: priceStats.max}}))} className="text-xs px-2 py-1 bg-slate-200 rounded-full hover:bg-slate-300">Premium</button>
            </div>
          </>
        );
      case 'brand':
      case 'sellers':
        const items = activeFilter === 'brand' ? availableBrands : availableSellers;
        const selectedItems = activeFilter === 'brand' ? tempFilters.brands : tempFilters.sellers;
        const filteredItems = items.filter(([name]) => name.toLowerCase().includes(search.toLowerCase()));
        
        return (
          <>
            <div className="relative mb-2"><SearchIcon className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${activeFilter}...`} className="w-full pl-8 pr-2 py-1.5 text-sm border-slate-300 border-2 rounded-md" /></div>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
              {filteredItems.map(([name, count]) => (
                <label key={name} className="flex items-center justify-between gap-2 cursor-pointer p-1 rounded-md hover:bg-slate-100">
                    <div className="flex items-center gap-2"><input type="checkbox" checked={selectedItems.includes(name)} onChange={() => {
                        const newSelection = selectedItems.includes(name) ? selectedItems.filter(i => i !== name) : [...selectedItems, name];
                        setTempFilters(f => ({...f, [activeFilter === 'brand' ? 'brands' : 'sellers']: newSelection}));
                    }} className="h-4 w-4 rounded border-slate-300 text-accenture-green focus:ring-accenture-green" /><span className="text-sm">{name}</span></div>
                    <span className="text-xs text-slate-500 bg-slate-200 px-1.5 py-0.5 rounded-full">{count}</span>
                </label>
              ))}
            </div>
          </>
        );
      case 'rating':
        return (
           <div className="space-y-2">
            {ratingOptions.map(rating => (<label key={rating} className="flex items-center gap-2 cursor-pointer"><input type="radio" name="rating" checked={tempFilters.minRating === rating} onChange={() => setTempFilters(f => ({...f, minRating: rating}))} className="h-4 w-4" /> <span className="text-sm flex items-center">{Array.from({ length: 5 }).map((_, i) => (<svg key={i} className={`w-4 h-4 ${i < rating ? 'text-amber-400' : 'text-slate-300'}`} fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>))} <span className="ml-1 text-slate-600">& up</span></span></label>))}
           </div>
        );
       case 'discount':
        return (
          <div className="flex flex-col gap-2">
            {discountOptions.map(d => (<label key={d} className="flex items-center gap-2 cursor-pointer"><input type="radio" name="discount" checked={tempFilters.minDiscount === d} onChange={() => setTempFilters(f => ({...f, minDiscount: d}))} className="h-4 w-4" /> <span className="text-sm">{d}% or more</span></label>))}
          </div>
        );
       case 'deliveryTime':
        return (
          <div className="space-y-2">
            {deliveryOptions.map(opt => (<label key={opt.id} className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={tempFilters.deliveryTime.includes(opt.id)} onChange={() => {
                const newSelection = tempFilters.deliveryTime.includes(opt.id) ? tempFilters.deliveryTime.filter(i => i !== opt.id) : [...tempFilters.deliveryTime, opt.id];
                setTempFilters(f => ({...f, deliveryTime: newSelection}));
            }} className="h-4 w-4 rounded" /><span className="text-sm">{opt.label}</span></label>))}
          </div>
        );
      case 'availability':
         return <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={tempFilters.inStockOnly} onChange={(e) => setTempFilters(f => ({...f, inStockOnly: e.target.checked }))} className="h-4 w-4 rounded" /><span className="text-sm">In Stock Only</span></label>
      default:
        return null;
    }
  };

  return (
    <div className="filter-modal-overlay" onClick={onClose}>
      <div className="filter-modal-content" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
          <h3 className="text-lg font-bold text-slate-800 capitalize">{activeFilter.replace('Time', ' Time')}</h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100"><CloseIcon className="w-5 h-5" /></button>
        </div>
        <div className="flex-grow overflow-y-auto pr-2">
            {renderContent()}
        </div>
        <div className="flex justify-between items-center mt-6 pt-4 border-t border-slate-200 flex-shrink-0">
          <button onClick={handleClear} className="px-4 py-2 text-sm font-semibold text-slate-700 hover:underline">Clear</button>
          <button onClick={handleApply} className="px-6 py-2 text-sm font-semibold text-slate-800 bg-accenture-green rounded-md hover:bg-accenture-green-dark">Apply Filters</button>
        </div>
      </div>
    </div>
  );
};
