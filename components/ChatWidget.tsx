
import React, { useState, useRef, useEffect, FormEvent } from 'react';
import { ChatMessage } from '../types';
import { ChatBubbleIcon, CloseIcon, SendIcon, BotIcon } from './Icons';

interface ChatWidgetProps {
    onSendMessage: (message: string, addMessage: (msg: ChatMessage) => void) => Promise<void>;
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({ onSendMessage }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [userInput, setUserInput] = useState('');
    const [isAiTyping, setIsAiTyping] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            setMessages([
                { id: 'initial', text: "Hi! How can I help you filter these products? You can say things like 'show me something cheaper' or 'I want one with great reviews'.", sender: 'ai' }
            ]);
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [isOpen]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isAiTyping]);

    const addMessage = (message: ChatMessage) => {
        setMessages(prev => [...prev, message]);
    };

    const handleFormSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const trimmedInput = userInput.trim();
        if (!trimmedInput || isAiTyping) return;

        const newUserMessage: ChatMessage = {
            id: `user-${Date.now()}`,
            text: trimmedInput,
            sender: 'user'
        };
        addMessage(newUserMessage);
        setUserInput('');
        setIsAiTyping(true);

        try {
            await onSendMessage(trimmedInput, addMessage);
        } finally {
            setIsAiTyping(false);
        }
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 bg-accenture-green text-slate-800 rounded-full shadow-lg p-4 hover:bg-accenture-green-dark transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accenture-green z-20 animate-fade-in"
                aria-label="Open AI chat assistant"
            >
                <ChatBubbleIcon className="w-8 h-8" />
            </button>
        );
    }

    return (
        <div 
          className="fixed bottom-6 right-6 w-[calc(100%-3rem)] sm:w-96 h-[70vh] sm:h-[60vh] bg-white rounded-lg shadow-2xl flex flex-col z-20 animate-slide-up"
          role="dialog"
          aria-modal="true"
          aria-labelledby="chat-widget-title"
        >
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-slate-100 rounded-t-lg border-b border-slate-200">
                <div className="flex items-center gap-2">
                    <BotIcon className="w-6 h-6 text-accenture-text" />
                    <h3 id="chat-widget-title" className="font-bold text-slate-800">AI Shopping Assistant</h3>
                </div>
                <button onClick={() => setIsOpen(false)} className="text-slate-500 hover:text-slate-800" aria-label="Close AI chat assistant">
                    <CloseIcon className="w-6 h-6" />
                </button>
            </div>

            {/* Messages */}
            <div role="log" className="flex-grow p-4 overflow-y-auto bg-slate-50">
                <div className="space-y-4">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.sender === 'ai' && <BotIcon className="w-6 h-6 text-slate-400 flex-shrink-0" />}
                            <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.sender === 'user' ? 'bg-accenture-green text-slate-800 rounded-br-none' : 'bg-slate-200 text-slate-800 rounded-bl-none'}`}>
                                <p>{msg.text}</p>
                            </div>
                        </div>
                    ))}
                    {isAiTyping && (
                         <div className="flex items-end gap-2 justify-start">
                            <BotIcon className="w-6 h-6 text-slate-400" />
                            <div className="max-w-[80%] p-3 rounded-2xl bg-slate-200 text-slate-800 rounded-bl-none">
                                <div className="flex items-center gap-1">
                                    <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                    <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                    <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce"></span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <div className="p-4 border-t border-slate-200 bg-white rounded-b-lg">
                <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
                    <input
                        ref={inputRef}
                        type="text"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        placeholder="e.g., show me cheaper options..."
                        className="flex-grow px-4 py-2 text-sm text-slate-800 bg-white border-2 border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accenture-green"
                        disabled={isAiTyping}
                        aria-label="Your message"
                    />
                    <button
                        type="submit"
                        disabled={!userInput.trim() || isAiTyping}
                        className="flex items-center justify-center h-10 w-10 rounded-md bg-accenture-green text-slate-800 hover:bg-accenture-green-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accenture-green disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
                        aria-label="Send message"
                    >
                        <SendIcon className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </div>
    );
};
