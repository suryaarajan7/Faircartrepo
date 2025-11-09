import React from 'react';
import { Product } from '../types';
import { useCompare } from '../context/CompareContext';
import { useToast } from '../context/ToastContext';
import { CheckCircleIcon, CompareIcon } from './Icons';

interface CompareCardButtonProps {
    product: Product;
    className?: string;
}

export const CompareCardButton: React.FC<CompareCardButtonProps> = ({ product, className }) => {
    const { addToCompare, removeFromCompare, isInCompare, compareList } = useCompare();
    const { showToast } = useToast();
    const isAlreadyInCompare = isInCompare(product.id);
    const isCompareListFull = compareList.length >= 10;

    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent the card's main click event
        if (isAlreadyInCompare) {
            removeFromCompare(product.id);
        } else if (!isCompareListFull) {
            addToCompare(product);
        } else {
            showToast('Compare list is full (max 10 items).');
        }
    };

    const title = isAlreadyInCompare ? 'Remove from Compare' : isCompareListFull ? 'Compare list is full' : 'Add to Compare';
    
    return (
        <button
            onClick={handleClick}
            title={title}
            aria-label={title}
            className={`absolute top-2 left-2 z-10 flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 disabled:cursor-not-allowed group ${
                isAlreadyInCompare
                ? 'bg-accenture-green text-white shadow-md'
                : 'bg-black/40 text-white hover:bg-black/60'
            } ${className}`}
        >
            {isAlreadyInCompare ? <CheckCircleIcon className="w-5 h-5" /> : <CompareIcon className="w-5 h-5" />}
        </button>
    );
};