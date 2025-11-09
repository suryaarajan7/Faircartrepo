import React from 'react';
import { useCompare } from '../context/CompareContext';
import { Product } from '../types';
import { CompareIcon, TrashIcon, ShoppingBagIcon } from './Icons';
import { useAuth, useLanguage } from '../context/AuthContext';
import { formatCurrency } from '../utils/formatting';
import { FairComparisonAgent } from './FairComparisonAgent';
import { ProductImage } from './ProductImage';

interface ComparePageProps {
    onContinueShopping: () => void;
    onProductSelect: (product: Product) => void;
}

const StarRating: React.FC<{ rating: number }> = ({ rating }) => (
  <div className="flex items-center">
    {[...Array(5)].map((_, i) => (
      <svg key={i} className={`w-4 h-4 ${i < Math.round(rating) ? 'text-amber-400' : 'text-slate-300'}`} fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ))}
  </div>
);

const DesktopCompareTable: React.FC<{ products: Product[], onRemove: (id: string) => void, currency: string }> = ({ products, onRemove, currency }) => {
    const specKeys = Array.from(new Set(products.flatMap(p => p.specifications.map(s => s.key))));

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-sm text-left border-collapse">
                <thead>
                    <tr className="border-b-2 border-slate-300">
                        <th className="p-4 w-48 font-semibold text-slate-600">Feature</th>
                        {products.map(p => (
                            <th key={p.id} className="p-4 w-64">
                                <div className="flex flex-col items-center text-center">
                                    <ProductImage src={p.images && p.images.length > 0 ? p.images[0] : ''} alt={p.name} className="w-24 h-24 rounded-md mb-2" />
                                    <p className="font-bold text-slate-800">{p.name}</p>
                                </div>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                    <tr className="bg-slate-50">
                        <td className="p-4 font-semibold">Price Range</td>
                        {products.map(p => <td key={p.id} className="p-4 font-bold text-accenture-text">{formatCurrency(p.priceRange.min, currency)} - {formatCurrency(p.priceRange.max, currency)}</td>)}
                    </tr>
                    <tr>
                        <td className="p-4 font-semibold">Rating</td>
                        {products.map(p => <td key={p.id} className="p-4"><div className="flex items-center gap-1"><StarRating rating={p.cumulativeRating} /> ({p.cumulativeRating.toFixed(1)})</div></td>)}
                    </tr>
                    <tr>
                        <td className="p-4 font-semibold">Brand</td>
                        {products.map(p => <td key={p.id} className="p-4">{p.brand}</td>)}
                    </tr>
                    {specKeys.map(key => (
                        <tr key={key}>
                            <td className="p-4 font-semibold">{key}</td>
                            {products.map(p => {
                                const spec = p.specifications.find(s => s.key === key);
                                return <td key={p.id} className="p-4">{spec ? spec.value : '-'}</td>
                            })}
                        </tr>
                    ))}
                     <tr className="bg-slate-50">
                        <td className="p-4 font-semibold">Actions</td>
                        {products.map(p => (
                             <td key={p.id} className="p-4 text-center">
                                <button onClick={() => onRemove(p.id)} className="flex items-center justify-center gap-2 w-full px-3 py-2 text-sm font-semibold text-red-600 bg-red-100 rounded-md hover:bg-red-200 transition-colors">
                                    <TrashIcon className="w-4 h-4"/> Remove
                                </button>
                            </td>
                        ))}
                    </tr>
                </tbody>
            </table>
        </div>
    )
}

const MobileCompareCards: React.FC<{ products: Product[], onRemove: (id: string) => void, currency: string }> = ({ products, onRemove, currency }) => (
    <div className="flex space-x-4 overflow-x-auto pb-4 -mx-4 px-4">
        {products.map(p => (
            <div key={p.id} className="flex-shrink-0 w-72 bg-white rounded-lg shadow-md border border-slate-200 p-4">
                <ProductImage src={p.images && p.images.length > 0 ? p.images[0] : ''} alt={p.name} className="w-full h-40 rounded-md mb-3"/>
                <h3 className="font-bold text-slate-800 mb-2">{p.name}</h3>
                <div className="space-y-2 text-sm">
                    <p><span className="font-semibold">Price:</span> <span className="font-bold text-accenture-text">{formatCurrency(p.priceRange.min, currency)}</span></p>
                    <p className="flex items-center gap-1"><span className="font-semibold">Rating:</span> <StarRating rating={p.cumulativeRating} /> ({p.cumulativeRating.toFixed(1)})</p>
                    <p><span className="font-semibold">Brand:</span> {p.brand}</p>
                    {p.specifications.map(spec => (
                        <p key={spec.key}><span className="font-semibold">{spec.key}:</span> {spec.value}</p>
                    ))}
                </div>
                <button onClick={() => onRemove(p.id)} className="mt-4 flex items-center justify-center gap-2 w-full px-3 py-2 text-sm font-semibold text-red-600 bg-red-100 rounded-md hover:bg-red-200 transition-colors">
                    <TrashIcon className="w-4 h-4"/> Remove
                </button>
            </div>
        ))}
    </div>
)

export const ComparePage: React.FC<ComparePageProps> = ({ onContinueShopping, onProductSelect }) => {
  const { compareList, removeFromCompare, clearCompareList } = useCompare();
  const { user } = useAuth();
  const { t } = useLanguage();
  const currency = user?.currency || 'USD';

  if (compareList.length < 2) {
    return (
      <div className="text-center text-slate-500 mt-16 w-full animate-fade-in">
        <CompareIcon className="w-16 h-16 mx-auto text-slate-400" />
        <h2 className="mt-4 text-2xl font-bold text-slate-700">{t('compare.empty_title')}</h2>
        <p className="mt-2">{t('compare.empty_subtitle')}</p>
        <button onClick={onContinueShopping} className="mt-6 flex items-center justify-center gap-2 mx-auto px-6 py-3 font-semibold text-slate-800 bg-accenture-green rounded-md hover:bg-accenture-green-dark">
            <ShoppingBagIcon className="w-5 h-5" />
            {t('compare.continue_shopping')}
        </button>
      </div>
    );
  }

  return (
     <div className="w-full max-w-7xl mx-auto animate-fade-in">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div>
                <h1 className="text-3xl font-bold text-slate-800">{t('compare.title')} ({compareList.length}/5)</h1>
                <p className="text-slate-500 mt-1">{t('compare.subtitle')}</p>
            </div>
            <div className="flex items-center gap-2">
                 <button onClick={clearCompareList} className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-red-600 bg-red-100 rounded-md hover:bg-red-200 transition-colors">
                    <TrashIcon className="w-4 h-4"/> {t('compare.clear_list')}
                </button>
                <button onClick={onContinueShopping} className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-slate-800 bg-accenture-green rounded-md hover:bg-accenture-green-dark">
                    {t('compare.add_more')}
                </button>
            </div>
        </div>
        
        <div className="hidden md:block bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden">
           <DesktopCompareTable products={compareList} onRemove={removeFromCompare} currency={currency} />
        </div>
        
        <div className="md:hidden">
            <MobileCompareCards products={compareList} onRemove={removeFromCompare} currency={currency} />
        </div>

        <div className="mt-12">
            <FairComparisonAgent products={compareList} />
        </div>

    </div>
  );
};