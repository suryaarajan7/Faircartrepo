

import React, { createContext, useState, useEffect, useContext, ReactNode, useCallback } from 'react';
import { WishlistItem } from '../types';
import { trackWishlistAddition } from '../services/analyticsService';
import { useAuth } from './AuthContext';

interface WishlistContextType {
  wishlist: WishlistItem[];
  addToWishlist: (item: Omit<WishlistItem, 'quantity' | 'priceAlert' | 'stockNotification'>) => void;
  removeFromWishlist: (listingId: string) => void;
  isInWishlist: (listingId: string) => boolean;
  setPriceAlert: (listingId: string, threshold: number | null) => void;
  setStockNotification: (listingId: string, isEnabled: boolean) => void;
  updateQuantity: (listingId: string, quantity: number) => void;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    try {
      const storedWishlist = localStorage.getItem('wishlist');
      if (storedWishlist) {
        const parsed = JSON.parse(storedWishlist);
        if (Array.isArray(parsed)) {
          // Sanitize the data to ensure all items are valid and have the required properties with IDs.
          const validWishlist = parsed.filter((item: any) => 
            item && 
            item.product && 
            typeof item.product.id !== 'undefined' && 
            item.listing && 
            typeof item.listing.id !== 'undefined'
          );
          setWishlist(validWishlist);
        } else {
          console.error("Corrupted wishlist data is not an array:", parsed);
          setWishlist([]);
        }
      }
    } catch (error) {
      console.error("Failed to parse wishlist from localStorage", error);
      setWishlist([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const addToWishlist = useCallback((item: Omit<WishlistItem, 'quantity' | 'priceAlert' | 'stockNotification'>) => {
    setWishlist((prev) => {
      // Defensive check to prevent crash on corrupted new or existing items
      if (!item?.listing?.id) {
          console.error("Attempted to add an invalid item to wishlist:", item);
          return prev;
      }
      if (prev.find(i => i?.listing?.id === item.listing.id)) {
        return prev;
      }
      const newItem: WishlistItem = {
        ...item,
        quantity: 1,
        priceAlert: { isEnabled: false, threshold: null },
        stockNotification: { isEnabled: false },
      };
      if (user) {
        trackWishlistAddition({
          productId: newItem.product.id,
          sellerId: newItem.listing.seller,
          site: newItem.listing.sellerSite,
          userId: user.id,
          timestamp: new Date(),
        });
      }
      return [...prev, newItem];
    });
  }, [user]);

  const removeFromWishlist = useCallback((listingId: string) => {
    setWishlist((prev) => prev.filter(item => item.listing.id !== listingId));
  }, []);

  const isInWishlist = useCallback((listingId: string) => {
    return wishlist.some(item => item?.listing?.id === listingId);
  }, [wishlist]);

  const setPriceAlert = useCallback((listingId: string, threshold: number | null) => {
    setWishlist(prev => prev.map(item =>
      item.listing.id === listingId
        ? { ...item, priceAlert: { isEnabled: threshold !== null, threshold } }
        : item
    ));
  }, []);

  const setStockNotification = useCallback((listingId: string, isEnabled: boolean) => {
    setWishlist(prev => prev.map(item =>
      item.listing.id === listingId
        ? { ...item, stockNotification: { isEnabled } }
        : item
    ));
  }, []);

  const updateQuantity = useCallback((listingId: string, quantity: number) => {
    setWishlist(prev => prev.map(item =>
        item.listing.id === listingId
            ? { ...item, quantity: Math.max(1, quantity) }
            : item
    ));
  }, []);

  return (
    <WishlistContext.Provider value={{
      wishlist,
      addToWishlist,
      removeFromWishlist,
      isInWishlist,
      setPriceAlert,
      setStockNotification,
      updateQuantity
    }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = (): WishlistContextType => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
