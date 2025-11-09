import React from 'react';
import { Subcategory } from '../types';
import { PhoneIcon, LaptopIcon, TabletIcon, HeadphonesIcon, DesktopIcon, CpuChipIcon } from './Icons';

interface SubcategoryGridProps {
  subcategories: Subcategory[];
  activeSubcategoryId: string | null;
  onSubcategorySelect: (subcategory: Subcategory) => void;
}

const getIconForSubcategory = (name: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('phone')) return <PhoneIcon className="w-8 h-8 text-accenture-text" />;
    if (lowerName.includes('laptop')) return <LaptopIcon className="w-8 h-8 text-accenture-text" />;
    if (lowerName.includes('tablet')) return <TabletIcon className="w-8 h-8 text-accenture-text" />;
    if (lowerName.includes('headphone')) return <HeadphonesIcon className="w-8 h-8 text-accenture-text" />;
    if (lowerName.includes('system') || lowerName.includes('desktop')) return <DesktopIcon className="w-8 h-8 text-accenture-text" />;
    return <CpuChipIcon className="w-8 h-8 text-accenture-text" />; // Default icon
}

export const SubcategoryGrid: React.FC<SubcategoryGridProps> = ({ subcategories, activeSubcategoryId, onSubcategorySelect }) => {
  if (subcategories.length === 0) return null;

  return (
    <div className="my-8">
      <h3 className="text-2xl font-bold text-slate-800 mb-4">Shop by Type</h3>
      <div className="subcategory-grid">
        {subcategories.map(sub => (
          <button
            key={sub.id}
            onClick={() => onSubcategorySelect(sub)}
            className={`subcategory-grid-item ${activeSubcategoryId === sub.id ? 'active' : ''}`}
            aria-pressed={activeSubcategoryId === sub.id}
          >
            {getIconForSubcategory(sub.name)}
            <span className="text-slate-800 text-center">{sub.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
