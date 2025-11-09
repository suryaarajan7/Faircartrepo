import React, { useState } from 'react';
import { AgentConversation, Product } from '../types';
import { saveConversationFeedback, getProductById } from '../services/productService';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/formatting';
import { CloseIcon } from './Icons';

export const ConversationModal: React.FC<{ 
    conversation: AgentConversation; 
    onClose: () => void;
    onProductSelect: (product: Product) => void;
}> = ({ conversation, onClose, onProductSelect }) => {
    const { showToast } = useToast();
    const { user } = useAuth();
    const currency = user?.currency || 'USD';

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
                    <h3 className="text-xl font-bold">Conversation Details</h3>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100"><CloseIcon className="w-5 h-5" /></button>
                </div>
                
                <div className="p-6 overflow-y-auto space-y-6">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="bg-slate-50 p-3 rounded-lg">
                            <h4 className="font-semibold text-slate-500">Occasion</h4>
                            <p className="capitalize text-slate-800">{conversation.occasion || 'General Shopping'}</p>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-lg">
                            <h4 className="font-semibold text-slate-500">Date</h4>
                            <p className="text-slate-800">{new Date(conversation.timestamp).toLocaleDateString()}</p>
                        </div>
                    </div>
                    
                    <div className="bg-slate-50 p-3 rounded-lg">
                        <h4 className="font-semibold text-slate-500 mb-1">AI Summary</h4>
                        <p className="text-sm text-slate-800">{conversation.aiSummary}</p>
                    </div>

                    <div>
                        <h4 className="font-semibold mb-2">Full Conversation</h4>
                        <div className="max-h-60 overflow-y-auto bg-slate-100 p-3 rounded-lg space-y-3">
                            {conversation.conversationMessages.map((msg, idx) => (
                                <div key={idx} className={`flex items-start gap-2 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                                    {msg.role === 'agent' && <span className="text-lg">🤖</span>}
                                    <p className={`p-2 rounded-lg text-sm ${msg.role === 'agent' ? 'bg-white' : 'bg-accenture-green/30'}`}>{msg.message}</p>
                                    {msg.role === 'user' && <span className="text-lg">👤</span>}
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    {conversation.recommendedProducts.length > 0 && (
                        <div>
                            <h4 className="font-semibold mb-2">Recommended Products</h4>
                            <div className="space-y-2">
                                {conversation.recommendedProducts.map((prod) => (
                                    <div key={prod.productId} className="flex items-center gap-3 bg-white border p-2 rounded-lg">
                                        <img src={prod.image} alt={prod.productName} className="w-12 h-12 rounded-md object-cover" />
                                        <div className="flex-grow">
                                            <p className="text-sm font-semibold line-clamp-1">{prod.productName}</p>
                                            <p className="text-xs text-slate-500">{formatCurrency(prod.price, currency)}</p>
                                        </div>
                                        <button onClick={() => handleProductClick(prod.productId)} className="text-sm font-semibold text-accenture-text hover:underline">View</button>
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
