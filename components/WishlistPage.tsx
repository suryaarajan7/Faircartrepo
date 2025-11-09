import React, { useMemo, useState, useEffect, useRef } from 'react';
import { useWishlist } from '../context/WishlistContext';
import { useAuth, useLanguage } from '../context/AuthContext';
import { formatCurrency } from '../utils/formatting';
import { Product, Listing, WishlistItem } from '../types';
import { HeartIcon, ChevronDownIcon, TrashIcon, BellIcon, NotificationIcon, PlusIcon, MinusIcon } from './Icons';
import { StockNotificationModal } from './modals/StockNotificationModal';
import { ProductImage } from './ProductImage';

interface WishlistPageProps {
  onViewItem: (product: Product) => void;
}

const PriceAlertPopover: React.FC<{
  item: WishlistItem;
  currency: string;
  onClose: () => void;
}> = ({ item, currency, onClose }) => {
  const { setPriceAlert } = useWishlist();
  const [threshold, setThreshold] = useState(item.priceAlert?.threshold?.toString() || '');

  const handleSave = () => {
    const numericThreshold = parseFloat(threshold);
    // Alert is only valid if it's a positive number below the current price
    if (!isNaN(numericThreshold) && numericThreshold > 0 && numericThreshold < item.listing.price) {
      setPriceAlert(item.listing.id, numericThreshold);
    } else {
      setPriceAlert(item.listing.id, null);
    }
    onClose();
  };

  const handleDisable = () => {
    setPriceAlert(item.listing.id, null);
    onClose();
  };
  
  return (
    <div className="absolute z-10 top-full sm:top-0 sm:left-full sm:ml-2 mt-2 w-64 bg-white rounded-lg shadow-2xl border border-slate-200 p-4 animate-fade-in" style={{animationDuration: '150ms'}}>
      <p className="text-sm font-semibold text-slate-700">Price Alert</p>
      <p className="text-xs text-slate-500 mb-2">Notify me when price is below:</p>
      <div className="relative">
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-sm">{currency === 'INR' ? '₹' : '$'}</span>
          <input
            type="number"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            placeholder={`e.g., ${Math.floor(item.listing.price * 0.9)}`}
            className="w-full pl-6 pr-2 py-1.5 text-sm border-slate-300 border-2 rounded-md focus:outline-none focus:ring-1 focus:ring-accenture-green"
            autoFocus
          />
      </div>
      <div className="flex items-center gap-2 mt-3">
        <button onClick={handleSave} className="flex-1 px-3 py-1.5 text-xs font-semibold text-white bg-accenture-green rounded-md hover:bg-accenture-green-dark">
          Set Alert
        </button>
        {item.priceAlert?.isEnabled && (
            <button onClick={handleDisable} className="px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-100 rounded-md hover:bg-red-200">
                Disable
            </button>
        )}
      </div>
       <p className="text-center text-[10px] text-slate-400 mt-2">Alert is set for a price drop below the current value.</p>
    </div>
  );
};

