import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Product, ProductCategory, FilterState } from '../types';
import { searchProducts } from '../services/productService';
import { TrendingProductCard } from './TrendingProductCard';
import { useDebounce } from '../hooks/useDebounce';
import { SortDropdown } from './SortDropdown';
import { FilterBar } from './FilterBar';
import { FilterModal } from './FilterModal';

const PAGE_LIMIT = 20;

const initialFilterState: FilterState = {
  priceRange: { min: null, max: null },
  categories: [],
  brands: [],
  colors: [],
  sizes: [],
  minRating: null,
  inStockOnly: false,
  sortBy: 'trending',
  deliveryTime: [],
  minDiscount: null,
  sellers: [],
};


interface TrendingPageProps {
    onProductSelect: (product: Product) => void;
}

export const TrendingPage: React.FC<TrendingPageProps> = ({ onProductSelect }) => {
    const [products, setProducts] = useState<Product[]>([]);
    const [allProductsForFilters, setAllProductsForFilters] = useState<Product[]>([]);
    const [activeTab, setActiveTab] = useState<'trending' | 'newest'>('trending');
    
    const [isLoading, setIsLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    // FIX: Initialize useRef with null to satisfy the expectation of an argument.
    // Initialized the useRef with null to provide a default value.
    const observer = useRef<IntersectionObserver | null>(null);
    
    const [filters, setFilters] = useState<FilterState>(initialFilterState);
    const [activeModal, setActiveModal] = useState<string | null>(null);

    const fetchProducts = useCallback(async (tab: 'trending' | 'newest', pageNum: number) => {
        setIsLoading(true);
        try {
            const { products: newProducts, pagination } = await searchProducts({
                query: '',
                filters: { sortBy: tab },
                page: pageNum,
                limit: PAGE_LIMIT,
            });
            setProducts(prev => pageNum === 1 ? newProducts : [...prev, ...newProducts]);
            setHasMore(pageNum < pagination.pages);
        } catch (error) {
            console.error('Failed to fetch products:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        setProducts([]);
        setPage(1);
        setHasMore(true);
        fetchProducts(activeTab, 1);
        
        // Fetch all for filter options
        searchProducts({ query: '', filters: { sortBy: activeTab }, limit: 1000 }).then(({ products }) => setAllProductsForFilters(products));

    }, [activeTab, fetchProducts]);
    
    const displayedProducts = useMemo(() => {
        // Since filtering is not part of this page's core requirement, we return the fetched products directly.
        // A more advanced implementation could add client-side filtering here based on the `filters` state.
        return products;
    }, [products]);


    const lastProductElementRef = useCallback((node: HTMLDivElement | null) => {
        if (isLoading) return;
        if (observer.current) observer.current.disconnect();
        
        observer.current = new IntersectionObserver((entries) => {
            if (entries[0]?.isIntersecting && hasMore) {
                setPage(prevPage => {
                    const newPage = prevPage + 1;
                    fetchProducts(activeTab, newPage);
                    return newPage;
                });
            }
        });
        
        if (node) {
            observer.current.observe(node);
        }
    }, [isLoading, hasMore, fetchProducts, activeTab]);

    return (
        <div className="w-full max-w-7xl mx-auto animate-fade-in">
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-slate-800">🔥 Trending & 🆕 New Arrivals</h1>
                <p className="text-slate-500 mt-1">See what's popular and what's just landed.</p>
            </div>

            <div className="flex items-center justify-center gap-2 mb-8">
                <button
                    onClick={() => setActiveTab('trending')}
                    className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${activeTab === 'trending' ? 'bg-accenture-green text-accenture-text' : 'bg-white text-slate-600 hover:bg-slate-200'}`}
                >
                    Trending Now
                </button>
                <button
                    onClick={() => setActiveTab('newest')}
                    className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${activeTab === 'newest' ? 'bg-accenture-green text-accenture-text' : 'bg-white text-slate-600 hover:bg-slate-200'}`}
                >
                    New Arrivals
                </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 mt-6">
                {displayedProducts.map((product, index) => {
                     const isNew = (new Date().getTime() - new Date(product.createdAt).getTime()) < 7 * 24 * 60 * 60 * 1000;
                     const isTrending = (product.searchCount || 0) > 1000;
                     return (
                         <div ref={displayedProducts.length === index + 1 ? lastProductElementRef : null} key={`${product.id}-${index}`}>
                            <TrendingProductCard 
                                product={product} 
                                onSelect={onProductSelect} 
                                isNew={activeTab === 'newest' || (activeTab === 'trending' && isNew)}
                                isTrending={activeTab === 'trending' && isTrending}
                            />
                        </div>
                     )
                })}
            </div>

            {isLoading && (
                 <div className="text-center py-8 col-span-full">
                    <svg className="animate-spin h-8 w-8 text-slate-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 * 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                   </svg>
                   <p className="text-sm text-slate-500 mt-2">Loading more products...</p>
                </div>
            )}

            {!isLoading && displayedProducts.length === 0 && (
                 <p className="text-center text-slate-500 mt-8 py-12 border-2 border-dashed rounded-lg col-span-full">No products found for this category.</p>
            )}

            {!hasMore && products.length > 0 && !isLoading && (
                <p className="text-center text-slate-500 mt-8 col-span-full">You've reached the end of the list.</p>
            )}
        </div>
    );
}
