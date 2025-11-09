import React from 'react';
import { Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/formatting';
import { ProductImage } from './ProductImage';
import { CompareCardButton } from './CompareCardButton';

interface HomePageProductOverviewProps {
  product: Product;
  onSelect: (product: Product) => void;
}

const StarRating: React.FC<{ rating: number }> = ({ rating }) => (
    <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
        <svg key={i} className={`w-4 h-4 ${i < Math.round(rating) ? 'text-amber-400' : 'text-slate-300'}`} fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
        ))}
    </div>
);


export const HomePageProductOverview: React.FC<HomePageProductOverviewProps> = ({ product, onSelect }) => {
  const { user } = useAuth();
  const currency = user?.currency || 'INR';

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(product);
    }
  };
  
  const priceDisplay = product.priceRange.min === product.priceRange.max 
    ? formatCurrency(product.priceRange.min, currency)
    : `${formatCurrency(product.priceRange.min, currency)} - ${formatCurrency(product.priceRange.max, currency)}`;
    
  const discountColor = product.discount.percentage >= 40 
    ? 'bg-red-600' 
    : 'bg-orange-500';

  return (
    <div
      onClick={() => onSelect(product)}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={`View details for trending product ${product.name}`}
      className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col h-full transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:scale-[1.02] cursor-pointer focus:outline-none focus:ring-2 focus:ring-accenture-green"
    >
      <div className="relative">
        <CompareCardButton product={product} />
        <ProductImage src={product.images && product.images.length > 0 ? product.images[0] : ''} alt={product.name} className="w-full aspect-square" />
         {product.searchCount && (
            <span className="absolute top-2 right-2 text-xs font-bold bg-slate-800/60 text-white px-2 py-1 rounded-full">
                Trending
            </span>
        )}
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-sm font-semibold text-slate-700 mb-2 h-10 overflow-hidden text-ellipsis line-clamp-2">{product.name}</h3>
        <div className="flex items-center gap-1 text-xs text-slate-500 mb-3">
            <StarRating rating={product.cumulativeRating} />
            <span>({product.reviewCount.toLocaleString()})</span>
        </div>
        
        <div className="mt-auto flex items-end justify-between">
            <p className="text-md font-bold text-accenture-text min-w-0">
                {priceDisplay}
            </p>
            {product.discount.percentage > 5 && (
                 <span className={`text-white text-xs font-bold px-2 py-1 rounded-md ${discountColor}`}>
                    {product.discount.percentage}% OFF
                </span>
            )}
        </div>
      </div>
    </div>
  );
};