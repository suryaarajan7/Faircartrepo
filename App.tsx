

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { SearchResults } from './components/SearchResults';
import { WishlistPage } from './components/WishlistPage';
import { WishlistProvider } from './context/WishlistContext';
import { PreferencesProvider } from './context/PreferencesContext';
import { AuthProvider, useAuth, LanguageProvider, useLanguage, GenderProvider, useGender } from './context/AuthContext';
import { CompareProvider, useCompare } from './context/CompareContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { Product, ChatMessage, FilterState, ProductCategory, Listing, View, MenuCategory, MenuSubcategory } from './types';
import { initializeProducts, searchProducts } from './services/productService';
import { getMenuCategories } from './services/menuData';
import { translateProduct } from './services/translationService';
import { Footer } from './components/Footer';
import { ProductDescriptionPage } from './components/ProductDescriptionPage';
import { SiteSellerSelectionPage } from './components/SiteSellerSelectionPage';
import { TrendingCategories } from './components/TrendingCategories';
import { Preferences } from './components/Preferences';
import { Profile } from './components/Profile';
import { Login } from './components/Login';
import { SignUp } from './components/SignUp';
import { Onboarding } from './components/Onboarding';
import { CategoryPage } from './components/CategoryPage';
import { SubcategoryPage } from './components/SubcategoryPage';
import { ComparePage } from './components/ComparePage';
import { Toast } from './components/Toast';
import { SatiVoiceController } from './components/Sati';
import { TrendingPage } from './components/TrendingPage';
import { ManageAddressesPage } from './components/ManageAddressesPage';
import { AnimatedLogo } from './components/AnimatedLogo';
import { AIAssistantHubPage } from './components/AIAssistantHubPage';
import { RecommendedForYou } from './components/RecommendedForYou';
import { LanguageModal } from './components/modals/AddressModal';
import { UnboxPage } from './components/UnboxPage';
import { FloatingCompareButton } from './components/FloatingCompareButton';
import { SatiCompareModal } from './components/SatiCompareModal';
import { UnboxCarousel } from './components/UnboxCarousel';
import { CategoryMenu } from './components/CategoryMenu';
import { useRecentSearches } from './hooks/useRecentSearches';
import { TrendingProducts } from './components/TrendingProducts';
import { NewArrivals } from './components/NewArrivals';
import { HomeSearch } from './components/HomeSearch';
import { HistoryPage } from './components/HistoryPage';
import { SatiSpacePage } from './components/SatiSpacePage';
import { HomeContentToggle } from './components/HomeContentToggle';
import { CuratedPickSection } from './components/CuratedPickSection';
import { AdvertiseWithUsBanner } from './components/AdvertiseWithUsBanner';
import { AboutUsPage } from './components/AboutUsPage';

type AuthView = 'LOGIN' | 'SIGN_UP';

const initialFilterState: FilterState = {
  priceRange: { min: null, max: null },
  categories: [],
  brands: [],
  colors: [],
  sizes: [],
  minRating: null,
  inStockOnly: false,
  sortBy: 'relevance',
  deliveryTime: [],
  minDiscount: null,
  sellers: [],
};

const PAGE_LIMIT = 20;

