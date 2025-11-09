import React from 'react';
import { Product } from '../types';
import { ProductImage } from './ProductImage';
import { useLanguage } from '../context/AuthContext';
import { CompareCardButton } from './CompareCardButton';

interface ProductCardProps {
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

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect }) => {
  const { t } = useLanguage();

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(product);
    }
  };

  return (
    <div
      onClick={() => onSelect(product)}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={`View details for ${product.name}`}
      className="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col h-full transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-accenture-green cursor-pointer"
    >
      <div className="relative">
        <CompareCardButton product={product} />
        <ProductImage src={product.images && product.images.length > 0 ? product.images[0] : ''} alt={product.name} className="aspect-square" />
        {product.discount.percentage > 0 && (
            <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-md">
                {product.discount.percentage}% OFF
            </div>
        )}
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-md font-bold text-slate-800 mb-1 h-12 overflow-hidden text-ellipsis line-clamp-2">{product.name}</h3>
        <div className="flex items-center gap-1 text-sm text-slate-500 mb-2">
          <StarRating rating={product.cumulativeRating} />
          <span>{product.cumulativeRating.toFixed(1)}</span>
          <span>({product.reviewCount.toLocaleString()} {t('product_card.reviews')})</span>
        </div>
        <div className="mt-auto">
            <p className="text-lg font-bold text-slate-800">
                ₹{Math.round(product.priceRange.min)} - ₹{Math.round(product.priceRange.max)}
            </p>
        </div>
      </div>
    </div>
  );
};