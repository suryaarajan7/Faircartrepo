

import React, { useState } from 'react';
import { WishlistItem } from '../../types';
import { formatCurrency } from '../../utils/formatting';
import { BellIcon, TrashIcon } from '../Icons';
import { useAuth } from '../../context/AuthContext';

interface PriceAlertModalProps {
  item: WishlistItem;
  onClose: () => void;
  onSave: (listingId: string, threshold: number | null) => void;
}

export const PriceAlertModal: React.FC<PriceAlertModalProps> = ({ item, onClose, onSave }) => {
  const [threshold, setThreshold] = useState<string>(item.priceAlert?.threshold?.toString() || '');
  const { user } = useAuth();
  const currency = user?.currency || 'INR';

  const handleSave = () => {
    const numericThreshold = parseFloat(threshold);
    if (!isNaN(numericThreshold) && numericThreshold > 0) {
      onSave(item.listing.id, numericThreshold);
    } else {
      onSave(item.listing.id, null); // Disable if input is invalid
    }
    onClose();
  };
  
  const handleRemoveAlert = () => {
      onSave(item.listing.id, null);
      onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-30 flex items-center justify-center p-4 animate-fade-in" style={{ animationDuration: '200ms' }}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <BellIcon className="w-6 h-6 text-accenture-text" />
          <h2 className="text-xl font-bold text-slate-800">Set Price Alert</h2>
        </div>
        <p className="text-sm text-slate-600 mb-2">
          We'll notify you when the price for <span className="font-semibold">{item.product.name}</span> drops below your target.
        </p>
        <p className="text-sm text-slate-500 mb-4">
          Current Price: {formatCurrency(item.listing.price, currency)}
        </p>
        
        <div>
          <label htmlFor="price-threshold" className="block text-sm font-medium text-slate-700">Notify me when price is below:</label>
          <input
            id="price-threshold"
            type="number"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            placeholder="e.g., 4999"
            className="mt-1 block w-full px-3 py-2 border-2 border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-accenture-green focus:border-accenture-green"
          />
        </div>

        <div className="mt-6 flex flex-col gap-2">
          <button onClick={handleSave} className="w-full px-4 py-2 font-semibold text-slate-800 bg-accenture-green rounded-md hover:bg-accenture-green-dark transition-colors">
            {threshold ? 'Save Alert' : 'Close'}
          </button>
           {item.priceAlert?.isEnabled && (
             <button onClick={handleRemoveAlert} className="w-full flex items-center justify-center gap-2 px-4 py-2 font-semibold text-red-600 bg-red-100 rounded-md hover:bg-red-200 transition-colors">
                <TrashIcon className="w-4 h-4"/> Remove Alert
            </button>
           )}
          <button onClick={onClose} className="w-full px-4 py-2 font-semibold text-slate-700 rounded-md hover:bg-slate-100 transition-colors">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};