const AuthenticatedApp: React.FC = () => {
  const [isDataInitialized, setIsDataInitialized] = useState(false);
  const [initializationError, setInitializationError] = useState<string | null>(null);

  const [currentView, setCurrentView] = useState<View>('SEARCH');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | null>(null);
  
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedSite, setSelectedSite] = useState<string | null>(null);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [currentFilters, setCurrentFilters] = useState<Partial<FilterState>>({});
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searchPage, setSearchPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingSearch, setIsLoadingSearch] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isPerformingSearch, setIsPerformingSearch] = useState(false);
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);

  // Home Page State
  const [homeView, setHomeView] = useState<'trending' | 'new_arrivals'>('trending');

  // Category Menu State
  const [menuCategories, setMenuCategories] = useState<MenuCategory[]>([]);
  const [selectedMenuData, setSelectedMenuData] = useState<{ category: MenuCategory; subcategory: MenuSubcategory } | null>(null);

  // Translation State
  const { language, setLanguage, t } = useLanguage();
  const { gender } = useGender();
  const { showToast } = useToast();
  const [translatedSearchResults, setTranslatedSearchResults] = useState<Product[]>([]);
  const [allProductsForFilters, setAllProductsForFilters] = useState<Product[]>([]);

  const { recentSearches, addSearch, clearSearches } = useRecentSearches();

  // Voice State
  const [satiReply, setSatiReply] = useState<string | null>(null);
  const [isSatiReplying, setIsSatiReplying] = useState(false);
  const [isVoiceCallActive, setIsVoiceCallActive] = useState(false);

  // Compare Modal State
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const { compareList } = useCompare();
  
  const mergedFilters = useMemo<FilterState>(() => ({
    ...initialFilterState,
    ...currentFilters,
    priceRange: {
      ...(initialFilterState.priceRange),
      ...(currentFilters.priceRange || {}),
    },
  }), [currentFilters]);
  
  // Effect to initialize data on mount
  useEffect(() => {
    const init = async () => {
      try {
        setInitializationError(null);
        await initializeProducts();
        const menuData = await getMenuCategories();
        setMenuCategories(menuData);
        setIsDataInitialized(true);
      } catch (err) {
        console.error("Initialization failed:", err);
        setInitializationError("Failed to load product data. Please refresh the page.");
      }
    };
    init();
  }, []);

  const handleSearch = useCallback(async (query: string, newFilters: Partial<FilterState> = {}, page = 1) => {
    setIsLoadingSearch(true);
    setIsPerformingSearch(true);
    setSearchError(null);
    setSearchQuery(query);
    setCurrentView('SEARCH'); // Always go to search results view on search

    const combinedFilters = { ...currentFilters, ...newFilters };
    setCurrentFilters(combinedFilters);
    addSearch(query);

    try {
      // Fetch all matching products for filter derivation on first page load
      if (page === 1) {
          const { products: allFiltered } = await searchProducts({ query, filters: combinedFilters, limit: 1000 });
          setAllProductsForFilters(allFiltered);
      }
      
      const { products, pagination } = await searchProducts({ query, filters: combinedFilters, page, limit: PAGE_LIMIT });
      setSearchResults(page === 1 ? products : prev => [...prev, ...products]);
      setTotalResults(pagination.total);
      setHasMore(page < pagination.pages);
      setSearchPage(page);
    } catch (err) {
      setSearchError("An error occurred during search.");
    } finally {
      setIsLoadingSearch(false);
    }
  }, [currentFilters, addSearch]);

  const handleLoadMore = useCallback(() => {
    if (hasMore && !isLoadingSearch) {
      handleSearch(searchQuery, {}, searchPage + 1);
    }
  }, [hasMore, isLoadingSearch, handleSearch, searchQuery, searchPage]);

  const handleFilterChange = useCallback((newFilters: Partial<FilterState>) => {
    handleSearch(searchQuery, newFilters, 1);
  }, [handleSearch, searchQuery]);

  const handleClearFilters = useCallback(() => {
    setCurrentFilters({});
    handleSearch(searchQuery, {}, 1);
  }, [handleSearch, searchQuery]);

  const handleProductSelect = useCallback((product: Product) => {
    setSelectedProduct(product);
    setCurrentView('PRODUCT_DESCRIPTION');
  }, []);
  
  const handleSiteSelect = useCallback((siteName: string) => {
    setSelectedSite(siteName);
    setCurrentView('SELLER_SELECTION');
  }, []);

  const handleGoHome = useCallback(() => {
    setIsPerformingSearch(false);
    setSearchQuery('');
    setCurrentFilters({});
    setCurrentView('SEARCH');
  }, []);

  const handleCategoryNav = (categoryId: ProductCategory) => {
    setSelectedCategory(categoryId);
    setCurrentView('CATEGORY');
  };
  
  const handleSubcategoryNav = (subcategory: MenuSubcategory, category: MenuCategory) => {
    setSelectedMenuData({ subcategory, category });
    setCurrentView('SUBCATEGORY_PRODUCTS');
  }

  const handleSatiCommand = useCallback((command: { name: string, args: any }) => {
    console.log("Sati Command Received:", command);
    // Future implementation: Execute commands like search, navigation, etc.
  }, []);

  // Effect for product translation when language changes
  useEffect(() => {
    if (isPerformingSearch && searchResults.length > 0) {
      if (language === 'en') {
        setTranslatedSearchResults(searchResults);
        return;
      }
      // Show loading state for translation
      const translateAll = async () => {
        const translated = await Promise.all(searchResults.map(p => translateProduct(p, language)));
        setTranslatedSearchResults(translated);
      };
      translateAll();
    }
  }, [searchResults, language, isPerformingSearch]);
  
  const displayedSearchResults = useMemo(() => {
    return isPerformingSearch ? (language === 'en' ? searchResults : translatedSearchResults) : [];
  }, [isPerformingSearch, language, searchResults, translatedSearchResults]);

  if (!isDataInitialized) {
    return <div className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-white"><AnimatedLogo /><p className="font-semibold text-slate-600">{initializationError || "Initializing FairCart..."}</p></div>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header 
        currentView={currentView}
        setCurrentView={setCurrentView}
        onGoHome={handleGoHome}
        onOpenLanguageModal={() => setIsLanguageModalOpen(true)}
        onShowAbout={() => setCurrentView('ABOUT_US')}
      />
      
      {isLanguageModalOpen && <LanguageModal onClose={() => setIsLanguageModalOpen(false)} />}
      
      <main className="container mx-auto px-4 md:px-6 py-8 flex-grow">
        {currentView === 'SEARCH' ? (
          isPerformingSearch ? (
            <SearchResults
              searchQuery={searchQuery}
              products={displayedSearchResults}
              allProducts={allProductsForFilters}
              isLoading={isLoadingSearch && searchPage === 1}
              error={searchError}
              onProductSelect={handleProductSelect}
              isFiltered={Object.keys(currentFilters).length > 0}
              filters={mergedFilters}
              onFilterChange={handleFilterChange}
              onClearFilters={handleClearFilters}
              onLoadMore={handleLoadMore}
              hasMore={hasMore}
              totalResults={totalResults}
              currentPage={searchPage}
            />
          ) : (
            <div className="space-y-12">
              <HomeSearch onSearch={handleSearch} />
              
              <AdvertiseWithUsBanner />
              <CuratedPickSection onProductSelect={handleProductSelect} />

              <div className="border-t border-slate-200 my-12"></div>

              <HomeContentToggle activeView={homeView} onViewChange={setHomeView} />

              {homeView === 'trending' ? (
                <TrendingProducts onProductSelect={handleProductSelect} />
              ) : (
                <NewArrivals onProductSelect={handleProductSelect} />
              )}
              
              <UnboxCarousel />
              <TrendingCategories onProductSelect={handleProductSelect} />
            </div>
          )
        ) : currentView === 'PRODUCT_DESCRIPTION' && selectedProduct ? (
          <ProductDescriptionPage 
            product={selectedProduct} 
            onBack={() => setCurrentView('SEARCH')} 
            onSiteSelect={handleSiteSelect}
          />
        ) : currentView === 'SELLER_SELECTION' && selectedProduct && selectedSite ? (
          <SiteSellerSelectionPage 
            product={selectedProduct}
            siteName={selectedSite}
            onBack={() => setCurrentView('PRODUCT_DESCRIPTION')}
          />
        ) : currentView === 'WISHLIST' ? (
           <WishlistPage onViewItem={(p) => handleProductSelect(p)} />
        ) : currentView === 'PREFERENCES' ? (
            <Preferences onBack={() => setCurrentView('PROFILE')} />
        ) : currentView === 'PROFILE' ? (
            <Profile onBack={handleGoHome} setCurrentView={setCurrentView} />
        ) : currentView === 'CATEGORY' && selectedCategory ? (
            <CategoryPage 
              categoryId={selectedCategory} 
              onProductSelect={handleProductSelect}
              onBack={handleGoHome}
              onSubcategoryNav={handleSubcategoryNav}
              onSearch={handleSearch}
              setCurrentView={setCurrentView}
            />
        ) : currentView === 'SUBCATEGORY_PRODUCTS' && selectedMenuData ? (
            <SubcategoryPage
                category={selectedMenuData.category}
                subcategory={selectedMenuData.subcategory}
                onProductSelect={handleProductSelect}
                onBack={() => handleCategoryNav(selectedMenuData.category._id)}
                onSearch={handleSearch}
            />
        ) : currentView === 'COMPARE' ? (
            <ComparePage onContinueShopping={handleGoHome} onProductSelect={handleProductSelect}/>
        ) : currentView === 'TRENDING' ? (
            <TrendingPage onProductSelect={handleProductSelect} />
        ) : currentView === 'MANAGE_ADDRESSES' ? (
            <ManageAddressesPage onBack={() => setCurrentView('PROFILE')} />
        ) : currentView === 'UNBOX' ? (
            <UnboxPage onProductSelect={handleProductSelect} />
        ) : currentView === 'SATI_SPACE' ? (
            <SatiSpacePage onBack={handleGoHome} />
        ) : currentView === 'HISTORY' ? (
            <HistoryPage onBack={() => setCurrentView('PROFILE')} onProductSelect={handleProductSelect} />
        ) : currentView === 'ABOUT_US' ? (
            <AboutUsPage onBack={handleGoHome} />
        ) : null }
      </main>
      
       <div className="sticky bottom-6 w-full flex justify-center items-center z-30 pointer-events-none">
        <div className="flex items-end gap-4 pointer-events-auto">
          <FloatingCompareButton onClick={() => setCurrentView('COMPARE')} />
          <CategoryMenu categories={menuCategories} onCategorySelect={handleCategoryNav} />
          <SatiVoiceController 
            currentQuery={searchQuery} 
            currentFilters={currentFilters}
            totalResults={totalResults}
            onSatiCommand={handleSatiCommand}
            onLiveTranscriptUpdate={(t) => setSatiReply(t)}
          />
        </div>
      </div>

      <Footer />
    </div>
  );
};

const App: React.FC = () => {
  const [authView, setAuthView] = useState<AuthView>('LOGIN');
  const { isAuthenticated, user, isLoading } = useAuth();
  
  if (isLoading) {
    return <div className="fixed inset-0 flex items-center justify-center bg-white"><AnimatedLogo /></div>;
  }
  
  if (isAuthenticated) {
    if (user && !user.location) {
        return <Onboarding />;
    }
    return <AuthenticatedApp />;
  }

  return authView === 'LOGIN' ? (
    <Login onSwitchToSignUp={() => setAuthView('SIGN_UP')} />
  ) : (
    <SignUp onSwitchToLogin={() => setAuthView('LOGIN')} />
  );
}

const Root: React.FC = () => (
  <AuthProvider>
    <GenderProvider>
      <LanguageProvider>
        <ToastProvider>
          <WishlistProvider>
            <CompareProvider>
              <PreferencesProvider>
                <App />
              </PreferencesProvider>
            </CompareProvider>
          </WishlistProvider>
          <Toast />
        </ToastProvider>
      </LanguageProvider>
    </GenderProvider>
  </AuthProvider>
);

export default Root;