import React, { useState, FormEvent } from 'react';
import { SearchIcon } from './Icons';

interface FloatingSearchBoxProps {
  onSearch: (query: string) => void;
}

export const FloatingSearchBox: React.FC<FloatingSearchBoxProps> = ({ onSearch }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setQuery('');
    }
  };

  return (
    <div className="fixed bottom-24 inset-x-0 mx-auto w-[90%] max-w-lg z-40 animate-slide-up" style={{ animationDuration: '0.3s' }}>
      <form onSubmit={handleSubmit} className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
          <SearchIcon className="w-5 h-5 text-slate-400" />
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for anything..."
          className="w-full pl-12 pr-4 py-3 text-base text-slate-800 bg-white rounded-full shadow-lg border-2 border-slate-200 focus:outline-none focus:ring-2 focus:ring-accenture-green focus:border-accenture-green transition-all"
        />
      </form>
    </div>
  );
};
