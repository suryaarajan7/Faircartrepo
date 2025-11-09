
// Type definitions for the Web Speech API to ensure TypeScript compatibility.
interface SpeechRecognitionStatic {
    new (): SpeechRecognition;
}

interface SpeechRecognition extends EventTarget {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    onstart: ((this: SpeechRecognition, ev: Event) => any) | null;
    onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null;
    onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => any) | null;
    onend: ((this: SpeechRecognition, ev: Event) => any) | null;
    start(): void;
    stop(): void;
    abort(): void;
}

interface SpeechRecognitionEvent extends Event {
    readonly resultIndex: number;
    readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
    readonly error: string;
    readonly message: string;
}

interface SpeechRecognitionResultList {
    readonly length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
    readonly isFinal: boolean;
    readonly length: number;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
    readonly transcript: string;
    readonly confidence: number;
}

declare global {
    interface Window {
        SpeechRecognition: SpeechRecognitionStatic;
        webkitSpeechRecognition: SpeechRecognitionStatic;
    }
}

class VoiceRecognition {
    public recognition: SpeechRecognition;
    private language: string;
    private stoppedManually: boolean = false;
    private isListening: boolean = false;

    constructor(language: string) {
        this.language = language;
        const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognitionAPI) {
            console.error("Speech Recognition API not supported in this browser.");
            this.recognition = null as any; // Assign null and handle it in methods
            return;
        }

        this.recognition = new SpeechRecognitionAPI();
        this.recognition.lang = this.getLanguageCode(language);
    }

    getLanguageCode(lang: string): string {
        const codes: { [key: string]: string } = {
            en: 'en-US', hi: 'hi-IN', ta: 'ta-IN', te: 'te-IN', kn: 'kn-IN',
            ml: 'ml-IN', mr: 'mr-IN', gu: 'gu-IN', bn: 'bn-IN', pa: 'pa-IN'
        };
        return codes[lang] || 'en-US';
    }

    public setLanguage(language: string) {
        this.language = language;
        if(this.recognition) {
            this.recognition.lang = this.getLanguageCode(language);
        }
    }

    startListening(onResult: (transcript: string) => void, onError: (error: string) => void) {
        if (!this.recognition || this.isListening) {
            if (!this.recognition) onError("Speech recognition not supported.");
            return;
        }
        
        this.stoppedManually = false;

        this.recognition.onstart = () => {
            this.isListening = true;
        };

        this.recognition.onresult = (event: SpeechRecognitionEvent) => {
            let transcript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                if(event.results[i].isFinal || this.recognition.continuous) {
                    transcript += event.results[i][0].transcript;
                }
            }
            if (transcript.trim()) {
                onResult(transcript.trim());
                 if (!this.recognition.continuous) {
                    this.stop(); 
                }
            }
        };

        this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
             // 'aborted' is often a result of programmatic stop(), not a true error.
             if (event.error !== 'aborted') {
                console.error('Speech Recognition Error:', event.error, event.message);
            }
            onError(event.error);
        };
        
        this.recognition.onend = () => {
            this.isListening = false;
            // For continuous mode, restart listening if it stops unexpectedly (e.g., network error, timeout)
            if (this.recognition.continuous && !this.stoppedManually) {
                console.log("Continuous recognition ended, restarting...");
                this.startListening(onResult, onError);
            }
        };

        try {
            this.recognition.start();
        } catch(e) {
            this.isListening = false;
            console.error("Could not start voice recognition:", e);
        }
    }

    stop() {
        if (this.recognition && this.isListening) {
            this.stoppedManually = true;
            this.recognition.stop();
        }
    }
}

export default VoiceRecognition;
