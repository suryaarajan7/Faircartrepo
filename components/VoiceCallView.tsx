import React, { useEffect, useMemo, useRef } from 'react';
import { useLiveAgent, TranscriptEntry } from '../hooks/useLiveAgent';
import { BotIcon, UserIcon, MicIcon, XCircleIcon } from './Icons';
import { useLanguage } from '../context/AuthContext';

interface VoiceCallViewProps {
    onClose: () => void;
    onSessionEnd: (transcript: TranscriptEntry[]) => void;
}

const AgentAvatarIcon: React.FC<{ isSpeaking: boolean }> = ({ isSpeaking }) => (
    <div className={`agent-avatar mb-4 ${isSpeaking ? 'speaking' : ''}`}>
        <svg viewBox="0 0 100 100" className="w-full h-full rounded-full bg-slate-200">
            <defs>
                <clipPath id="circleView">
                    <circle cx="50" cy="50" r="50" />
                </clipPath>
            </defs>
            <g clipPath="url(#circleView)">
                {/* Shirt */}
                <rect x="0" y="70" width="100" height="30" fill="#a1e000" />
                {/* Face */}
                <circle cx="50" cy="50" r="25" fill="#f2d6c4" />
                {/* Neck */}
                <rect x="40" y="70" width="20" height="10" fill="#f2d6c4" />

                {/* Buttons */}
                <circle cx="50" cy="80" r="3" fill="#333" />
                <circle cx="50" cy="90" r="3" fill="#333" />
                
                {/* Eyes */}
                <circle cx="42" cy="48" r="2.5" fill="white" />
                <circle cx="58" cy="48" r="2.5" fill="white" />
                <circle cx="42" cy="48" r="1" fill="#333" />
                <circle cx="58" cy="48" r="1" fill="#333" />
                
                {/* Smile */}
                <path d="M 44 58 Q 50 62 56 58" stroke="#333" strokeWidth="1" fill="none" strokeLinecap="round"/>

                {/* Cap */}
                <path d="M 28,42 C 28,32 50,22 72,42 L 75,45 L 25,45 Z" fill="#a1e000" />
                <rect x="20" y="45" width="60" height="5" fill="#a1e000" rx="2"/>
                
                {/* FC Logo */}
                <text x="50" y="41" fontFamily="Arial, Helvetica, sans-serif" fontSize="12" fill="white" fontWeight="bold" textAnchor="middle">FC</text>
            </g>
        </svg>
    </div>
);


