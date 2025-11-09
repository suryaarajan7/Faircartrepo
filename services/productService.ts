import { Product, Listing, Review, TrendingCategory, ProductCategory, CategoryDetails, Subcategory, AiProductSummary, StockStatus, SiteDetails, Brand, ChatMessage, TrendingCategory as TrendingCategoryType, FilterState, ConversationState, AgentContext, DeliveryTimeOption, ProductGroup, AgentConversation, AgentConversationMessage, AgentComparison, ComparisonScenario, Gender } from '../types';
import { GoogleGenAI, Type } from "@google/genai";
import Fuse from 'https://cdn.jsdelivr.net/npm/fuse.js@7.0.0/dist/fuse.mjs';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

let ALL_PRODUCTS: Product[] = [];
const cache = new Map<string, any>();

// --- ADVANCED PRODUCT GENERATION (INDIA-FOCUSED) ---

const getRandomElement = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const getRandomSubset = <T,>(arr: T[], count: number): T[] => {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, Math.min(count, shuffled.length));
};
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const MOCK_DATA = {
    apparel: {
        brands: ['Roadster', 'HRX by Hrithik Roshan', 'Libas', 'Anouk', 'Allen Solly', 'Peter England', 'Flying Machine', 'W for Woman', 'Puma', 'Nike'],
        subcategories: {
            // Men
            'Shirts': { types: ['Casual Shirt', 'Formal Shirt'], gender: 'men' },
            'T-Shirts': { types: ['Polo T-Shirt', 'Round Neck T-Shirt', 'Graphic T-Shirt'], gender: 'men' },
            'Jeans': { types: ['Slim Fit Jeans', 'Relaxed Fit Jeans', 'Tapered Jeans'], gender: 'men' },
            'Joggers': { types: ['Cotton Joggers', 'Sports Joggers'], gender: 'men' },
            'Sportswear': { types: ['Track Pants', 'Gym Shorts', 'Athletic T-Shirt'], gender: 'men' },
            // Women
            'Kurtas & Kurtis': { types: ['Anarkali Kurta', 'Straight Kurti', 'A-Line Kurta'], gender: 'women' },
            'Dresses': { types: ['Maxi Dress', 'Midi Dress', 'Bodycon Dress'], gender: 'women' },
            'Tops & Tees': { types: ['Crop Top', 'Tunic', 'Casual T-Shirt'], gender: 'women' },
            'Jeans & Jeggings': { types: ['High-Waist Jeans', 'Jeggings', 'Boyfriend Jeans'], gender: 'women' },
            'Sarees': { types: ['Silk Saree', 'Cotton Saree', 'Georgette Saree'], gender: 'women' },
        },
        specs: { material: ['Cotton', 'Polyester', 'Silk Blend', 'Rayon', 'Linen', 'Denim'], fit: ['Slim', 'Regular', 'Comfort', 'Loose'], size: ['S', 'M', 'L', 'XL', 'XXL'], color: ['Black', 'White', 'Blue', 'Red', 'Maroon', 'Green', 'Yellow', 'Pink', 'Navy'] }
    },
    electronics: {
        brands: ['boAt', 'Noise', 'Realme', 'Redmi', 'OnePlus', 'Samsung', 'LG', 'Fire-Boltt'],
        subcategories: {
            'Mobiles': ['Smartphone', 'Feature Phone'],
            'Laptops': ['Gaming Laptop', 'Ultrabook', '2-in-1 Laptop', 'Chromebook'],
            'Audio': ['TWS Earbuds', 'Neckband', 'Bluetooth Speaker', 'Headphones', 'Soundbar'],
            'Wearables': ['Smartwatch', 'Fitness Band'],
            'Accessories': ['Power Bank', 'Charger', 'Mobile Case', 'Data Cable'],
        },
        specs: { color: ['Black', 'White', 'Blue', 'Red', 'Grey', 'Green'], storage: ['64GB', '128GB', '256GB', '512GB'], ram: ['4GB', '6GB', '8GB', '12GB', '16GB'] }
    },
    kitchen: {
        brands: ['Prestige', 'Hawkins', 'Pigeon', 'Butterfly', 'Milton', 'Borosil', 'Cello'],
        subcategories: {
            'Cookware': ['Pressure Cooker', 'Tawa', 'Kadhai', 'Fry Pan', 'Cookware Set'],
            'Appliances': ['Mixer Grinder', 'Induction Cooktop', 'Electric Kettle', 'Microwave Oven'],
            'Storage': ['Water Bottle', 'Lunch Box', 'Storage Jars', 'Flask'],
        },
        specs: { material: ['Stainless Steel', 'Aluminium', 'Non-stick', 'Glass', 'Copper', 'Plastic'], color: ['Silver', 'Black', 'Red', 'Blue'] }
    },
    beauty: {
        brands: ['Lakmé', 'Maybelline', 'Mamaearth', 'Plum', 'Sugar Cosmetics', 'WOW Skin Science', 'Minimalist'],
        subcategories: {
            'Makeup': ['Lipstick', 'Foundation', 'Kajal', 'Eyeliner', 'Compact Powder'],
            'Skincare': ['Face Wash', 'Moisturizer', 'Sunscreen', 'Serum', 'Face Mask'],
            'Haircare': ['Shampoo', 'Conditioner', 'Hair Oil', 'Hair Serum'],
        },
        specs: { type: ['For Oily Skin', 'For Dry Skin', 'All Skin Types', 'For Sensitive Skin'], finish: ['Matte', 'Glossy', 'Natural', 'Dewy'] }
    },
    toy: {
        brands: ['Funskool', 'Hot Wheels', 'Barbie', 'Lego', 'Shumee', 'Skillmatics'],
        subcategories: {
            'Educational Toys': ['STEM Kits', 'Puzzles', 'Learning Toys', 'Building Blocks'],
            'Dolls & Dollhouses': { types: ['Fashion Doll', 'Doll House', 'Build your toy house'], gender: 'women' },
            'Action Figures': { types: ['Superhero Figure', 'Action Figure Set', 'Collectible Figure'], gender: 'men' },
            'Outdoor & Sports Toys': ['Cricket Bat', 'Badminton Racket', 'Skates', 'Football'],
        },
        specs: { age_group: ['0-2 years', '3-5 years', '6-8 years', '9-12 years', '12+ years'], material: ['Plastic', 'Wood', 'Fabric', 'Metal'] }
    },
    books: {
        brands: ['Penguin India', 'Rupa Publications', 'HarperCollins India', 'Westland', 'Jaico'],
        subcategories: {
            'Fiction': ['Indian Writing', 'Contemporary Fiction', 'Thriller', 'Romance'],
            'Non-Fiction': ['Biography', 'Self-Help', 'History', 'Business'],
            'Children': ['Picture Books', 'Young Adult', 'Activity Books'],
        },
        specs: { format: ['Paperback', 'Hardcover', 'Kindle Edition'], language: ['English', 'Hindi', 'Tamil', 'Marathi'] }
    },
     sports: {
        brands: ['Yonex', 'Nivia', 'Cosco', 'SG', 'Hero Cycles', 'Hercules', 'Puma', 'Adidas'],
        subcategories: {
            'Cricket': ['Cricket Bat', 'Cricket Ball', 'Batting Gloves', 'Cricket Kit'],
            'Badminton': ['Badminton Racket', 'Shuttlecock', 'Badminton Shoes'],
            'Fitness Gear': ['Yoga Mat', 'Dumbbells', 'Resistance Bands', 'Jump Rope'],
            'Cycles for Men': { types: ['Mountain Bike', 'Road Bike', 'Hybrid Cycle'], gender: 'men' },
            'Cycles for Women': { types: ['City Bike', 'Hybrid Cycle', 'Cruiser Bike'], gender: 'women' },
        },
        specs: { material: ['Wood', 'Leather', 'Graphite', 'Rubber', 'Nylon', 'Alloy'], weight: ['Light', 'Medium', 'Heavy'] }
    },
    furniture: {
        brands: ['Nilkamal', 'Wakefit', 'Sleepyhead', 'Durian', 'Godrej Interio'],
        subcategories: {
            'Beds & Mattresses': ['King Size Bed', 'Queen Size Bed', 'Memory Foam Mattress', 'Orthopedic Mattress'],
            'Seating': ['Sofa Set', 'Recliner', 'Office Chair', 'Bean Bag'],
            'Storage': ['Wardrobe', 'Bookshelf', 'Shoe Rack', 'Chest of Drawers'],
        },
        specs: { material: ['Engineered Wood', 'Solid Wood', 'Metal', 'Plastic', 'Fabric'], color: ['Brown', 'Black', 'White', 'Beige'] }
    },
    jewellery: {
        brands: ['Tanishq', 'Kalyan Jewellers', 'Malabar Gold', 'PC Jeweller', 'Joyalukkas', 'GIVA'],
        subcategories: {
            'Rings': { types: ["Engagement Ring", "Wedding Band", "Solitaire Ring", "Cocktail Ring"] },
            'Earrings': { types: ["Studs", "Jhumkas", "Hoops", "Dangles"] },
            'Necklaces': { types: ["Chain", "Pendant Necklace", "Choker", "Layered Necklace"] },
            'Bracelets': { types: ["Chain Bracelet", "Bangle", "Cuff Bracelet"] }
        },
        specs: { material: ['Gold', 'Silver', 'Platinum', 'Diamond'], style: ['Modern', 'Traditional', 'Minimalist'], gender: ['women', 'men', 'unisex'] }
    },
    footwear: {
        brands: ['Bata', 'Relaxo', 'Liberty', 'Paragon', 'Puma', 'Adidas', 'Nike', 'Reebok', 'Crocs'],
        subcategories: {
            'Formal Shoes': { types: ['Oxfords', 'Loafers', 'Derby'], gender: 'men' },
            'Casual Shoes': { types: ['Sneakers', 'Boat Shoes', 'Espadrilles'], gender: 'men' },
            'Sports Shoes (Men)': { types: ['Running Shoes', 'Training Shoes', 'Basketball Shoes'], gender: 'men' },
            'Sandals & Floaters': { types: ['Leather Sandals', 'Sports Floaters'], gender: 'men' },
            'Flats': { types: ['Ballerinas', 'Sandals', 'Sliders'], gender: 'women' },
            'Heels': { types: ['Stilettos', 'Wedges', 'Block Heels'], gender: 'women' },
            'Sports Shoes (Women)': { types: ['Running Shoes', 'Training Shoes', 'Walking Shoes'], gender: 'women' },
            'Ethnic Footwear': { types: ['Juttis', 'Kolhapuris', 'Mojaris'], gender: 'women' },
        },
        specs: { material: ['Leather', 'Synthetic', 'Canvas', 'Rubber'], color: ['Black', 'Brown', 'White', 'Tan', 'Blue'], size: ['6', '7', '8', '9', '10', '11'] }
    }
};

