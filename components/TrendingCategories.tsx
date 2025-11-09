import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Product, ProductCategory, MenuCategory, FilterState } from '../types';
import { getMenuCategories } from '../services/menuData';
import { searchProducts } from '../services/productService';
import { translateTexts } from '../services/translationService';
import { useLanguage, useGender } from '../context/AuthContext';
import { HomePageProductOverview } from './HomePageProductOverview';

interface TrendingCategoriesProps {
  onProductSelect: (product: Product) => void;
}

const PRODUCTS_PER_PAGE = 10;

const LoadingSkeleton: React.FC = () => (
  <div className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse w-full h-full">
    <div className="w-full aspect-square bg-slate-300"></div>
    <div className="p-3">
      <div className="h-4 bg-slate-300 rounded w-3/4 mb-2"></div>
      <div className="h-4 bg-slate-300 rounded w-1/2 mb-4"></div>
      <div className="h-6 bg-slate-300 rounded w-full"></div>
    </div>
  </div>
);

export const TrendingCategories: React.FC<TrendingCategoriesProps> = ({ onProductSelect }) => {
  const [allCategories, setAllCategories] = useState<MenuCategory[]>([]);
  const [translatedCategories, setTranslatedCategories] = useState<MenuCategory[]>([]);
  const [activeCategory, setActiveCategory] = useState<ProductCategory | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoadingCategories, setIsLoadingCategories] = useState<boolean>(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const { t, language } = useLanguage();
  const { gender } = useGender();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setIsLoadingCategories(true);
        const results = await getMenuCategories();
        setAllCategories(results);
      } catch (error) {
        console.error('Failed to fetch trending categories:', error);
      } finally {
        setIsLoadingCategories(false);
      }
    };
    fetchCategories();
  }, []);

  const displayedCategories = useMemo(() => {
    if (gender === 'all') return allCategories;
    
    return allCategories
      .map(cat => ({
        ...cat,
        subcategories: cat.subcategories.filter(sub => !sub.gender || sub.gender === gender)
      }))
      .filter(cat => cat.subcategories.length > 0);
  }, [allCategories, gender]);
  
  useEffect(() => {
      if (!activeCategory && displayedCategories.length > 0) {
          setActiveCategory(displayedCategories[0]._id);
      } else if (activeCategory && !displayedCategories.some(c => c._id === activeCategory)) {
          setActiveCategory(displayedCategories.length > 0 ? displayedCategories[0]._id : null);
      }
  }, [displayedCategories, activeCategory]);

  useEffect(() => {
    if (language === 'en') {
      setTranslatedCategories(displayedCategories);
      return;
    }
    if (displayedCategories.length > 0) {
      const names = displayedCategories.map(c => c.category);
      translateTexts(names, language).then(translatedNames => {
        const newTranslatedCategories = displayedCategories.map((cat, index) => ({
          ...cat,
          category: translatedNames[index]
        }));
        setTranslatedCategories(newTranslatedCategories);
      });
    } else {
        setTranslatedCategories([]);
    }
  }, [displayedCategories, language]);
  
  const fetchProductsForCategory = useCallback(async (categoryId: ProductCategory, pageNum: number) => {
    setIsLoading(true);
    try {
        const filters: Partial<FilterState> = { categories: [categoryId], sortBy: 'trending' };
        if (gender !== 'all') {
            filters.gender = gender;
        }
        const { products: fetchedProducts, pagination } = await searchProducts({
            query: '',
            filters,
            page: pageNum,
            limit: PRODUCTS_PER_PAGE,
        });
        setProducts(prev => pageNum === 1 ? fetchedProducts : [...prev, ...fetchedProducts]);
        setHasMore(pageNum < pagination.pages);
    } catch (error) {
        console.error(`Failed to fetch products for category ${categoryId}:`, error);
    } finally {
        setIsLoading(false);
    }
  }, [gender]);

  useEffect(() => {
      if (activeCategory) {
          setProducts([]);
          setPage(1);
          setHasMore(true);
          fetchProductsForCategory(activeCategory, 1);
      }
  }, [activeCategory, fetchProductsForCategory]);


  const handleLoadMore = () => {
    if (activeCategory) {
        const nextPage = page + 1;
        setPage(nextPage);
        fetchProductsForCategory(activeCategory, nextPage);
    }
  };

  const activeCategoryName = useMemo(() => {
    return translatedCategories.find(c => c._id === activeCategory)?.category || activeCategory;
  }, [activeCategory, translatedCategories]);


  return (
    <div className="w-full">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold tracking-tight text-slate-800">{t('trending_categories.title')}</h2>
        <p className="text-slate-500 mt-1">Explore top products across our most popular categories</p>
      </div>

      
      {isLoadingCategories ? (
        <div className="flex justify-center gap-3 overflow-x-auto category-filter-scroll pb-2">
            {Array.from({length: 5}).map((_, i) => <div key={i} className="animate-pulse flex-shrink-0"><div className="w-28 h-10 bg-slate-200 rounded-full"></div></div>)}
        </div>
      ) : (
        <div className="flex justify-center gap-3 overflow-x-auto category-filter-scroll pb-2">
            {translatedCategories.map((category, index) => (
                <button
                    key={category._id}
                    onClick={() => setActiveCategory(displayedCategories[index]._id)}
                    className={`px-4 py-2 text-sm font-semibold rounded-full whitespace-nowrap transition-colors shadow-sm border ${
                        activeCategory === displayedCategories[index]._id
                        ? 'bg-accenture-green text-accenture-text border-accenture-green-dark'
                        : 'bg-white text-slate-600 hover:bg-slate-100 border-slate-200'
                    }`}
                >
                    {category.category}
                </button>
            ))}
        </div>
      )}
      
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6 mt-8">
        {products.map((product) => (
          <HomePageProductOverview key={product.id} product={product} onSelect={onProductSelect} />
        ))}
        {isLoading && Array.from({ length: 5 }).map((_, i) => <LoadingSkeleton key={`loading-${i}`} />)}
      </div>

      {!isLoading && products.length === 0 && (
          <div className="text-center py-8 text-slate-500">
              <p>No products found in this category.</p>
          </div>
      )}

      {hasMore && !isLoading && (
        <div className="text-center mt-8">
          <button
            onClick={handleLoadMore}
            className="px-8 py-3 bg-white border-2 border-slate-300 text-slate-700 font-semibold rounded-lg shadow-sm hover:bg-slate-100 transition-all hover:shadow-md"
          >
            Load More in {activeCategoryName}
          </button>
        </div>
      )}

    </div>
  );
};
