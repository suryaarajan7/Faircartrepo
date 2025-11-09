import React, { useState, useEffect, useMemo, useRef } from 'react';
import { FilterState } from '../types';
import { MicIcon, XCircleIcon, BotIcon, SendIcon, ClockIcon } from './Icons';
import { useLiveAgent, TranscriptEntry } from '../hooks/useLiveAgent';
import { useLanguage } from '../context/AuthContext';


interface ConversationalSearchBoxProps {
  onInitiateSearch: (query: string) => void;
  onClear: () => void;
  query: string;
  onQueryChange: (query: string) => void;
  prompts: string[];
  satiReply: string | null;
  isSatiReplying: boolean;
  recentSearches: string[];
  clearSearches: () => void;
}

export const ConversationalSearchBox: React.FC<ConversationalSearchBoxProps> = ({
  onInitiateSearch,
  onClear,
  query,
  onQueryChange,
  prompts,
  satiReply,
  isSatiReplying,
  recentSearches,
  clearSearches,
}) => {
  const { t } = useLanguage();
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onQueryChange(e.target.value);
  };

  const handleSend = () => {
    if (query.trim()) {
      onInitiateSearch(query);
      setIsFocused(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  };
  
  const handleClear = () => {
    onQueryChange('');
    onClear();
  }

  const showRecentSearches = isFocused && query.length < 3 && !isSatiReplying && recentSearches.length > 0;
  const showAiPrompts = isFocused && !satiReply && prompts.length > 0 && !showRecentSearches;


  return (
    <div ref={containerRef} className="w-full max-w-2xl mx-auto relative" role="search">
      <div className="relative">
          {satiReply && (
            <div className="sati-reply-bubble">
                <BotIcon className="w-6 h-6 text-accenture-text flex-shrink-0" />
                <p>{satiReply}</p>
            </div>
        )}
        <div className="relative flex items-center">
            <input
                type="text"
                value={query}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                onFocus={() => setIsFocused(true)}
                placeholder={t('sati_search.placeholder')}
                className="w-full pl-5 pr-20 py-3 text-base text-slate-800 bg-white border-2 border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-accenture-green focus:border-accenture-green transition-all"
                disabled={isSatiReplying}
                autoComplete="off"
            />
            <div className="absolute right-2.5 flex items-center gap-2">
                {query && !isSatiReplying && (
                      <button onClick={handleClear} className="text-slate-400 hover:text-slate-600" aria-label="Clear search">
                        <XCircleIcon className="w-5 h-5" />
                    </button>
                )}
                <button onClick={handleSend} disabled={!query.trim() || isSatiReplying} className="flex items-center justify-center h-9 w-9 rounded-md bg-accenture-green text-slate-800 hover:bg-accenture-green-dark disabled:bg-slate-300 disabled:cursor-not-allowed">
                    {isSatiReplying ? (
                          <div className="flex items-center gap-1">
                            <span className="h-1.5 w-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                            <span className="h-1.5 w-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                            <span className="h-1.5 w-1.5 bg-slate-500 rounded-full animate-bounce"></span>
                        </div>
                    ) : <SendIcon className="w-5 h-5" />}
                </button>
            </div>
        </div>
      </div>

      {(showRecentSearches || showAiPrompts) && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-slate-300 rounded-lg shadow-lg overflow-hidden animate-fade-in" style={{animationDuration: '150ms'}}>
          {showRecentSearches && (
            <ul>
                <li className="px-4 pt-2 pb-1 text-xs font-semibold text-slate-500 uppercase">Recent Searches</li>
                {recentSearches.map((searchTerm) => (
                    <li key={searchTerm}>
                        <button
                            onClick={() => { onInitiateSearch(searchTerm); setIsFocused(false); }}
                            className="w-full text-left px-4 py-2 cursor-pointer hover:bg-slate-100 flex items-center gap-2 text-slate-700"
                        >
                            <ClockIcon className="w-4 h-4 text-slate-400" />
                            <span>{searchTerm}</span>
                        </button>
                    </li>
                ))}
                <li>
                    <button
                        onClick={clearSearches}
                        className="w-full text-center px-4 py-2 cursor-pointer text-sm text-red-500 hover:bg-red-50 font-medium border-t border-slate-200"
                    >
                        Clear recent searches
                    </button>
                </li>
            </ul>
          )}
          {showAiPrompts && (
              <div className="ai-prompts-container p-2">
                  {prompts.slice(0, 3).map(prompt => (
                      <button key={prompt} onClick={() => { onInitiateSearch(prompt); setIsFocused(false); }}>
                          {prompt}
                      </button>
                  ))}
              </div>
          )}
        </div>
      )}
    </div>
  );
};