const mockReviews: Omit<Review, 'id' | 'source'>[] = [
  { author: 'Rohan K.', rating: 5, text: 'Excellent product! Value for money. Go for it.' },
  { author: 'Priya S.', rating: 4, text: 'Good quality, fast delivery from seller. Happy with the purchase.' },
  { author: 'Amit P.', rating: 5, text: 'Just what I was looking for. Perfect!' },
  { author: 'Deepa M.', rating: 3, text: 'Product is average. Does the job but could be better.' },
  { author: 'Suresh N.', rating: 4, text: 'Decent product for the price. Would recommend.'},
  { author: 'Anjali V.', rating: 2, text: 'Not satisfied with the quality. It broke after a few uses.'},
];

const addMockSellersAndListings = (productId: string, basePrice: number): Pick<Product, 'listings' | 'priceRange' | 'siteDetails' | 'discount' | 'reviews'> => {
    const sellers: Listing['sellerSite'][] = ['Amazon.in', 'Flipkart', 'Meesho', 'Myntra', 'Reliance Digital', 'Tata CLiQ'];
    const selectedSellers = getRandomSubset(sellers, 2 + Math.floor(Math.random() * 3)); // 2-4 sellers

    const listings: Listing[] = [];

    selectedSellers.forEach((site) => {
        let price = basePrice * (1 + (Math.random() * 0.2 - 0.1)); // price variance of +/- 10%
        const discountPercentage = Math.floor(Math.random() * 60) + 5; // 5-65%
        const listPrice = price / (1 - discountPercentage / 100);
        const stockStatuses: StockStatus[] = ['In Stock', 'In Stock', 'In Stock', 'Low Stock', 'Out of Stock'];
        const urlId = productId.split('-').pop();
        const siteUrlBase = site.toLowerCase().replace('.in','').replace(' digital','').replace(' cliq','').replace(' ','-');

        listings.push({
            id: `listing-${site}-${productId}-${Math.random()}`,
            sellerSite: site,
            price: parseFloat(price.toFixed(2)),
            listPrice: parseFloat(listPrice.toFixed(2)),
            url: `https://www.${siteUrlBase}.com/product-details/${productId}`,
            seller: `${getRandomElement(['Cloudtail India', 'OmniTechRetail', 'SuperComNet', 'ETrade Online'])}`,
            location: 'India',
            sellerRating: parseFloat((3.8 + Math.random() * 1.2).toFixed(1)),
            sellerReviewCount: Math.floor(Math.random() * 5000) + 50,
            deliveryTime: Math.floor(1 + Math.random() * 6),
            stockStatus: getRandomElement(stockStatuses),
        });
    });

    const allPrices = listings.map(l => l.price);
    const priceRange = {
        min: allPrices.length > 0 ? Math.min(...allPrices) : 0,
        max: allPrices.length > 0 ? Math.max(...allPrices) : 0,
    };

    let bestDiscount = { percentage: 0, savings: 0 };
    listings.forEach(l => {
        if (l.listPrice && l.listPrice > l.price) {
            const percentage = ((l.listPrice - l.price) / l.listPrice) * 100;
            if (percentage > bestDiscount.percentage) {
                bestDiscount = {
                    percentage: Math.round(percentage),
                    savings: l.listPrice - l.price,
                };
            }
        }
    });

    const siteDetails: SiteDetails[] = [...new Set(listings.map(l => l.sellerSite))].map(site => {
        const siteListings = listings.filter(l => l.sellerSite === site);
        const prices = siteListings.map(l => l.price);
        return {
            name: site,
            startingPrice: Math.min(...prices),
            endingPrice: Math.max(...prices),
            highestDiscount: Math.round(Math.max(...siteListings.map(l => l.listPrice ? ((l.listPrice - l.price) / l.listPrice) * 100 : 0))),
            fastestDelivery: Math.min(...siteListings.map(l => l.deliveryTime)),
            averageRating: parseFloat((siteListings.reduce((acc, l) => acc + l.sellerRating, 0) / siteListings.length).toFixed(1)),
        };
    });

    const reviews: Review[] = Array.from({ length: Math.floor(5 + Math.random() * 25) }, (_, i) => ({
        ...getRandomElement(mockReviews),
        id: `review-${productId}-${i}`,
        source: `${getRandomElement(selectedSellers)} Verified Buyer`
    }));

    return { listings, priceRange, siteDetails, discount: bestDiscount, reviews };
};

