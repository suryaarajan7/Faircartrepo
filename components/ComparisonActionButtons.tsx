
import React from 'react';
import { Product, Listing } from '../types';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { handleBuyNowRedirect } from '../utils/buyNowHandler';
import { HeartIcon } from './Icons';

interface ComparisonActionButtonsProps {
    products: Product[];
}

export const ComparisonActionButtons: React.FC<ComparisonActionButtonsProps> = ({ products }) => {
    const { addToWishlist, isInWishlist } = useWishlist();
    const { user } = useAuth();

    const findCheapestListing = (product: Product): Listing | null => {
        if (!product.listings || product.listings.length === 0) return null;
        return product.listings.reduce((cheapest, current) => {
            return current.price < cheapest.price ? current : cheapest;
        }, product.listings[0]);
    };

    const onBuyNow = (product: Product, cheapestListing: Listing | null) => {
        if (!cheapestListing) return;
        handleBuyNowRedirect({
            url: cheapestListing.url,
            platform: cheapestListing.sellerSite,
            analyticsPayload: {
                productId: product.id,
                sellerId: cheapestListing.seller,
                site: cheapestListing.sellerSite,
                userId: user?.id || 'guest',
                timestamp: new Date(),
            }
        });
    };
    
    const onAddToWishlist = (product: Product, cheapestListing: Listing | null) => {
        if (!cheapestListing || isInWishlist(cheapestListing.id)) return;
        
        const { listings, reviews, siteDetails, ...productInfo } = product;
        addToWishlist({ product: productInfo, listing: cheapestListing });
    };

    return (
        <div className="mt-4 border-t border-slate-300 pt-4 space-y-3">
            {products.map(product => {
                const cheapestListing = findCheapestListing(product);
                const isAlreadyInWishlist = cheapestListing ? isInWishlist(cheapestListing.id) : false;
                
                return (
                    <div key={product.id}>
                        <p className="text-sm font-bold mb-2 text-slate-700">{product.name}</p>
                        <div className="flex items-center gap-2">
                            <button 
                                onClick={() => onBuyNow(product, cheapestListing)}
                                disabled={!cheapestListing}
                                className="flex-1 text-center px-4 py-2 text-sm font-semibold text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-slate-400"
                            >
                                👉 Buy Now
                            </button>
                            <button 
                                onClick={() => onAddToWishlist(product, cheapestListing)}
                                disabled={isAlreadyInWishlist || !cheapestListing}
                                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-md transition-colors border ${
                                    isAlreadyInWishlist 
                                        ? 'bg-slate-200 text-slate-500 border-slate-200 cursor-not-allowed'
                                        : 'bg-white text-red-600 border-red-500 hover:bg-red-50 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200'
                                }`}
                            >
                                <HeartIcon className="w-4 h-4" /> 
                                {isAlreadyInWishlist ? 'In Wishlist' : 'Add to Wishlist'}
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
