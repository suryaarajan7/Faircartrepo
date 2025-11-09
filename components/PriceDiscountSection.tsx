

import React from 'react';
import { Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/formatting';

interface PriceDiscountSectionProps {
    product: Product;
}

export const PriceDiscountSection: React.FC<PriceDiscountSectionProps> = ({ product }) => {
    const { user } = useAuth();
    const currency = user?.currency || 'INR';

    const discountColor = product.discount.percentage >= 40 
        ? 'bg-red-600' 
        : product.discount.percentage >= 20
        ? 'bg-orange-500'
        : 'bg-green-600';

    return (
        <div className="flex justify-between items-end mt-2">
            {/* Left Side - Prices */}
            <div className="text-sm text-slate-600 space-y-1">
                {/* FIX: Replaced non-existent 'retailerPrices' with 'siteDetails' and updated property access. */}
                {/* Replaced retailerPrices with the correct siteDetails property from the Product type. */}
                {product.siteDetails.slice(0, 2).map((site, index) => (
                    <div key={index}>
                        <span>{site.name}: </span>
                        <span className="font-semibold text-slate-800">
                            {formatCurrency(site.startingPrice, currency)}
                        </span>
                    </div>
                ))}
            </div>

            {/* Right Side - Discount */}
            {product.discount.percentage > 0 && (
                 <div className="text-right">
                    <span className={`text-white text-xs font-bold px-2 py-1 rounded-md ${discountColor}`}>
                        {product.discount.percentage}% OFF
                    </span>
                    <p className="text-xs text-red-600 font-semibold mt-1">
                        Save {formatCurrency(product.discount.savings, currency)}
                    </p>
                </div>
            )}
        </div>
    );
};