const generateProductsForCategory = (category: ProductCategory, count: number): Product[] => {
    const products: Product[] = [];
    const categoryData = MOCK_DATA[category as keyof typeof MOCK_DATA];
    if (!categoryData) return [];

    for (let i = 0; i < count; i++) {
        const subcategoryEntries = Object.entries((categoryData as any).subcategories);
        const [subcategoryName, subcategoryDetails] = getRandomElement(subcategoryEntries);

        let productNameType: string;
        let gender: 'men' | 'women' | undefined;
        
        // FIX: Cast `subcategoryDetails` to `any` to allow property access, guarded by a runtime check.
        if (typeof subcategoryDetails === 'object' && !Array.isArray(subcategoryDetails) && (subcategoryDetails as any).types) {
            productNameType = getRandomElement((subcategoryDetails as any).types);
            gender = (subcategoryDetails as any).gender;
        } else if (Array.isArray(subcategoryDetails)) {
            productNameType = getRandomElement(subcategoryDetails);
            gender = undefined;
        } else {
             productNameType = subcategoryName;
             gender = (subcategoryDetails as any).gender;
        }

        // FIX: Cast the `brands` array to `string[]` to ensure `brand` is typed as a string.
        const brand = getRandomElement((categoryData as any).brands as string[]);
        const basePrice = Math.random() * (category === 'electronics' ? 30000 : 3000) + (category === 'electronics' ? 5000 : 500);
        const productId = `${category.slice(0, 3)}-${brand.replace(/\s+/g, '').slice(0, 4)}-${Math.random().toString(36).substring(2, 7)}`.toLowerCase();

        const specs: { key: string, value: string }[] = [];
        const addedSpecKeys = new Set();
        Object.entries((categoryData as any).specs).forEach(([key, values]) => {
            if (Math.random() > 0.3) { // 70% chance to add a spec
                // FIX: Explicitly type `specValue` as string to resolve potential type inference issues.
                const specValue: string = getRandomElement(values as string[]);
                specs.push({ key: capitalize(key), value: specValue });
                addedSpecKeys.add(key);
            }
        });
        
        const colorSpec = specs.find(s => s.key.toLowerCase() === 'color');
        const sizeSpec = specs.find(s => s.key.toLowerCase() === 'size');

        const { listings, priceRange, siteDetails, discount, reviews } = addMockSellersAndListings(productId, basePrice);
        const cumulativeRating = reviews.length > 0 ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length : (3.5 + Math.random() * 1.5);
        
        const timeSinceCreation = Math.random() * 30 * 24 * 60 * 60 * 1000; // up to 30 days old
        const createdAt = new Date(Date.now() - timeSinceCreation);

        const product: Product = {
            id: productId,
            source: 'mock',
            name: `${brand} ${productNameType}`,
            images: Array.from({ length: 3 }, () => `https://picsum.photos/seed/${productId}${Math.random()}/400/400`),
            description: `A high-quality ${productNameType} from ${brand}, perfect for all occasions. Made with the finest materials.`,
            specifications: specs,
            category: category,
            subcategory: subcategoryName,
            brand: brand,
            priceRange: priceRange,
            cumulativeRating: parseFloat(cumulativeRating.toFixed(1)),
            reviewCount: reviews.length,
            listings: listings,
            reviews: reviews,
            siteDetails: siteDetails,
            searchCount: Math.floor(Math.random() * 5000),
            color: colorSpec?.value,
            size: sizeSpec?.value,
            createdAt: createdAt,
            gender: gender,
            discount: discount,
        };
        products.push(product);
    }
    return products;
};

