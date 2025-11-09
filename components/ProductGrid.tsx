
import React from 'react';
import { Product } from '../types';
import { ProductCard } from './ProductCard';
import { CheckCircleIcon } from './Icons';

interface ProductGridProps {
    products: Product[];
    isLoading: boolean;
    onProductSelect: (product: Product) => void;
    onLoadMore?: () => void;
    hasMore?: boolean;
    totalResults?: number;
    adSlot?: React.ReactNode;
}

const LoadingSkeleton: React.FC = () => (
  <div className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
    <div className="w-full h-48 bg-slate-300"></div>
    <div className="p-4 space-y-3">
      <div className="h-4 bg-slate-300 rounded w-3/4"></div>
      <div className="h-4 bg-slate-300 rounded w-1/2"></div>
      <div className="flex justify-between items-center pt-2">
        <div className="h-6 bg-slate-300 rounded w-1/3"></div>
      </div>
    </div>
  </div>
);

export const ProductGrid: React.FC<ProductGridProps> = ({ products, isLoading, onProductSelect, onLoadMore, hasMore, totalResults, adSlot }) => {
    
    if (isLoading && products.length === 0) {
        return (
            <div className="w-full grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                {Array.from({ length: 8 }).map((_, i) => <LoadingSkeleton key={i} />)}
            </div>
        );
    }
    
    if (products.length === 0) {
        return (
            <div className="text-center text-slate-500 mt-8 border-2 border-dashed border-slate-300 rounded-lg p-12">
                <h3 className="text-xl font-semibold text-slate-700">No Matching Products</h3>
                <p className="mt-2">Try adjusting your filters or selecting a different category.</p>
            </div>
        );
    }

    const productItems = products.map((product, index) => (
        <div key={`${product.id}-${index}`}>
            <ProductCard product={product} onSelect={onProductSelect} />
        </div>
    ));

    if (adSlot && products.length > 4) {
        productItems.splice(4, 0, (
            <div key="ad-slot" className="col-span-2 md:col-span-3 xl:col-span-4">
                {adSlot}
            </div>
        ));
    }


    return (
        <div>
            <div className="w-full grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                {productItems}
            </div>
            
            <div className="text-center mt-10">
                {hasMore && onLoadMore && (
                    <div className="space-y-2">
                        <button 
                            onClick={onLoadMore} 
                            disabled={isLoading} 
                            className="px-12 py-3 bg-accenture-green text-slate-800 font-semibold rounded-lg shadow-md hover:bg-accenture-green-dark disabled:bg-slate-300 disabled:cursor-not-allowed transition-all hover:shadow-lg hover:-translate-y-0.5"
                        >
                            {isLoading ? (
                                <span className="flex items-center gap-2">
                                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Loading...
                                </span>
                            ) : `📦 Load More Products`}
                        </button>
                        {totalResults && (
                            <p className="text-sm text-slate-500">
                                Showing {products.length} of {totalResults} products
                            </p>
                        )}
                    </div>
                )}
                {!hasMore && products.length > 0 && (
                     <div className="flex items-center justify-center gap-2 text-green-600 font-semibold">
                        <CheckCircleIcon className="w-5 h-5"/>
                        <p>✅ Showing all {products.length} products</p>
                    </div>
                )}
            </div>
        </div>
    );
};
