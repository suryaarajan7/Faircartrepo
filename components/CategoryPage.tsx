import React, { useState, useEffect, useMemo } from 'react';
import { ProductCategory, Product, MenuSubcategory, MenuCategory, FilterState, View } from '../types';
import { getMenuCategories } from '../services/menuData';
import { categoryPageUIData } from '../services/categoryData';
import { ArrowLeftIcon, SeventeenPointStarIcon } from './Icons';
import { useGender } from '../context/AuthContext';


interface CategoryPageProps {
    categoryId: ProductCategory;
    onProductSelect: (product: Product) => void;
    onBack: () => void;
    onSubcategoryNav: (subcategory: MenuSubcategory, category: MenuCategory) => void;
    onSearch: (query: string, filters: Partial<FilterState>) => void;
    setCurrentView: (view: View) => void;
}

const bannerDetails: Record<string, { imageUrl: string; title: string; subtitle: string }> = {
    apparel: {
        imageUrl: "https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=2071&auto=format&fit=crop",
        title: "Find Your Perfect Style",
        subtitle: "Explore the latest trends and timeless classics.",
    },
    toy: {
        imageUrl: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?q=80&w=2070&auto=format&fit=crop",
        title: "The World of Play Awaits",
        subtitle: "Fun and educational toys for all ages.",
    },
    electronics: {
        imageUrl: "https://images.pexels.com/photos/705164/computer-laptop-work-place-camera-705164.jpeg",
        title: "Upgrade Your Tech",
        subtitle: "Discover top-rated electronics and gadgets.",
    },
    footwear: {
        imageUrl: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=2074&auto=format&fit=crop",
        title: "Step Up Your Style",
        subtitle: "Find the perfect pair for any occasion, from casual to formal.",
    },
    jewellery: {
        imageUrl: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1953&auto=format&fit=crop",
        title: "Adorn Yourself",
        subtitle: "Discover timeless pieces and modern designs.",
    },
    beauty: {
        imageUrl: "https://cdn.pixabay.com/photo/2015/11/26/00/54/cosmetics-1063134_1280.jpg",
        title: "Embrace Your Natural Beauty",
        subtitle: "Discover skincare, makeup, and self-care essentials.",
    },
    kitchen: {
        imageUrl: "https://images.pexels.com/photos/3214161/pexels-photo-3214161.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
        title: "Elevate Your Culinary Space",
        subtitle: "Top-rated appliances and cookware for every home chef.",
    },
    sports: {
        imageUrl: "https://images.pexels.com/photos/47730/the-ball-stadion-football-the-pitch-47730.jpeg",
        title: "Gear Up for Glory",
        subtitle: "Find top-quality sports equipment and apparel.",
    },
    furniture: {
        imageUrl: "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
        title: "Comfort Meets Style",
        subtitle: "Find the perfect pieces to complete your home.",
    },
    default: {
        imageUrl: "https://images.unsplash.com/photo-1555529771-835f59fc5efe?q=80&w=1974&auto=format&fit=crop",
        title: "Discover Something New",
        subtitle: "Explore our wide range of products.",
    }
};

