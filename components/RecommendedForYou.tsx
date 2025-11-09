import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { getAiRecommendationsFromHistory } from '../services/productService';
import { useAuth } from '../context/AuthContext';
import { ProductGrid } from './ProductGrid';
import { SparklesIcon } from './Icons';

interface RecommendedForYouProps {
    onProductSelect: (product: Product) => void;
}

export const RecommendedForYou: React.FC<RecommendedForYouProps> = ({ onProductSelect }) => {
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        if (user) {
            getAiRecommendationsFromHistory(user.id)
                .then(setProducts)
                .catch(err => console.error("Failed to get recommendations:", err))
                .finally(() => setIsLoading(false));
        } else {
            setIsLoading(false);
        }
    }, [user]);

    if (!user || (!isLoading && products.length === 0)) {
        return null; // Don't show if not logged in, or no recommendations found
    }

    return (
        <div className="w-full">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-800 mb-4 flex items-center gap-2">
                <SparklesIcon className="w-7 h-7 text-accenture-text" />
                Recommended For You
            </h2>
            <ProductGrid 
                products={products}
                isLoading={isLoading}
                onProductSelect={onProductSelect}
            />
        </div>
    );
}