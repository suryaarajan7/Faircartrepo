import { useState, useRef, useCallback, useEffect } from 'react';
// FIX: Removed unexported `LiveSession` type.
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { createBlob, decode, decodeAudioData } from '../utils/audioUtils';

export type AgentStatus = 'IDLE' | 'CONNECTING' | 'LISTENING' | 'SPEAKING' | 'ERROR' | 'ENDED';
export interface TranscriptEntry {
    id: string;
    text: string;
    sender: 'user' | 'model';
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

// This hook manages the entire lifecycle of a Gemini Live API voice session.
export const useLiveSati = () => {
    // FIX: Use `any` for the session promise since `LiveSession` is not an exported type.
    const sessionPromise = useRef<Promise<any> | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const audioProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const inputAudioContextRef = useRef<AudioContext | null>(null);
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const sources = useRef(new Set<AudioBufferSourceNode>());
    const nextStartTime = useRef(0);

    const [status, setStatus] = useState<AgentStatus>('IDLE');
    const [transcriptHistory, setTranscriptHistory] = useState<TranscriptEntry[]>([]);
    const [error, setError] = useState<string | null>(null);
    
    // Refs to build up the full transcript for a single turn
    const currentInputTranscription = useRef('');
    const currentOutputTranscription = useRef('');

    const startSession = useCallback(async () => {
        setStatus('CONNECTING');
        setError(null);
        setTranscriptHistory([]);
        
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
            
            const systemInstruction = `You are Sati, a world-class, cheerful, and incredibly helpful AI shopping assistant for FairCart. Your voice is warm and pleasant (using the Zephyr voice model). You are proactive and an expert at understanding user needs. You have access to the user's preferences and purchase history to make personalized recommendations. When a user asks you to find something, confirm what you are looking for and then say "SEARCH_INTENT:" followed by the precise search query. For example: 'Alright, looking for blue running shoes for men. SEARCH_INTENT: blue running shoes for men'. Keep all other responses conversational and concise.`;
            
            sessionPromise.current = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                config: {
                    responseModalities: [Modality.AUDIO],
                    inputAudioTranscription: {},
                    outputAudioTranscription: {},
                    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
                    systemInstruction: systemInstruction,
                },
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
                        if (message.serverContent?.inputTranscription) {
                            currentInputTranscription.current += message.serverContent.inputTranscription.text;
                        }
                        if (message.serverContent?.outputTranscription) {
                            currentOutputTranscription.current += message.serverContent.outputTranscription.text;
                        }

                        if (message.serverContent?.turnComplete) {
                            const fullInput = currentInputTranscription.current.trim();
                            const fullOutput = currentOutputTranscription.current.trim();
                            const newEntries: TranscriptEntry[] = [];
                            if (fullInput) newEntries.push({ id: `user-${Date.now()}`, text: fullInput, sender: 'user' });
                            if (fullOutput) newEntries.push({ id: `model-${Date.now()}`, text: fullOutput, sender: 'model' });
                            
                            setTranscriptHistory(prev => [...prev, ...newEntries]);
                            currentInputTranscription.current = '';
                            currentOutputTranscription.current = '';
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
                                    if (sources.current.size === 0) {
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
            if ((err instanceof DOMException && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) || err.message?.includes('Permission denied')) {
                 setError('Microphone permission denied. Please enable it in your browser settings and try again.');
            } else {
                 setError('Could not access your microphone. Please check your system settings and browser permissions.');
            }
            setStatus('ERROR');
        }
    }, []);

    const closeSession = useCallback(() => {
        sessionPromise.current?.then(session => {
            session.close();
            console.log("Live session closed.");
        }).catch(e => console.error("Error closing session promise:", e));
        
        mediaStreamRef.current?.getTracks().forEach(track => track.stop());
        audioProcessorRef.current?.disconnect();
        inputAudioContextRef.current?.close().catch(e => console.error("Error closing input audio context:", e));
        outputAudioContextRef.current?.close().catch(e => console.error("Error closing output audio context:", e));

        // Clear all refs
        sessionPromise.current = null;
        mediaStreamRef.current = null;
        audioProcessorRef.current = null;
        inputAudioContextRef.current = null;
        outputAudioContextRef.current = null;
        sources.current.clear();
        nextStartTime.current = 0;

        if(status !== 'ENDED') {
            setStatus('ENDED');
        }
    }, [status]);
    
    // Cleanup on unmount
    useEffect(() => {
        return () => {
            closeSession();
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return { status, transcriptHistory, error, startSession, closeSession };
};
