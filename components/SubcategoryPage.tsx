import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { ProductCategory, Product, CategoryDetails, Subcategory, FilterState, DeliveryTimeOption, MenuCategory, MenuSubcategory, QuickPick } from '../types';
import { getCategoryDetails, getProductsForCategory, searchProducts } from '../services/productService';
import { ProductGrid } from './ProductGrid';
import { ArrowLeftIcon, SeventeenPointStarIcon } from './Icons';
import { SortDropdown } from './SortDropdown';
import { FilterBar } from './FilterBar';
import { FilterModal } from './FilterModal';
import { useDebounce } from '../hooks/useDebounce';

interface SubcategoryPageProps {
  category: MenuCategory;
  subcategory: MenuSubcategory;
  onProductSelect: (product: Product) => void;
  onBack: () => void;
  onSearch: (query: string, filters: Partial<FilterState>) => void;
}

export const SubcategoryPage: React.FC<SubcategoryPageProps> = ({ category, subcategory, onProductSelect, onBack, onSearch }) => {
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            setIsLoading(true);
            try {
                const filters: Partial<FilterState> = {
                    categories: [category._id],
                    subcategory: subcategory.name
                };
                if (category._id === 'apparel' && subcategory.gender) {
                    filters.gender = subcategory.gender;
                }

                const { products: result } = await searchProducts({ 
                    query: '', 
                    filters: filters,
                    limit: 100 // Fetch more to show a good list
                });
                setProducts(result);
            } catch (error) {
                console.error(`Failed to fetch products for ${subcategory.name}:`, error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProducts();
    }, [category._id, subcategory.name, subcategory.gender]);
    
    const handleQuickPickSearch = (pick: QuickPick) => {
        const combinedFilters: Partial<FilterState> = {
            categories: [category._id],
            subcategory: subcategory.name,
            ...pick.filter,
        };
        onSearch(pick.query, combinedFilters);
    };

    return (
        <div className="w-full max-w-7xl mx-auto animate-fade-in">
            <button onClick={onBack} className="inline-flex items-center gap-1.5 mb-4 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">
                <ArrowLeftIcon className="w-4 h-4" />
                Back to {category.category}
            </button>
            <div className="subcategory-page-header mb-8">
                <h1 className="text-4xl font-bold text-slate-800">{subcategory.name}</h1>
                <p className="text-slate-600 mt-1">Discover top products and deals in {subcategory.name}.</p>
            </div>

            {subcategory.banners && subcategory.banners.length > 0 && (
                <div className="mb-8">
                    <div className="subcategory-banners">
                        {subcategory.banners.map(bannerText => (
                            <div key={bannerText} className="subcategory-banner-card">
                                {bannerText}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {subcategory.quickPicks && subcategory.quickPicks.length > 0 && (
                <div className="my-12">
                    <h2 className="text-2xl font-bold text-slate-800 mb-4 text-center">Quick Picks</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {subcategory.quickPicks.map((pick) => {
                            const words = pick.text.split(' ');
                            const line1 = words[0];
                            const line2 = words.slice(1).join(' ');

                            const isSpecial = pick.text === 'Top Deals';

                            const cardClasses = isSpecial
                                ? "bg-black"
                                : "bg-slate-50 border-slate-200";
                            
                            const textClasses = isSpecial
                                ? "text-white"
                                : "text-slate-800";

                            const iconContainerClasses = isSpecial
                                ? "bg-black"
                                : "bg-accenture-green";

                            const starStrokeClass = isSpecial
                                ? "text-accenture-green"
                                : "text-black";
                            
                            const starFillClass = isSpecial
                                ? "fill-accenture-green"
                                : "fill-white";

                            return (
                                <div
                                    key={pick.text}
                                    onClick={() => handleQuickPickSearch(pick)}
                                    className={`rounded-lg p-4 flex items-center gap-4 cursor-pointer hover:shadow-lg hover:border-accenture-green transition-all border ${cardClasses}`}
                                    role="button"
                                    tabIndex={0}
                                    aria-label={`Search for ${pick.text}`}
                                >
                                    <div className={`flex-shrink-0 rounded-md w-16 h-16 flex items-center justify-center p-2 ${iconContainerClasses}`}>
                                        <SeventeenPointStarIcon 
                                            className={`w-full h-full ${starStrokeClass} ${starFillClass}`} 
                                            strokeWidth="8"
                                        />
                                    </div>
                                    <div className={`font-black text-sm leading-tight uppercase ${textClasses}`}>
                                        <p>{line1}</p>
                                        {line2 && <p>{line2}</p>}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
            
            <ProductGrid 
                products={products}
                isLoading={isLoading}
                onProductSelect={onProductSelect}
            />
        </div>
    );
};