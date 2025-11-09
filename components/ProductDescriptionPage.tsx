
import React, { useState, useEffect, FormEvent, useRef } from 'react';
import { Product, SiteDetails, Review, ProductGroup, AiProductSummary, ChatMessage } from '../types';
import { useAuth, useLanguage } from '../context/AuthContext';
import { ArrowLeftIcon, BotIcon, SendIcon, WarningIcon } from './Icons';
import { getGroupedProductDetails, getAiProductSummary, getAiProductFollowUp } from '../services/productService';
import { formatCurrency } from '../utils/formatting';
import { AddToCompareButton } from './AddToCompareButton';
import { ProductImage } from './ProductImage';
import { ShareButton } from './ShareButton';
import { BottomPageAd } from './BottomPageAd';

type SummaryState = 'IDLE' | 'LOADING' | 'DISPLAYED' | 'ERROR';

const StarRating: React.FC<{ rating: number, starSize?: string }> = ({ rating, starSize = 'w-5 h-5' }) => (
  <div className="flex items-center">
    {[...Array(5)].map((_, i) => {
        const starFill = rating >= i + 1 ? 1 : rating > i ? (rating - i) : 0;
        return (
            <div key={i} className="relative">
                <svg className={`${starSize} text-slate-300`} fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <div className="absolute top-0 left-0 h-full overflow-hidden" style={{ width: `${starFill * 100}%` }}>
                    <svg className={`${starSize} text-amber-400`} fill="currentColor" viewBox="0 0 20 20">
                       <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                </div>
            </div>
        )
    })}
  </div>
);

const MarkdownRenderer: React.FC<{ text: string }> = ({ text }) => {
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
    return (
        <p className="text-slate-600 leading-relaxed">
            {parts.map((part, index) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                    return <strong key={index} className="font-bold text-slate-700">{part.slice(2, -2)}</strong>;
                }
                if (part.startsWith('*') && part.endsWith('*')) {
                    return <em key={index} className="italic">{part.slice(1, -1)}</em>;
                }
                return <span key={index}>{part}</span>;
            })}
        </p>
    );
};

const SellerSiteRow: React.FC<{ site: SiteDetails, onSiteSelect: (siteName: string) => void }> = ({ site, onSiteSelect }) => {
    const { user } = useAuth();
    const { t } = useLanguage();
    const currency = user?.currency || 'USD';
    
    return (
        <tr onClick={() => onSiteSelect(site.name)} className="hover:bg-slate-100 cursor-pointer transition-colors group">
            <td className="p-4 font-semibold text-slate-800"><span className="inline-block bg-slate-200 px-3 py-1 rounded-full text-sm">{site.name}</span></td>
            <td className="p-4 text-slate-600">{formatCurrency(site.startingPrice, currency)} - {formatCurrency(site.endingPrice, currency)}</td>
            <td className="p-4 text-slate-600">
                {site.highestDiscount > 0 ? <span className="font-semibold text-red-600">{site.highestDiscount}%</span> : '-'}
            </td>
            <td className="p-4 text-slate-600">{site.fastestDelivery} days</td>
            <td className="p-4 text-slate-600 flex items-center gap-1">
                <StarRating rating={site.averageRating} starSize="w-4 h-4" />
                <span>({site.averageRating.toFixed(1)})</span>
            </td>
            <td className="p-4 text-right">
                <button className="px-4 py-2 text-sm font-semibold text-slate-800 bg-accenture-green rounded-md group-hover:bg-accenture-green-dark transition-colors">
                    {t('product_description.view_sellers')}
                </button>
            </td>
        </tr>
    );
};

