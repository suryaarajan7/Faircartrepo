import { FilterState, CategoryPageUIData } from '../types';

// Data for the new category landing pages
export const categoryPageUIData: Record<string, CategoryPageUIData> = {
  electronics: {
    mainBanner: {
      title: "Don't know what to buy?",
    },
    cards: [
      { id: 'e-card-1', title: 'Best Phones in 30K', filter: { categories: ['electronics'], subcategory: 'Mobiles', priceRange: { min: null, max: 30000 }, sortBy: 'rating' }, span: 1 },
      { id: 'e-card-2', title: 'Newly listed products', filter: { categories: ['electronics'], sortBy: 'newest' }, span: 1 },
    ],
    aiPrompt: {
      title: "Still confused? Ask Sati for a personalized recommendation!",
    }
  },
  footwear: {
    mainBanner: {
      title: "Step Up Your Style",
      subtitle: "Find the perfect pair for every occasion.",
    },
    cards: [
      { id: 'f-card-1', title: 'Top Rated Running Shoes', filter: { categories: ['footwear'], subcategory: 'Sports Shoes', sortBy: 'rating' }, span: 1 },
      { id: 'f-card-2', title: '50%+ Off on Formal Shoes', filter: { categories: ['footwear'], subcategory: 'Formal Shoes', sortBy: 'best_discount', minDiscount: 50 }, span: 1 },
    ],
    aiPrompt: {
      title: "Need help finding the right size or style? Ask Sati!",
    }
  },
  jewellery: {
    mainBanner: {
      title: "Shine Bright",
      subtitle: "Discover exquisite jewellery for every moment.",
    },
    cards: [
      { id: 'j-card-1', title: 'Trending Gold Earrings', filter: { categories: ['jewellery'], subcategory: 'Earrings', sortBy: 'trending' }, span: 1 },
      { id: 'j-card-2', title: 'Best Selling Rings', filter: { categories: ['jewellery'], subcategory: 'Rings', sortBy: 'most_reviewed' }, span: 1 },
    ],
    aiPrompt: {
      title: "Looking for a special gift? Sati can help you find the perfect piece.",
    }
  },
  apparel: {
    mainBanner: {
      title: "What's your style today?",
      subtitle: "Find the perfect outfit for any occasion.",
    },
    cards: [
      { id: 'a-card-1', title: 'Trending Kurtas & Kurtis', filter: { categories: ['apparel'], subcategory: 'Kurtas & Kurtis', sortBy: 'trending' }, span: 1 },
      { id: 'a-card-2', title: 'Top Discounts on Jeans', filter: { categories: ['apparel'], subcategory: 'Trousers & Jeans', sortBy: 'best_discount', minDiscount: 30 }, span: 1 },
    ],
    aiPrompt: {
      title: "Need styling advice? Sati can help you build the perfect look.",
    }
  },
  toy: {
    mainBanner: {
      title: "What's your style today?",
      subtitle: "Find the perfect toy for any occasion.",
    },
    cards: [
      { id: 't-card-1', title: 'Top Rated Educational Toys', filter: { categories: ['toy'], subcategory: 'Educational', sortBy: 'rating' }, span: 1 },
      { id: 't-card-2', title: 'Best Deals on Outdoor Fun', filter: { categories: ['toy'], subcategory: 'Outdoor', sortBy: 'best_discount', minDiscount: 20 }, span: 1 },
    ],
    aiPrompt: {
      title: "Need help finding the perfect gift? Ask Sati!",
    }
  },
  kitchen: {
    mainBanner: {
      title: "Upgrade Your Kitchen",
      subtitle: "Find the best tools and appliances for your culinary adventures.",
    },
    cards: [
        { id: 'k-pick1', title: 'Best Selling Cookware', filter: { categories: ['kitchen'], subcategory: 'Cookware', sortBy: 'trending' }, span: 1 },
        { id: 'k-pick2', title: 'Top Rated Mixer Grinders', filter: { categories: ['kitchen'], subcategory: 'Appliances', minRating: 4.4, sortBy: 'rating' }, span: 1 },
    ],
    aiPrompt: {
      title: "Looking for a recipe or appliance advice? Ask Sati!",
    }
  },
  beauty: {
    mainBanner: {
      title: "Discover Your Glow",
      subtitle: "Explore top-rated makeup, skincare, and more.",
    },
    cards: [
        { id: 'b-pick1', title: 'Top Discounts From Top Brands', filter: { categories: ['beauty'], minDiscount: 40, sortBy: 'best_discount' }, span: 1 },
        { id: 'b-pick2', title: 'Highly Rated Natural Skincare', filter: { categories: ['beauty'], subcategory: 'Skincare', sortBy: 'rating', minRating: 4.3 }, span: 1 },
    ],
    aiPrompt: {
      title: "Unsure which product is right for your skin? Sati can help.",
    }
  },
  furniture: {
    mainBanner: {
        title: "Design Your Dream Space",
        subtitle: "Find furniture that fits your style and budget.",
    },
    cards: [
        { id: 'fu-pick1', title: 'Bestselling Sofas & Recliners', filter: { subcategory: 'Seating', sortBy: 'trending' }, span: 1 },
        { id: 'fu-pick2', title: 'Top Rated Beds', filter: { subcategory: 'Beds & Mattresses', sortBy: 'rating' }, span: 1 },
        { id: 'fu-pick3', title: 'Deals on Cabinets & Wardrobes', filter: { subcategory: 'Storage', minDiscount: 20, sortBy: 'best_discount' }, span: 2 },
    ],
    aiPrompt: {
        title: "Need help choosing the right furniture? Ask Sati.",
    }
  },
  // Default fallback for other categories
  default: {
    mainBanner: {
      title: "Don't know what to buy?",
      subtitle: "Explore our curated picks or ask Sati for help!",
    },
    cards: [
      { id: 'd-card-1', title: 'Top Rated Products', filter: { sortBy: 'rating' }, span: 1 },
      { id: 'd-card-2', title: 'Best Deals', filter: { sortBy: 'best_discount', minDiscount: 20 }, span: 1 },
    ],
    aiPrompt: {
      title: "Still confused? Ask Sati for a personalized recommendation!",
    }
  }
};