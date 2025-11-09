import React from 'react';
import { useCompare } from '../context/CompareContext';
import { useToast } from '../context/ToastContext';
import { CompareIcon } from './Icons';

interface FloatingCompareButtonProps {
    onClick: () => void;
}

export const FloatingCompareButton: React.FC<FloatingCompareButtonProps> = ({ onClick }) => {
    const { compareList } = useCompare();
    const { showToast } = useToast();

    const handleClick = () => {
        if (compareList.length < 2) {
            const message = compareList.length === 0 
                ? 'Add at least 2 products to compare.' 
                : 'Add one more product to start comparing.';
            showToast(message);
        } else {
            onClick();
        }
    };

    return (
        <button
            onClick={handleClick}
            className="w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center text-accenture-text border-4 border-accenture-green transition-transform hover:scale-110"
            aria-label={`Compare ${compareList.length} items`}
        >
            <CompareIcon className="w-8 h-8" />
            {compareList.length > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center w-7 h-7 text-xs font-bold text-white bg-red-500 rounded-full border-2 border-white">
                    {compareList.length}/10
                </span>
            )}
        </button>
    );
};