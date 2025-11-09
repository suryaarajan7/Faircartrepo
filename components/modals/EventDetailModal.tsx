import React from 'react';
import { SaleEvent, Product } from '../../types';
import { CloseIcon, ExternalLinkIcon } from '../Icons';

interface EventDetailModalProps {
    event: SaleEvent;
    onClose: () => void;
    onProductSelect: (product: Product) => void;
}

const FeaturedProductCard: React.FC<{ product: SaleEvent['featuredProducts'][0] }> = ({ product }) => (
    <div className="flex-shrink-0 w-36 bg-white p-2 rounded-md border border-slate-200 text-center">
        <img src={product.image} alt={product.name} className="w-full h-24 object-contain mb-2"/>
        <p className="text-xs font-semibold h-8 line-clamp-2">{product.name}</p>
        <p className="text-sm font-bold text-accenture-text">₹{product.price.toLocaleString()}</p>
        <a href={product.sellerLink} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline mt-1">
            Go to Seller
        </a>
    </div>
);

export const EventDetailModal: React.FC<EventDetailModalProps> = ({ event, onClose, onProductSelect }) => {
    return (
        <div className="event-modal-overlay" onClick={onClose}>
            <div className="event-modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="relative">
                    <img src={event.bannerUrl} alt={event.eventName} className="w-full h-48 object-cover"/>
                    <button onClick={onClose} className="absolute top-3 right-3 bg-black/50 p-2 rounded-full text-white hover:bg-black/80">
                        <CloseIcon className="w-5 h-5" />
                    </button>
                </div>
                
                <div className="p-6 flex-grow overflow-y-auto">
                    <div className="flex items-center gap-4 mb-4">
                        <img src={event.logoUrl} alt={`${event.seller} logo`} className="w-12 h-12 object-contain"/>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">{event.eventName}</h2>
                            <p className="text-slate-600">{event.tagline}</p>
                        </div>
                    </div>
                    
                    {event.highlights && event.highlights.length > 0 && (
                        <div className="mb-6">
                            <h3 className="font-semibold text-slate-700 mb-2">Key Highlights:</h3>
                            <ul className="list-disc list-inside space-y-1 text-sm text-slate-600">
                                {event.highlights.map((highlight, i) => <li key={i}>{highlight}</li>)}
                            </ul>
                        </div>
                    )}

                    {event.featuredProducts && event.featuredProducts.length > 0 && (
                        <div>
                             <h3 className="font-semibold text-slate-700 mb-2">Discover on FairCart:</h3>
                             <div className="flex gap-4 overflow-x-auto pb-3 -mx-6 px-6 discover-grid-container">
                                {event.featuredProducts.map((prod, i) => <FeaturedProductCard key={i} product={prod} />)}
                             </div>
                        </div>
                    )}
                </div>

                <div className="p-4 bg-white border-t border-slate-200 flex-shrink-0">
                    <a 
                        href={event.eventUrl} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-slate-800 bg-accenture-green rounded-md hover:bg-accenture-green-dark transition-colors"
                    >
                        Shop Now on {event.seller} <ExternalLinkIcon className="w-4 h-4" />
                    </a>
                </div>
            </div>
        </div>
    );
};