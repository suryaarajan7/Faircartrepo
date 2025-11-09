import React, { useState, useEffect } from 'react';
import { SaleEvent } from '../types';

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
    
    if (timeLeft.days === 0 && timeLeft.hours === 0 && timeLeft.minutes === 0 && timeLeft.seconds === 0) {
        return null;
    }

    return (
        <div className="flex items-center justify-center gap-2 text-center">
            {timeLeft.days > 0 && <div className="text-xs"><span className="font-bold text-lg">{timeLeft.days}</span>d</div>}
            <div className="text-xs"><span className="font-bold text-lg">{timeLeft.hours.toString().padStart(2, '0')}</span>h</div>
            <div className="text-xs"><span className="font-bold text-lg">{timeLeft.minutes.toString().padStart(2, '0')}</span>m</div>
            <div className="text-xs"><span className="font-bold text-lg">{timeLeft.seconds.toString().padStart(2, '0')}</span>s</div>
        </div>
    );
};

export const EventBannerCard: React.FC<{ event: SaleEvent }> = ({ event }) => {
    const statusBadgeStyle = {
        live: 'bg-red-500',
        upcoming: 'bg-blue-500',
        ended: 'bg-slate-500',
    };

    const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    return (
        <a href={event.eventUrl} target="_blank" rel="noopener noreferrer" className="event-banner-card">
            <img src={event.bannerUrl} alt={event.eventName} className="banner-image" />
            <div className="banner-overlay">
                 {/* Top section with logo and name */}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                    <img src={event.logoUrl} alt={`${event.seller} logo`} className="w-8 h-8 object-contain bg-white rounded-full p-1" />
                    <div>
                        <h3 className="text-white text-sm font-bold leading-tight">{event.eventName}</h3>
                        <p className="text-white text-xs opacity-80 leading-tight">{formatDate(event.startDate)} - {formatDate(event.endDate)}</p>
                    </div>
                </div>
                
                {/* Bottom section with tagline and countdown */}
                <div className="w-full">
                     <p className="tagline">{event.tagline}</p>
                     {event.status === 'upcoming' && (
                        <div className="countdown-container">
                            <p className="starts-in">Starts In:</p>
                            <Countdown startDate={event.startDate} />
                        </div>
                    )}
                </div>
            </div>
             <div className={`status-badge ${statusBadgeStyle[event.status]}`}>
                {event.status === 'live' ? 'LIVE NOW' : event.status.toUpperCase()}
            </div>
        </a>
    );
};