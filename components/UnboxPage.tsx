import React, { useState, useEffect, useMemo } from 'react';
import { SaleEvent, Product } from '../types';
import { getSaleEventsAndOffers } from '../services/eventService';
import { OfferCard } from './OfferCard';
import { EventCard } from './EventCard';
import { EventDetailModal } from './modals/EventDetailModal';

interface UnboxPageProps {
    onProductSelect: (product: Product) => void;
}

const LoadingSkeleton: React.FC = () => (
    <div className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
      <div className="w-full h-32 bg-slate-300"></div>
      <div className="p-4 space-y-3">
        <div className="h-4 bg-slate-300 rounded w-1/4"></div>
        <div className="h-6 bg-slate-300 rounded w-3/4"></div>
        <div className="h-4 bg-slate-300 rounded w-1/2"></div>
      </div>
    </div>
);

export const UnboxPage: React.FC<UnboxPageProps> = ({ onProductSelect }) => {
    const [allEvents, setAllEvents] = useState<SaleEvent[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedSeller, setSelectedSeller] = useState('All');
    const [selectedEvent, setSelectedEvent] = useState<SaleEvent | null>(null);

    useEffect(() => {
        getSaleEventsAndOffers()
            .then(setAllEvents)
            .finally(() => setIsLoading(false));
    }, []);

    const { bankOffers, saleEvents, sellers } = useMemo(() => {
        const offers = allEvents.filter(e => e.offerType === 'bank');
        const events = allEvents.filter(e => e.offerType === 'event');
        const sellerNames = ['All', ...new Set(events.map(e => e.seller))];
        return { bankOffers: offers, saleEvents: events, sellers: sellerNames };
    }, [allEvents]);

    const filteredSaleEvents = useMemo(() => {
        if (selectedSeller === 'All') return saleEvents;
        return saleEvents.filter(event => event.seller === selectedSeller);
    }, [saleEvents, selectedSeller]);

    return (
        <div className="w-full max-w-7xl mx-auto animate-fade-in">
            {selectedEvent && (
                <EventDetailModal 
                    event={selectedEvent} 
                    onClose={() => setSelectedEvent(null)}
                    onProductSelect={onProductSelect}
                />
            )}
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-slate-800">Unbox | Festival & Big Sale Events</h1>
                <p className="text-slate-500 mt-1">All current and upcoming mega sales and offers in one place!</p>
            </div>

            {/* Bank Offers Section */}
            {bankOffers.length > 0 && (
                <div className="mb-12">
                    <h2 className="text-2xl font-bold text-slate-700 mb-4">Featured Bank & Corporate Offers</h2>
                    <div className="flex gap-6 overflow-x-auto pb-4 offer-scroll-container">
                        {isLoading 
                            ? Array.from({ length: 2 }).map((_, i) => <div key={i} className="w-80 h-40 bg-slate-200 rounded-lg flex-shrink-0 animate-pulse"></div>)
                            : bankOffers.map(offer => <OfferCard key={offer.id} offer={offer} />)
                        }
                    </div>
                </div>
            )}

            {/* Mega Sale Events Section */}
            <div>
                <h2 className="text-2xl font-bold text-slate-700 mb-4">Mega Sale Events</h2>
                <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 category-filter-scroll">
                    {sellers.map(seller => (
                        <button
                            key={seller}
                            onClick={() => setSelectedSeller(seller)}
                            className={`px-4 py-2 text-sm font-semibold rounded-full whitespace-nowrap transition-colors ${
                                selectedSeller === seller 
                                ? 'bg-accenture-green text-accenture-text' 
                                : 'bg-white text-slate-600 hover:bg-slate-200 shadow-sm border border-slate-200'
                            }`}
                        >
                            {seller}
                        </button>
                    ))}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {isLoading 
                        ? Array.from({ length: 6 }).map((_, i) => <LoadingSkeleton key={i} />)
                        : filteredSaleEvents.map(event => <EventCard key={event.id} event={event} onSelect={() => setSelectedEvent(event)} />)
                    }
                </div>
                 {filteredSaleEvents.length === 0 && !isLoading && (
                    <div className="text-center text-slate-500 py-12 border-2 border-dashed rounded-lg">
                        <p>No sale events found for {selectedSeller}.</p>
                    </div>
                )}
            </div>
        </div>
    );
};