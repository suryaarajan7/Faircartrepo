export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export type View = 'SEARCH' | 'PRODUCT_DESCRIPTION' | 'SELLER_SELECTION' | 'WISHLIST' | 'PREFERENCES' | 'PROFILE' | 'CATEGORY' | 'COMPARE' | 'TRENDING' | 'MANAGE_ADDRESSES' | 'SATI_SPACE' | 'UNBOX' | 'SUBCATEGORY_PRODUCTS' | 'HISTORY' | 'ABOUT_US';

export type Gender = 'all' | 'men' | 'women';

export interface Listing {
  id: string;
  sellerSite: 'Amazon.in' | 'Flipkart' | 'Myntra' | 'Meesho' | 'Reliance Digital' | 'Tata CLiQ';
  price: number;
  url: string;
  seller: string;
  location: 'India';
  sellerRating: number;
  sellerReviewCount: number;
  deliveryTime: number; // in days
  stockStatus: StockStatus;
  listPrice?: number; // Original price before discount
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
  source: string; // e.g., "Amazon Customer", "Flipkart Verified"
}

export type ProductCategory =
  | 'apparel'
  | 'toy'
  | 'electronics'
  | 'beauty'
  | 'sports'
  | 'pets'
  | 'kitchen'
  | 'furniture'
  | 'automotive'
  | 'health'
  | 'office'
  | 'garden'
  | 'books'
  | 'jewellery'
  | 'footwear';

export interface WishlistItem {
  product: Omit<Product, 'listings' | 'reviews' | 'siteDetails' | 'discount'>;
  listing: Listing;
  quantity: number;
  priceAlert?: {
    isEnabled: boolean;
    threshold: number | null;
  };
  stockNotification?: {
    isEnabled: boolean;
  };
}


export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  suggestions?: string[];
  products?: Product[];
}

export interface TrendingCategory {
  name: 'Apparel' | 'Electronics' | 'Toys' | 'Beauty' | 'Sports' | 'Pets' | 'Kitchen' | 'Furniture' | 'Automotive' | 'Health' | 'Office' | 'Garden' | 'Books' | 'Jewellery' | 'Footwear';
  id: ProductCategory;
  icon: 'tshirt' | 'cpu' | 'toys' | 'beauty' | 'sports' | 'pets' | 'kitchen' | 'furniture' | 'automotive' | 'health' | 'office' | 'garden' | 'books' | 'jewellery' | 'footwear';
}

export type DeliveryTimeOption = 'same_day' | '1_2_days' | '3_5_days' | '5_plus_days';

export interface FilterState {
  priceRange: { min: number | null; max: number | null };
  categories: ProductCategory[];
  subcategory?: string;
  brands: string[];
  colors: string[];
  sizes: string[];
  minRating: number | null;
  inStockOnly: boolean;
  sortBy: 'relevance' | 'price_asc' | 'price_desc' | 'rating' | 'newest' | 'most_reviewed' | 'best_discount' | 'trending';
  deliveryTime: DeliveryTimeOption[];
  minDiscount: number | null;
  sellers: string[];
  // FIX: Use the `Gender` type to allow for 'all' as a possible value, matching the useGender hook.
  gender?: Gender;
}

export interface PreferenceSet {
  id: string;
  name: string;
  preferredColors: string[];
  applicableCategories: ProductCategory[];
}

export interface PreferencesState {
  enabled: boolean;
  sets: PreferenceSet[];
  activeSetId: string | null;
}
export interface Address {
  id: string;
  label: string; // e.g., 'Home', 'Work'
  fullName: string;
  streetAddress: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  isDefault: boolean;
}

export interface User {
  id:string;
  fullName: string;
  email: string;
  profilePhotoUrl?: string;
  phoneNumber?: string;
  location?: string;
  language?: string;
  currency?: string;
  timezone?: string;
  shippingAddress?: string; // This can be the default address string representation
  addresses?: Address[];
}

export interface Subcategory {
    id: string;
    name: string;
    productCount: number;
    image: string;
    topRetailers?: string[];
}

export interface Brand {
    name: string;
    productCount: number;
}

export interface CategoryDetails extends TrendingCategory {
    subcategories: Subcategory[];
}

export interface SiteDetails {
    name: Listing['sellerSite'];
    startingPrice: number;
    endingPrice: number;
    highestDiscount: number;
    fastestDelivery: number; // in days
    averageRating: number;
}

export interface Product {
  id: string;
  source: 'fakestore' | 'dummyjson' | 'mock';
  name: string;
  images: string[];
  description: string;
  specifications: { key: string; value: string }[];
  category: ProductCategory;
  subcategory: string;
  brand: string;
  priceRange: { min: number; max: number };
  cumulativeRating: number;
  reviewCount: number;
  listings: Listing[];
  reviews: Review[];
  siteDetails: SiteDetails[];
  searchCount?: number;
  color?: string;
  size?: string;
  createdAt: Date;
  gender?: 'men' | 'women';
  discount: {
    percentage: number;
    savings: number;
  };
}

