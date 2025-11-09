import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Product, Listing, ProductGroup } from '../types';
import { getGroupedProductDetails } from '../services/productService';
import { SellerCard } from './SellerCard';
import { ArrowLeftIcon, ChevronDownIcon, FilterIcon, CheckCircleIcon } from './Icons';
import { useLanguage } from '../context/AuthContext';

interface SiteSellerSelectionPageProps {
  product: Product;
  siteName: string;
  onBack: () => void;
}

type SortOption = 'price_asc' | 'price_desc' | 'rating' | 'delivery';

const initialFilterState = {
    inStockOnly: false,
    maxDeliveryTime: '',
    minRating: 0,
};


export const SiteSellerSelectionPage: React.FC<SiteSellerSelectionPageProps> = ({ product, siteName, onBack }) => {
    const [productGroup, setProductGroup] = useState<ProductGroup | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [sortBy, setSortBy] = useState<SortOption>('price_asc');
    const { t } = useLanguage();
    
    const [filters, setFilters] = useState(initialFilterState);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const filterRef = useRef<HTMLDivElement>(null);

    const [isSortOpen, setIsSortOpen] = useState(false);
    const sortRef = useRef<HTMLDivElement>(null);


    useEffect(() => {
        if (!product) {
            return;
        }
        setIsLoading(true);
        getGroupedProductDetails(product.id).then(data => {
            setProductGroup(data);
            setIsLoading(false);
        }).catch(err => {
            console.error("Failed to load product group for seller page", err);
            setIsLoading(false);
        });
    }, [product]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
                setIsFilterOpen(false);
            }
            if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
                setIsSortOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);
    
    const allListingsForSite = useMemo(() => {
        if (!productGroup) return [];
        return productGroup.products.flatMap(p => p.listings).filter(l => l.sellerSite === siteName);
    }, [productGroup, siteName]);
    
    const isFiltered = filters.inStockOnly || filters.maxDeliveryTime !== '' || filters.minRating > 0;

    const processedListings = useMemo(() => {
        let filteredListings = allListingsForSite.filter(listing => {
            if (filters.inStockOnly && listing.stockStatus === 'Out of Stock') {
                return false;
            }
            if (filters.maxDeliveryTime) {
                const maxTime = parseInt(filters.maxDeliveryTime, 10);
                if (!isNaN(maxTime) && listing.deliveryTime > maxTime) {
                    return false;
                }
            }
            if (filters.minRating > 0 && listing.sellerRating < filters.minRating) {
                return false;
            }
            return true;
        });

        const sorted = [...filteredListings];
        switch (sortBy) {
            case 'price_asc':
                sorted.sort((a, b) => a.price - b.price);
                break;
            case 'price_desc':
                sorted.sort((a, b) => b.price - a.price);
                break;
            case 'rating':
                sorted.sort((a, b) => b.sellerRating - a.sellerRating);
                break;
            case 'delivery':
                sorted.sort((a, b) => a.deliveryTime - b.deliveryTime);
                break;
        }
        return sorted;
    }, [allListingsForSite, sortBy, filters]);

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        
        if (type === 'checkbox') {
            const { checked } = e.target as HTMLInputElement;
            setFilters(prev => ({ ...prev, [name]: checked }));
        } else {
            setFilters(prev => ({ ...prev, [name]: value }));
        }
    };
    
    const handleClearFilters = () => {
        setFilters(initialFilterState);
        setIsFilterOpen(false);
    }

    const sortOptions: { value: SortOption, label: string }[] = [
        { value: 'price_asc', label: 'Price: Low to High' },
        { value: 'price_desc', label: 'Price: High to Low' },
        { value: 'rating', label: 'Highest Rating' },
        { value: 'delivery', label: 'Fastest Delivery' }
    ];

    const handleSortChange = (option: SortOption) => {
        setSortBy(option);
        setIsSortOpen(false);
    };

    const renderContent = () => {
        if (isLoading) {
            return <div className="text-center p-8">Loading sellers...</div>;
        }
        if (processedListings.length === 0) {
            return (
                 <div className="text-center text-slate-500 mt-8 border-2 border-dashed border-slate-300 rounded-lg p-12">
                    <h3 className="text-xl font-semibold text-slate-700">No Matching Sellers</h3>
                    <p className="mt-2">Try adjusting your filters or checking back later.</p>
                </div>
            );
        }
        return (
            <div className="space-y-4">
                {processedListings.map(listing => (
                    <SellerCard key={listing.id} product={productGroup?.products.find(p => p.listings.some(l => l.id === listing.id)) || product} listing={listing} />
                ))}
            </div>
        );
    };

    return (
        <div className="w-full max-w-4xl mx-auto animate-fade-in">
             <button 
                onClick={onBack} 
                className="inline-flex items-center gap-1.5 mb-6 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-accenture-green rounded-md px-2 py-1 -ml-2"
            >
                <ArrowLeftIcon className="w-4 h-4" />
                {t('seller_page.back_to_product')}
            </button>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">{t('seller_page.sellers_on', { siteName })}</h1>
                    <p className="text-slate-500 mt-1">{productGroup?.name || product.name}</p>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <div className="relative" ref={filterRef}>
                         <button
                            onClick={() => setIsFilterOpen(!isFilterOpen)}
                            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border rounded-md hover:bg-slate-50 transition-colors w-full sm:w-auto justify-center ${isFiltered ? 'border-accenture-green' : 'border-slate-300'}`}
                        >
                            <FilterIcon className="w-4 h-4" />
                            <span>{t('seller_page.filter')}</span>
                            {isFiltered && <div className="w-2 h-2 bg-accenture-green rounded-full"></div>}
                        </button>
                        {isFilterOpen && (
                            <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl py-2 px-4 z-20 ring-1 ring-black ring-opacity-5">
                                <h3 className="text-sm font-semibold mb-3">Filter Options</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="flex items-center gap-2 text-sm">
                                            <input type="checkbox" name="inStockOnly" checked={filters.inStockOnly} onChange={handleFilterChange} className="h-4 w-4 rounded border-slate-300 text-accenture-green focus:ring-accenture-green" />
                                            Show in-stock only
                                        </label>
                                    </div>
                                    <div>
                                        <label htmlFor="maxDeliveryTime" className="block text-sm font-medium mb-1">Max delivery time (days)</label>
                                        <input type="number" name="maxDeliveryTime" id="maxDeliveryTime" value={filters.maxDeliveryTime} onChange={handleFilterChange} placeholder="Any" className="w-full text-sm border-slate-300 border-2 rounded-md focus:ring-accenture-green focus:border-accenture-green px-2 py-1.5" />
                                    </div>
                                    <div>
                                        <label htmlFor="minRating" className="block text-sm font-medium mb-1">Minimum rating</label>
                                        <select name="minRating" id="minRating" value={filters.minRating} onChange={handleFilterChange} className="w-full text-sm border-slate-300 border-2 rounded-md focus:ring-accenture-green focus:border-accenture-green px-2 py-1.5">
                                            <option value="0">Any</option>
                                            <option value="4">4 stars & up</option>
                                            <option value="3">3 stars & up</option>
                                            <option value="2">2 stars & up</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="border-t border-slate-200 mt-4 pt-2">
                                     <button onClick={handleClearFilters} className="w-full text-center text-sm text-red-600 hover:bg-red-50 py-1 rounded-md">
                                        Clear Filters
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="relative w-full sm:w-auto" ref={sortRef}>
                        <button
                            onClick={() => setIsSortOpen(!isSortOpen)}
                            className="flex items-center justify-between gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors w-full"
                            style={{ minWidth: '200px' }}
                        >
                            <span>{t('seller_page.sort_by')}: <span className="font-semibold">{sortOptions.find(o => o.value === sortBy)?.label}</span></span>
                            <ChevronDownIcon className={`w-4 h-4 transition-transform ${isSortOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isSortOpen && (
                            <div className="absolute right-0 mt-2 w-full bg-white rounded-lg shadow-xl py-1 z-20 ring-1 ring-black ring-opacity-5">
                                {sortOptions.map(option => (
                                    <button
                                        key={option.value}
                                        onClick={() => handleSortChange(option.value)}
                                        className={`w-full text-left px-4 py-2 text-sm flex justify-between items-center ${sortBy === option.value ? 'font-bold text-accenture-text' : 'text-slate-700 hover:bg-slate-100'}`}
                                    >
                                        {option.label}
                                        {sortBy === option.value && <CheckCircleIcon className="w-5 h-5 text-accenture-green" />}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {renderContent()}
        </div>
    );
};