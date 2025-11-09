import React, { useState, useEffect } from 'react';
import { Product, AgentConversation, AgentComparison } from '../types';
import { fetchConversationHistory, fetchComparisonHistory, getAiRecommendationsFromHistory, getProductById } from '../services/productService';
import { useAuth } from '../context/AuthContext';
import { ConversationModal } from './ConversationModal';
import { ComparisonDetailModal } from './ComparisonDetailModal';
import { ProductGrid } from './ProductGrid';
import { BotIcon, ArrowLeftIcon, SparklesIcon, ChatBubbleIcon, CompareIcon } from './Icons';
import { useToast } from '../context/ToastContext';

type HubTab = 'recommendations' | 'shopping' | 'comparisons';

// --- Sub-component for Recommendations Tab ---
const PersonalizedRecommendations: React.FC<{ onProductSelect: (product: Product) => void; }> = ({ onProductSelect }) => {
    const [recommendations, setRecommendations] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        if (user) {
            getAiRecommendationsFromHistory(user.id)
                .then(setRecommendations)
                .finally(() => setIsLoading(false));
        }
    }, [user]);

    if (isLoading) {
        return <div className="text-center p-8">✨ Generating personalized recommendations for you...</div>;
    }

    return (
        <div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">For You</h3>
            <p className="text-slate-500 mb-6">Here are some products we've picked for you based on your recent activity.</p>
            {recommendations.length > 0 ? (
                 <ProductGrid products={recommendations} isLoading={false} onProductSelect={onProductSelect} />
            ) : (
                <div className="text-center py-16 border-2 border-dashed rounded-lg">
                    <p className="text-slate-500">Not enough activity to generate recommendations.</p>
                    <p className="text-slate-500">Start using the Shopping and Comparison agents!</p>
                </div>
            )}
        </div>
    );
};

// --- Sub-component for Shopping History Tab ---
const ShoppingConversationHistory: React.FC<{ onProductSelect: (product: Product) => void; }> = ({ onProductSelect }) => {
    const [conversations, setConversations] = useState<AgentConversation[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selected, setSelected] = useState<AgentConversation | null>(null);
    const { user } = useAuth();

    useEffect(() => {
        if (user) {
            fetchConversationHistory(user.id).then(setConversations).finally(() => setIsLoading(false));
        }
    }, [user]);

    if (isLoading) {
        return <div className="text-center p-8">Loading conversation history...</div>;
    }

    return (
        <>
            {conversations.length === 0 ? (
                <div className="text-center py-16 border-2 border-dashed rounded-lg">
                    <p className="text-slate-500">No shopping conversation history yet.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {conversations.map((conv) => (
                        <div key={conv._id} className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col hover:bg-slate-100 cursor-pointer" onClick={() => setSelected(conv)}>
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-xs font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full capitalize">{conv.occasion || 'Shopping'}</span>
                                <span className="text-xs text-slate-500">{new Date(conv.timestamp).toLocaleDateString()}</span>
                            </div>
                            <p className="text-sm font-semibold text-slate-700 flex-grow line-clamp-2">{conv.aiSummary}</p>
                            <div className="text-xs text-slate-500 mt-2 flex justify-between">
                                <span>🛍️ {conv.recommendedProducts.length} products</span>
                                <span>👁️ {conv.productsViewed.length} viewed</span>
                            </div>
                            <button className="text-sm font-semibold text-accenture-text mt-3 text-left">View Details →</button>
                        </div>
                    ))}
                </div>
            )}
            {selected && <ConversationModal conversation={selected} onClose={() => setSelected(null)} onProductSelect={onProductSelect} />}
        </>
    );
};