// FIX: Add missing function exports
export const initializeProducts = async (): Promise<void> => {
    if (ALL_PRODUCTS.length > 0) {
        return;
    }

    const categories: ProductCategory[] = ['apparel', 'electronics', 'kitchen', 'beauty', 'toy', 'books', 'sports', 'furniture', 'jewellery', 'footwear'];
    const productCounts: { [key in ProductCategory]?: number } = {
        apparel: 200,
        electronics: 150,
        kitchen: 100,
        beauty: 120,
        toy: 80,
        books: 60,
        sports: 90,
        furniture: 70,
        jewellery: 100,
        footwear: 150,
    };

    const generatedProducts: Product[] = [];
    for (const category of categories) {
        generatedProducts.push(...generateProductsForCategory(category, productCounts[category] || 50));
    }
    
    // Some sorting to make "newest" more realistic
    generatedProducts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    ALL_PRODUCTS = generatedProducts;
    initializeFuse(ALL_PRODUCTS);
    console.log(`${ALL_PRODUCTS.length} products initialized.`);
};

export const searchProducts = async ({ query, filters = {}, page = 1, limit = 20 }: { query: string; filters?: Partial<FilterState>; page?: number; limit?: number }): Promise<{ products: Product[]; pagination: { total: number; pages: number; currentPage: number } }> => {
    
    let results: Product[] = query ? fuse.search(query).map(r => r.item) : [...ALL_PRODUCTS];

    // Apply filters
    if (filters) {
        results = results.filter(p => {
            if (filters.categories && filters.categories.length > 0 && !filters.categories.includes(p.category)) return false;
            if (filters.subcategory && p.subcategory !== filters.subcategory) return false;
            if (filters.brands && filters.brands.length > 0 && !filters.brands.includes(p.brand)) return false;
            if (filters.colors && filters.colors.length > 0 && p.color && !filters.colors.includes(p.color)) return false;
            if (filters.sizes && filters.sizes.length > 0 && p.size && !filters.sizes.includes(p.size)) return false;
            if (filters.minRating && p.cumulativeRating < filters.minRating) return false;
            if (filters.priceRange?.min != null && p.priceRange.min < filters.priceRange.min) return false;
            if (filters.priceRange?.max != null && p.priceRange.max > filters.priceRange.max) return false;
            if (filters.inStockOnly && p.listings.every(l => l.stockStatus === 'Out of Stock')) return false;
            if (filters.minDiscount != null && p.discount.percentage < filters.minDiscount) return false;
            if (filters.sellers && filters.sellers.length > 0 && !p.listings.some(l => filters.sellers!.includes(l.sellerSite))) return false;
            if (filters.gender && filters.gender !== 'all' && p.gender && p.gender !== filters.gender) return false;
            if (filters.deliveryTime && filters.deliveryTime.length > 0) {
                 const minDelivery = Math.min(...p.listings.map(l => l.deliveryTime));
                 const matchesDelivery = filters.deliveryTime.some(dt => {
                     if (dt === 'same_day' && minDelivery <= 1) return true;
                     if (dt === '1_2_days' && minDelivery <= 2) return true;
                     if (dt === '3_5_days' && minDelivery <= 5) return true;
                     if (dt === '5_plus_days' && minDelivery > 5) return true;
                     return false;
                 });
                 if (!matchesDelivery) return false;
            }
            return true;
        });
    }

    // Apply sorting
    if (filters.sortBy) {
        switch (filters.sortBy) {
            case 'price_asc':
                results.sort((a, b) => a.priceRange.min - b.priceRange.min);
                break;
            case 'price_desc':
                results.sort((a, b) => b.priceRange.max - a.priceRange.max);
                break;
            case 'rating':
                results.sort((a, b) => b.cumulativeRating - a.cumulativeRating);
                break;
            case 'newest':
                results.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
                break;
            case 'most_reviewed':
                results.sort((a, b) => b.reviewCount - a.reviewCount);
                break;
            case 'best_discount':
                 results.sort((a, b) => b.discount.percentage - a.discount.percentage);
                break;
            case 'trending':
                results.sort((a, b) => (b.searchCount || 0) - (a.searchCount || 0));
                break;
            case 'relevance':
            default:
                // Fuse.js already sorted by relevance if there was a query
                break;
        }
    }
    
    const total = results.length;
    const pages = Math.ceil(total / limit);
    const paginatedProducts = results.slice((page - 1) * limit, page * limit);

    return {
        products: paginatedProducts,
        pagination: {
            total,
            pages,
            currentPage: page,
        }
    };
};

