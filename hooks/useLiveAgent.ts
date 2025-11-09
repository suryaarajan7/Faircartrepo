



import { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, FunctionDeclaration, Type, FunctionCall } from '@google/genai';
import { createBlob, decode, decodeAudioData } from '../utils/audioUtils';
import { FilterState } from '../types';

export type AgentStatus = 'IDLE' | 'CONNECTING' | 'LISTENING' | 'SPEAKING' | 'ERROR' | 'ENDED';
export interface TranscriptEntry {
    id: string;
    text: string;
    sender: 'user' | 'model';
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

// --- Sati's "God-Level" Tools ---
const performSearchTool: FunctionDeclaration = {
  name: 'performSearch',
  parameters: {
    type: Type.OBJECT,
    description: 'Performs or refines a product search. For new searches, provide a query. For refinements, set isRefinement to true and provide only the changed parameters.',
    properties: {
      isRefinement: { type: Type.BOOLEAN, description: 'Set to true if this refines the current search. Omit or set to false for a new search.' },
      query: { type: Type.STRING, description: 'The main search query. Only needed for new searches or if changing the query term.' },
      filters: {
        type: Type.OBJECT,
        description: 'Filtering criteria. For refinements, only include changed/new filters.',
        properties: {
          category: { type: Type.STRING, enum: ['apparel', 'toy', 'electronics', 'beauty', 'sports', 'pets', 'kitchen', 'furniture', 'automotive', 'health', 'office', 'garden', 'books'] },
          minPrice: { type: Type.NUMBER },
          maxPrice: { type: Type.NUMBER },
          minRating: { type: Type.NUMBER, description: 'Minimum star rating from 1 to 5.' },
          brand: { type: Type.STRING },
          color: { type: Type.STRING }
        }
      },
      sortBy: {
        type: Type.STRING,
        enum: ['relevance', 'price_asc', 'price_desc', 'rating', 'newest', 'most_reviewed', 'best_discount'],
        description: "How to sort the results. e.g., 'price_asc' for low to high."
      }
    },
  },
};


const navigateToPageTool: FunctionDeclaration = {
  name: 'navigateToPage',
  parameters: {
    type: Type.OBJECT,
    description: 'Navigates the user to a specific page within the app.',
    properties: {
      page: { type: Type.STRING, enum: ['home', 'trending', 'wishlist', 'compare', 'profile', 'assistant hub'] }
    },
    required: ['page']
  },
};

const changeLanguageTool: FunctionDeclaration = {
  name: 'changeLanguage',
  parameters: {
    type: Type.OBJECT,
    description: 'Changes the display language of the application.',
    properties: {
      language: { type: Type.STRING, enum: ['English', 'Tamil', 'Kannada', 'Hindi'] }
    },
    required: ['language']
  },
};


export const useLiveAgent = () => {
    const sessionPromise = useRef<Promise<any> | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const audioProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const inputAudioContextRef = useRef<AudioContext | null>(null);
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const sources = useRef(new Set<AudioBufferSourceNode>());
    const nextStartTime = useRef(0);

    const [status, setStatus] = useState<AgentStatus>('IDLE');
    const statusRef = useRef(status);
    useEffect(() => { statusRef.current = status; }, [status]);

    const [transcriptHistory, setTranscriptHistory] = useState<TranscriptEntry[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [liveInputTranscript, setLiveInputTranscript] = useState('');
    const [lastCommand, setLastCommand] = useState<FunctionCall | null>(null);
    
    const currentInputTranscription = useRef('');
    const currentOutputTranscription = useRef('');

    const startSession = useCallback(async (
        language: string = 'en', 
        onSatiCommand?: (command: FunctionCall) => void,
        currentContext?: { query?: string, filters?: Partial<FilterState>, totalResults?: number }
    ) => {
        setStatus('CONNECTING');
        setError(null);
        setTranscriptHistory([]);
        setLiveInputTranscript('');
        currentInputTranscription.current = '';
        currentOutputTranscription.current = '';
        setLastCommand(null);
        
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaStreamRef.current = stream;

            inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            
            if (inputAudioContextRef.current.state === 'suspended') {
                await inputAudioContextRef.current.resume();
            }

            outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            if (outputAudioContextRef.current.state === 'suspended') {
                await outputAudioContextRef.current.resume();
            }

            const langCodeToName: Record<string, string> = { en: 'English', ta: 'Tamil', kn: 'Kannada', hi: 'Hindi' };
            const languageName = langCodeToName[language] || 'English';
            
            let systemInstruction = `You are Sati, a "God-Level" AI assistant for the e-commerce app FairCart. Your primary role is to understand the user's voice command and translate it into a specific function call to control the application. You MUST use one of the provided tools to respond. Do not answer conversationally unless the user is just chatting, asking about your capabilities, or you need to confirm an action. Your responses MUST be in ${languageName}.`;

            if (currentContext && (currentContext.query || (currentContext.filters && Object.keys(currentContext.filters).length > 0))) {
                const contextString = JSON.stringify({query: currentContext.query, filters: currentContext.filters});
                systemInstruction += `\n\nThe user is currently viewing a list of ${currentContext.totalResults ?? 'many'} products for the search: ${contextString}.`;
                systemInstruction += `\n- To refine this search (e.g., "cheaper," "only red ones," "sort by rating"), use the 'performSearch' tool with 'isRefinement: true' and provide ONLY the new or changed parameters. The existing query and filters will be preserved unless you override them.`;
                systemInstruction += `\n- For a completely new search (e.g., "find me some toys"), use the 'performSearch' tool and provide the new 'query'. Do not set 'isRefinement'.`;
                systemInstruction += `\n- If the user's request is ambiguous or there are many results (e.g., > 50), you can provide conversational suggestions. For example: "I found over ${currentContext.totalResults} results. Would you like to filter by a specific brand, or set a price range?". In this case, DO NOT use a tool call, just provide the helpful audio response.`;
            }
            
            const config = {
                  responseModalities: [Modality.AUDIO],
                  inputAudioTranscription: {},
                  outputAudioTranscription: {},
                  speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
                  systemInstruction,
                  tools: [{ functionDeclarations: [performSearchTool, navigateToPageTool, changeLanguageTool] }],
            };

            sessionPromise.current = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                config,
                callbacks: {
                    onopen: () => {
                        if (!inputAudioContextRef.current) return;
                        const source = inputAudioContextRef.current.createMediaStreamSource(stream);
                        const scriptProcessor = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
                        audioProcessorRef.current = scriptProcessor;

                        scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                            const pcmBlob = createBlob(inputData);
                            sessionPromise.current?.then((session) => {
                                session.sendRealtimeInput({ media: pcmBlob });
                            });
                        };
                        source.connect(scriptProcessor);
                        scriptProcessor.connect(inputAudioContextRef.current.destination);
                        setStatus('LISTENING');
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        // Handle function calls from the model
                        if (message.toolCall && onSatiCommand) {
                            for (const fc of message.toolCall.functionCalls) {
                                setLastCommand(fc); // Set the command to be executed by the UI
                                onSatiCommand(fc);  // Immediately notify the listener
                            }
                        }

                        if (message.serverContent?.inputTranscription) {
                            currentInputTranscription.current += message.serverContent.inputTranscription.text;
                            setLiveInputTranscript(currentInputTranscription.current);
                        }
                        if (message.serverContent?.outputTranscription) {
                            currentOutputTranscription.current += message.serverContent.outputTranscription.text;
                        }

                        if (message.serverContent?.turnComplete) {
                            const fullInput = currentInputTranscription.current.trim();
                            const fullOutput = currentOutputTranscription.current.trim();
                            const newEntries: TranscriptEntry[] = [];
                            if(fullInput) newEntries.push({ id: `user-${Date.now()}`, text: fullInput, sender: 'user' });
                            if(fullOutput) newEntries.push({ id: `model-${Date.now()}`, text: fullOutput, sender: 'model' });
                            
                            if(newEntries.length > 0) {
                                setTranscriptHistory(prev => [...prev, ...newEntries]);
                            }
                            
                            currentInputTranscription.current = '';
                            currentOutputTranscription.current = '';
                            setLiveInputTranscript('');
                        }
                        
                        const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                        
                        if (base64Audio) {
                            if (outputAudioContextRef.current && outputAudioContextRef.current.state === 'running') {
                                setStatus('SPEAKING');
                                nextStartTime.current = Math.max(nextStartTime.current, outputAudioContextRef.current.currentTime);
                                const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContextRef.current, 24000, 1);
                                const source = outputAudioContextRef.current.createBufferSource();
                                source.buffer = audioBuffer;
                                source.connect(outputAudioContextRef.current.destination);
                                source.addEventListener('ended', () => {
                                    sources.current.delete(source);
                                    if (sources.current.size === 0 && statusRef.current === 'SPEAKING') {
                                        setStatus('LISTENING');
                                    }
                                });
                                source.start(nextStartTime.current);
                                nextStartTime.current += audioBuffer.duration;
                                sources.current.add(source);
                            }
                        }

                        if (message.serverContent?.interrupted) {
                            for (const source of sources.current.values()) {
                                source.stop();
                            }
                            sources.current.clear();
                            nextStartTime.current = 0;
                        }
                    },
                    onerror: (e: ErrorEvent) => {
                        console.error('Live session error:', e);
                        setError('Connection error. Please try again.');
                        setStatus('ERROR');
                    },
                    onclose: () => {
                        setStatus('ENDED');
                    },
                }
            });
        } catch (err: any) {
            console.error('Failed to start session or get microphone:', err);
            if (err instanceof DOMException && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) {
                setError('Microphone permission denied. Please enable it in your browser settings and try again.');
            } else if (err.message?.includes('Permission dismissed')) {
                setError('You dismissed the microphone permission request. Please click "Allow" when prompted to use this feature.');
            } else if (err instanceof DOMException && err.name === 'NotFoundError') {
                setError('No microphone was found. Please ensure a microphone is connected and enabled.');
            } else {
                 setError('Could not access your microphone due to an unexpected error. Please check your system settings.');
            }
            setStatus('ERROR');
        }
    }, []);

    const closeSession = useCallback(() => {
        sessionPromise.current?.then(session => session.close()).catch(() => {});
        
        mediaStreamRef.current?.getTracks().forEach(track => track.stop());
        audioProcessorRef.current?.disconnect();
        inputAudioContextRef.current?.close().catch(() => {});
        outputAudioContextRef.current?.close().catch(() => {});

        sessionPromise.current = null;
        mediaStreamRef.current = null;
        audioProcessorRef.current = null;
        inputAudioContextRef.current = null;
        outputAudioContextRef.current = null;
        sources.current.clear();
        nextStartTime.current = 0;

        if (status !== 'ENDED') {
            setStatus('ENDED');
        }
    }, [status]);
    
    useEffect(() => {
        return () => {
            closeSession();
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);


    return { status, transcriptHistory, error, liveInputTranscript, lastCommand, startSession, closeSession };
};