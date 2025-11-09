import React from 'react';
import { AgentComparison, ChatMessage, Product } from '../types';
import { getProductById } from '../services/productService';
import { useToast } from '../context/ToastContext';
import { CloseIcon } from './Icons';

const AnalysisCard: React.FC<{ title: string, content: string, icon: string }> = ({ title, content, icon }) => (
    <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
        <h4 className="font-semibold text-slate-700 flex items-center gap-2 mb-1 text-sm">{icon} {title}</h4>
        <p className="text-xs text-slate-600">{content}</p>
    </div>
);

const ScenarioCard: React.FC<{ title: string, product: string, reason: string }> = ({ title, product, reason }) => (
    <div className="bg-blue-50 border-l-4 border-blue-400 p-3 rounded-r-md">
        <h4 className="font-semibold text-blue-800 text-sm">💡 {title}</h4>
        <p className="text-xs text-blue-700 mt-1">
            <strong>Recommended:</strong> {product}<br/>
            <strong>Reason:</strong> {reason}
        </p>
    </div>
);


export const ComparisonDetailModal: React.FC<{ 
    comparison: AgentComparison; 
    onClose: () => void;
    onProductSelect: (product: Product) => void;
}> = ({ comparison, onClose, onProductSelect }) => {
    const { showToast } = useToast();
    
    const handleProductClick = async (productId: string) => {
        const product = await getProductById(productId);
        if (product) {
            onProductSelect(product);
        } else {
            showToast("Sorry, this product could not be found.");
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-center justify-center p-4 animate-fade-in" style={{animationDuration: '200ms'}} onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="text-xl font-bold">Comparison Details</h3>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100"><CloseIcon className="w-5 h-5" /></button>
                </div>
                 <div className="p-6 overflow-y-auto space-y-6">
                     <div>
                        <h4 className="font-semibold mb-2">Compared Products</h4>
                        <div className="space-y-2">
                            {comparison.products.map((prod) => (
                                <div key={prod.productId} className="flex items-center gap-3 bg-white border p-2 rounded-lg">
                                    <img src={prod.image} alt={prod.productName} className="w-12 h-12 rounded-md object-cover"/>
                                    <p className="flex-grow text-sm font-semibold line-clamp-1">{prod.productName}</p>
                                    <button onClick={() => handleProductClick(prod.productId)} className="text-sm font-semibold text-accenture-text hover:underline">View</button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h4 className="font-semibold mb-2">🎯 Agent's Verdict</h4>
                        <p className="text-sm bg-slate-100 p-3 rounded-md">{comparison.verdict}</p>
                    </div>

                     <div>
                        <h4 className="font-semibold mb-2">📊 Detailed Analysis</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <AnalysisCard title="Price Analysis" content={comparison.analysis.priceAnalysis} icon="💰"/>
                            <AnalysisCard title="Quality & Rating" content={comparison.analysis.qualityAnalysis} icon="⭐"/>
                            <AnalysisCard title="Delivery" content={comparison.analysis.deliveryAnalysis} icon="🚚"/>
                            <AnalysisCard title="Best Discount" content={comparison.analysis.discountAnalysis} icon="🎉"/>
                        </div>
                    </div>

                     <div>
                        <h4 className="font-semibold mb-2">💡 Scenario Recommendations</h4>
                        <div className="space-y-2">
                            {comparison.scenarios.map(sc => <ScenarioCard key={sc.scenario} title={sc.scenario} product={sc.recommended} reason={sc.reason} />)}
                        </div>
                    </div>

                    {comparison.conversationHistory.length > 0 && (
                        <div>
                            <h4 className="font-semibold mb-2">💬 Follow-up Q&A</h4>
                            <div className="max-h-40 overflow-y-auto bg-slate-100 p-3 rounded-lg space-y-3">
                                {comparison.conversationHistory.map((msg: ChatMessage) => (
                                    <div key={msg.id} className={`flex items-start gap-2 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                                        {msg.sender === 'ai' && <span className="text-lg">🤖</span>}
                                        <p className={`p-2 rounded-lg text-sm ${msg.sender === 'ai' ? 'bg-white' : 'bg-blue-100'}`}>{msg.text}</p>
                                        {msg.sender === 'user' && <span className="text-lg">👤</span>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};