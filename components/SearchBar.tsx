import React, { useState, FormEvent, useRef, useEffect } from 'react';
import { SearchIcon, XCircleIcon, ClockIcon } from './Icons';
import { getSearchSuggestions, getSearchPrompts } from '../services/productService';
import { useDebounce } from '../hooks/useDebounce';
import { useRecentSearches } from '../hooks/useRecentSearches';

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
  animated?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch, isLoading, animated, onFocus, onBlur }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [aiPrompts, setAiPrompts] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef<HTMLFormElement>(null);
  
  const debouncedQuery = useDebounce(query, 300);
  const { recentSearches, clearSearches } = useRecentSearches();

  useEffect(() => {
    if (debouncedQuery.length > 2 && !debouncedQuery.includes('?')) {
      getSearchPrompts(debouncedQuery).then(setAiPrompts);
      getSearchSuggestions(debouncedQuery).then(setSuggestions);
    } else {
      setAiPrompts([]);
      setSuggestions([]);
    }
  }, [debouncedQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
    setShowSuggestions(false);
    onSearch(suggestion);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setShowSuggestions(false);
      onSearch(query);
    }
  };

  const handleClear = () => {
    setQuery('');
    setShowSuggestions(false);
  }
  
  const isQuestion = query.includes('?');
  const showRecent = showSuggestions && query.length === 0 && recentSearches.length > 0;

  const animatedInputClass = "w-full pl-11 pr-10 py-3 text-base bg-[#222] text-[#e0e0e0] rounded-full focus:outline-none border-none placeholder:text-gray-500";
  const defaultInputClass = "w-full pl-11 pr-10 py-2.5 text-sm text-slate-800 bg-white rounded-full focus:outline-none focus:ring-2 focus:ring-accenture-green focus:border-accenture-green transition-all border-2 border-slate-300 shadow-sm";

  const searchInputContent = (
      <div className="relative flex items-center">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none z-10">
            <SearchIcon className="w-5 h-5 text-slate-400" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => { setShowSuggestions(true); onFocus?.(); }}
          onBlur={() => { onBlur?.(); }}
          placeholder="Ask Sati: show me black dress with red borders"
          className={animated ? animatedInputClass : defaultInputClass}
          disabled={isLoading}
          autoComplete="off"
        />
        {query && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 z-10">
                <button type="button" onClick={handleClear} className="text-slate-400 hover:text-slate-600" aria-label="Clear search">
                    <XCircleIcon className="w-5 h-5" />
                </button>
            </div>
        )}
      </div>
  );

  return (
    <form onSubmit={handleSubmit} ref={searchContainerRef} className="w-full relative" role="search">
      {searchInputContent}
      {showSuggestions && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden animate-fade-in" style={{animationDuration: '150ms'}}>
          {isQuestion ? (
            <div className="p-4 text-center text-sm text-slate-600">
                <p>For conversational answers, please use the <strong className="text-accenture-text">Sati mic button</strong> at the bottom of the screen.</p>
            </div>
          ) : showRecent ? (
            <div>
              <h3 className="px-4 pt-3 pb-1 text-xs font-semibold text-slate-500 uppercase flex justify-between items-center">
                <span>Recent Searches</span>
                <button onClick={clearSearches} className="text-red-500 hover:underline">Clear</button>
              </h3>
              <ul>
                {recentSearches.map((term) => (
                  <li key={term}>
                    <button onClick={() => handleSuggestionClick(term)} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-100 flex items-center gap-2"><ClockIcon className="w-4 h-4 text-slate-400"/> {term}</button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (suggestions.length > 0 || aiPrompts.length > 0) && (
            <div>
              {aiPrompts.length > 0 && (
                <>
                  <h3 className="px-4 pt-3 pb-1 text-xs font-semibold text-slate-500 uppercase">✨ Sati's Ideas</h3>
                  <ul>
                    {aiPrompts.map((prompt) => (
                      <li key={prompt}><button onClick={() => handleSuggestionClick(prompt)} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-100">{prompt}</button></li>
                    ))}
                  </ul>
                </>
              )}
              {suggestions.length > 0 && (
                <>
                  <h3 className="px-4 pt-3 pb-1 text-xs font-semibold text-slate-500 uppercase">Suggestions</h3>
                  <ul>
                    {suggestions.map((s) => (
                      <li key={s}><button onClick={() => handleSuggestionClick(s)} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-100">{s}</button></li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </form>
  );
};