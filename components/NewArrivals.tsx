import React, { useState, useEffect, useCallback } from 'react';
import { Product, FilterState } from '../types';
import { searchProducts } from '../services/productService';
import { HomePageProductOverview } from './HomePageProductOverview';
import { useGender } from '../context/AuthContext';

interface NewArrivalsProps {
  onProductSelect: (product: Product) => void;
}

const PRODUCTS_PER_PAGE = 10;

const LoadingSkeleton: React.FC = () => (
  <div className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse w-full h-full">
    <div className="w-full aspect-square bg-slate-300"></div>
    <div className="p-3">
      <div className="h-4 bg-slate-300 rounded w-3/4 mb-2"></div>
      <div className="h-4 bg-slate-300 rounded w-1/2 mb-4"></div>
      <div className="h-6 bg-slate-300 rounded w-full"></div>
    </div>
  </div>
);

export const NewArrivals: React.FC<NewArrivalsProps> = ({ onProductSelect }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const { gender } = useGender();

  const fetchNewest = useCallback(async (pageNum: number) => {
    setIsLoading(true);
    try {
      const filters: Partial<FilterState> = { sortBy: 'newest' };
      if (gender !== 'all') {
        filters.gender = gender;
      }
      const { products: newest, pagination } = await searchProducts({
        query: '',
        filters,
        page: pageNum,
        limit: PRODUCTS_PER_PAGE,
      });
      setProducts(prev => pageNum === 1 ? newest : [...prev, ...newest]);
      setHasMore(pageNum < pagination.pages);
    } catch (error) {
      console.error("Failed to fetch new arrivals:", error);
    } finally {
      setIsLoading(false);
    }
  }, [gender]);

  useEffect(() => {
    fetchNewest(1);
  }, [fetchNewest]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchNewest(nextPage);
  };

  if (products.length === 0 && !isLoading) {
    return null;
  }

  return (
    <div className="w-full" role="region" aria-labelledby="new-arrivals-heading">
      <div className="text-center mb-8">
        <h2 id="new-arrivals-heading" className="text-3xl font-extrabold tracking-tight text-slate-800">✨ New Arrivals</h2>
        <p className="text-slate-500 mt-1">Check out the latest products added to FairCart</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
        {products.map((product) => (
          <HomePageProductOverview key={product.id} product={product} onSelect={onProductSelect} />
        ))}
        {isLoading && Array.from({ length: 5 }).map((_, i) => <LoadingSkeleton key={`loading-${i}`} />)}
      </div>
      {hasMore && !isLoading && (
        <div className="text-center mt-8">
          <button
            onClick={handleLoadMore}
            className="px-8 py-3 bg-white border-2 border-slate-300 text-slate-700 font-semibold rounded-lg shadow-sm hover:bg-slate-100 transition-all hover:shadow-md"
          >
            Load More New Arrivals
          </button>
        </div>
      )}
    </div>
  );
};