import React, { useState, useEffect, useCallback } from 'react';
import { Product, FilterState, CuratedPick } from '../types';
import { searchProducts } from '../services/productService';
import { ProductGrid } from './ProductGrid';
import { DealCard } from './DealCard';

interface CuratedPickSectionProps {
  onProductSelect: (product: Product) => void;
}

const curatedPicks: CuratedPick[] = [
  {
    title: 'Premium Ethnic Wear',
    icon: '💃',
    filter: { categories: ['apparel'], subcategory: 'Kurtas & Kurtis', priceRange: { min: 1500, max: null }, sortBy: 'rating' }
  },
  {
    title: 'Top Audio Gadgets',
    icon: '🎧',
    filter: { categories: ['electronics'], subcategory: 'Audio', minRating: 4.3, sortBy: 'most_reviewed' }
  },
  {
    title: 'Living Room Furniture',
    icon: '🛋️',
    filter: { categories: ['furniture'], subcategory: 'Seating', sortBy: 'trending' }
  },
  {
    title: 'High-Discount Beauty',
    icon: '💄',
    filter: { categories: ['beauty'], minDiscount: 40, sortBy: 'best_discount' }
  }
];

export const CuratedPickSection: React.FC<CuratedPickSectionProps> = ({ onProductSelect }) => {
  const [activePick, setActivePick] = useState<CuratedPick>(curatedPicks[0]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProductsForPick = useCallback(async (pick: CuratedPick) => {
    setIsLoading(true);
    try {
      const { products: fetchedProducts } = await searchProducts({
        query: '',
        filters: pick.filter,
        limit: 10,
      });
      setProducts(fetchedProducts);
    } catch (error) {
      console.error(`Failed to fetch products for curated pick "${pick.title}":`, error);
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activePick) {
      fetchProductsForPick(activePick);
    }
  }, [activePick, fetchProductsForPick]);

  return (
    <div className="w-full my-12">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
        {curatedPicks.map(pick => (
          <DealCard
            key={pick.title}
            title={pick.title}
            icon={pick.icon}
            onClick={() => setActivePick(pick)}
            isActive={activePick.title === pick.title}
          />
        ))}
      </div>
      
      <ProductGrid
        products={products}
        isLoading={isLoading}
        onProductSelect={onProductSelect}
      />
    </div>
  );
};