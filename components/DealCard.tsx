import React from 'react';

interface DealCardProps {
  title: string;
  icon: string;
  onClick: () => void;
  isActive: boolean;
}

export const DealCard: React.FC<DealCardProps> = ({ title, icon, onClick, isActive }) => {
  return (
    <div 
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      className={`bg-slate-50 border-2 rounded-lg p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${
        isActive ? 'border-accenture-green shadow-lg' : 'border-slate-200 hover:border-accenture-green/50'
      }`}
    >
      <span className="text-4xl mb-2">{icon}</span>
      <p className="font-bold text-slate-700 mb-3 h-10 flex items-center text-sm sm:text-base">{title}</p>
      <div className={`text-sm font-semibold px-4 py-2 rounded-full transition-colors ${isActive ? 'bg-accenture-green-dark text-white' : 'bg-accenture-green text-accenture-text'}`}>
        Shop Now
      </div>
    </div>
  );
};