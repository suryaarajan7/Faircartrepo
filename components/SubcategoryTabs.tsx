import React from 'react';
import { Subcategory } from '../types';

interface SubcategoryTabsProps {
    subcategories: Subcategory[];
    activeSubcategory: Subcategory | null;
    onSelectSubcategory: (subcategory: Subcategory) => void;
}

export const SubcategoryTabs: React.FC<SubcategoryTabsProps> = ({ subcategories, activeSubcategory, onSelectSubcategory }) => {
    return (
        <div className="w-full border-b border-slate-200">
            <div className="flex items-center space-x-2 sm:space-x-4 overflow-x-auto pb-2 -mb-px" style={{ scrollbarWidth: 'none' }}>
                {subcategories.map(sub => (
                    <button
                        key={sub.id}
                        onClick={() => onSelectSubcategory(sub)}
                        className={`px-4 py-2 text-sm sm:text-base whitespace-nowrap rounded-t-lg border-b-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accenture-green focus:ring-offset-1
                            ${activeSubcategory?.id === sub.id
                                ? 'border-accenture-green text-accenture-text font-bold'
                                : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
                            }`
                        }
                    >
                        {sub.name} <span className="text-xs font-normal">({sub.productCount})</span>
                    </button>
                ))}
            </div>
            {/* FIX: Removed invalid 'jsx' prop from style tag, which is a Next.js specific syntax. */}
            {/* Removed the non-standard 'jsx' prop from the style tag. */}
            <style>{`
                .overflow-x-auto::-webkit-scrollbar {
                    display: none;
                }
            `}</style>
        </div>
    );
};
