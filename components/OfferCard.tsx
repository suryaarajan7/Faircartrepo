import React from 'react';
import { SaleEvent } from '../types';
import { ExternalLinkIcon } from './Icons';

interface OfferCardProps {
    offer: SaleEvent;
}

export const OfferCard: React.FC<OfferCardProps> = ({ offer }) => {
    
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    return (
        <div className="flex-shrink-0 w-80 bg-white rounded-lg shadow-lg overflow-hidden border border-slate-200 flex flex-col transition-transform hover:-translate-y-1">
            <div className="p-5 flex-grow flex flex-col">
                <div className="flex items-start gap-4">
                    <img src={offer.logoUrl} alt={`${offer.seller} logo`} className="w-12 h-12 object-contain" />
                    <div>
                        <h3 className="font-bold text-lg text-slate-800">{offer.eventName}</h3>
                        <p className="text-sm text-slate-600">{offer.tagline}</p>
                    </div>
                </div>
                <div className="mt-auto pt-4">
                    <div className="flex justify-between items-center text-xs text-slate-500">
                        <span>Valid: {formatDate(offer.startDate)} - {formatDate(offer.endDate)}</span>
                         <a 
                            href={offer.eventUrl} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="flex items-center gap-1 font-semibold text-accenture-text hover:underline"
                        >
                            T&C <ExternalLinkIcon className="w-3 h-3"/>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};