const TRENDING_CATEGORIES: TrendingCategoryType[] = [
    { name: 'Apparel', id: 'apparel', icon: 'tshirt' },
    { name: 'Electronics', id: 'electronics', icon: 'cpu' },
    { name: 'Footwear', id: 'footwear', icon: 'footwear' },
    { name: 'Jewellery', id: 'jewellery', icon: 'jewellery' },
    { name: 'Toys', id: 'toy', icon: 'toys' },
    { name: 'Beauty', id: 'beauty', icon: 'beauty' },
    { name: 'Kitchen', id: 'kitchen', icon: 'kitchen' },
    { name: 'Sports', id: 'sports', icon: 'sports' },
    { name: 'Books', id: 'books', icon: 'books' },
    { name: 'Furniture', id: 'furniture', icon: 'furniture' },
];

export const getTrendingCategories = async (): Promise<TrendingCategoryType[]> => {
    return Promise.resolve(TRENDING_CATEGORIES);
};

export const getCategoryDetails = async (categoryId: ProductCategory): Promise<CategoryDetails> => {
    const categoryData = MOCK_DATA[categoryId as keyof typeof MOCK_DATA];
    if (!categoryData) {
        throw new Error(`Category ${categoryId} not found.`);
    }

    const subcategories: Subcategory[] = Object.entries((categoryData as any).subcategories).map(([name, data]: [string, any]) => {
        let subcategoryName = name;
        if(typeof data === 'object' && !Array.isArray(data) && data.types) {
          // It's a gendered subcategory with types
        } else if(Array.isArray(data)) {
          // It's an array of types
        } else if (typeof data === 'object' && !Array.isArray(data)) {
          // It's a gendered subcategory
        }

        const productCount = ALL_PRODUCTS.filter(p => p.category === categoryId && p.subcategory.startsWith(name)).length;
        
        return {
            id: `${categoryId}-${name.replace(/\s+/g, '-').toLowerCase()}`,
            name: name,
            productCount: productCount,
            image: `https://via.placeholder.com/150?text=${name.replace(' ', '+')}`,
        };
    });

    const categoryInfo = TRENDING_CATEGORIES.find(c => c.id === categoryId)!;

    return {
        ...categoryInfo,
        subcategories,
    };
};