export const CategoryPage: React.FC<CategoryPageProps> = ({ categoryId, onProductSelect, onBack, onSubcategoryNav, onSearch, setCurrentView }) => {
    const [categoryDetails, setCategoryDetails] = useState<MenuCategory | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { gender } = useGender();

    const pageUIData = categoryPageUIData[categoryId] || categoryPageUIData.default;

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                setIsLoading(true);
                const allCategories = await getMenuCategories();
                const details = allCategories.find(c => c._id === categoryId);
                if (details) {
                    setCategoryDetails(details);
                } else {
                    setError('Failed to load category details.');
                }
            } catch (err) {
                setError('Failed to load category details.');
            } finally {
                setIsLoading(false);
            }
        };
        fetchDetails();
    }, [categoryId]);

    const displayedSubcategories = useMemo(() => {
        if (!categoryDetails) return [];
        if (gender === 'all') {
            const seen = new Set();
            return categoryDetails.subcategories.filter(sub => {
                const duplicate = seen.has(sub.name);
                seen.add(sub.name);
                return !duplicate;
            });
        }
        return categoryDetails.subcategories.filter(sub => sub.gender === gender || !sub.gender);
    }, [categoryDetails, gender]);

    const handleCardClick = (filter: Partial<FilterState>) => {
        const finalFilter: Partial<FilterState> = { ...filter, categories: [categoryId] };
        onSearch('', finalFilter);
    };

    const handleAIPromptClick = () => {
        setCurrentView('SATI_SPACE');
    };

    if (isLoading) {
        return <div className="text-center p-8 animate-pulse">Loading {categoryId} treasures...</div>;
    }
    if (error || !categoryDetails) {
        return <div className="text-center text-red-500 p-8">{error || 'Category not found.'}</div>;
    }
    
    const currentBanner = bannerDetails[categoryId] || bannerDetails.default;

    return (
        <div className="w-full max-w-7xl mx-auto animate-fade-in">
            <button onClick={onBack} className="inline-flex items-center gap-1.5 mb-4 text-sm font-medium text-slate-500 hover:text-slate-800">
                <ArrowLeftIcon className="w-4 h-4" />
                Back to Home
            </button>

            <div className="flex flex-col sm:flex-row justify-between items-center my-8 gap-4">
                <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-800 uppercase tracking-wider">{categoryDetails.category}</h1>
            </div>
            
            <div
                className="my-8 rounded-lg shadow-lg relative h-64 sm:h-80 overflow-hidden flex flex-col justify-end items-start p-8"
                style={{
                    backgroundImage: `url("${currentBanner.imageUrl}")`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            >
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="relative text-white max-w-lg">
                    <h2 className="text-4xl sm:text-5xl font-extrabold" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
                        {currentBanner.title}
                    </h2>
                    {currentBanner.subtitle && (
                        <p className="mt-2 text-md sm:text-lg" style={{ textShadow: '1px 1px 3px rgba(0,0,0,0.5)' }}>
                            {currentBanner.subtitle}
                        </p>
                    )}
                </div>
            </div>

            {displayedSubcategories.length > 0 && (
                <div className="my-8">
                    <h2 className="text-2xl font-bold text-slate-800 mb-4">Shop by Type</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {displayedSubcategories.map(sub => (
                            <div
                                key={`${sub.name}-${sub.gender || 'unisex'}`}
                                onClick={() => onSubcategoryNav(sub, categoryDetails)}
                                onKeyDown={(e) => e.key === 'Enter' && onSubcategoryNav(sub, categoryDetails)}
                                role="button"
                                tabIndex={0}
                                className="relative aspect-[4/5] rounded-lg overflow-hidden cursor-pointer group transition-all duration-300 hover:shadow-xl hover:scale-[1.03] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accenture-green"
                            >
                                {sub.imageUrl ? (
                                    <img src={sub.imageUrl} alt={sub.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" />
                                ) : (
                                    <div className="absolute inset-0 bg-slate-200 flex items-center justify-center">
                                        <span className="text-4xl">{sub.icon}</span>
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
                                <h3 className="absolute bottom-3 left-3 right-3 text-white font-bold text-lg leading-tight" style={{ textShadow: '1px 1px 3px rgba(0,0,0,0.7)' }}>{sub.name}</h3>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-8">
                {pageUIData.cards.map(card => (
                    <div 
                        key={card.id} 
                        onClick={() => handleCardClick(card.filter)}
                        onKeyDown={(e) => e.key === 'Enter' && handleCardClick(card.filter)}
                        tabIndex={0}
                        role="button"
                        className="bg-white rounded-lg shadow-md border border-slate-200 p-8 h-32 flex items-center justify-center text-center cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:border-accenture-green focus:outline-none focus:ring-2 focus:ring-accenture-green focus:ring-offset-2"
                        style={{ gridColumn: `span ${card.span}`}}
                    >
                        <h3 className="text-xl font-semibold text-slate-700">{card.title}</h3>
                    </div>
                ))}
            </div>
            
            <div 
                onClick={handleAIPromptClick} 
                onKeyDown={(e) => e.key === 'Enter' && handleAIPromptClick()}
                tabIndex={0}
                role="button"
                className="bg-white rounded-lg shadow-md border border-slate-200 p-8 my-8 cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:border-accenture-green focus:outline-none focus:ring-2 focus:ring-accenture-green focus:ring-offset-2"
            >
                <div className="flex items-center justify-between">
                    <p className="text-lg font-semibold text-slate-700">{pageUIData.aiPrompt.title}</p>
                    <div className="flex items-center gap-2 text-accenture-text" aria-hidden="true">
                        <svg width="60" height="20" viewBox="0 0 60 20" xmlns="http://www.w3.org/2000/svg">
                            <path d="M2 10 C 10 2, 20 18, 30 10 S 50 2, 58 10" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
                        </svg>
                        <span className="text-4xl font-serif">?</span>
                    </div>
                </div>
            </div>
        </div>
    );
};