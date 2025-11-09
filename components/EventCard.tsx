import React, { useState, useEffect } from 'react';
import { SaleEvent } from '../types';

interface EventCardProps {
    event: SaleEvent;
    onSelect: () => void;
}

const Countdown: React.FC<{ startDate: string }> = ({ startDate }) => {
    const calculateTimeLeft = () => {
        const difference = +new Date(startDate) - +new Date();
        let timeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 };

        if (difference > 0) {
            timeLeft = {
                days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((difference / 1000 / 60) % 60),
                seconds: Math.floor((difference / 1000) % 60),
            };
        }
        return timeLeft;
    };

    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

    useEffect(() => {
        const timer = setTimeout(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);
        return () => clearTimeout(timer);
    });

    return (
        <div className="flex items-center justify-center gap-2 text-center">
            {timeLeft.days > 0 && <div className="text-xs"><span className="font-bold text-lg">{timeLeft.days}</span>d</div>}
            <div className="text-xs"><span className="font-bold text-lg">{timeLeft.hours.toString().padStart(2, '0')}</span>h</div>
            <div className="text-xs"><span className="font-bold text-lg">{timeLeft.minutes.toString().padStart(2, '0')}</span>m</div>
            <div className="text-xs"><span className="font-bold text-lg">{timeLeft.seconds.toString().padStart(2, '0')}</span>s</div>
        </div>
    );
};

export const EventCard: React.FC<EventCardProps> = ({ event, onSelect }) => {
    const statusBadge = {
        live: 'bg-red-500 animate-pulse',
        upcoming: 'bg-blue-500',
        ended: 'bg-slate-500',
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    return (
        <div 
            onClick={onSelect} 
            className={`bg-white rounded-lg shadow-lg overflow-hidden flex flex-col transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 cursor-pointer ${event.status === 'ended' ? 'opacity-60 grayscale' : ''}`}
            aria-label={`View details for ${event.eventName}`}
        >
            <div className="relative h-40 bg-slate-200">
                <img src={event.bannerUrl} alt={event.eventName} className="w-full h-full object-cover"/>
                <div className={`absolute top-2 right-2 text-white text-xs font-bold px-2 py-1 rounded-md ${statusBadge[event.status]}`}>
                    {event.status === 'live' ? 'LIVE NOW' : event.status.toUpperCase()}
                </div>
            </div>
            <div className="p-4 flex flex-col flex-grow">
                <div className="flex items-start gap-3 mb-2">
                    <img src={event.logoUrl} alt={`${event.seller} logo`} className="w-10 h-10 object-contain flex-shrink-0 mt-1"/>
                    <div>
                        <h3 className="text-lg font-bold text-slate-800">{event.eventName}</h3>
                        <p className="text-sm text-slate-500">{event.tagline}</p>
                    </div>
                </div>
                 <p className="text-xs text-slate-500 font-medium mb-3">
                    {formatDate(event.startDate)} - {formatDate(event.endDate)}
                </p>

                {event.status === 'upcoming' && (
                     <div className="mt-auto pt-2 border-t border-slate-200">
                        <p className="text-center text-xs text-slate-500 mb-1">Starts In:</p>
                        <Countdown startDate={event.startDate} />
                    </div>
                )}
            </div>
        </div>
    );
};