const AggregatedReviews: React.FC<{ reviews: Review[] }> = ({ reviews }) => {
    const { t } = useLanguage();
    if (reviews.length === 0) return null;

    return (
        <div className="mt-12">
            <h2 className="text-2xl font-bold text-slate-800 mb-4">{t('product_description.top_reviews')}</h2>
            <div className="space-y-6">
                {reviews.sort((a,b) => b.rating - a.rating).slice(0, 5).map(review => (
                    <div key={review.id} className="p-4 bg-white rounded-lg shadow border border-slate-200">
                        <div className="flex items-center justify-between mb-2">
                             <div className="flex items-center gap-2">
                                <StarRating rating={review.rating} starSize="w-4 h-4" />
                                <span className="font-bold text-slate-800">{review.author}</span>
                            </div>
                            <span className="text-xs text-white bg-slate-400 px-2 py-1 rounded-full">{review.source}</span>
                        </div>
                        <p className="text-slate-600">{review.text}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

interface ProductDescriptionPageProps {
  product: Product;
  onBack: () => void;
  onSiteSelect: (siteName: string) => void;
}

export const ProductDescriptionPage: React.FC<ProductDescriptionPageProps> = ({ product, onBack, onSiteSelect }) => {
    const [productGroup, setProductGroup] = useState<ProductGroup | null>(null);
    const [summaryState, setSummaryState] = useState<SummaryState>('IDLE');
    const [aiSummary, setAiSummary] = useState<AiProductSummary | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [followUpQuery, setFollowUpQuery] = useState('');
    const [isFollowUpLoading, setIsFollowUpLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const { user } = useAuth();
    const { language, t } = useLanguage();
    const currency = user?.currency || 'USD';

    useEffect(() => {
        if (!product || !product.id) {
            setError("Product data is incomplete. Please go back and try again.");
            setIsLoading(false);
            return;
        }
        const fetchGroup = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const groupData = await getGroupedProductDetails(product.id);
                setProductGroup(groupData);
            } catch (err) {
                console.error("Failed to fetch product details:", err);
                setError("Could not load product details. Please try again.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchGroup();
        // Reset AI summary when product changes
        setSummaryState('IDLE');
        setAiSummary(null);
        setChatHistory([]);
    }, [product]);
    
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [chatHistory, isFollowUpLoading, aiSummary]);


    const handleRequestSummary = async () => {
        if (summaryState !== 'IDLE' || !product) return;
        setSummaryState('LOADING');
        try {
            const summaryData = await getAiProductSummary(product, language);
            setAiSummary(summaryData);
            setSummaryState('DISPLAYED');
        } catch (err) {
            setSummaryState('ERROR');
            console.error(err);
        }
    };
    
    const handleFollowUpSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const trimmedQuery = followUpQuery.trim();
        if (!trimmedQuery || isFollowUpLoading) return;

        const userMessage: ChatMessage = {
            id: `user-${Date.now()}`,
            text: trimmedQuery,
            sender: 'user',
        };

        setChatHistory(prev => [...prev, userMessage]);
        setFollowUpQuery('');
        setIsFollowUpLoading(true);

        try {
            const aiResponseText = await getAiProductFollowUp(product, chatHistory, trimmedQuery);
            const aiMessage: ChatMessage = {
                id: `ai-${Date.now()}`,
                text: aiResponseText,
                sender: 'ai',
            };
            setChatHistory(prev => [...prev, aiMessage]);
        } catch (error) {
            console.error("Follow-up submission failed", error);
            const errorMessage: ChatMessage = {
                id: `error-${Date.now()}`,
                text: "Sorry, I couldn't get a response. Please try again.",
                sender: 'ai',
            };
            setChatHistory(prev => [...prev, errorMessage]);
        } finally {
            setIsFollowUpLoading(false);
        }
    };

    if (isLoading) {
        return <div className="text-center p-8">Consolidating product info from all sellers...</div>
    }

    if (!product || error || !productGroup) {
        return <div className="text-center text-red-500 p-8">{error || 'Product not found.'}</div>;
    }

    const { aggregated, name, bestImage, products } = productGroup;

    return (
        <div className="w-full max-w-6xl mx-auto animate-fade-in">
            <button 
                onClick={onBack} 
                className="inline-flex items-center gap-1.5 mb-6 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-accenture-green rounded-md px-2 py-1 -ml-2"
            >
                <ArrowLeftIcon className="w-4 h-4" />
                {t('product_description.back_to_results')}
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                <div>
                    <ProductImage src={bestImage} alt={name} className="w-full rounded-lg shadow-lg aspect-square" />
                </div>
                <div>
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                         <h1 className="text-3xl lg:text-4xl font-bold text-slate-800">{name}</h1>
                         <div className="flex-shrink-0 pt-2 flex items-center gap-2">
                            <ShareButton productName={name} productId={product.id} />
                            <AddToCompareButton product={product} />
                         </div>
                    </div>
                     <div className="flex items-center gap-2 my-3">
                        <StarRating rating={aggregated.cumulativeRating} />
                        <span className="font-semibold text-slate-600">{aggregated.cumulativeRating.toFixed(1)}</span>
                        <span className="text-slate-400">|</span>
                        <span className="text-slate-600">{aggregated.reviewCount.toLocaleString()} reviews</span>
                    </div>
                    <p className="text-slate-600 leading-relaxed mb-6">{products[0].description}</p>
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                        <h3 className="text-lg font-semibold text-slate-700 mb-2">{t('product_description.specifications')}</h3>
                        <ul className="space-y-1 text-sm">
                            {products[0].specifications.map(spec => (
                                <li key={spec.key} className="flex justify-between">
                                    <span className="text-slate-500">{spec.key}:</span>
                                    <span className="font-medium text-slate-700">{spec.value}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                     <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 mt-4">
                        <h3 className="text-lg font-semibold text-slate-700 mb-2">Market Overview</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div><p className="text-slate-500">Available at</p><p className="font-bold text-slate-800">{aggregated.sellerCount} Sellers</p></div>
                            <div><p className="text-slate-500">Price Range</p><p className="font-bold text-slate-800">{formatCurrency(aggregated.priceRange.min, currency)} - {formatCurrency(aggregated.priceRange.max, currency)}</p></div>
                            <div><p className="text-slate-500">Avg. Rating</p><div className="font-bold text-slate-800 flex items-center gap-1"><StarRating rating={aggregated.cumulativeRating} starSize="w-4 h-4" /> {aggregated.cumulativeRating.toFixed(1)}/5</div></div>
                            <div><p className="text-slate-500">Total Reviews</p><p className="font-bold text-slate-800">{aggregated.reviewCount.toLocaleString()}</p></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* AI Conversation Section */}
            <div className="mt-12">
                <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-3">
                    <BotIcon className="w-8 h-8 p-1 text-white bg-accenture-text rounded-full"/>
                    Sati's Analysis & Chat
                </h2>

                <div className="bg-white rounded-lg shadow-md border border-slate-200 flex flex-col h-[70vh] max-h-[70vh]">
                    
                    {/* Scrollable message area */}
                    <div className="flex-grow overflow-y-auto p-6 space-y-6">
                        
                        {summaryState === 'IDLE' && (
                            <div className="flex flex-col items-center justify-center h-full text-center">
                                <p className="text-slate-600 mb-4">Want a quick summary or have specific questions about this product?</p>
                                <button onClick={handleRequestSummary} className="px-6 py-3 font-semibold text-slate-800 bg-accenture-green rounded-md hover:bg-accenture-green-dark flex items-center gap-2 transition-transform hover:scale-105">
                                    <BotIcon className="w-5 h-5" /> Generate Sati's Analysis
                                </button>
                            </div>
                        )}
                        
                        {summaryState === 'LOADING' && (
                            <div className="flex items-center justify-center h-full gap-3 text-slate-600">
                               <svg className="animate-spin h-6 w-6 text-accenture-text" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                               <span className="font-semibold">Sati is analyzing the product for you...</span>
                            </div>
                        )}
                        
                        {(summaryState === 'DISPLAYED' || summaryState === 'ERROR') && aiSummary && (
                            <>
                                {/* The initial AI summary as the first message */}
                                <div className="flex items-start gap-3 animate-fade-in">
                                    <BotIcon className="w-8 h-8 p-1 text-white bg-accenture-text rounded-full flex-shrink-0" />
                                    <div className="p-4 bg-slate-100 rounded-lg rounded-tl-none w-full">
                                        <h3 className="text-lg font-bold text-slate-800 mb-2">Sati's Analysis</h3>
                                        <MarkdownRenderer text={aiSummary.recommendation} />

                                        {aiSummary.keyPoints.length > 0 && (
                                            <div className="mt-4">
                                                <h4 className="font-bold text-slate-700 text-sm">Key Points:</h4>
                                                <ul className="list-disc list-inside text-slate-600 pl-2 mt-1 space-y-1 text-sm">
                                                    {aiSummary.keyPoints.map((point, i) => <li key={i}><MarkdownRenderer text={point}/></li>)}
                                                </ul>
                                            </div>
                                        )}
                                        
                                        {aiSummary.deliveryInfo && (
                                            <div className="mt-4 flex items-start gap-3 bg-white p-3 rounded-lg border border-slate-200">
                                                <span className="text-xl mt-0.5">🚚</span>
                                                <div>
                                                    <h4 className="font-bold text-slate-700 text-sm">Delivery Estimate</h4>
                                                    <p className="text-slate-600 text-sm">{aiSummary.deliveryInfo}</p>
                                                </div>
                                            </div>
                                        )}

                                        {aiSummary.warnings.length > 0 && (
                                            <div className="mt-4 bg-amber-50 border border-amber-200 p-3 rounded-lg flex items-start gap-3">
                                                <WarningIcon className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                                                <div>
                                                    <h4 className="font-bold text-amber-800 text-sm">Potential Downsides:</h4>
                                                    <ul className="list-disc list-inside text-amber-700 pl-2 mt-1 space-y-1 text-sm">
                                                        {aiSummary.warnings.map((warn, i) => <li key={i}>{warn}</li>)}
                                                    </ul>
                                                </div>
                                            </div>
                                        )}
                                        
                                        <div className="mt-4 bg-accenture-green/20 p-3 rounded-lg">
                                            <h4 className="font-bold text-accenture-text text-sm">My Final Verdict</h4>
                                             <MarkdownRenderer text={aiSummary.finalVerdict} />
                                        </div>
                                    </div>
                                </div>
                                
                                {/* The chat history */}
                                {chatHistory.map(msg => (
                                    <div key={msg.id} className={`flex items-start gap-3 animate-fade-in ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                                        {msg.sender === 'ai' && <BotIcon className="w-8 h-8 p-1 text-white bg-accenture-text rounded-full flex-shrink-0" />}
                                        <div className={`p-3 rounded-lg max-w-[85%] text-sm ${msg.sender === 'user' ? 'bg-accenture-green/40 text-accenture-text rounded-br-none' : 'bg-slate-100 text-slate-700 rounded-tl-none'}`}>
                                            <p>{msg.text}</p>
                                        </div>
                                    </div>
                                ))}

                                {isFollowUpLoading && (
                                    <div className="flex items-start gap-3 animate-fade-in">
                                        <BotIcon className="w-8 h-8 p-1 text-white bg-accenture-text rounded-full flex-shrink-0" />
                                        <div className="p-3 rounded-lg bg-slate-100">
                                            <div className="flex items-center gap-1.5">
                                                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce"></span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* The chat input form */}
                    {(summaryState === 'DISPLAYED' || summaryState === 'ERROR') && (
                        <div className="p-4 border-t border-slate-200 flex-shrink-0">
                            <form onSubmit={handleFollowUpSubmit} className="flex items-center gap-2">
                                <input type="text" value={followUpQuery} onChange={e => setFollowUpQuery(e.target.value)} placeholder="Ask a follow-up question..." className="flex-grow px-4 py-2 text-sm text-slate-800 bg-white border-2 border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accenture-green" disabled={isFollowUpLoading} />
                                <button type="submit" disabled={!followUpQuery.trim() || isFollowUpLoading} className="flex items-center justify-center h-10 w-10 rounded-md bg-accenture-green text-slate-800 hover:bg-accenture-green-dark disabled:bg-slate-400 disabled:cursor-not-allowed">
                                    <SendIcon className="w-5 h-5" />
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-12">
                <h2 className="text-2xl font-bold text-slate-800 mb-4">{t('product_description.available_on')}</h2>
                <div className="bg-white rounded-lg shadow-md overflow-hidden border border-slate-200">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wider">
                                <tr>
                                    <th className="p-4">{t('product_description.site')}</th>
                                    <th className="p-4">{t('product_description.price_range')}</th>
                                    <th className="p-4">{t('product_description.max_discount')}</th>
                                    <th className="p-4">{t('product_description.delivery')}</th>
                                    <th className="p-4">{t('product_description.avg_rating')}</th>
                                    <th className="p-4"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {aggregated.siteDetails.map(site => (
                                    <SellerSiteRow key={site.name} site={site} onSiteSelect={onSiteSelect} />
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <AggregatedReviews reviews={products.flatMap(p => p.reviews)} />

            <BottomPageAd />
        </div>
    );
};