export interface AiProductSummary {
  keyPoints: string[];
  recommendation: string;
  warnings: string[];
  finalVerdict: string;
  deliveryInfo: string;
}

// AI Agent Types
export type ConversationState = 'GREETING' | 'AWAITING_NAME' | 'AWAITING_CATEGORY' | 'AWAITING_AGE_AND_RELATION' | 'AWAITING_GIFT_TYPE' | 'AWAITING_GIFT_SUBTYPE' | 'AWAITING_BUDGET' | 'SHOWING_PRODUCTS';
export type Occasion = 'birthday' | 'wedding' | 'festival' | 'browsing' | null;

export interface AgentContext {
    occasion: Occasion;
    forWhom?: string;
    age?: number;
    gender?: 'male' | 'female';
    giftType?: string;
    giftSubtype?: string;
    budget?: { min?: number; max?: number };
}

export interface ProductGroup {
  groupId: string;
  name: string;
  bestImage: string;
  products: Product[];
  aggregated: {
    priceRange: { min: number; max: number };
    cumulativeRating: number;
    reviewCount: number;
    sellerCount: number;
    siteDetails: SiteDetails[];
  };
  aiSummary: string;
}

// Agent Conversation History Types
export interface AgentConversationMessage {
  role: 'user' | 'agent';
  message: string;
  timestamp: Date;
}

export interface RecommendedProduct {
  productId: string;
  productName: string;
  image: string;
  price: number;
  reason: string;
  clicked: boolean;
}

export interface AgentConversation {
  _id: string;
  userId: string;
  conversationId: string;
  timestamp: string; // ISO string for easy serialization
  occasion: string | null;
  details: {
    forWhom?: string;
    age?: number;
    gender?: string;
    budget?: { min?: number; max?: number };
    preferences?: string[];
    specificRequirements?: string;
  };
  recommendedProducts: RecommendedProduct[];
  conversationMessages: AgentConversationMessage[];
  aiSummary: string;
  duration: number;
  productsViewed: string[];
  userFeedback: {
    helpful: boolean | null;
    rating: number | null;
    comments?: string;
  };
}

// Agent Comparison History Types
export interface ComparisonProductInfo {
  productId: string;
  productName: string;
  image: string;
}
export interface ComparisonAnalysis {
  priceAnalysis: string;
  qualityAnalysis: string;
  deliveryAnalysis: string;
  discountAnalysis: string;
}
export interface ComparisonScenario {
  scenario: string;
  recommended: string;
  reason: string;
}
export interface AgentComparison {
  _id: string;
  userId: string;
  comparisonId: string;
  timestamp: string; // ISO string
  products: ComparisonProductInfo[];
  analysis: ComparisonAnalysis;
  verdict: string;
  scenarios: ComparisonScenario[];
  conversationHistory: ChatMessage[];
  userFeedback: {
    helpful: boolean | null;
    rating: number | null; // 1-5
  };
}

// Unbox Event Types
export interface SaleEvent {
  id: string;
  seller: string;
  eventName: string;
  logoUrl: string;
  bannerUrl: string;
  eventUrl: string;
  tagline: string;
  startDate: string; // ISO Date string
  endDate: string; // ISO Date string
  status: 'live' | 'upcoming' | 'ended';
  categories?: string[];
  offerType: 'bank' | 'event';
  featuredProducts?: {
    name: string;
    image: string;
    price: number;
    discount: number;
    sellerLink: string;
  }[];
  highlights?: string[];
}

export interface QuickPick {
  text: string;
  filter: Partial<FilterState>;
  query: string;
}

// Dynamic Menu Types
export interface MenuSubcategory {
  name: string;
  icon: string;
  banners: string[];
  imageUrl?: string;
  subcategories?: MenuSubcategory[];
  gender?: 'men' | 'women';
  quickPicks?: QuickPick[];
}

export interface MenuCategory {
  _id: ProductCategory;
  category: string;
  icon: string;
  subcategories: MenuSubcategory[];
}

// New Category Page Types
export interface CuratedCardData {
    id: string;
    title: string;
    filter: Partial<FilterState>;
    span: 1 | 2;
}

export interface CategoryPageUIData {
    mainBanner: {
        title: string;
        subtitle?: string;
    };
    cards: CuratedCardData[];
    aiPrompt: {
        title: string;
    };
}
// FIX: Add missing CuratedPick type export.
// Added export to make the CuratedPick interface available outside this file.
export interface CuratedPick {
  title: string;
  icon: string;
  filter: Partial<FilterState>;
}