export const getGroupedProductDetails = async (productId: string): Promise<ProductGroup> => {
    const originalProduct = ALL_PRODUCTS.find(p => p.id === productId);
    if (!originalProduct) throw new Error("Product not found");

    const nameRoot = originalProduct.name.split(' ').slice(0, 2).join(' ');
    const similarProducts = ALL_PRODUCTS.filter(p => p.name.startsWith(nameRoot) && p.category === originalProduct.category);

    if (similarProducts.length === 0) {
        similarProducts.push(originalProduct);
    }

    const allListings = similarProducts.flatMap(p => p.listings);
    const allReviews = similarProducts.flatMap(p => p.reviews);
    
    const allPrices = allListings.map(l => l.price);

    const siteDetailsSet = new Map<string, SiteDetails>();
    similarProducts.forEach(p => {
        p.siteDetails.forEach(sd => {
            const existing = siteDetailsSet.get(sd.name);
            if (existing) {
                siteDetailsSet.set(sd.name, {
                    ...existing,
                    startingPrice: Math.min(existing.startingPrice, sd.startingPrice),
                    endingPrice: Math.max(existing.endingPrice, sd.endingPrice),
                    highestDiscount: Math.max(existing.highestDiscount, sd.highestDiscount),
                    fastestDelivery: Math.min(existing.fastestDelivery, sd.fastestDelivery),
                });
            } else {
                siteDetailsSet.set(sd.name, sd);
            }
        });
    });

    return {
        groupId: `group-${nameRoot.replace(/\s+/g, '-')}`,
        name: originalProduct.name,
        bestImage: originalProduct.images[0],
        products: similarProducts,
        aggregated: {
            priceRange: { min: allPrices.length > 0 ? Math.min(...allPrices) : 0, max: allPrices.length > 0 ? Math.max(...allPrices) : 0 },
            cumulativeRating: similarProducts.reduce((sum, p) => sum + p.cumulativeRating, 0) / similarProducts.length,
            reviewCount: similarProducts.reduce((sum, p) => sum + p.reviewCount, 0),
            sellerCount: new Set(allListings.map(l => l.seller)).size,
            siteDetails: Array.from(siteDetailsSet.values()),
        },
        aiSummary: "Initial AI summary will be generated on request.",
    };
};

