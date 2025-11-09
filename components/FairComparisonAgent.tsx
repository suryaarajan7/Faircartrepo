import React, { useState, useRef, useEffect } from 'react';
import { Product, ChatMessage, AgentComparison } from '../types';
import { getAiComparison, getAiComparisonFollowUp, saveComparisonToHistory } from '../services/productService';
import { useAuth } from '../context/AuthContext';
import { BotIcon, SendIcon } from './Icons';
import { AiComparisonMessage } from './AiComparisonMessage';

const AnalysisCard: React.FC<{ title: string, content: string, icon: string }> = ({ title, content, icon }) => (
    <div className="bg-slate-100 p-4 rounded-lg">
        <h4 className="font-bold text-slate-700 flex items-center gap-2 mb-2">{icon} {title}</h4>
        <p className="text-sm text-slate-600">{content}</p>
    </div>
);

const ScenarioCard: React.FC<{ title: string, product: string, reason: string }> = ({ title, product, reason }) => (
    <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg">
        <h4 className="font-bold text-blue-800">💡 {title}</h4>
        <p className="text-sm text-blue-700 mt-1">
            <strong>Recommended:</strong> {product}<br/>
            <strong>Reason:</strong> {reason}
        </p>
    </div>
);

interface FairComparisonAgentProps {
    products: Product[];
}

export const FairComparisonAgent: React.FC<FairComparisonAgentProps> = ({ products }) => {
    const [comparison, setComparison] = useState<AgentComparison | null>(null);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [hasCompared, setHasCompared] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { user } = useAuth();

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [comparison?.conversationHistory, isLoading]);
    
    useEffect(() => {
        // When products change, reset the agent state
        setComparison(null);
        setHasCompared(false);
    }, [products]);

    // Auto-save on unmount
    useEffect(() => {
        return () => {
            if (hasCompared && comparison) {
                saveComparisonToHistory(comparison);
            }
        };
    }, [hasCompared, comparison]);

    const handleInitialComparison = async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const aiResponse = await getAiComparison(products, user.id);
            setComparison(aiResponse);
            setHasCompared(true);
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred.';
            // Set a minimal error state to show in the UI
            setComparison({
                _id: 'error', userId: user.id, comparisonId: 'error', timestamp: new Date().toISOString(), products: [],
                analysis: { priceAnalysis: '', qualityAnalysis: '', deliveryAnalysis: '', discountAnalysis: '' },
                verdict: `Sorry, I ran into a problem: ${errorMessage}`, scenarios: [], conversationHistory: [], userFeedback: { helpful: null, rating: null }
            });
            setHasCompared(true); // Mark as compared to show the error message
        } finally {
            setIsLoading(false);
        }
    };
    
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
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred.';
            const aiMessage: ChatMessage = { id: `ai-error-${Date.now()}`, text: `Sorry, I ran into a problem: ${errorMessage}`, sender: 'ai' };
            setComparison(prev => prev ? ({ ...prev, conversationHistory: [...prev.conversationHistory, aiMessage] }) : null);
        } finally {
            setIsLoading(false);
        }
    }

    if (products.length < 2) {
        return null;
    }

    const renderChatOrAnalysis = () => {
        if (isLoading && !hasCompared) {
             return (
                <div className="m-auto text-center flex flex-col items-center">
                    <p className="text-slate-600 mb-4">Analyzing products...</p>
                    <svg className="animate-spin h-8 w-8 text-slate-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                   </svg>
                </div>
            );
        }
        
        if (!hasCompared) {
            return (
                <div className="m-auto text-center">
                    <p className="text-slate-600 mb-4">Ready to find the perfect product for you?</p>
                    <button onClick={handleInitialComparison} className="px-6 py-3 font-semibold text-slate-800 bg-accenture-green rounded-md hover:bg-accenture-green-dark">
                        Start Fair Comparison
                    </button>
                </div>
            )
        }
        
        if (comparison) {
             if (comparison.conversationHistory.length > 0) {
                 return (
                    <>
                        {comparison.conversationHistory.map((msg) => (
                             <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {msg.sender === 'ai' && <BotIcon className="w-6 h-6 text-slate-400 flex-shrink-0" />}
                                <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${msg.sender === 'user' ? 'bg-blue-500 text-white rounded-br-none' : 'bg-slate-200 text-slate-800 rounded-bl-none'}`}>
                                    <AiComparisonMessage message={msg.text} />
                                </div>
                            </div>
                        ))}
                    </>
                 )
             }
             return (
                <div className="space-y-4">
                    <div className="bg-slate-100 p-4 rounded-lg">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-2">🎯 Agent's Verdict</h3>
                        <p className="text-sm text-slate-600">{comparison.verdict}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <AnalysisCard title="Price Analysis" content={comparison.analysis.priceAnalysis} icon="📊"/>
                        <AnalysisCard title="Quality & Rating" content={comparison.analysis.qualityAnalysis} icon="⭐"/>
                        <AnalysisCard title="Delivery" content={comparison.analysis.deliveryAnalysis} icon="🚚"/>
                        <AnalysisCard title="Best Discount" content={comparison.analysis.discountAnalysis} icon="💰"/>
                    </div>
                     <div className="space-y-3">
                        {comparison.scenarios.map(sc => <ScenarioCard key={sc.scenario} title={sc.scenario} product={sc.recommended} reason={sc.reason} />)}
                    </div>
                </div>
            );
        }
        
        return null;
    }

    return (
        <div className="bg-white rounded-lg shadow-md border border-slate-200 p-6">
            <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">🤖</span>
                <div>
                    <h2 className="text-xl font-bold text-slate-800">Fair Comparison Agent</h2>
                    <p className="text-slate-500">Let AI help you choose the best product.</p>
                </div>
            </div>
            
            <div className="min-h-[24rem] bg-slate-50 rounded-lg p-4 overflow-y-auto flex flex-col gap-4">
               {renderChatOrAnalysis()}
               {isLoading && hasCompared && (
                     <div className="flex items-end gap-2 justify-start">
                        <BotIcon className="w-6 h-6 text-slate-400" />
                        <div className="max-w-[80%] p-3 rounded-2xl bg-slate-200 text-slate-800 rounded-bl-none">
                            <div className="flex items-center gap-1.5">
                                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce"></span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {hasCompared && (
                 <div className="mt-4">
                    <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                        <input
                            type="text"
                            value={userInput}
                            onChange={(e) => setUserInput(e.target.value)}
                            placeholder="Ask a follow-up question..."
                            className="flex-grow px-4 py-2 text-sm text-slate-800 bg-white border-2 border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accenture-green"
                            disabled={isLoading}
                        />
                        <button
                            type="submit"
                            disabled={!userInput.trim() || isLoading}
                            className="flex items-center justify-center h-10 w-10 rounded-md bg-accenture-green text-slate-800 hover:bg-accenture-green-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accenture-green disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
                        >
                            <SendIcon className="w-5 h-5" />
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}