interface SatiVoiceControllerProps {
  currentQuery: string;
  currentFilters: Partial<FilterState>;
  totalResults?: number;
  onSatiCommand: (command: { name: string; args: any }) => void;
  onLiveTranscriptUpdate: (transcript: string) => void;
}

export const SatiVoiceController: React.FC<SatiVoiceControllerProps> = ({
  currentQuery,
  currentFilters,
  totalResults,
  onSatiCommand,
  onLiveTranscriptUpdate,
}) => {
  const { status, error, startSession, closeSession, liveInputTranscript, lastCommand, transcriptHistory } = useLiveAgent();
  const [isActive, setIsActive] = useState(false);
  const { language } = useLanguage();
  const transcriptEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (transcriptEndRef.current) {
        transcriptEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [transcriptHistory, liveInputTranscript]);

  useEffect(() => {
    if (liveInputTranscript) {
      onLiveTranscriptUpdate(liveInputTranscript);
    }
  }, [liveInputTranscript, onLiveTranscriptUpdate]);

  useEffect(() => {
    if (lastCommand) {
        onSatiCommand(lastCommand as any);
        // Session is kept open for continuous conversation. User can tap button to end.
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastCommand]);

  const handleInteractionStart = () => {
    if (status === 'IDLE' || status === 'ENDED' || status === 'ERROR') {
      setIsActive(true);
      startSession(language, onSatiCommand as any, { query: currentQuery, filters: currentFilters, totalResults });
    }
  };

  const handleInteractionEnd = () => {
    if (status === 'LISTENING' || status === 'SPEAKING' || status === 'CONNECTING') {
      closeSession();
    }
    setIsActive(false);
  };
  
  const fabClass = useMemo(() => {
    let classes = 'sati-voice-fab';
    if (status === 'LISTENING') classes += ' listening';
    if (status === 'SPEAKING') classes += ' conversational';
    if (status === 'ERROR') classes += ' error';
    return classes;
  }, [status]);
  
  const statusText = useMemo(() => {
    switch(status) {
      case 'CONNECTING': return 'Connecting...';
      case 'LISTENING': return 'Listening...';
      case 'SPEAKING': return 'Sati is speaking...';
      case 'ERROR': return error || 'Error';
      default: return 'Sati Voice Assistant';
    }
  }, [status, error]);
  
  const isConversational = status === 'LISTENING' || status === 'SPEAKING' || status === 'CONNECTING';

  return (
    <div className={`sati-voice-controller ${isConversational ? 'active' : ''}`}>
        {isConversational && (
            <div className="sati-transcript-view">
                <div className="sati-transcript-header">{statusText}</div>
                <div className="sati-transcript-scroll">
                    {transcriptHistory.map(entry => (
                        <div key={entry.id} className={`transcript-entry ${entry.sender}`}>
                        <p>{entry.text}</p>
                        </div>
                    ))}
                    {status === 'LISTENING' && liveInputTranscript && (
                        <div className="transcript-entry user interim">
                        <p>{liveInputTranscript}...</p>
                        </div>
                    )}
                    <div ref={transcriptEndRef} />
                </div>
            </div>
        )}
        <button
            onClick={isConversational ? handleInteractionEnd : handleInteractionStart}
            className={fabClass}
            aria-label={isConversational ? 'Stop voice interaction' : 'Start voice interaction'}
        >
            <MicIcon className="w-8 h-8 text-accenture-text" />
        </button>
    </div>
  );
};