export const getAiProductSummary = async (product: Product, language: string): Promise<AiProductSummary> => {
    const langName = (language === 'ta' ? 'Tamil' : language === 'hi' ? 'Hindi' : language === 'kn' ? 'Kannada' : 'English');
    const prompt = `
    Analyze this e-commerce product and provide a helpful, concise summary for a shopper in ${langName}.
    The product is:
    Name: ${product.name}
    Description: ${product.description}
    Category: ${product.category}
    Brand: ${product.brand}
    Price Range: ${product.priceRange.min} - ${product.priceRange.max}
    Rating: ${product.cumulativeRating.toFixed(1)}/5 from ${product.reviewCount} reviews.
    Specifications: ${product.specifications.map(s => `${s.key}: ${s.value}`).join(', ')}
    Listings: Available on ${product.siteDetails.map(s => `${s.name} (delivery in ${s.fastestDelivery} days)`).join(', ')}.

    Your response MUST be a JSON object with the following keys, with all string values translated to ${langName}:
    - "keyPoints": An array of 3-4 bullet points highlighting the most important features or benefits.
    - "recommendation": A short paragraph (2-3 sentences) summarizing who this product is best for. Use markdown for bolding.
    - "warnings": An array of 1-2 potential downsides or things to consider, based on specs or common issues with such products (e.g., "Might be too large for small kitchens"). If none, return an empty array.
    - "finalVerdict": A single, conclusive sentence.
    - "deliveryInfo": A single sentence summarizing the fastest available delivery.
    `;
    const response = await ai.models.generateContent({
      model: 'gemini-flash-latest',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });
    
    try {
        const rawJson = response.text.trim().replace(/```json|```/g, '');
        const parsed = JSON.parse(rawJson);
        return parsed as AiProductSummary;
    } catch (e) {
        console.error("Failed to parse AI product summary:", e, response.text);
        throw new Error("Could not generate AI summary.");
    }
};

export const getAiProductFollowUp = async (product: Product, chatHistory: ChatMessage[], query: string): Promise<string> => {
    const history = chatHistory.map(m => `${m.sender}: ${m.text}`).join('\n');
    const prompt = `
    You are a helpful AI assistant on an e-commerce product page.
    The user is looking at: ${product.name} (${product.description}).
    The chat history is:
    ${history}

    The user's new question is: "${query}"

    Answer the question concisely based on the product information.
    `;

    const response = await ai.models.generateContent({ model: 'gemini-flash-latest', contents: prompt });
    return response.text;
};

