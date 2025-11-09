
import React, { createContext, useState, useEffect, useContext, ReactNode, useCallback } from 'react';
import { User, Address, Gender } from '../types';

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  signUp: (fullName: string, email: string, pass: string) => Promise<void>;
  logout: () => void;
  updateProfile: (updatedUser: Partial<User>) => void;
  addAddress: (address: Omit<Address, 'id'>) => void;
  updateAddress: (address: Address) => void;
  deleteAddress: (addressId: string) => void;
  setDefaultAddress: (addressId: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock user data storage
const MOCK_USER_STORAGE_KEY = 'faircart_user';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const isAuthenticated = !!user;

  useEffect(() => {
    try {
        const storedUser = localStorage.getItem(MOCK_USER_STORAGE_KEY);
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    } catch (error) {
        console.error("Failed to load user from storage", error);
        localStorage.removeItem(MOCK_USER_STORAGE_KEY);
    } finally {
        setIsLoading(false);
    }
  }, []);
  
  const updateUserAndStorage = (updatedUser: User | null) => {
      setUser(updatedUser);
      if (updatedUser) {
          localStorage.setItem(MOCK_USER_STORAGE_KEY, JSON.stringify(updatedUser));
      } else {
          localStorage.removeItem(MOCK_USER_STORAGE_KEY);
      }
  }

  const login = useCallback(async (email: string, pass: string) => {
    // In a real app, this would be an API call
    console.log(`Simulating login for ${email}`);
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        const newUser: User = {
          id: 'user-123',
          fullName: 'John Doe',
          email: email,
          phoneNumber: '+91 9876543210',
          location: 'India',
          language: 'English',
          currency: 'INR',
          timezone: 'IST (UTC+5:30)',
          addresses: [
            { id: 'addr1', label: 'Home', fullName: 'John Doe', streetAddress: '123 Main St, Apt 4B', city: 'Mumbai', state: 'Maharashtra', pincode: '400001', phone: '9876543210', isDefault: true },
            { id: 'addr2', label: 'Work', fullName: 'John Doe', streetAddress: '456 Business Park, 5th Floor', city: 'Pune', state: 'Maharashtra', pincode: '411001', phone: '9876543211', isDefault: false },
          ]
        };
        updateUserAndStorage(newUser);
        resolve();
      }, 500);
    });
  }, []);
  
  const signUp = useCallback(async (fullName: string, email: string, pass: string) => {
    console.log(`Simulating signup for ${fullName} with email ${email}`);
     return new Promise<void>((resolve) => {
      setTimeout(() => {
        const newUser: User = {
          id: `user-${Date.now()}`,
          fullName: '', // Start with no name to trigger AI prompt
          email,
          addresses: [],
        };
        updateUserAndStorage(newUser);
        resolve();
      }, 500);
    });
  }, []);

  const logout = useCallback(() => {
    updateUserAndStorage(null);
  }, []);
  
  const updateProfile = useCallback((updatedUserInfo: Partial<User>) => {
    setUser(currentUser => {
        if (!currentUser) return null;
        const updatedUser = { ...currentUser, ...updatedUserInfo };
        updateUserAndStorage(updatedUser);
        return updatedUser;
    });
  }, []);

  const addAddress = useCallback((address: Omit<Address, 'id'>) => {
      setUser(currentUser => {
          if (!currentUser) return null;
          const newAddress: Address = {
              ...address,
              id: `addr-${Date.now()}`,
          };
          
          let addresses = [...(currentUser.addresses || []), newAddress];

          // If new address is set as default, unset others. If no default exists, make this the default.
          if (newAddress.isDefault || addresses.length === 1) {
              addresses = addresses.map(addr => ({...addr, isDefault: addr.id === newAddress.id}));
          }

          const updatedUser = { ...currentUser, addresses };
          updateUserAndStorage(updatedUser);
          return updatedUser;
      });
  }, []);

  const updateAddress = useCallback((address: Address) => {
      setUser(currentUser => {
          if (!currentUser || !currentUser.addresses) return null;
          let addresses = currentUser.addresses.map(a => a.id === address.id ? address : a);
          // If the updated address is now the default, unset others
          if (address.isDefault) {
              addresses = addresses.map(a => ({...a, isDefault: a.id === address.id}));
          }
          const updatedUser = { ...currentUser, addresses };
          updateUserAndStorage(updatedUser);
          return updatedUser;
      });
  }, []);

  const deleteAddress = useCallback((addressId: string) => {
      setUser(currentUser => {
          if (!currentUser || !currentUser.addresses) return null;
          const remaining = currentUser.addresses.filter(a => a.id !== addressId);
          // If the deleted address was the default, make the first one default
          const wasDefault = currentUser.addresses.find(a => a.id === addressId)?.isDefault;
          if (wasDefault && remaining.length > 0) {
              remaining[0].isDefault = true;
          }
          const updatedUser = { ...currentUser, addresses: remaining };
          updateUserAndStorage(updatedUser);
          return updatedUser;
      });
  }, []);

  const setDefaultAddress = useCallback((addressId: string) => {
      setUser(currentUser => {
          if (!currentUser || !currentUser.addresses) return null;
          const updatedUser = {
              ...currentUser,
              addresses: currentUser.addresses.map(a => ({
                  ...a,
                  isDefault: a.id === addressId,
              })),
          };
          updateUserAndStorage(updatedUser);
          return updatedUser;
      });
  }, []);

  const value = { isAuthenticated, user, isLoading, login, signUp, logout, updateProfile, addAddress, updateAddress, deleteAddress, setDefaultAddress };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};


