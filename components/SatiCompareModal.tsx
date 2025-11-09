import React, { useState, useEffect, useRef } from 'react';
import { Product, ChatMessage, AgentComparison } from '../types';
import { getAiComparison, getAiComparisonFollowUp, saveComparisonToHistory } from '../services/productService';
import { useAuth } from '../context/AuthContext';
import { BotIcon, SendIcon, CloseIcon, ExternalLinkIcon } from './Icons';
import { AiComparisonMessage } from './AiComparisonMessage';
import { formatCurrency } from '../utils/formatting';
import { handleBuyNowRedirect } from '../utils/buyNowHandler';

interface SatiCompareModalProps {
    isOpen: boolean;
    onClose: () => void;
    products: Product[];
    onProductSelect: (product: Product) => void;
}

const ProductCard: React.FC<{product: Product, user: any}> = ({ product, user }) => {
    const cheapestListing = product.listings.reduce((prev, curr) => (prev.price < curr.price ? prev : curr));

    const onBuyNow = () => {
        handleBuyNowRedirect({
            url: cheapestListing.url,
            platform: cheapestListing.sellerSite,
            analyticsPayload: {
                productId: product.id,
                sellerId: cheapestListing.seller,
                site: cheapestListing.sellerSite,
                userId: user?.id || 'guest',
                timestamp: new Date(),
            }
        });
    };

    return (
        <div className="flex items-center gap-3 p-2 border bg-white rounded-md">
            <img src={product.images[0]} alt={product.name} className="w-12 h-12 rounded-md object-cover" />
            <div className="flex-grow">
                <p className="text-sm font-semibold line-clamp-1">{product.name}</p>
                <p className="text-xs text-slate-500">{formatCurrency(cheapestListing.price, user?.currency || 'USD')}</p>
            </div>
            <button onClick={onBuyNow} className="px-2 py-1 text-xs font-semibold text-slate-700 bg-slate-200 rounded-md hover:bg-slate-300 flex items-center gap-1">
                Go to Seller <ExternalLinkIcon className="w-3 h-3" />
            </button>
        </div>
    );
};

export const SatiCompareModal: React.FC<SatiCompareModalProps> = ({ isOpen, onClose, products }) => {
    const [comparison, setComparison] = useState<AgentComparison | null>(null);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { user } = useAuth();
    
    useEffect(() => {
        if (isOpen && products.length > 1 && user) {
            setIsLoading(true);
            getAiComparison(products, user.id).then(aiResponse => {
                setComparison(aiResponse);
            }).catch(err => {
                 setComparison({
                    _id: 'error', userId: user.id, comparisonId: 'error', timestamp: new Date().toISOString(), products: [],
                    analysis: { priceAnalysis: '', qualityAnalysis: '', deliveryAnalysis: '', discountAnalysis: '' },
                    verdict: `Sorry, I ran into a problem: ${err.message}`, scenarios: [], conversationHistory: [], userFeedback: { helpful: null, rating: null }
                });
            }).finally(() => {
                setIsLoading(false);
            });
        }
    }, [isOpen, products, user]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [comparison?.conversationHistory, isLoading, comparison?.verdict]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedInput = userInput.trim();
        if (!trimmedInput || isLoading || !comparison) return;

        const newUserMessage: ChatMessage = { id: `user-${Date.now()}`, text: trimmedInput, sender: 'user' };
        setComparison(prev => prev ? ({ ...prev, conversationHistory: [...prev.conversationHistory, newUserMessage] }) : null);
        setUserInput('');
        setIsLoading(true);

        try {
            const aiResponse = await getAiComparisonFollowUp(trimmedInput, comparison);
            const aiMessage: ChatMessage = { id: `ai-${Date.now()}`, text: aiResponse, sender: 'ai' };
            setComparison(prev => prev ? ({ ...prev, conversationHistory: [...prev.conversationHistory, aiMessage] }) : null);
        } finally {
            setIsLoading(false);
        }
    };
    
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in" style={{animationDuration: '200ms'}} onClick={onClose}>
            <div className="bg-slate-50 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center p-4 border-b bg-white rounded-t-lg">
                    <h3 className="text-xl font-bold flex items-center gap-2"><BotIcon className="w-6 h-6 text-accenture-text" /> Sati's Comparison</h3>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100"><CloseIcon className="w-5 h-5" /></button>
                </div>

                <div className="p-4 overflow-y-auto space-y-4 flex-grow">
                    {isLoading && !comparison && <div>Loading comparison...</div>}
                    {comparison && (
                        <>
                            <div className="space-y-2">
                                {products.map(p => <ProductCard key={p.id} product={p} user={user} />)}
                            </div>
                            <div className="flex items-start gap-2">
                                <BotIcon className="w-8 h-8 p-1 text-slate-100 bg-accenture-text rounded-full flex-shrink-0 mt-1" />
                                <div className="p-3 rounded-lg bg-white border border-slate-200">
                                    <AiComparisonMessage message={comparison.verdict} />
                                </div>
                            </div>
                             {comparison.conversationHistory.map(msg => (
                                <div key={msg.id} className={`flex items-start gap-2 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                                    {msg.sender === 'ai' && <BotIcon className="w-8 h-8 p-1 text-slate-100 bg-accenture-text rounded-full flex-shrink-0 mt-1" />}
                                    <div className={`p-3 rounded-lg text-sm max-w-[85%] ${msg.sender === 'user' ? 'bg-accenture-green/30 text-accenture-text' : 'bg-white border'}`}>
                                        <AiComparisonMessage message={msg.text} />
                                    </div>
                                </div>
                            ))}
                        </>
                    )}
                    {isLoading && comparison && <div>Sati is thinking...</div>}
                    <div ref={messagesEndRef} />
                </div>
                
                <div className="p-4 border-t bg-white rounded-b-lg">
                    <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                        <input
                            type="text"
                            value={userInput}
                            onChange={(e) => setUserInput(e.target.value)}
                            placeholder="Ask a follow-up, e.g., 'which has better battery?'"
                            className="flex-grow px-4 py-2 text-sm text-slate-800 bg-white border-2 border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accenture-green"
                            disabled={isLoading || !comparison}
                        />
                        <button type="submit" disabled={!userInput.trim() || isLoading || !comparison} className="flex items-center justify-center h-10 w-10 rounded-md bg-accenture-green text-slate-800 hover:bg-accenture-green-dark disabled:bg-slate-400">
                            <SendIcon className="w-5 h-5" />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};