
import React from 'react';
import { WishlistItem } from '../../types';
import { NotificationIcon } from '../Icons';

interface StockNotificationModalProps {
  item: WishlistItem;
  onClose: () => void;
  onSave: (listingId: string, isEnabled: boolean) => void;
}

export const StockNotificationModal: React.FC<StockNotificationModalProps> = ({ item, onClose, onSave }) => {
  const isEnabled = item.stockNotification?.isEnabled || false;

  const handleToggle = () => {
    onSave(item.listing.id, !isEnabled);
    onClose();
  };

  const isOutOfStock = item.listing.stockStatus === 'Out of Stock';

  return (
    <div className="fixed inset-0 bg-black/50 z-30 flex items-center justify-center p-4 animate-fade-in" style={{ animationDuration: '200ms' }}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-sm p-6 text-center">
        <NotificationIcon className="w-10 h-10 mx-auto text-accenture-text mb-3" />
        <h2 className="text-xl font-bold text-slate-800">Stock Notification</h2>
        
        {isOutOfStock ? (
            <p className="text-sm text-slate-600 my-4">
                This item is currently out of stock. We can notify you when it's available again.
            </p>
        ) : (
            <p className="text-sm text-slate-600 my-4">
                This item is currently in stock. You can still set a notification in case it sells out.
            </p>
        )}
        

        <div className="mt-6 flex flex-col gap-2">
          <button onClick={handleToggle} className="w-full px-4 py-2 font-semibold text-slate-800 bg-accenture-green rounded-md hover:bg-accenture-green-dark transition-colors">
            {isEnabled ? 'Disable Notifications' : 'Enable Notifications'}
          </button>
          <button onClick={onClose} className="w-full px-4 py-2 font-semibold text-slate-700 rounded-md hover:bg-slate-100 transition-colors">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
