import React, { useState, useEffect, useRef } from 'react';

// A lightweight, base64 encoded SVG to use as a placeholder.
const PLACEHOLDER_SRC = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxIDEiPjxyZWN0IHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiNmMmYzZjUiLz48L3N2Zz4=';
const GENERIC_FALLBACK_URL = 'https://via.placeholder.com/400x400.png?text=Image+Not+Found';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({ src, alt, className }) => {
    const [imageSrc, setImageSrc] = useState(PLACEHOLDER_SRC);
    const [imageClass, setImageClass] = useState('product-image loading');
    const containerRef = useRef<HTMLDivElement>(null);

    // This effect sets up the IntersectionObserver to lazy-load the image.
    useEffect(() => {
        let observer: IntersectionObserver;
        const container = containerRef.current;

        if (container) {
            observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach(entry => {
                        // When the image container is in view, set the real image source
                        if (entry.isIntersecting) {
                            setImageSrc(src);
                            observer.unobserve(container);
                        }
                    });
                },
                { rootMargin: "200px" } // Load images 200px before they enter the viewport
            );
            observer.observe(container);
        }

        return () => {
            if (observer && container) {
                observer.unobserve(container);
            }
        };
    }, [src]); // Rerun observer if the src prop changes

    const handleImageLoad = () => {
        setImageClass('product-image loaded');
    };

    const handleImageError = () => {
        // If the primary image fails, show a generic fallback.
        if (imageSrc !== GENERIC_FALLBACK_URL) {
            setImageSrc(GENERIC_FALLBACK_URL);
        }
        setImageClass('product-image loaded'); // Show the fallback without blur
    };

    return (
        <div ref={containerRef} className={`product-image-container ${className || ''}`}>
            <img
                src={imageSrc}
                alt={alt}
                onLoad={handleImageLoad}
                onError={handleImageError}
                className={imageClass}
                loading="lazy" // Native lazy loading as a fallback
            />
        </div>
    );
};