export const VoiceCallView: React.FC<VoiceCallViewProps> = ({ onClose, onSessionEnd }) => {
    const { status, transcriptHistory, error, liveInputTranscript, startSession, closeSession } = useLiveAgent();
    const { language } = useLanguage();
    const transcriptEndRef = useRef<HTMLDivElement>(null);

    // This effect ensures that if the component unmounts for any reason,
    // the live session and microphone resources are properly cleaned up.
    useEffect(() => {
        return () => {
             closeSession();
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [transcriptHistory, liveInputTranscript]);

    const handleEndCall = () => {
        onSessionEnd(transcriptHistory);
        onClose(); // This triggers unmount, which calls closeSession via useEffect cleanup
    };
    
    const handleRetry = () => {
        // We don't need to closeSession before retrying, as startSession resets the state.
        startSession(language);
    };

    const statusText = useMemo(() => {
        switch (status) {
            case 'CONNECTING': return 'Connecting...';
            case 'LISTENING': return 'Listening...';
            case 'SPEAKING': return '...'; // Speaking is transient, show a subtle indicator instead of text
            case 'ERROR': return error || 'An error occurred';
            case 'ENDED': return 'Call ended.';
            default: return 'Starting voice chat...';
        }
    }, [status, error]);
    
    // This is the core fix. The UI now has distinct states.
    // The 'IDLE' state requires a user to click "Connect", which is the user gesture
    // needed by the browser to grant microphone permission.
    const renderContent = () => {
        switch (status) {
            case 'IDLE':
                return (
                    <>
                        <AgentAvatarIcon isSpeaking={false} />
                        <h3 className="text-xl font-bold">Start Voice Chat</h3>
                        <p className="text-slate-500 my-4 h-24">Click the button below to start a real-time conversation. Your browser will ask for microphone permission.</p>
                        <button onClick={() => startSession(language)} className="w-full px-4 py-3 flex items-center justify-center gap-2 font-semibold text-slate-800 bg-accenture-green rounded-md hover:bg-accenture-green-dark transition-all duration-200 hover:scale-105 hover:shadow-lg">
                            <MicIcon className="w-5 h-5"/> Connect
                        </button>
                    </>
                );
            case 'CONNECTING':
                return (
                    <>
                        <AgentAvatarIcon isSpeaking={false} />
                        <h3 className="text-xl font-bold">Connecting...</h3>
                        <div className="voice-transcript h-24 flex items-center justify-center">
                            <svg className="animate-spin h-8 w-8 text-slate-700" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                               <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                               <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        </div>
                        <div className="voice-status h-6 mb-6"></div>
                        <button disabled className="end-call-btn bg-slate-500">Connecting</button>
                    </>
                );
            case 'ERROR':
                 return (
                    <>
                        <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-4">
                            <MicIcon className="w-10 h-10 text-red-400" />
                        </div>
                        <h3 className="text-xl font-bold text-red-500">Microphone Access Error</h3>
                        <p className="text-slate-500 my-4 h-24">{error}</p>
                        <div className="flex gap-2 w-full">
                            <button onClick={handleRetry} className="w-full px-4 py-3 text-sm font-semibold text-slate-800 bg-accenture-green rounded-md hover:bg-accenture-green-dark">Try Again</button>
                            <button onClick={handleEndCall} className="w-full px-4 py-3 text-sm font-semibold text-slate-700 bg-slate-200 rounded-md hover:bg-slate-300">Close</button>
                        </div>
                    </>
                );
            case 'ENDED':
                 return (
                    <>
                        <AgentAvatarIcon isSpeaking={false} />
                        <h3 className="text-xl font-bold">Call Ended</h3>
                        <p className="text-slate-500 my-4 h-24">The voice session has ended. You can now close this window.</p>
                        <button onClick={handleEndCall} className="w-full px-4 py-3 font-semibold text-slate-800 bg-accenture-green rounded-md hover:bg-accenture-green-dark">
                           Close
                        </button>
                    </>
                );
            case 'LISTENING':
            case 'SPEAKING':
                 return (
                    <>
                        <AgentAvatarIcon isSpeaking={status === 'SPEAKING'} />
                        <h3 className="text-xl font-bold">AI Voice Assistant</h3>
                        
                        <div className="voice-transcript">
                             {transcriptHistory.map(entry => (
                                <div key={entry.id} className={`flex items-start gap-2 my-2 ${entry.sender === 'user' ? 'justify-end' : ''}`}>
                                    {entry.sender === 'model' && <BotIcon className="w-5 h-5 flex-shrink-0 text-slate-400"/>}
                                    <p className={`p-2 rounded-lg text-sm ${entry.sender === 'user' ? 'bg-accenture-green/20 text-accenture-text' : 'bg-slate-100'}`}>{entry.text}</p>
                                    {entry.sender === 'user' && <UserIcon className="w-5 h-5 flex-shrink-0 text-slate-400"/>}
                                </div>
                            ))}
                            {liveInputTranscript && (
                                <div className="flex items-start gap-2 my-2 justify-end">
                                    <p className="p-2 rounded-lg text-sm bg-accenture-green/10 text-accenture-text/70 italic">{liveInputTranscript}...</p>
                                    <UserIcon className="w-5 h-5 flex-shrink-0 text-slate-400"/>
                                </div>
                            )}
                            <div ref={transcriptEndRef}></div>
                        </div>
                        <div className="voice-status">{statusText}</div>
                        <button onClick={handleEndCall} className="end-call-btn">End Call</button>
                    </>
                );
            default:
                return null;
        }
    }

    return (
        <div className="voice-call-overlay">
            <div className="voice-call-modal">
                {renderContent()}
            </div>
        </div>
    );
};