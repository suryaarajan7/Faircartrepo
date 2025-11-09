import { useState, useCallback, useEffect } from 'react';

const STORAGE_KEY = 'faircart_recent_searches';
const MAX_SEARCHES = 5;

export const useRecentSearches = (): {
    recentSearches: string[];
    addSearch: (query: string) => void;
    clearSearches: () => void;
} => {
    const [recentSearches, setRecentSearches] = useState<string[]>([]);

    useEffect(() => {
        try {
            const storedSearches = localStorage.getItem(STORAGE_KEY);
            if (storedSearches) {
                const parsed = JSON.parse(storedSearches);
                if (Array.isArray(parsed)) {
                    setRecentSearches(parsed);
                }
            }
        } catch (error) {
            console.error("Failed to load recent searches from localStorage", error);
            setRecentSearches([]);
        }
    }, []);

    const saveSearches = (searches: string[]) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(searches));
            setRecentSearches(searches);
        } catch (error) {
            console.error("Failed to save recent searches to localStorage", error);
        }
    };

    const addSearch = useCallback((query: string) => {
        if (!query || query.trim().length === 0) return;
        
        const trimmedQuery = query.trim();
        
        setRecentSearches(prevSearches => {
            // Remove duplicates and add the new query to the front
            const updatedSearches = [
                trimmedQuery,
                ...prevSearches.filter(s => s.toLowerCase() !== trimmedQuery.toLowerCase())
            ].slice(0, MAX_SEARCHES);
            
            saveSearches(updatedSearches);
            return updatedSearches;
        });
    }, []);

    const clearSearches = useCallback(() => {
        saveSearches([]);
    }, []);

    return { recentSearches, addSearch, clearSearches };
};