// --- Sub-component for Comparison History Tab ---
const ProductComparisonHistory: React.FC<{ onProductSelect: (product: Product) => void; }> = ({ onProductSelect }) => {
    const [comparisons, setComparisons] = useState<AgentComparison[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selected, setSelected] = useState<AgentComparison | null>(null);
    const { user } = useAuth();

    useEffect(() => {
        if (user) {
            fetchComparisonHistory(user.id).then(setComparisons).finally(() => setIsLoading(false));
        }
    }, [user]);

     if (isLoading) {
        return <div className="text-center p-8">Loading comparison history...</div>;
    }

    return (
        <>
            {comparisons.length === 0 ? (
                <div className="text-center py-16 border-2 border-dashed rounded-lg">
                    <p className="text-slate-500">No comparison history yet.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {comparisons.map((comp) => (
                        <div key={comp._id} className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col hover:bg-slate-100 cursor-pointer" onClick={() => setSelected(comp)}>
                            <div className="flex mb-2">
                                {comp.products.slice(0, 4).map((p, i) => <img key={p.productId} src={p.image} alt={p.productName} className="w-8 h-8 rounded-full border-2 border-white object-cover" style={{ marginLeft: i > 0 ? '-10px' : 0}} />)}
                            </div>
                            <p className="text-xs text-slate-500 mb-2">Compared {comp.products.length} products on {new Date(comp.timestamp).toLocaleDateString()}</p>
                            <p className="text-sm font-semibold text-slate-700 flex-grow line-clamp-3">{comp.verdict}</p>
                            <button className="text-sm font-semibold text-accenture-text mt-3 text-left">View Details →</button>
                        </div>
                    ))}
                </div>
            )}
            {selected && <ComparisonDetailModal comparison={selected} onClose={() => setSelected(null)} onProductSelect={onProductSelect} />}
        </>
    );
};


// --- Main Hub Page Component ---
export const AIAssistantHubPage: React.FC<{ onBack: () => void; onProductSelect: (product: Product) => void; }> = ({ onBack, onProductSelect }) => {
    const [activeTab, setActiveTab] = useState<HubTab>('recommendations');

    const renderTabContent = () => {
        switch(activeTab) {
            case 'recommendations': return <PersonalizedRecommendations onProductSelect={onProductSelect} />;
            case 'shopping': return <ShoppingConversationHistory onProductSelect={onProductSelect} />;
            case 'comparisons': return <ProductComparisonHistory onProductSelect={onProductSelect} />;
            default: return null;
        }
    };
    
    const TabButton: React.FC<{ tabId: HubTab, icon: React.ReactNode, label: string }> = ({ tabId, icon, label }) => (
        <button 
            onClick={() => setActiveTab(tabId)} 
            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-full transition-colors ${activeTab === tabId ? 'bg-accenture-green text-accenture-text' : 'text-slate-600 hover:bg-slate-100'}`}
        >
            {icon} {label}
        </button>
    );

    return (
        <div className="w-full max-w-6xl mx-auto animate-fade-in">
             <button onClick={onBack} className="inline-flex items-center gap-1.5 mb-6 text-sm font-medium text-slate-500 hover:text-slate-800">
                <ArrowLeftIcon className="w-4 h-4" /> Back to Home
            </button>
            <div className="bg-white p-6 sm:p-8 rounded-lg shadow-md border border-slate-200">
                <div className="flex items-center gap-3 mb-6">
                    <BotIcon className="w-8 h-8 text-accenture-text" />
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800">AI Assistant Hub</h1>
                        <p className="text-slate-500">Your central place for AI-powered shopping insights.</p>
                    </div>
                </div>

                <div className="border-b border-slate-200 mb-6">
                    <div className="flex items-center gap-2">
                        <TabButton tabId="recommendations" icon={<SparklesIcon className="w-5 h-5"/>} label="Recommendations" />
                        <TabButton tabId="shopping" icon={<ChatBubbleIcon className="w-5 h-5"/>} label="Shopping History" />
                        <TabButton tabId="comparisons" icon={<CompareIcon className="w-5 h-5"/>} label="Comparison History" />
                    </div>
                </div>

                <div className="mt-6">
                    {renderTabContent()}
                </div>
            </div>
        </div>
    );
};