// --- GENDER CONTEXT ---

interface GenderContextType {
  gender: Gender;
  setGender: (gender: Gender) => void;
}

const GenderContext = createContext<GenderContextType | undefined>(undefined);

export const GenderProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [gender, setGenderState] = useState<Gender>(() => {
        return (localStorage.getItem('faircart_gender') as Gender) || 'all';
    });

    const setGender = (newGender: Gender) => {
        localStorage.setItem('faircart_gender', newGender);
        setGenderState(newGender);
    };
    
    return (
        <GenderContext.Provider value={{ gender, setGender }}>
            {children}
        </GenderContext.Provider>
    );
};

export const useGender = (): GenderContextType => {
    const context = useContext(GenderContext);
    if (context === undefined) {
        throw new Error('useGender must be used within a GenderProvider');
    }
    return context;
};

// --- LANGUAGE CONTEXT ---

type Language = 'en' | 'ta' | 'kn' | 'hi';

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language | string) => void;
  t: (key: string, replacements?: Record<string, string | number>) => string;
}

const translations: Record<Language, Record<string, string>> = {
    en: {
        'app.translating': 'Translating...',
        'header.search': 'Search',
        'header.trending': 'Trending',
        'header.wishlist': 'Wishlist',
        'header.compare': 'Compare',
        'header.discover': 'Discover',
        'header.deals_events': 'Deals & Events',
        'header.my_hub': "Sati's Space",
        'usermenu.my_profile': 'My Profile',
        'usermenu.my_history': 'My History',
        'usermenu.sati_space': "Sati's Space",
        'usermenu.sati_comparison': "Sati's Comparison Agent",
        'usermenu.about_us': 'About Us',
        'usermenu.language': 'Language',
        'usermenu.logout': 'Logout',
        'language_modal.title': 'Select Language',
        'trending_categories.title': 'Shop by Category',
        'address_selector.delivering_to': 'Delivering to',
        'address_selector.change': 'Change',
        'sati_search.placeholder': "Ask Sati... e.g., 'red t-shirts under $50'",
        'search_results.searching': 'Searching...',
        'search_results.results_found': '{count} results found',
        'search_results.result_found': '1 result found',
        'search_results.no_products': 'No products found. Try a different search term.',
        'search_results.all_categories': 'All Categories',
        'sort_dropdown.sort_by': 'Sort by',
        'product_card.reviews': 'reviews',
        'product_description.back_to_results': 'Back to Results',
        'product_description.specifications': 'Specifications',
        'product_description.ai_summary': 'Product Summary',
        'product_description.available_at': 'Available At',
        'product_description.sellers': 'Sellers',
        'product_description.average_rating': 'Average Rating',
        'product_description.total_reviews': 'Total Reviews',
        'product_description.price_range': 'Price Range',
        'product_description.available_on': 'Available on',
        'product_description.site': 'Site',
        'product_description.max_discount': 'Max Discount',
        'product_description.delivery': 'Delivery',
        'product_description.avg_rating': 'Avg. Rating',
        'product_description.view_sellers': 'View Sellers',
        'product_description.top_reviews': 'Top-Rated Reviews',
        'seller_page.back_to_product': 'Back to Product Details',
        'seller_page.sellers_on': '{siteName} இல் விற்பனையாளர்கள்',
        'seller_page.filter': 'Filter',
        'seller_page.sort_by': 'Sort by',
        'wishlist.my_wishlist': 'My Wishlist',
        'wishlist.items': 'items',
        'wishlist.empty_title': 'Your Wishlist is Empty',
        'wishlist.empty_subtitle': 'Add items to see them here.',
        'wishlist.total_value': 'Total Wishlist Value',
        'wishlist.checkout': 'Proceed to Checkout',
        'compare.title': 'Compare Products',
        'compare.subtitle': 'Side-by-side comparison of your selected items.',
        'compare.clear_list': 'Clear List',
        'compare.add_more': 'Add More',
        'compare.empty_title': 'Your Compare List is Empty',
        'compare.empty_subtitle': 'Add at least 2 products to start comparing.',
        'compare.continue_shopping': 'Continue Shopping',
    },
    ta: {
        'app.translating': 'மொழிபெயர்க்கிறது...',
        'header.search': 'தேடு',
        'header.trending': 'பிரபலமானவை',
        'header.wishlist': 'விருப்பப்பட்டியல்',
        'header.compare': 'ஒப்பிடு',
        'header.discover': 'கண்டுபிடி',
        'header.deals_events': 'சலுகைகள் & நிகழ்வுகள்',
        'header.my_hub': 'சாதியின் வெளி',
        'usermenu.my_profile': 'என் சுயவிவரம்',
        'usermenu.my_history': 'என் வரலாறு',
        'usermenu.sati_space': 'சாதியின் வெளி',
        'usermenu.sati_comparison': 'சாதியின் ஒப்பீட்டு முகவர்',
        'usermenu.about_us': 'எங்களை பற்றி',
        'usermenu.language': 'மொழி',
        'usermenu.logout': 'வெளியேறு',
        'language_modal.title': 'மொழியைத் தேர்ந்தெடுக்கவும்',
        'trending_categories.title': 'வகையின்படி வாங்கவும்',
        'address_selector.delivering_to': 'விநியோகிக்கப்படுகிறது',
        'address_selector.change': 'மாற்று',
        'sati_search.placeholder': "சாதியிடம் கேளுங்கள்... எ.கா., '50 டாலருக்கு கீழ் சிவப்பு டி-ஷர்ட்கள்'",
        'search_results.searching': 'தேடுகிறது...',
        'search_results.results_found': '{count} முடிவுகள் найденன',
        'search_results.result_found': '1 முடிவு найдено',
        'search_results.no_products': 'பொருட்கள் எதுவும் இல்லை. வேறு தேடல் வார்த்தையை முயற்சிக்கவும்.',
        'search_results.all_categories': 'அனைத்து வகைகள்',
        'sort_dropdown.sort_by': 'வரிசைப்படுத்து',
        'product_card.reviews': 'விமர்சனங்கள்',
        'product_description.back_to_results': 'முடிவுகளுக்குத் திரும்பு',
        'product_description.specifications': 'விவரக்குறிப்புகள்',
        'product_description.ai_summary': 'தயாரிப்பு சுருக்கம்',
        'product_description.available_at': 'கிடைக்கும் இடம்',
        'product_description.sellers': 'விற்பனையாளர்கள்',
        'product_description.average_rating': 'சராசரி மதிப்பீடு',
        'product_description.total_reviews': 'மொத்த விமர்சனங்கள்',
        'product_description.price_range': 'விலை வரம்பு',
        'product_description.available_on': 'கிடைக்கிறது',
        'product_description.site': 'தளம்',
        'product_description.max_discount': 'அதிகபட்ச தள்ளுபடி',
        'product_description.delivery': 'விநியோகம்',
        'product_description.avg_rating': 'சராசரி மதிப்பீடு',
        'product_description.view_sellers': 'விற்பனையாளர்களைக் காண்க',
        'product_description.top_reviews': 'சிறந்த மதிப்பிடப்பட்ட விமர்சனங்கள்',
        'seller_page.back_to_product': 'தயாரிப்பு விவரங்களுக்குத் திரும்பு',
        'seller_page.sellers_on': '{siteName} இல் விற்பனையாளர்கள்',
        'seller_page.filter': 'வடிகட்டி',
        'seller_page.sort_by': 'வரிசைப்படுத்து',
        'wishlist.my_wishlist': 'என் விருப்பப்பட்டியல்',
        'wishlist.items': 'பொருட்கள்',
        'wishlist.empty_title': 'உங்கள் விருப்பப்பட்டியல் காலியாக உள்ளது',
        'wishlist.empty_subtitle': 'பொருட்களை இங்கே காண சேர்க்கவும்.',
        'wishlist.total_value': 'மொத்த விருப்பப்பட்டியல் மதிப்பு',
        'wishlist.checkout': 'செக் அவுட்டிற்கு தொடரவும்',
        'compare.title': 'பொருட்களை ஒப்பிடு',
        'compare.subtitle': 'நீங்கள் தேர்ந்தெடுத்த பொருட்களின் பக்கவாட்டு ஒப்பீடு.',
        'compare.clear_list': 'பட்டியலை அழி',
        'compare.add_more': 'மேலும் சேர்',
        'compare.empty_title': 'உங்கள் ஒப்பீட்டு பட்டியல் காலியாக உள்ளது',
        'compare.empty_subtitle': 'ஒப்பிடத் தொடங்க குறைந்தது 2 பொருட்களைச் சேர்க்கவும்.',
        'compare.continue_shopping': 'ஷாப்பிங்கைத் தொடரவும்',
    },
    kn: {
        'app.translating': 'ಅನುವಾದಿಸಲಾಗುತ್ತಿದೆ...',
        'header.search': 'ಹುಡುಕಿ',
        'header.trending': 'ಟ್ರೆಂಡಿಂಗ್',
        'header.wishlist': 'ಬಯಕೆಪಟ್ಟಿ',
        'header.compare': 'ಹೋಲಿಸಿ',
        'header.discover': 'ಅನ್ವೇಷಿಸಿ',
        'header.deals_events': 'ಡೀಲ್‌ಗಳು ಮತ್ತು ಈವೆಂಟ್‌ಗಳು',
        'header.my_hub': 'ಸತಿಯ ಸ್ಥಳ',
        'usermenu.my_profile': 'ನನ್ನ ಪ್ರೊಫೈಲ್',
        'usermenu.my_history': 'ನನ್ನ ಇತಿಹಾಸ',
        'usermenu.sati_space': 'ಸತಿಯ ಸ್ಥಳ',
        'usermenu.sati_comparison': 'ಸತಿಯ ಹೋಲಿಕೆ ಏಜೆಂಟ್',
        'usermenu.about_us': 'ನಮ್ಮ ಬಗ್ಗೆ',
        'usermenu.language': 'ಭಾಷೆ',
        'usermenu.logout': 'ಲಾಗ್ ಔಟ್',
        'language_modal.title': 'ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
        'trending_categories.title': 'ವರ್ಗದ ಪ್ರಕಾರ ಶಾಪಿಂಗ್ ಮಾಡಿ',
        'address_selector.delivering_to': 'ವಿತರಿಸಲಾಗುತ್ತಿದೆ',
        'address_selector.change': 'ಬದಲಾಯಿಸಿ',
        'sati_search.placeholder': "ಸತಿಯನ್ನು ಕೇಳಿ... ಉದಾ., '50 ಡಾಲರ್‌ಗಿಂತ ಕಡಿಮೆ ಬೆಲೆಯ ಕೆಂಪು ಟೀ-ಶರ್ಟ್‌ಗಳು'",
        'search_results.searching': 'ಹುಡುಕಲಾಗುತ್ತಿದೆ...',
        'search_results.results_found': '{count} ಫಲಿತಾಂಶಗಳು ಕಂಡುಬಂದಿವೆ',
        'search_results.result_found': '1 ಫಲಿತಾಂಶ ಕಂಡುಬಂದಿದೆ',
        'search_results.no_products': 'ಯಾವುದೇ ಉತ್ಪನ್ನಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ಬೇರೆ ಹುಡುಕಾಟ ಪದವನ್ನು ಪ್ರಯತ್ನಿಸಿ.',
        'search_results.all_categories': 'ಎಲ್ಲಾ ವರ್ಗಗಳು',
        'sort_dropdown.sort_by': 'ವಿಂಗಡಿಸಿ',
        'product_card.reviews': 'ವಿಮರ್ಶೆಗಳು',
        'product_description.back_to_results': 'ಫಲಿತಾಂಶಗಳಿಗೆ ಹಿಂತಿರುಗಿ',
        'product_description.specifications': 'ವಿಶೇಷಣಗಳು',
        'product_description.ai_summary': 'ಉತ್ಪನ್ನ ಸಾರಾಂಶ',
        'product_description.available_at': 'ಇಲ್ಲಿ ಲಭ್ಯವಿದೆ',
        'product_description.sellers': 'ಮಾರಾಟಗಾರರು',
        'product_description.average_rating': 'ಸರಾಸರಿ ರೇಟಿಂಗ್',
        'product_description.total_reviews': 'ಒಟ್ಟು ವಿಮರ್ಶೆಗಳು',
        'product_description.price_range': 'ಬೆಲೆ ಶ್ರೇಣಿ',
        'product_description.available_on': 'ಲಭ್ಯವಿದೆ',
        'product_description.site': 'ಸೈಟ್',
        'product_description.max_discount': 'ಗರಿಷ್ಠ ರಿಯಾಯಿತಿ',
        'product_description.delivery': 'ವಿತರಣೆ',
        'product_description.avg_rating': 'ಸರಾಸರಿ ರೇಟಿಂಗ್',
        'product_description.view_sellers': 'ಮಾರಾಟಗಾರರನ್ನು ವೀಕ್ಷಿಸಿ',
        'product_description.top_reviews': 'ಉನ್ನತ ದರ್ಜೆಯ ವಿಮರ್ಶೆಗಳು',
        'seller_page.back_to_product': 'ಉತ್ಪನ್ನ ವಿವರಗಳಿಗೆ ಹಿಂತಿರುಗಿ',
        'seller_page.sellers_on': '{siteName} ನಲ್ಲಿ ಮಾರಾಟಗಾರರು',
        'seller_page.filter': 'ಫಿಲ್ಟರ್',
        'seller_page.sort_by': 'ವಿಂಗಡಿಸಿ',
        'wishlist.my_wishlist': 'ನನ್ನ ಬಯಕೆಪಟ್ಟಿ',
        'wishlist.items': 'ವಸ್ತುಗಳು',
        'wishlist.empty_title': 'ನಿಮ್ಮ ಬಯಕೆಪಟ್ಟಿ ಖಾಲಿಯಾಗಿದೆ',
        'wishlist.empty_subtitle': 'ಇಲ್ಲಿ ನೋಡಲು ವಸ್ತುಗಳನ್ನು ಸೇರಿಸಿ.',
        'wishlist.total_value': 'ಒಟ್ಟು ಬಯಕೆಪಟ್ಟಿಯ ಮೌಲ್ಯ',
        'wishlist.checkout': 'ಚೆಕ್‌ಔಟ್‌ಗೆ ಮುಂದುವರಿಯಿರಿ',
        'compare.title': 'ಉತ್ಪನ್ನಗಳನ್ನು ಹೋಲಿಸಿ',
        'compare.subtitle': 'ನೀವು ಆಯ್ಕೆ ಮಾಡಿದ ವಸ್ತುಗಳ ಅಕ್ಕಪಕ್ಕದ ಹೋಲಿಕೆ.',
        'compare.clear_list': 'ಪಟ್ಟಿಯನ್ನು ತೆರವುಗೊಳಿಸಿ',
        'compare.add_more': 'ಇನ್ನಷ್ಟು ಸೇರಿಸಿ',
        'compare.empty_title': 'ನಿಮ್ಮ ಹೋಲಿಕೆ ಪಟ್ಟಿ ಖಾಲಿಯಾಗಿದೆ',
        'compare.empty_subtitle': 'ಹೋಲಿಕೆ ಪ್ರಾರಂಭಿಸಲು ಕನಿಷ್ಠ 2 ಉತ್ಪನ್ನಗಳನ್ನು ಸೇರಿಸಿ.',
        'compare.continue_shopping': 'ಖರೀದಿಯನ್ನು ಮುಂದುವರಿಸಿ',
    },
    hi: {
        'app.translating': 'अनुवाद हो रहा है...',
        'header.search': 'खोज',
        'header.trending': 'ट्रेंडिंग',
        'header.wishlist': 'इच्छा-सूची',
        'header.compare': 'तुलना',
        'header.discover': 'अन्वेषण करना',
        'header.deals_events': 'सौदे और घटनाएँ',
        'header.my_hub': 'सती का स्पेस',
        'usermenu.my_profile': 'मेरी प्रोफाइल',
        'usermenu.my_history': 'मेरा इतिहास',
        'usermenu.sati_space': 'सती का स्पेस',
        'usermenu.sati_comparison': 'सती का तुलना एजेंट',
        'usermenu.about_us': 'हमारे बारे में',
        'usermenu.language': 'भाषा',
        'usermenu.logout': 'लॉग आउट',
        'language_modal.title': 'भाषा चुने',
        'trending_categories.title': 'श्रेणी के अनुसार खरीदारी करें',
        'address_selector.delivering_to': 'वितरण हो रहा है',
        'address_selector.change': 'बदलें',
        'sati_search.placeholder': "सती से पूछें... जैसे, '50 डॉलर से कम की लाल टी-शर्ट'",
        'search_results.searching': 'खोजा जा रहा है...',
        'search_results.results_found': '{count} परिणाम मिले',
        'search_results.result_found': '1 परिणाम मिला',
        'search_results.no_products': 'कोई उत्पाद नहीं मिला। कोई दूसरा खोज शब्द आज़माएँ।',
        'search_results.all_categories': 'सभी श्रेणियाँ',
        'sort_dropdown.sort_by': 'क्रमबद्ध करें',
        'product_card.reviews': 'समीक्षाएं',
        'product_description.back_to_results': 'परिणामों पर वापस',
        'product_description.specifications': 'विशेष विवरण',
        'product_description.ai_summary': 'उत्पाद सारांश',
        'product_description.available_at': 'यहाँ उपलब्ध है',
        'product_description.sellers': 'विक्रेता',
        'product_description.average_rating': 'औसत रेटिंग',
        'product_description.total_reviews': 'कुल समीक्षाएं',
        'product_description.price_range': 'मूल्य सीमा',
        'product_description.available_on': 'पर उपलब्ध है',
        'product_description.site': 'साइट',
        'product_description.max_discount': 'अधिकतम छूट',
        'product_description.delivery': 'वितरण',
        'product_description.avg_rating': 'औसत रेटिंग',
        'product_description.view_sellers': 'विक्रेताओं को देखें',
        'product_description.top_reviews': 'शीर्ष-रेटेड समीक्षाएं',
        'seller_page.back_to_product': 'उत्पाद विवरण पर वापस',
        'seller_page.sellers_on': '{siteName} पर विक्रेता',
        'seller_page.filter': 'फ़िल्टर',
        'seller_page.sort_by': 'क्रमबद्ध करें',
        'wishlist.my_wishlist': 'मेरी इच्छा-सूची',
        'wishlist.items': 'आइटम',
        'wishlist.empty_title': 'आपकी इच्छा-सूची खाली है',
        'wishlist.empty_subtitle': 'उन्हें यहाँ देखने के लिए आइटम जोड़ें।',
        'wishlist.total_value': 'कुल इच्छा-सूची मूल्य',
        'wishlist.checkout': 'चेकआउट के लिए आगे बढ़ें',
        'compare.title': 'उत्पादों की तुलना करें',
        'compare.subtitle': 'आपके चयनित आइटम की পাশাপাশি तुलना।',
        'compare.clear_list': 'सूची साफ़ करें',
        'compare.add_more': 'और जोड़ें',
        'compare.empty_title': 'आपकी तुलना सूची खाली है',
        'compare.empty_subtitle': 'तुलना शुरू करने के लिए कम से कम 2 उत्पाद जोड़ें।',
        'compare.continue_shopping': 'खरीदारी जारी रखें',
    },
};


const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [language, setLanguageState] = useState<Language>(() => {
        return (localStorage.getItem('faircart_language') as Language) || 'en';
    });

    const setLanguage = (lang: Language | string) => {
        localStorage.setItem('faircart_language', lang);
        setLanguageState(lang as Language);
    };

    const t = (key: string, replacements: Record<string, string | number> = {}): string => {
        let translation = translations[language]?.[key] || translations['en'][key] || key;
        Object.keys(replacements).forEach(placeholder => {
            translation = translation.replace(`{${placeholder}}`, String(replacements[placeholder]));
        });
        return translation;
    };
    
    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = (): LanguageContextType => {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};
