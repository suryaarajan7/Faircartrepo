import React, { useState, useEffect, useRef } from 'react';
import { SaleEvent } from '../types';
import { getSaleEventsAndOffers } from '../services/eventService';
import { EventBannerCard } from './EventBannerCard';

export const UnboxCarousel: React.FC = () => {
    const [events, setEvents] = useState<SaleEvent[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const containerRef = useRef<HTMLDivElement>(null);
    const scrollIntervalRef = useRef<number | null>(null);
    const isInteractingRef = useRef(false);

    useEffect(() => {
        getSaleEventsAndOffers()
            .then(allEvents => {
                const relevantEvents = allEvents.filter(e => e.status === 'live' || e.status === 'upcoming');
                setEvents(relevantEvents);
            })
            .finally(() => setIsLoading(false));
    }, []);

    useEffect(() => {
        const container = containerRef.current;
        if (!container || events.length === 0) return;

        // Auto-scroll logic
        scrollIntervalRef.current = window.setInterval(() => {
            if (container && !isInteractingRef.current) {
                if (container.scrollLeft >= container.scrollWidth / 2) {
                    container.scrollLeft = 0; // Loop back
                } else {
                    container.scrollLeft += 1;
                }
            }
        }, 30);

        // Manual drag interaction
        let isDown = false;
        let startX: number;
        let scrollLeft: number;

        const handleMouseDown = (e: MouseEvent) => {
            isDown = true;
            isInteractingRef.current = true;
            container.classList.add('active');
            startX = e.pageX - container.offsetLeft;
            scrollLeft = container.scrollLeft;
        };
        const handleMouseLeave = () => {
            isDown = false;
            isInteractingRef.current = false;
            container.classList.remove('active');
        };
        const handleMouseUp = () => {
            isDown = false;
            isInteractingRef.current = false;
            container.classList.remove('active');
        };
        const handleMouseMove = (e: MouseEvent) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - container.offsetLeft;
            const walk = (x - startX) * 2;
            container.scrollLeft = scrollLeft - walk;
        };

        // Pause on hover
        const handleMouseEnter = () => isInteractingRef.current = true;
        
        container.addEventListener('mouseenter', handleMouseEnter);
        container.addEventListener('mouseleave', handleMouseLeave);
        container.addEventListener('mousedown', handleMouseDown);
        container.addEventListener('mouseup', handleMouseUp);
        container.addEventListener('mousemove', handleMouseMove);

        return () => {
            if (scrollIntervalRef.current) clearInterval(scrollIntervalRef.current);
            if (container) {
                container.removeEventListener('mouseenter', handleMouseEnter);
                container.removeEventListener('mouseleave', handleMouseLeave);
                container.removeEventListener('mousedown', handleMouseDown);
                container.removeEventListener('mouseup', handleMouseUp);
                container.removeEventListener('mousemove', handleMouseMove);
            }
        };
    }, [events]);

    if (isLoading) {
        return (
            <div className="my-8">
                <div className="h-8 bg-slate-200 rounded-md animate-pulse mb-4 w-1/3"></div>
                <div className="w-full h-[150px] bg-slate-200 rounded-lg animate-pulse"></div>
            </div>
        );
    }
    
    if (events.length === 0) {
        return null;
    }

    const duplicatedEvents = [...events, ...events];

    return (
        <div className="my-8">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Live & Upcoming Events</h2>
            <div 
                ref={containerRef}
                className="event-carousel-container"
            >
                <div 
                    className="event-carousel-track"
                >
                    {duplicatedEvents.map((event, index) => (
                        <EventBannerCard key={`${event.id}-${index}`} event={event} />
                    ))}
                </div>
            </div>
        </div>
    );
};