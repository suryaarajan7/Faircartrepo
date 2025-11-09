
import React, { useState } from 'react';
import { Product, Listing, Review } from '../types';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/formatting';
import { handleBuyNowRedirect } from '../utils/buyNowHandler';
import { HeartIcon, CheckCircleIcon, ExternalLinkIcon } from './Icons';

interface SellerCardProps {
  product: Product;
  listing: Listing;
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

export const SellerCard: React.FC<SellerCardProps> = ({ product, listing }) => {
    const { addToWishlist, isInWishlist } = useWishlist();
    const { user } = useAuth();
    const [isAdded, setIsAdded] = useState(false);

    const isAlreadyInWishlist = isInWishlist(listing.id);
    const currency = user?.currency || 'USD';
    const isOutOfStock = listing.stockStatus === 'Out of Stock';

    const handleAddToWishlist = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (isAlreadyInWishlist || isAdded || isOutOfStock) return;

        const { listings, reviews, siteDetails, ...productInfo } = product;
        addToWishlist({ product: productInfo, listing });
        setIsAdded(true);
        setTimeout(() => setIsAdded(false), 2000);
    };

    const onBuyNow = () => {
        handleBuyNowRedirect({
            url: listing.url,
            platform: listing.sellerSite,
            analyticsPayload: {
                productId: product.id,
                sellerId: listing.seller,
                site: listing.sellerSite,
                userId: user?.id || 'guest',
                timestamp: new Date(),
            }
        });
    };

    const discount = listing.listPrice && listing.listPrice > listing.price 
        ? Math.round(((listing.listPrice - listing.price) / listing.listPrice) * 100)
        : 0;

    const stockColor = listing.stockStatus === 'In Stock' ? 'text-green-600' :
                       listing.stockStatus === 'Low Stock' ? 'text-orange-500' :
                       'text-red-600';

    return (
        <div className="bg-white rounded-lg shadow-md border border-slate-200 p-4 flex flex-col sm:flex-row items-start gap-6">
            <div className="flex-grow">
                <h3 className="font-bold text-lg text-slate-800">{listing.seller}</h3>
                <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                    <StarRating rating={listing.sellerRating} />
                    <span>{listing.sellerRating.toFixed(1)}</span>
                    <span className="text-slate-300">|</span>
                    <span>{listing.sellerReviewCount.toLocaleString()} reviews</span>
                </div>
                <p className={`text-sm font-semibold mt-2 ${stockColor}`}>{listing.stockStatus}</p>
                 <p className="text-sm text-slate-500 mt-1">Estimated delivery: {listing.deliveryTime} days</p>
                <div className="mt-4 border-t border-slate-200 pt-3">
                    <h4 className="text-sm font-semibold text-slate-600 mb-2">Top Reviews for this Seller</h4>
                    {product.reviews.slice(0,2).map(review => (
                        <div key={review.id} className="text-xs text-slate-500 mb-1">
                            <StarRating rating={review.rating}/>
                            <p className="italic">"{review.text}"</p>
                        </div>
                    ))}
                </div>
            </div>
            <div className="w-full sm:w-auto flex-shrink-0 flex flex-col items-stretch sm:items-end gap-3">
                <div>
                    <p className="text-2xl font-bold text-accenture-text">{formatCurrency(listing.price, currency)}</p>
                    {discount > 0 && (
                        <p className="text-sm text-slate-500 text-right">
                           <span className="line-through">{formatCurrency(listing.listPrice!, currency)}</span>
                           <span className="ml-2 font-semibold text-red-600">{discount}% off</span>
                        </p>
                    )}
                </div>
                <div className="flex sm:flex-col gap-2 w-full">
                     <button
                        onClick={handleAddToWishlist}
                        disabled={isAlreadyInWishlist || isAdded || isOutOfStock}
                        className={`w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-md transition-all border-2 ${
                            isOutOfStock ? 'bg-slate-300 text-slate-500 border-slate-300 cursor-not-allowed' :
                            isAlreadyInWishlist ? 'bg-slate-200 text-slate-500 border-slate-200 cursor-not-allowed' :
                            (isAdded ? 'bg-accenture-green border-accenture-green text-slate-800' : 'bg-white border-accenture-green text-accenture-text hover:bg-accenture-green/20')
                        }`}
                    >
                        {isAlreadyInWishlist ? <CheckCircleIcon className="w-4 h-4" /> : <HeartIcon className="w-4 h-4" />}
                        {isOutOfStock ? 'Out of Stock' : (isAlreadyInWishlist ? 'Saved' : (isAdded ? 'Added!' : 'Add to Wishlist'))}
                    </button>
                    <button onClick={onBuyNow} disabled={isOutOfStock} className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-slate-800 bg-accenture-green rounded-md hover:bg-accenture-green-dark transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed">
                        Buy Now <ExternalLinkIcon className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};
