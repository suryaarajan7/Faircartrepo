import React, { createContext, useState, useEffect, useContext, ReactNode, useCallback } from 'react';
import { Product } from '../types';
import { useToast } from './ToastContext';

const MAX_COMPARE_ITEMS = 10;

interface CompareContextType {
  compareList: Product[];
  addToCompare: (product: Product) => void;
  removeFromCompare: (productId: string) => void;
  isInCompare: (productId: string) => boolean;
  clearCompareList: () => void;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

export const CompareProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [compareList, setCompareList] = useState<Product[]>([]);
  const { showToast } = useToast();

  useEffect(() => {
    try {
      const storedCompareList = localStorage.getItem('compareList');
      if (storedCompareList) {
        const parsed = JSON.parse(storedCompareList);
        if (Array.isArray(parsed)) {
          // Sanitize data to ensure all items are valid products with an ID.
          const validList = parsed.filter((item: any) =>
            item && typeof item.id !== 'undefined'
          );
          setCompareList(validList);
        } else {
            console.error("Corrupted compare list data is not an array:", parsed);
            setCompareList([]);
        }
      }
    } catch (error) {
      console.error("Failed to parse compare list from localStorage", error);
      setCompareList([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('compareList', JSON.stringify(compareList));
  }, [compareList]);

  const addToCompare = useCallback((product: Product) => {
    setCompareList((prev) => {
      if (prev.find(p => p.id === product.id)) {
        showToast('Product is already in the compare list.');
        return prev;
      }
      if (prev.length >= MAX_COMPARE_ITEMS) {
        showToast(`You can only compare up to ${MAX_COMPARE_ITEMS} products.`);
        return prev;
      }
      showToast(`Added "${product.name}" to compare list.`);
      return [...prev, product];
    });
  }, [showToast]);

  const removeFromCompare = useCallback((productId: string) => {
    setCompareList((prev) => {
        const product = prev.find(p => p.id === productId);
        if (product) {
            showToast(`Removed "${product.name}" from compare list.`);
        }
        return prev.filter(p => p.id !== productId);
    });
  }, [showToast]);

  const isInCompare = useCallback((productId: string) => {
    return compareList.some(p => p.id === productId);
  }, [compareList]);

  const clearCompareList = useCallback(() => {
    setCompareList([]);
  }, []);

  return (
    <CompareContext.Provider value={{
      compareList,
      addToCompare,
      removeFromCompare,
      isInCompare,
      clearCompareList
    }}>
      {children}
    </CompareContext.Provider>
  );
};

export const useCompare = (): CompareContextType => {
  const context = useContext(CompareContext);
  if (context === undefined) {
    throw new Error('useCompare must be used within a CompareProvider');
  }
  return context;
};