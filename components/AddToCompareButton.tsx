
import React from 'react';
import { Product } from '../types';
import { useCompare } from '../context/CompareContext';
import { PlusIcon, CheckCircleIcon } from './Icons';

interface AddToCompareButtonProps {
    product: Product;
}

export const AddToCompareButton: React.FC<AddToCompareButtonProps> = ({ product }) => {
    const { addToCompare, isInCompare, compareList } = useCompare();
    const isAlreadyInCompare = isInCompare(product.id);
    const isCompareListFull = compareList.length >= 5;

    const handleClick = () => {
        if (!isAlreadyInCompare) {
            addToCompare(product);
        }
    };

    const buttonText = isAlreadyInCompare
        ? 'In Compare'
        : isCompareListFull
        ? 'Compare Full'
        : 'Add to Compare';

    const Icon = isAlreadyInCompare ? CheckCircleIcon : PlusIcon;

    return (
        <button
            onClick={handleClick}
            disabled={isAlreadyInCompare || isCompareListFull}
            className={`flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold rounded-md transition-colors border-2 ${
                isAlreadyInCompare || isCompareListFull
                ? 'bg-slate-200 text-slate-500 border-slate-200 cursor-not-allowed'
                : 'bg-white text-blue-600 border-blue-500 hover:bg-blue-50'
            }`}
        >
            <Icon className="w-4 h-4" />
            <span>{buttonText}</span>
        </button>
    );
};
