import React from 'react';

interface AiComparisonMessageProps {
    message: string;
}

export const AiComparisonMessage: React.FC<AiComparisonMessageProps> = ({ message }) => {
    return (
        <div>
            {message.split('\n').map((line, index) => {
                const parts = line.split(/(\*\*.*?\*\*|→)/g);
                return (
                    <p key={index} className="my-1 first:mt-0 last:mb-0">
                        {parts.map((part, i) => {
                            if (part.startsWith('**') && part.endsWith('**')) {
                                return <strong key={i} className="font-bold">{part.slice(2, -2)}</strong>;
                            }
                            if (part === '→') {
                                return <span key={i} className="font-semibold text-accenture-text">{part} </span>;
                            }
                            return <span key={i}>{part}</span>;
                        })}
                    </p>
                );
            })}
        </div>
    );
};