const WishlistItemCard: React.FC<{
    item: WishlistItem;
    currency: string;
    onViewItem: (product: Product) => void;
}> = ({ item, currency, onViewItem }) => {
    const { removeFromWishlist, updateQuantity, setStockNotification } = useWishlist();
    const [isPriceAlertPopoverOpen, setIsPriceAlertPopoverOpen] = useState(false);
    const [isStockModalOpen, setIsStockModalOpen] = useState(false);
    const [localQuantity, setLocalQuantity] = useState(item.quantity.toString());
    const priceAlertRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (priceAlertRef.current && !priceAlertRef.current.contains(event.target as Node)) {
                setIsPriceAlertPopoverOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        if (parseInt(localQuantity, 10) !== item.quantity) {
             setLocalQuantity(item.quantity.toString());
        }
    }, [item.quantity, localQuantity]);

    const handleQuantityInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/[^0-9]/g, '');
        setLocalQuantity(value);
    };

    const handleQuantityBlur = () => {
        let newQuantity = parseInt(localQuantity, 10);
        if (isNaN(newQuantity) || newQuantity < 1) {
            newQuantity = 1;
        }
        setLocalQuantity(newQuantity.toString());
        if (newQuantity !== item.quantity) {
            updateQuantity(item.listing.id, newQuantity);
        }
    };
    
    const handleQuantityKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleQuantityBlur();
            (e.target as HTMLInputElement).blur();
        }
    };

    const discount = item.listing.listPrice && item.listing.listPrice > item.listing.price 
        ? Math.round(((item.listing.listPrice - item.listing.price) / item.listing.listPrice) * 100)
        : 0;

    const reconstructedProduct: Product = { 
        ...item.product, 
        listings: [item.listing], 
        reviews: [], 
        siteDetails: [],
        discount: {
            percentage: discount,
            savings: (item.listing.listPrice && item.listing.listPrice > item.listing.price) ? item.listing.listPrice - item.listing.price : 0
        }
    };

    return (
        <>
            <div className="flex flex-col sm:flex-row gap-4 p-4">
                <div className="w-full sm:w-24 flex-shrink-0">
                  <div onClick={() => onViewItem(reconstructedProduct)} className="cursor-pointer">
                    <ProductImage src={item.product.images && item.product.images.length > 0 ? item.product.images[0] : ''} alt={item.product.name} className="w-full sm:w-24 h-24 rounded-md" />
                  </div>
                </div>
                <div className="flex-grow">
                    <p className="font-semibold text-slate-800 cursor-pointer" onClick={() => onViewItem(reconstructedProduct)}>{item.product.name}</p>
                    <p className="text-sm text-slate-500">Sold by: {item.listing.seller}</p>
                    {item.priceAlert?.isEnabled && item.priceAlert.threshold && (
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-blue-600 bg-blue-50 border border-blue-200 rounded-full px-2 py-0.5 w-fit">
                            <BellIcon className="w-3 h-3" />
                            <span>Alert set for &lt; {formatCurrency(item.priceAlert.threshold, currency)}</span>
                        </div>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                         <div className="flex items-center border border-slate-300 rounded-md h-9">
                            <button onClick={() => updateQuantity(item.listing.id, item.quantity - 1)} className="px-2 h-full text-slate-600 hover:bg-slate-100 rounded-l-md disabled:text-slate-300 disabled:cursor-not-allowed" disabled={item.quantity <= 1} aria-label="Decrease quantity"><MinusIcon className="w-4 h-4" /></button>
                             <input
                                type="text"
                                inputMode="numeric"
                                value={localQuantity}
                                onChange={handleQuantityInputChange}
                                onBlur={handleQuantityBlur}
                                onKeyDown={handleQuantityKeyDown}
                                className="w-12 h-full text-center text-sm font-semibold border-x border-slate-300 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-accenture-green"
                                aria-label={`Quantity for ${item.product.name}`}
                            />
                            <button onClick={() => updateQuantity(item.listing.id, item.quantity + 1)} className="px-2 h-full text-slate-600 hover:bg-slate-100 rounded-r-md" aria-label="Increase quantity"><PlusIcon className="w-4 h-4" /></button>
                        </div>
                    </div>
                </div>
                <div className="text-left sm:text-right flex-shrink-0">
                    <p className="text-lg font-bold text-accenture-text">{formatCurrency(item.listing.price * item.quantity, currency)}</p>
                    {discount > 0 && (
                        <p className="text-sm text-slate-500">
                            <span className="line-through">{formatCurrency(item.listing.listPrice! * item.quantity, currency)}</span>
                            <span className="ml-2 font-semibold text-red-600">{discount}% off</span>
                        </p>
                    )}
                </div>
                <div className="flex flex-row sm:flex-col items-center justify-start gap-2 mt-2 sm:mt-0">
                    <div className="relative" ref={priceAlertRef}>
                        <button onClick={() => setIsPriceAlertPopoverOpen(prev => !prev)} className={`p-2 rounded-md transition-colors ${item.priceAlert?.isEnabled ? 'bg-blue-100 text-blue-600' : 'hover:bg-slate-100 text-slate-500'}`} aria-label="Set price alert"><BellIcon className="w-5 h-5" /></button>
                        {isPriceAlertPopoverOpen && <PriceAlertPopover item={item} currency={currency} onClose={() => setIsPriceAlertPopoverOpen(false)} />}
                    </div>
                    <button onClick={() => setIsStockModalOpen(true)} className={`p-2 rounded-md transition-colors ${item.stockNotification?.isEnabled ? 'bg-green-100 text-green-600' : 'hover:bg-slate-100 text-slate-500'}`} aria-label="Set stock notification"><NotificationIcon className="w-5 h-5" /></button>
                    <button onClick={() => removeFromWishlist(item.listing.id)} className="p-2 text-slate-500 hover:bg-red-100 hover:text-red-600 rounded-md" aria-label="Remove from wishlist"><TrashIcon className="w-5 h-5" /></button>
                </div>
            </div>
            {isStockModalOpen && <StockNotificationModal item={item} onClose={() => setIsStockModalOpen(false)} onSave={setStockNotification} />}
        </>
    )
}

export const WishlistPage: React.FC<WishlistPageProps> = ({ onViewItem }) => {
  const { wishlist } = useWishlist();
  const { user } = useAuth();
  const { t } = useLanguage();
  const currency = user?.currency || 'USD';
  const [openSites, setOpenSites] = useState<Record<string, boolean>>({});

  const groupedWishlist = useMemo(() => {
    const validWishlist = Array.isArray(wishlist) ? wishlist : [];
    return validWishlist.reduce((acc, item) => {
      const site = item.listing.sellerSite;
      if (!acc[site]) {
        acc[site] = [];
      }
      acc[site].push(item);
      return acc;
    }, {} as Record<string, WishlistItem[]>);
  }, [wishlist]);

  const siteKeys = useMemo(() => Object.keys(groupedWishlist).join(','), [groupedWishlist]);

  useEffect(() => {
      const newOpenSites = { ...openSites };
      let hasChanged = false;
      Object.keys(groupedWishlist).forEach(site => {
          if (typeof newOpenSites[site] === 'undefined') {
              newOpenSites[site] = true;
              hasChanged = true;
          }
      });
      if (hasChanged) {
          setOpenSites(newOpenSites);
      }
  }, [siteKeys]);

  const toggleSite = (site: string) => {
      setOpenSites(prev => ({...prev, [site]: !prev[site]}));
  }

  const grandTotal = useMemo(() => {
    const validWishlist = Array.isArray(wishlist) ? wishlist : [];
    return validWishlist.reduce((total, item) => total + (item.listing.price * item.quantity), 0);
  }, [wishlist]);

  if (!Array.isArray(wishlist) || wishlist.length === 0) {
    return (
      <div className="text-center text-slate-500 mt-16 w-full animate-fade-in">
        <HeartIcon className="w-16 h-16 mx-auto text-slate-400" />
        <h2 className="mt-4 text-2xl font-bold text-slate-700">{t('wishlist.empty_title')}</h2>
        <p className="mt-2">{t('wishlist.empty_subtitle')}</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto animate-fade-in">
        <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-800">{t('wishlist.my_wishlist')}</h1>
        </div>
        <div className="space-y-4">
            {Object.entries(groupedWishlist).map(([site, items]) => {
                const wishlistedItems = items as WishlistItem[];
                const siteTotal = wishlistedItems.reduce((total, item) => total + (item.listing.price * item.quantity), 0);
                const isOpen = openSites[site] ?? false;
                return (
                    <div key={site} className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden">
                        <button onClick={() => toggleSite(site)} className="w-full flex justify-between items-center p-4 bg-slate-50 hover:bg-slate-100">
                            <h2 className="text-xl font-bold text-slate-700">{site} ({wishlistedItems.length} {t('wishlist.items')})</h2>
                            <div className="flex items-center gap-4">
                                <span className="text-lg font-semibold text-accenture-text">{formatCurrency(siteTotal, currency)}</span>
                                <ChevronDownIcon className={`w-6 h-6 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                            </div>
                        </button>
                        <div className={`transition-all duration-300 ${isOpen ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                            <div className="divide-y divide-slate-200">
                                {wishlistedItems.map(item => <WishlistItemCard key={item.listing.id} item={item} currency={currency} onViewItem={onViewItem} />)}
                            </div>
                        </div>
                    </div>
                )
            })}
        </div>

        <div className="mt-8 p-6 bg-white rounded-lg shadow-lg border border-slate-200 flex flex-col sm:flex-row justify-between items-center">
            <div>
                <p className="text-slate-600">{t('wishlist.total_value')}</p>
                <p className="text-3xl font-bold text-slate-800">{formatCurrency(grandTotal, currency)}</p>
            </div>
            <button className="mt-4 sm:mt-0 w-full sm:w-auto px-8 py-3 font-semibold text-slate-800 bg-accenture-green rounded-md hover:bg-accenture-green-dark">
                {t('wishlist.checkout')}
            </button>
        </div>
        <p className="text-center text-xs text-slate-400 mt-4">Note: 'Proceed to Checkout' will provide instructions to visit each retailer's website to complete your purchases.</p>
    </div>
  );
};