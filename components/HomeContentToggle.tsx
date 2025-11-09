import React from 'react';

interface HomeContentToggleProps {
  activeView: 'trending' | 'new_arrivals';
  onViewChange: (view: 'trending' | 'new_arrivals') => void;
}

export const HomeContentToggle: React.FC<HomeContentToggleProps> = ({ activeView, onViewChange }) => {
  const isTrendingActive = activeView === 'trending';

  return (
    <div className="relative flex items-center bg-slate-100 rounded-full p-1 w-fit mx-auto border border-slate-200 my-8">
      <div
        className={`absolute top-1 left-1 h-[calc(100%-8px)] w-1/2 bg-white rounded-full shadow-md transition-transform duration-300 ease-in-out`}
        style={{ transform: isTrendingActive ? 'translateX(calc(100% - 4px))' : 'translateX(0)' }}
      />
      <button
        onClick={() => onViewChange('new_arrivals')}
        className={`relative z-10 px-6 py-2 text-sm font-semibold rounded-full transition-colors duration-300 ${
          !isTrendingActive ? 'text-accenture-text' : 'text-slate-500 hover:text-slate-700'
        }`}
        aria-pressed={!isTrendingActive}
      >
        New Arrivals
      </button>
      <button
        onClick={() => onViewChange('trending')}
        className={`relative z-10 px-6 py-2 text-sm font-semibold rounded-full transition-colors duration-300 ${
          isTrendingActive ? 'text-accenture-text' : 'text-slate-500 hover:text-slate-700'
        }`}
        aria-pressed={isTrendingActive}
      >
        Trending
      </button>
    </div>
  );
};
