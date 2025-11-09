
import React, { useState, useMemo, useEffect } from 'react';
import { Product, FilterState, ProductCategory, Subcategory } from '../types';
import { FilterIcon } from './Icons';
import { ProductGrid } from './ProductGrid';
import { SortDropdown } from './SortDropdown';
import { FilterBar } from './FilterBar';
import { FilterModal } from './FilterModal';
import { getCategoryDetails, getTrendingCategories } from '../services/productService';
import { translateTexts } from '../services/translationService';
import { useLanguage } from '../context/AuthContext';
import { TrendingCategory } from '../types';
import { InlineAd } from './InlineAd';

interface SearchResultsProps {
  searchQuery: string;
  products: Product[];
  allProducts: Product[]; // Used to populate filter options
  isLoading: boolean;
  error: string | null;
  onProductSelect: (product: Product) => void;
  isFiltered: boolean;
  filters: FilterState;
  onFilterChange: (newFilters: Partial<FilterState>) => void;
  onClearFilters: () => void;
  onLoadMore: () => void;
  hasMore: boolean;
  totalResults: number;
  currentPage: number;
}

export const SearchResults: React.FC<SearchResultsProps> = ({ 
  searchQuery,
  products, 
  allProducts,
  isLoading, 
  error, 
  onProductSelect, 
  isFiltered, 
  filters,
  onFilterChange,
  onClearFilters,
  onLoadMore,
  hasMore,
  totalResults,
  currentPage
}) => {
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [allCategories, setAllCategories] = useState<TrendingCategory[]>([]);
  const [translatedCategories, setTranslatedCategories] = useState<TrendingCategory[]>([]);
  const [translatedSubcategories, setTranslatedSubcategories] = useState<Subcategory[]>([]);
  const { t, language } = useLanguage();

  const selectedCategory = filters.categories.length === 1 ? filters.categories[0] : null;
  const activeSubcategory = filters.subcategory || null;

  useEffect(() => {
    getTrendingCategories().then(setAllCategories);
  }, []);

  const availableCategories = useMemo(() => {
    const catsInResults = new Set(allProducts.map(p => p.category));
    return allCategories.filter(c => catsInResults.has(c.id));
  }, [allProducts, allCategories]);
  
  useEffect(() => {
    if (selectedCategory) {
        getCategoryDetails(selectedCategory).then(details => {
            setSubcategories(details.subcategories);
        }).catch(() => setSubcategories([]));
    } else {
        setSubcategories([]);
    }
  }, [selectedCategory]);

  useEffect(() => {
    const translate = async () => {
        if(language === 'en') {
            setTranslatedCategories(availableCategories);
            setTranslatedSubcategories(subcategories);
            return;
        }

        const catNames = availableCategories.map(c => c.name);
        const subcatNames = subcategories.map(s => s.name);

        const [translatedCatNames, translatedSubcatNames] = await Promise.all([
            translateTexts(catNames, language),
            translateTexts(subcatNames, language)
        ]);
        
        const translatedCats = availableCategories.map((c, i) => ({ ...c, name: translatedCatNames[i] as TrendingCategory['name'] }));
        const translatedSubCats = subcategories.map((s, i) => ({ ...s, name: translatedSubcatNames[i] }));
        
        setTranslatedCategories(translatedCats);
        setTranslatedSubcategories(translatedSubCats);
    };
    translate();
  }, [availableCategories, subcategories, language]);

  const handleCategorySelect = (category: ProductCategory | null) => {
    onFilterChange({ categories: category ? [category] : [], subcategory: undefined });
  };
  
  const handleSubcategorySelect = (subcategoryName: string | null) => {
    onFilterChange({ subcategory: subcategoryName || undefined });
  };

  const gridTitle = useMemo(() => {
    if (isLoading && products.length === 0) return t('search_results.searching');
    const resultText = totalResults === 1 
      ? t('search_results.result_found') 
      : t('search_results.results_found', { count: totalResults.toLocaleString() });
      
    if (searchQuery) {
        return `${resultText} for "${searchQuery}"`;
    }
    return resultText;
  }, [isLoading, totalResults, products.length, t, searchQuery]);

  if (error) {
    return <div className="text-center text-red-500 mt-8">{error}</div>;
  }
  
  if (allProducts.length === 0 && !isLoading) {
     return (
        <div className="text-center text-slate-500 mt-8">
            {t('search_results.no_products')}
        </div>
    );
  }

  const handleSortChange = (sortBy: FilterState['sortBy']) => {
    onFilterChange({ sortBy });
  };
  
  return (
    <div className="w-full animate-fade-in flex flex-col gap-8">
      {activeModal && (
        <FilterModal
          activeFilter={activeModal}
          onClose={() => setActiveModal(null)}
          filters={filters}
          onApplyFilters={onFilterChange}
          allProducts={allProducts}
          categoryId={filters.categories.length === 1 ? filters.categories[0] : 'electronics'}
        />
      )}
      
      <div className="w-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
          <h2 className="text-xl font-semibold text-slate-800 mb-3 sm:mb-0">{gridTitle}</h2>
          <SortDropdown value={filters.sortBy} onChange={handleSortChange} />
        </div>
        
        <div className="sticky top-[70px] bg-slate-100/80 backdrop-blur-sm z-10 py-4 mb-6 space-y-3 rounded-lg border border-slate-200 p-2">
             <div className="flex items-center gap-2 overflow-x-auto pb-2 category-filter-scroll">
                <button
                    onClick={() => handleCategorySelect(null)}
                    className={`px-4 py-2 text-sm font-semibold rounded-full whitespace-nowrap transition-colors ${selectedCategory === null ? 'bg-accenture-green text-accenture-text' : 'bg-white text-slate-600 hover:bg-slate-200'}`}
                >
                    {t('search_results.all_categories')}
                </button>
                {translatedCategories.map((cat, index) => (
                    <button
                        key={cat.id}
                        onClick={() => handleCategorySelect(availableCategories[index].id)}
                        className={`px-4 py-2 text-sm font-semibold rounded-full whitespace-nowrap transition-colors ${selectedCategory === availableCategories[index].id ? 'bg-accenture-green text-accenture-text' : 'bg-white text-slate-600 hover:bg-slate-200'}`}
                    >
                        {cat.name}
                    </button>
                ))}
            </div>
            {translatedSubcategories.length > 0 && selectedCategory && (
                <div className="flex items-center gap-2 overflow-x-auto pb-2 category-filter-scroll border-t border-slate-200 pt-3 animate-fade-in" style={{animationDuration: '300ms'}}>
                     <button
                        onClick={() => handleSubcategorySelect(null)}
                        className={`px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap transition-colors ${activeSubcategory === null ? 'bg-slate-700 text-white' : 'bg-white text-slate-600 hover:bg-slate-200'}`}
                    >
                        All {translatedCategories.find(c => c.id === selectedCategory)?.name}
                    </button>
                    {translatedSubcategories.map((sub, index) => (
                         <button
                            key={sub.id}
                            onClick={() => handleSubcategorySelect(subcategories[index].name)}
                            className={`px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap transition-colors ${activeSubcategory === subcategories[index].name ? 'bg-slate-700 text-white' : 'bg-white text-slate-600 hover:bg-slate-200'}`}
                        >
                            {sub.name}
                        </button>
                    ))}
                </div>
            )}
        </div>

        <FilterBar
          filters={filters}
          onOpenModal={setActiveModal}
          onClearFilters={onClearFilters}
          isFiltered={isFiltered}
          productCount={totalResults}
        />

        <div className="mt-6">
          <ProductGrid
              products={products}
              isLoading={isLoading}
              onProductSelect={onProductSelect}
              onLoadMore={onLoadMore}
              hasMore={hasMore}
              totalResults={totalResults}
              adSlot={currentPage === 1 ? <InlineAd /> : undefined}
          />
        </div>
      </div>
    </div>
  );
};
