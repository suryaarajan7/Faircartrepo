import { MenuCategory, ProductCategory, FilterState } from '../types';

const menuCategories: MenuCategory[] = [
    { _id: 'apparel', category: 'Apparel', icon: '👕', subcategories: [
        // Men
        { name: 'Shirts', icon: '👔', banners: ['Top Brands', 'New Arrivals'], imageUrl: 'https://images.unsplash.com/photo-1603252109303-2751441dd157?q=80&w=600&auto=format&fit=crop', gender: 'men' },
        { name: 'T-Shirts', icon: '👕', banners: ['Graphic Tees', 'Polos'], imageUrl: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=600&auto=format&fit=crop', gender: 'men' },
        { name: 'Jeans', icon: '👖', banners: ['Denim Fest', 'Slim Fit'], imageUrl: 'https://images.unsplash.com/photo-1602293589930-45a9ec99e0c8?q=80&w=600&auto=format&fit=crop', gender: 'men' },
        { name: 'Joggers', icon: '🏃', banners: ['Comfort Wear', 'Athleisure'], imageUrl: 'https://images.unsplash.com/photo-1624312899458-18c7297e6e58?q=80&w=600&auto=format&fit=crop', gender: 'men' },
        { name: 'Sportswear', icon: '⚽', banners: ['Gym Ready', 'Team Jerseys'], imageUrl: 'https://images.unsplash.com/photo-1517649763942-7e3c76255010?q=80&w=600&auto=format&fit=crop', gender: 'men' },
        
        // Women
        { name: 'Kurtas & Kurtis', icon: '💃', banners: ['Ethnic Wear', 'Festive Collection'], imageUrl: 'https://images.unsplash.com/photo-1682183203498-84f72f7243?q=80&w=600&auto=format&fit=crop', gender: 'women' },
        { name: 'Dresses', icon: '👗', banners: ['Summer Dresses', 'Party Wear'], imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=600&auto=format&fit=crop', gender: 'women' },
        { name: 'Tops & Tees', icon: '👚', banners: ['Casual Tops', 'Graphic Tees'], imageUrl: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?q=80&w=600&auto=format&fit=crop', gender: 'women' },
        { name: 'Jeans & Jeggings', icon: '👖', banners: ['High-Waist', 'Comfort Fit'], imageUrl: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=600&auto=format&fit=crop', gender: 'women' },
        { name: 'Sarees', icon: '🌺', banners: ['Silk Sarees', 'Cotton Sarees'], imageUrl: 'https://images.unsplash.com/photo-1610121173295-171804550b07?q=80&w=600&auto=format&fit=crop', gender: 'women' },
    ]},
    { _id: 'electronics', category: 'Electronics', icon: '📱', subcategories: [
        { 
            name: 'Mobiles', 
            icon: '📱', 
            banners: ['Latest Phones', 'Budget Phones'],
            imageUrl: 'https://images.unsplash.com/photo-1604281313414-a82d86cc36b9?q=80&w=600&auto=format&fit=crop',
            quickPicks: [
                { text: 'Best phones in 30k', filter: { categories: ['electronics'], subcategory: 'Mobiles', priceRange: { min: null, max: 30000 }, sortBy: 'rating' } as Partial<FilterState>, query: '' },
                { text: 'Best camera phone', filter: { categories: ['electronics'], subcategory: 'Mobiles', sortBy: 'rating' } as Partial<FilterState>, query: 'camera phone' },
                { text: 'Longest battery life', filter: { categories: ['electronics'], subcategory: 'Mobiles', sortBy: 'relevance' } as Partial<FilterState>, query: 'long battery phone' },
                { text: 'Top Deals', filter: { categories: ['electronics'], subcategory: 'Mobiles', sortBy: 'best_discount', minDiscount: 20 }, query: '' },
            ]
        },
        { 
            name: 'Laptops', 
            icon: '💻', 
            banners: ['Gaming Laptops', 'Thin & Light'], 
            imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=600&auto=format&fit=crop',
            quickPicks: [
                 { text: 'Gaming Laptops < ₹80k', filter: { categories: ['electronics'], subcategory: 'Laptops', priceRange: { min: null, max: 80000 }, sortBy: 'rating' }, query: 'gaming laptop' },
                 { text: 'Thin & Light Laptops', filter: { categories: ['electronics'], subcategory: 'Laptops', sortBy: 'relevance' }, query: 'thin light laptop' },
                 { text: 'Best for Students', filter: { categories: ['electronics'], subcategory: 'Laptops', sortBy: 'rating' }, query: 'student laptop' },
                 { text: 'Top Deals', filter: { categories: ['electronics'], subcategory: 'Laptops', sortBy: 'best_discount', minDiscount: 20 }, query: '' }
            ]
        },
        { 
            name: 'Audio', 
            icon: '🎧', 
            banners: ['True Wireless', 'Speakers'], 
            imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop',
            quickPicks: [
                { text: 'Top Rated TWS', filter: { categories: ['electronics'], subcategory: 'Audio', minRating: 4.3, sortBy: 'rating' }, query: 'tws earbuds' },
                { text: 'Noise Cancelling', filter: { categories: ['electronics'], subcategory: 'Audio', sortBy: 'relevance' }, query: 'noise cancelling' },
                { text: 'Party Speakers', filter: { categories: ['electronics'], subcategory: 'Audio', sortBy: 'relevance' }, query: 'party speaker' },
                { text: 'Top Deals', filter: { categories: ['electronics'], subcategory: 'Audio', sortBy: 'best_discount', minDiscount: 30 }, query: '' }
            ] 
        },
        { 
            name: 'Wearables', 
            icon: '⌚️', 
            banners: ['Smartwatches', 'Fitness Bands'], 
            imageUrl: 'https://images.unsplash.com/photo-1544117519-31a8b749be85?q=80&w=600&auto=format&fit=crop',
            quickPicks: [
                { text: 'GPS Smartwatches', filter: { categories: ['electronics'], subcategory: 'Wearables', sortBy: 'relevance' }, query: 'gps smartwatch' },
                { text: 'AMOLED Display', filter: { categories: ['electronics'], subcategory: 'Wearables', sortBy: 'relevance' }, query: 'amoled smartwatch' },
                { text: 'Best for Fitness', filter: { categories: ['electronics'], subcategory: 'Wearables', sortBy: 'rating' }, query: 'fitness tracker' },
                { text: 'Top Deals', filter: { categories: ['electronics'], subcategory: 'Wearables', sortBy: 'best_discount', minDiscount: 25 }, query: '' }
            ]
        },
    ]},
    { _id: 'footwear', category: 'Footwear', icon: '👟', subcategories: [
        { name: 'Formal Shoes', icon: '👞', banners: ['Leather Collection', 'Office Wear'], gender: 'men', imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=600&auto=format&fit=crop' },
        { name: 'Casual Shoes', icon: '👟', banners: ['Sneaker Hub', 'Weekend Style'], gender: 'men', imageUrl: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?q=80&w=600&auto=format&fit=crop' },
        { name: 'Flats & Sandals', icon: '👡', banners: ['Everyday Comfort', 'Summer Styles'], gender: 'women', imageUrl: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=600&auto=format&fit=crop' },
        { name: 'Heels', icon: '👠', banners: ['Party Ready', 'Formal Heels'], gender: 'women', imageUrl: 'https://images.unsplash.com/photo-1590099033615-7413d5a4435f?q=80&w=600&auto=format&fit=crop' },
        { name: 'Sports Shoes', icon: '🏃‍♀️', banners: ['Running Gear', 'Training Essentials'], gender: 'women', imageUrl: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=600&auto=format&fit=crop' },
        { name: 'Sports Shoes', icon: '🏃', banners: ['Performance', 'Gym Wear'], gender: 'men', imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ab?q=80&w=600&auto=format&fit=crop' },
    ]},
    { _id: 'jewellery', category: 'Jewellery', icon: '💍', subcategories: [
        { name: 'Earrings', icon: '💎', banners: ['Diamond Studs', 'Gold Jhumkas'], imageUrl: 'https://images.unsplash.com/photo-1611652022417-a57339b2d2a6?q=80&w=600&auto=format&fit=crop' },
        { name: 'Rings', icon: '💍', banners: ['Engagement Rings', 'Couple Bands'], imageUrl: 'https://images.unsplash.com/photo-1598561086322-ac5196f9443c?q=80&w=600&auto=format&fit=crop' },
        { name: 'Necklaces', icon: '✨', banners: ['Pendant Sets', 'Chokers'], imageUrl: 'https://images.unsplash.com/photo-1616713993033-06b2a0337a6b?q=80&w=600&auto=format&fit=crop' },
        { name: 'Bracelets', icon: '🔗', banners: ['Gold Bracelets', 'Charm Bracelets'], imageUrl: 'https://images.unsplash.com/photo-1620950338645-36e7a270c53d?q=80&w=600&auto=format&fit=crop' },
    ]},
    { _id: 'kitchen', category: 'Home', icon: '🏠', subcategories: [
        { name: 'Cookware', icon: '🍳', banners: ['Non-stick', 'Steel'] },
        { name: 'Appliances', icon: '🔌', banners: ['Mixer Grinders', 'Microwaves'] },
        { name: 'Storage', icon: '📦', banners: ['Bottles', 'Containers'] },
    ]},
    { _id: 'beauty', category: 'Beauty', icon: '💅', subcategories: [
        { name: 'Makeup', icon: '💄', banners: ['Lipsticks', 'Foundation'] },
        { name: 'Skincare', icon: '🧴', banners: ['Moisturizers', 'Sunscreens'] },
        { name: 'Haircare', icon: '💇', banners: ['Shampoos', 'Hair Oils'] },
    ]},
    { _id: 'toy', category: 'Toys', icon: '🧸', subcategories: [
        { name: 'Educational', icon: '🧠', banners: ['STEM Toys', 'Puzzles'] },
        { name: 'Dolls & Dollhouses', icon: '🏠', banners: ['Barbie', 'Build your toy house'], gender: 'women' },
        { name: 'Action Figures', icon: '🦸', banners: ['Marvel', 'DC'], gender: 'men' },
        { name: 'Outdoor', icon: '🏏', banners: ['Cricket', 'Football'] },
    ]},
    { _id: 'sports', category: 'Sports', icon: '🚴', subcategories: [
        { name: 'Cycles', icon: '🚲', banners: ['Mountain Bikes', 'City Bikes'], gender: 'men' },
        { name: 'Cycles', icon: '🚲', banners: ['Hybrid Bikes', 'Comfort Bikes'], gender: 'women' }, // Duplicate name is fine, will be filtered
        { name: 'Fitness Gear', icon: '💪', banners: ['Dumbbells', 'Yoga Mats'] },
        { name: 'Cricket', icon: '🏏', banners: ['Bats', 'Kits'] },
        { name: 'Badminton', icon: '🏸', banners: ['Racquets', 'Shuttles'] },
    ]},
    { _id: 'furniture', category: 'Furniture', icon: '🛋️', subcategories: [
        { name: 'Seating', icon: '🛋️', banners: ['Sofas', 'Chairs'], imageUrl: 'https://images.pexels.com/photos/276583/pexels-photo-276583.jpeg?auto=compress&cs=tinysrgb&w=600',
            quickPicks: [
                { text: 'Top Rated Sofas', filter: { sortBy: 'rating' }, query: 'sofa set' },
                { text: 'Trending Recliners', filter: { sortBy: 'trending' }, query: 'recliner' },
                { text: 'Office Chairs', filter: { sortBy: 'most_reviewed' }, query: 'office chair' },
                { text: 'Top Deals', filter: { minDiscount: 20, sortBy: 'best_discount' }, query: 'seating' },
            ]
        },
        { name: 'Beds & Mattresses', icon: '🛏️', banners: ['Comfort', 'Storage Beds'], imageUrl: 'https://images.pexels.com/photos/6480198/pexels-photo-6480198.jpeg?auto=compress&cs=tinysrgb&w=600',
            quickPicks: [
                { text: 'King Size Beds', filter: {}, query: 'king size bed' },
                { text: 'Memory Foam', filter: { sortBy: 'rating' }, query: 'memory foam mattress' },
                { text: 'Orthopedic', filter: { sortBy: 'rating' }, query: 'orthopedic mattress' },
                { text: 'Top Deals', filter: { minDiscount: 30, sortBy: 'best_discount' }, query: 'bed mattress' },
            ]
        },
        { name: 'Storage', icon: '📦', banners: ['Wardrobes', 'Shelves'], imageUrl: 'https://images.pexels.com/photos/1571463/pexels-photo-1571463.jpeg?auto=compress&cs=tinysrgb&w=600',
            quickPicks: [
                { text: 'Bestselling Wardrobes', filter: { sortBy: 'trending' }, query: 'wardrobe' },
                { text: 'Modern Bookshelves', filter: {}, query: 'bookshelf' },
                { text: 'Shoe Racks', filter: { sortBy: 'price_asc' }, query: 'shoe rack' },
                { text: 'Top Deals', filter: { minDiscount: 25, sortBy: 'best_discount' }, query: 'storage' },
            ]
        },
    ]},
];

export const getMenuCategories = async (): Promise<MenuCategory[]> => {
    return Promise.resolve(menuCategories);
};