export const getAiComparison = async (products: Product[], userId: string): Promise<AgentComparison> => {
    const productDetails = products.map(p => ({
        id: p.id,
        name: p.name,
        price: p.priceRange.min,
        rating: p.cumulativeRating,
        specs: p.specifications.map(s => `${s.key}: ${s.value}`).join(', ')
    }));

    const prompt = `
    Analyze these ${products.length} products and provide a comparison for a shopper.
    Products: ${JSON.stringify(productDetails, null, 2)}

    Your response MUST be a JSON object with the following structure:
    - "analysis": An object with keys "priceAnalysis", "qualityAnalysis", "deliveryAnalysis", "discountAnalysis". Each should be a short sentence.
    - "verdict": A single, conclusive sentence recommending one product over the others and why.
    - "scenarios": An array of 2-3 objects, each with keys "scenario" (e.g., "For budget-conscious buyers"), "recommended" (product name), and "reason" (a short explanation).
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-flash-latest',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
    });

    try {
        const rawJson = response.text.trim().replace(/```json|```/g, '');
        const parsed = JSON.parse(rawJson);
        const comparisonId = `comp-${Date.now()}`;
        
        const agentComparison: AgentComparison = {
            _id: comparisonId,
            userId,
            comparisonId,
            timestamp: new Date().toISOString(),
            products: products.map(p => ({ productId: p.id, productName: p.name, image: p.images[0] })),
            analysis: parsed.analysis,
            verdict: parsed.verdict,
            scenarios: parsed.scenarios,
            conversationHistory: [],
            userFeedback: { helpful: null, rating: null },
        };
        return agentComparison;

    } catch (e) {
        console.error("Failed to parse AI comparison:", e, response.text);
        throw new Error("Could not generate AI comparison.");
    }
};

export const getAiComparisonFollowUp = async (query: string, currentComparison: AgentComparison): Promise<string> => {
    const productNames = currentComparison.products.map(p => p.productName).join(' vs ');
    const history = currentComparison.conversationHistory.map(m => `${m.sender}: ${m.text}`).join('\n');
    
    const prompt = `
    You are a comparison agent. The user is comparing: ${productNames}.
    The history of the conversation is:
    ${history}

    The user's new question is: "${query}"

    Answer the question concisely based on the comparison.
    `;
    const response = await ai.models.generateContent({ model: 'gemini-flash-latest', contents: prompt });
    return response.text;
};

export const saveComparisonToHistory = async (comparison: AgentComparison): Promise<void> => {
    console.log("Saving comparison to history:", comparison);
    const history = JSON.parse(localStorage.getItem('comparison_history') || '[]');
    history.unshift(comparison);
    localStorage.setItem('comparison_history', JSON.stringify(history.slice(0, 10)));
};

const MOCK_LOCATIONS = [
    { pincode: '400001', area: 'Fort', city: 'Mumbai', state: 'Maharashtra' },
    { pincode: '400050', area: 'Bandra West', city: 'Mumbai', state: 'Maharashtra' },
    { pincode: '110001', area: 'Connaught Place', city: 'New Delhi', state: 'Delhi' },
    { pincode: '560001', area: 'MG Road', city: 'Bengaluru', state: 'Karnataka' },
];

export const searchPincodes = async (query: string) => {
    return MOCK_LOCATIONS.filter(l => l.pincode.startsWith(query));
};
export const searchAreas = async (query: string) => {
    return MOCK_LOCATIONS.filter(l => l.area.toLowerCase().includes(query.toLowerCase()));
};
export const searchCities = async (query: string) => {
    const cities = MOCK_LOCATIONS.filter(l => l.city.toLowerCase().includes(query.toLowerCase()));
    return [...new Map(cities.map(item => [item.city, {city: item.city, state: item.state}])).values()];
};
export const searchStates = async (query: string) => {
    const states = MOCK_LOCATIONS.filter(l => l.state.toLowerCase().includes(query.toLowerCase())).map(l => l.state);
    return [...new Set(states)];
};

export const fetchConversationHistory = async (userId: string): Promise<AgentConversation[]> => {
    console.log("Fetching conversation history for", userId);
    return JSON.parse(localStorage.getItem('conversation_history') || '[]');
};

export const fetchComparisonHistory = async (userId: string): Promise<AgentComparison[]> => {
    console.log("Fetching comparison history for", userId);
    return JSON.parse(localStorage.getItem('comparison_history') || '[]');
};

export const getAiRecommendationsFromHistory = async (userId: string): Promise<Product[]> => {
    console.log("Generating AI recommendations for", userId);
    const { products } = await searchProducts({ query: '', filters: { sortBy: 'trending' }, limit: 10 });
    return products;
};

export const getProductById = async (productId: string): Promise<Product | null> => {
    return ALL_PRODUCTS.find(p => p.id === productId) || null;
};

export const saveConversationFeedback = async (conversationId: string, feedback: any): Promise<void> => {
    console.log(`Saving feedback for conversation ${conversationId}:`, feedback);
    const history: AgentConversation[] = JSON.parse(localStorage.getItem('conversation_history') || '[]');
    const conversation = history.find(c => c.conversationId === conversationId);
    if (conversation) {
        conversation.userFeedback = feedback;
        localStorage.setItem('conversation_history', JSON.stringify(history));
    }
};

export const getProductsForCategory = async (categoryId: ProductCategory): Promise<Product[]> => {
    console.warn("getProductsForCategory is deprecated. Use searchProducts instead.");
    const { products } = await searchProducts({ query: '', filters: { categories: [categoryId] } });
    return products;
};

// --- FUSE.JS SEARCH INITIALIZATION ---

let fuse: Fuse<Product>;

const initializeFuse = (products: Product[]) => {
    fuse = new Fuse(products, {
        keys: [
            { name: 'name', weight: 0.4 },
            { name: 'brand', weight: 0.2 },
            { name: 'category', weight: 0.1 },
            { name: 'subcategory', weight: 0.15 },
            { name: 'description', weight: 0.05 },
            { name: 'specifications.value', weight: 0.1 }
        ],
        includeScore: true,
        threshold: 0.4,
        minMatchCharLength: 2,
    });
};

export const getSearchSuggestions = async (query: string): Promise<string[]> => {
    if (!fuse || query.length < 2) {
        return [];
    }
    // Limit to 5 suggestions
    const results = fuse.search(query, { limit: 5 });
    return results.map(result => result.item.name);
}

export async function getSearchPrompts(query: string): Promise<string[]> {
  const cacheKey = `prompts:${query}`;
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }
  
  const prompt = `Based on the user's search query for "${query}" in an e-commerce app, generate 3 creative and relevant search prompts that they might find interesting. These should be complete search queries. For example, if the query is "red dress", prompts could be "red dress with floral print", "summer party red dresses", "short red cocktail dress". Respond with only a JSON array of 3 strings.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-flash-latest',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });
    
    let parsed: unknown;
    try {
        const rawJson = response.text.trim().replace(/```json|```/g, '');
        parsed = JSON.parse(rawJson);
    } catch (e) {
        console.error("Failed to parse AI search prompts:", e);
        return [];
    }

    if (Array.isArray(parsed) && parsed.every((item): item is string => typeof item === 'string')) {
        cache.set(cacheKey, parsed);
        return parsed;
    }
    return [];
  } catch (error) {
    console.error('Error fetching search prompts:', error);
    return [];
  }
}


// --- CONVERSATIONAL AGENT ---
// ... (rest of the file)