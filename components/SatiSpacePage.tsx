import React, { useState, useEffect, useRef, FormEvent } from 'react';
import { Product, ChatMessage } from '../types';
import { useAuth } from '../context/AuthContext';
import { ArrowLeftIcon, BotIcon, SendIcon, UserIcon } from './Icons';
import { GoogleGenAI, Chat } from '@google/genai';

interface SatiSpacePageProps {
  onBack: () => void;
}

export const SatiSpacePage: React.FC<SatiSpacePageProps> = ({ onBack }) => {
    const { user } = useAuth();
    const [chat, setChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
        const chatSession = ai.chats.create({
            model: 'gemini-flash-latest',
            config: {
                systemInstruction: "You are Sati, a friendly, cheerful, and helpful shopping assistant for an e-commerce app called FairCart. Be concise and conversational. Always respond with a JSON object containing two keys: 'response' (your text reply) and 'suggestions' (an array of up to 3 short, relevant follow-up questions or actions the user might take next). If no suggestions are relevant, provide an empty array.",
                responseMimeType: "application/json",
            },
        });
        setChat(chatSession);
        
        const initialMessage: ChatMessage = {
            id: 'init',
            sender: 'ai',
            text: "Hello! I'm Sati, your personal shopping assistant. How can I help you find the perfect product today?",
            suggestions: ["Find a gift", "Compare electronics", "Show me trending fashion"]
        };
        setMessages([initialMessage]);

    }, [user]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);
    
    const submitMessage = async (messageText: string) => {
        if (!messageText || isLoading || !chat) return;

        const newUserMessage: ChatMessage = {
            id: `user-${Date.now()}`,
            text: messageText,
            sender: 'user',
        };
        setMessages(prev => [...prev, newUserMessage]);
        setIsLoading(true);

        try {
            const response = await chat.sendMessage({ message: messageText });
            let aiText = '';
            let aiSuggestions: string[] = [];
            
            try {
                const jsonResponse = JSON.parse(response.text);
                aiText = jsonResponse.response || "I'm not quite sure how to answer that. Could you rephrase?";
                aiSuggestions = jsonResponse.suggestions || [];
            } catch (e) {
                console.warn("AI response was not valid JSON, using raw text:", response.text);
                aiText = response.text; // Fallback if JSON parsing fails
            }

            const aiMessage: ChatMessage = {
                id: `ai-${Date.now()}`,
                text: aiText,
                sender: 'ai',
                suggestions: aiSuggestions
            };
            setMessages(prev => [...prev, aiMessage]);
        } catch (error) {
            console.error("Chat send message failed:", error);
            const errorMessage: ChatMessage = {
                id: `error-${Date.now()}`,
                text: "Sorry, I'm having trouble connecting right now. Please try again in a moment.",
                sender: 'ai',
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSendMessage = async (e: FormEvent) => {
        e.preventDefault();
        const trimmedInput = userInput.trim();
        if (trimmedInput) {
            submitMessage(trimmedInput);
            setUserInput('');
        }
    };

    return (
      <div className="sati-space-page-wrapper">
        <div className="sati-chat-panel-new">
          <div className="sati-chat-area-new">
            <div className="space-y-6">
                {messages.map((msg, index) => (
                    <div key={msg.id}>
                        <div className={`sati-chat-message-container ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.sender === 'ai' && (
                                <div className="sati-avatar sati-ai-avatar">
                                    <BotIcon className="w-6 h-6" />
                                </div>
                            )}
                            <div className={`sati-message-bubble ${msg.sender === 'user' ? 'sati-user-message' : 'sati-ai-message'}`}>
                                {msg.text}
                            </div>
                            {msg.sender === 'user' && (
                                <div className="sati-avatar sati-user-avatar">
                                    <UserIcon className="w-6 h-6" />
                                </div>
                            )}
                        </div>
                        {msg.sender === 'ai' && !isLoading && index === messages.length - 1 && msg.suggestions && msg.suggestions.length > 0 && (
                            <div className="sati-suggestions-container">
                                {msg.suggestions.map((suggestion, i) => (
                                    <button key={i} onClick={() => submitMessage(suggestion)} className="sati-suggestion-btn">
                                        {suggestion}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
                
                {isLoading && (
                    <div className="sati-chat-message-container justify-start">
                        <div className="sati-avatar sati-ai-avatar">
                            <BotIcon className="w-6 h-6" />
                        </div>
                        <div className="sati-message-bubble sati-ai-message">
                            <div className="sati-typing-indicator">
                                <span></span>
                                <span></span>
                                <span></span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
          </div>
          <form onSubmit={handleSendMessage} className="sati-input-box-new">
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Ask me anything..."
              className="sati-input-new"
              disabled={isLoading}
            />
            <button
              type="submit"
              className="sati-send-btn-new"
              disabled={!userInput.trim() || isLoading}
              aria-label="Send message"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-white">
                <path d="M12 2L2 22h20L12 2z" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    );
};
