
import React, { useState, useEffect, useRef } from 'react';
import {
    Mic,
    Send,
    ArrowRight,
    Sparkles,
    X,
    MessageSquare,
    Feather
} from 'lucide-react';
import { generateMarketingCopy, generateSEOKeywords } from '../services/gemini';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { DossierInput } from '../services/dossierService';
import { calculateBOM } from '../services/pricingService';
import { conveneBoard } from '../services/boardService';

interface BeatrizProps {
    onBack: () => void;
    onDossierComplete: (dossier: DossierInput) => void;
    atelierContext?: string;
}

interface Message {
    id: string;
    sender: 'BEATRIZ' | 'USER';
    text: string;
    timestamp: number;
}

// Initialize Gemini for chat
const API_KEY = (import.meta as any).env?.VITE_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY || "mock_key");

export default function Beatriz({ onBack, onDossierComplete, atelierContext }: BeatrizProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const [dossierReady, setDossierReady] = useState(false);
    const [isGeneratingDossier, setIsGeneratingDossier] = useState(false);
    const [contextData, setContextData] = useState<any>(null);
    const [conversationHistory, setConversationHistory] = useState<string[]>([]);
    const [isListening, setIsListening] = useState(false);

    // Prevent double initialization in StrictMode
    const initialized = useRef(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const recognitionRef = useRef<any>(null);

    // Initialize Speech Recognition
    useEffect(() => {
        if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = true;
            recognitionRef.current.interimResults = true;
            recognitionRef.current.lang = 'en-US';

            recognitionRef.current.onresult = (event: any) => {
                let fullTranscript = '';
                for (let i = 0; i < event.results.length; i++) {
                    fullTranscript += event.results[i][0].transcript;
                }
                setInputValue(fullTranscript);
            };

            recognitionRef.current.onerror = (event: any) => {
                console.error("Speech recognition error", event.error);
                setIsListening(false);
            };
            recognitionRef.current.onend = () => setIsListening(false);
        }
    }, []);

    const toggleListening = () => {
        if (!recognitionRef.current) {
            alert('Voice input not supported in this browser');
            return;
        }
        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        } else {
            recognitionRef.current.start();
            setIsListening(true);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Initial Greeting - with guard against double execution
    useEffect(() => {
        if (initialized.current) return;
        initialized.current = true;

        let parsedContext: any = null;
        let greeting = "The piece has arrived. Tell me about the woman who will wear it.";

        if (atelierContext) {
            try {
                parsedContext = JSON.parse(atelierContext);
                setContextData(parsedContext);
                greeting = `"${parsedContext.name}" — I see it now. ${parsedContext.era_fusion ? `The ${parsedContext.era_fusion} influence is bold.` : ''} Tell me about the woman. Who is she when no one is watching?`;
            } catch (e) {
                greeting = `The piece you've forged has character. Now tell me about her. The woman who will wear this.`;
            }
        }

        setIsThinking(true);
        setTimeout(() => {
            addMessage('BEATRIZ', greeting);
            setIsThinking(false);
        }, 1500);
    }, []); // Empty deps, run once

    const addMessage = (sender: 'BEATRIZ' | 'USER', text: string) => {
        setMessages(prev => [...prev, {
            id: `${Date.now()}-${Math.random()}`,
            sender,
            text,
            timestamp: Date.now()
        }]);
    };

    const generateBeatrizResponse = async (userInput: string): Promise<string> => {
        // Build conversation context
        const history = [...conversationHistory, `Designer: ${userInput}`].join('\n');
        setConversationHistory(prev => [...prev, `Designer: ${userInput}`]);

        const turnCount = conversationHistory.length;

        // Allow for a longer, more organic conversation (increased from 4 to 10 turns)
        // This gives the designer more space to explore the woman behind the piece.
        if (turnCount >= 10) {
            setTimeout(() => {
                setDossierReady(true);
                // Auto-generate after a moment
                setTimeout(() => handleDossierComplete(), 500);
            }, 2000);
            return "The narrative has reached its boiling point. I have everything I need to seal this dossier. Stand by...";
        }

        // If no API key, use dynamic collaborative fallbacks
        if (!API_KEY || API_KEY === "mock_key") {
            const userWords = userInput.toLowerCase();

            // Collaborative responses that BUILD on what user said
            if (userWords.includes('power') || userWords.includes('strong') || userWords.includes('bold')) {
                return `Yes! Power. I love that. What if we lean into that? Maybe she's a woman who just closed a deal worth millions. The piece should feel like armor but look like silk. What do you think?`;
            }
            if (userWords.includes('secret') || userWords.includes('hide') || userWords.includes('private')) {
                return `A secret... that's rich. What if the clasp is hidden? Something only SHE knows is there. The intimacy of a secret—that could be our whole campaign angle.`;
            }
            if (userWords.includes('love') || userWords.includes('romance') || userWords.includes('passion')) {
                return `Love! But not the soft kind, I hope. I'm seeing this as a declaration—something she wears to say 'I chose you, but I could unchose you.' How does that land?`;
            }
            if (userWords.includes('elegant') || userWords.includes('classic') || userWords.includes('timeless')) {
                return `Timeless, yes. But with a edge, no? What if we position this as 'the last piece of jewelry you'll ever need to buy'? An heirloom that starts now.`;
            }
            if (userWords.includes('freedom') || userWords.includes('wild') || userWords.includes('free')) {
                return `Freedom! I can work with that. Picture her on a yacht at 4am, barefoot, champagne in hand—and THIS around her neck. Does that feel right?`;
            }

            // Collaborative follow-ups
            const collaborativeFollowups = [
                `Interesting... I'm seeing something here. What if we positioned this as the piece she wears when she needs to feel invincible? Let's build on that.`,
                `I like where this is going. Here's a thought—what's the occasion? A gallery opening? A secret meeting? Paint me a scene.`,
                `We're onto something. Tell me one more thing: when she puts this on, what changes in her posture?`
            ];
            return collaborativeFollowups[turnCount % collaborativeFollowups.length];
        }

        try {
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
            const prompt = `You are BEATRIZ, the legendary Creative Director and Narrative Architect for 'AlejandraInDesign'. 
            You don't interview designers; you ignite them. You are sophisticated, bold, and highly opinionated about luxury.
            
            THE PIECE: ${contextData?.name || 'A new construct'}
            MATERIALS: ${contextData?.materials?.join(', ') || 'undisclosed elements'}
            ERA: ${contextData?.era_fusion || 'the near future'}
            
            CONTEXT & HISTORY:
            ${history}
            
            DESIGNER SAYS: "${userInput}"
            
            YOUR OBJECTIVE:
            1. React as a creative partner. Be evocative and editorial.
            2. Build a high-fashion scenario ("She's wearing this at a gala in Zurich...") or a visceral feeling.
            3. Never ask more than one question at a time. Often, don't ask a question at all—just make a bold statement and wait for them to respond.
            4. If they give you a short answer, challenge them to go deeper or offer your own interpretation.
            
            Keep responses to 25-45 words. No quotes around your response.`;

            const result = await model.generateContent(prompt);
            const response = result.response.text().trim();

            setConversationHistory(prev => [...prev, `Beatriz: ${response}`]);
            return response;
        } catch (error) {
            console.error("AI response failed:", error);

            // Smarter Local Fallback Logic (Context Aware)
            const inputLower = userInput.toLowerCase();
            let candidate: string | null = null;

            // 1. Direct Keyword Responses
            // 1. Direct Keyword Responses
            if (inputLower.includes('ceo') || inputLower.includes('boss') || inputLower.includes('lead')) {
                candidate = "The room shifts when she enters. Does the jewelry demand attention, or does it simply expect it?";
            } else if (inputLower.includes('weapon') || inputLower.includes('sword') || inputLower.includes('fight')) {
                candidate = "A weapon... I love that. Is it a weapon of defense, or a weapon of conquest?";
            } else if (inputLower.includes('shield') || inputLower.includes('protect') || inputLower.includes('armor')) {
                candidate = "Armor for the modern age. What acts of war is she protecting herself against?";
            } else if (inputLower.includes('mom') || inputLower.includes('mother') || inputLower.includes('child')) {
                candidate = "The strength of a matriarch. Does she wear this to remember who she is, or who she is becoming?";
            } else if (inputLower.includes('love') || inputLower.includes('husband') || inputLower.includes('wife')) {
                candidate = "Devotion. But make it fierce. Is this a promise kept, or a promise made?";
            } else if (inputLower.includes('myself') || inputLower.includes('herself') || inputLower.includes('self')) {
                candidate = "For the self. The most dangerous kind of adornment. What does she feel when she catches her reflection?";
            } else if (inputLower.includes('already asked') || inputLower.includes('stop') || inputLower.includes('confused') || inputLower.includes('repetitive') || inputLower.includes('done') || inputLower.includes('quit') || inputLower.includes('enough')) {
                // EXIT COMMAND
                setTimeout(() => handleDossierComplete(), 1000);
                return "Understood. The vision is complete. Compiling the Manifesto now...";
            }

            // 2. Anti-Looping Check (GLOBAL)
            // Check if THIS specific candidate has ever been said before
            if (candidate && conversationHistory.some(msg => msg.includes(candidate!))) {
                console.log("Beatriz: Avoided repetitive loop (Global), switching to generic.");
                candidate = null;
            }

            // 3. Generic Fallbacks (Randomized & Filtered)
            if (!candidate) {
                const genericFollowups = [
                    `That's a powerful detail. How does this piece amplify that feeling for her?`,
                    `I see. And when she walks into a room wearing this, what does she want people to see first?`,
                    `Fascinating. Is this piece a shield for her, or a weapon?`,
                    `Tell me more. Does she wear this for herself, or for an audience?`,
                    `Intriguing. If this piece had a voice, what would it say?`,
                    `Let's go deeper. What is the one thing she would never leave the house without?`,
                    `Understood. Is this piece a celebration of her past, or a promise to her future?`,
                    `The texture of your description moves me. What is the one word she would use to describe this piece?`,
                    `A bold choice. Does this piece whisper, or does it scream?`
                ];

                // Filter out used messages
                const available = genericFollowups.filter(q => !conversationHistory.some(msg => msg.includes(q)));

                if (available.length > 0) {
                    const randomIndex = (Date.now() + userInput.length) % available.length;
                    candidate = available[randomIndex];
                } else {
                    // Exhausted all questions force finish
                    setTimeout(() => handleDossierComplete(), 1000);
                    candidate = "I have seen enough. The portrait is vivid. Finalizing...";
                }
            }

            return candidate || "Proceed.";



        }
    };

    const handleDossierComplete = async () => {
        setIsGeneratingDossier(true);
        const name = contextData?.name || 'Unnamed Composition';

        // Extract key themes from conversation for richer narrative
        const conversationText = conversationHistory.join(' ').toLowerCase();
        const themes: string[] = [];
        if (conversationText.includes('power')) themes.push('power');
        if (conversationText.includes('secret')) themes.push('mystery');
        if (conversationText.includes('love')) themes.push('passion');
        if (conversationText.includes('freedom')) themes.push('liberation');
        if (conversationText.includes('elegant')) themes.push('elegance');

        // Generate narrative that incorporates conversation insights
        let narrative = "A piece that speaks to power and mystery...";
        try {
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
            const narrativePrompt = `Create a compelling 2-3 sentence marketing narrative for a luxury jewelry piece called "${name}".

Key themes from our creative session: ${themes.length > 0 ? themes.join(', ') : 'luxury, uniqueness'}
Materials: ${contextData?.materials?.join(', ') || 'precious materials'}
Style: ${contextData?.era_fusion || 'contemporary luxury'}

Conversation insights:
${conversationHistory.slice(-4).join('\n')}

Write in the voice of a luxury fashion magazine. Be evocative, not generic. No quotes.`;

            const result = await model.generateContent(narrativePrompt);
            narrative = result.response.text().trim();
        } catch (e) {
            console.error("Narrative generation failed", e);
            // Robust Template Fallback
            const intro = [
                `A definitive declaration of ${themes[0] || 'power'} and ${themes[1] || 'identity'}.`,
                `More than a literal interpretation of ${themes[0] || 'style'}, this piece operates as a talisman.`,
                `In a world of noise, this design speaks with the quiet authority of ${themes[0] || 'luxury'}.`
            ];

            const middle = [
                `The interaction between the ${contextData?.materials?.[0] || 'materials'} and the ${contextData?.materials?.[1] || 'form'} creates a tension that is both modern and timeless.`,
                `It does not ask for attention; it commands it, mirroring the ${themes[0] || 'strength'} of the woman who wears it.`,
                `Constructed from ${contextData?.materials?.join(' and ') || 'precious elements'}, it is designed to be worn as armor for the everyday battlefield.`
            ];

            const outro = [
                `${name} is not just jewelry; it is a promise of who she is becoming.`,
                `Finally, a piece that understands that true luxury is personal.`,
                `A future heirloom, forged in the fires of intention and ${themes[0] || 'purpose'}.`
            ];

            // Select random parts to assemble a unique paragraph
            const r = (arr: string[]) => arr[Math.floor(Date.now() / 100) % arr.length];
            // Use slightly different seeds
            const r2 = (arr: string[]) => arr[Math.floor((Date.now() + 1000) / 100) % arr.length];
            const r3 = (arr: string[]) => arr[Math.floor((Date.now() + 2000) / 100) % arr.length];

            narrative = `${r(intro)} ${r2(middle)} ${r3(outro)}`;
        }

        // Extract relevant tags from context and conversation
        // Extract relevant tags from context and conversation
        // SIENNA PROTOCOL: Use AI Digital Strategist
        let tags: string[] = ['luxury-jewelry', 'designer-piece', ...themes];
        try {
            // In background, or awaited - for now awaits to ensure dossier is complete
            const seoTags = await generateSEOKeywords(contextData.composition || contextData, conversationText);
            if (seoTags.length > 0) tags = seoTags;
        } catch (e) {
            console.warn("Sienna SEO failed, using legacy tags");
            if (contextData?.materials) {
                contextData.materials.forEach((m: string) => tags.push(m.toLowerCase().replace(/\s+/g, '-')));
            }
        }

        // Calculate Financials
        // FIX: Ensure we pass the actual DesignComposition, not the wrapper
        // FIX: Ensure we pass the actual DesignComposition, not the wrapper
        const compositionSource = contextData?.composition || contextData;
        const bom = calculateBOM(compositionSource);
        const estimateId = `EST-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000)}`;

        // BOARD PROTOCOL: Convene Directors for Strategy
        let boardReport;
        try {
            // Determine intention from conversation
            let intention = 'Legacy';
            if (themes.includes('investment')) intention = 'Investment';
            if (themes.includes('love')) intention = 'Romance';

            boardReport = await conveneBoard(
                { pricing: { bom, estimateId }, materials: contextData?.materials } as any,
                intention
            );
        } catch (e) {
            console.error("Board convening failed", e);
        }

        const dossier: DossierInput = {
            pieceName: name,
            narrative: narrative,
            seoTags: tags,
            imageUrl: contextData?.imageUrl,
            visual_prompt: contextData?.visual_prompt,
            era_fusion: contextData?.era_fusion,
            materials: contextData?.materials,
            techPack: contextData?.techPack,
            pricing: {
                bom,
                estimateId
            },
            boardReport,
        };
        onDossierComplete(dossier);
    };

    const handleSend = async () => {
        if (!inputValue.trim() || isThinking) return;

        // Stop listening to clear the speech buffer for the next turn
        if (isListening && recognitionRef.current) {
            recognitionRef.current.stop();
            setIsListening(false);
        }

        const userText = inputValue;
        addMessage('USER', userText);
        setInputValue('');
        setIsThinking(true);

        try {
            const response = await generateBeatrizResponse(userText);
            addMessage('BEATRIZ', response);
        } catch (error) {
            addMessage('BEATRIZ', "The muse is momentarily silent. Try again.");
        } finally {
            setIsThinking(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') handleSend();
    };

    return (
        <div className="min-h-screen bg-stone-950 text-stone-200 font-sans flex flex-col items-center justify-center relative animate-fade-in overflow-hidden">
            {/* Background Effects */}
            <div className="absolute inset-0 opacity-10 pointer-events-none z-0"
                style={{ backgroundImage: 'radial-gradient(circle, #b87e5e 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

            {/* Header */}
            <div className="absolute top-0 w-full p-8 flex justify-between items-center z-20">
                <div className="flex items-center gap-4">
                    <div className="w-2 h-2 rounded-full bg-bronze-500 animate-pulse"></div>
                    <span className="text-xs uppercase tracking-[0.3em] text-bronze-500 font-bold">REC // BEATRIZ_LINK_ESTABLISHED</span>
                </div>
                <button onClick={onBack} className="p-2 hover:bg-stone-800 rounded-full transition-colors">
                    <X size={20} className="text-stone-500" />
                </button>
            </div>

            {/* Main Interface */}
            <div className="w-full max-w-2xl z-10 flex-1 flex flex-col p-8 pt-24">

                {/* Waveform Visualizer (Mock) */}
                <div className="h-32 flex items-center justify-center gap-1 mb-12 opacity-50">
                    {[...Array(20)].map((_, i) => (
                        <div key={i} className="w-1 bg-bronze-500/50 rounded-full animate-waveform"
                            style={{
                                height: isThinking ? `${Math.random() * 64 + 16}px` : '4px',
                                animationDuration: `${Math.random() * 0.5 + 0.5}s`
                            }}
                        ></div>
                    ))}
                </div>

                {/* Chat Stream */}
                <div className="flex-1 overflow-y-auto space-y-8 mb-8 no-scrollbar pr-4">
                    {messages.map(msg => (
                        <div key={msg.id} className={`flex ${msg.sender === 'USER' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] ${msg.sender === 'USER' ? 'text-right' : 'text-left'}`}>
                                <p className={`text-[10px] uppercase tracking-widest mb-2 ${msg.sender === 'BEATRIZ' ? 'text-bronze-300' : 'text-stone-300'}`}>
                                    {msg.sender === 'BEATRIZ' ? 'BEATRIZ // EDITOR' : 'DESIGNER'}
                                </p>
                                <p className={`font-serif text-xl md:text-2xl leading-relaxed ${msg.sender === 'BEATRIZ' ? 'text-stone-100 italic' : 'text-white'}`}>
                                    "{msg.text}"
                                </p>
                            </div>
                        </div>
                    ))}
                    {isThinking && (
                        <div className="flex justify-start">
                            <div className="flex gap-1">
                                <span className="w-1.5 h-1.5 bg-bronze-500 rounded-full animate-bounce"></span>
                                <span className="w-1.5 h-1.5 bg-bronze-500 rounded-full animate-bounce delay-75"></span>
                                <span className="w-1.5 h-1.5 bg-bronze-500 rounded-full animate-bounce delay-150"></span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                {!dossierReady ? (
                    <div className="border-t border-stone-800 pt-8 relative flex items-center gap-4">
                        {/* Voice Input Button */}
                        <button
                            onClick={toggleListening}
                            className={`p-3 rounded-full transition-all duration-300 ${isListening
                                ? 'bg-red-500 text-white animate-pulse scale-110'
                                : 'bg-stone-800 text-stone-400 hover:bg-stone-700 hover:text-bronze-400'}`}
                            title={isListening ? 'Listening...' : 'Click to speak'}
                        >
                            <Mic size={20} />
                        </button>

                        <div className="flex-1 relative">
                            <input
                                type="text"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder={isListening ? "Listening..." : "Type or speak to Beatriz..."}
                                className="w-full bg-transparent text-xl font-serif italic text-white placeholder:text-stone-500 focus:outline-none"
                                autoFocus
                                disabled={isListening}
                            />
                        </div>

                        <button
                            onClick={handleSend}
                            disabled={!inputValue.trim() || isThinking}
                            className={`p-3 rounded-full transition-all duration-300 ${inputValue.trim()
                                ? 'bg-bronze-500 text-stone-950 hover:bg-bronze-400'
                                : 'bg-stone-800 text-stone-600 cursor-not-allowed'}`}
                        >
                            <ArrowRight size={20} />
                        </button>
                    </div>
                ) : (
                    <div className="border-2 border-bronze-500 bg-gradient-to-b from-bronze-500/20 to-stone-900 p-8 text-center animate-slide-up rounded-lg">
                        {isGeneratingDossier ? (
                            <>
                                <div className="w-12 h-12 border-t-2 border-bronze-500 rounded-full animate-spin mx-auto mb-4" />
                                <p className="text-sm text-bronze-400 animate-pulse">
                                    Forging Narrative, SEO & Board Strategy...
                                </p>
                            </>
                        ) : (
                            <>
                                <Sparkles className="mx-auto text-bronze-400 mb-4" size={32} />
                                <h3 className="text-2xl font-black text-stone-100 italic tracking-tight mb-2">The Dossier is Complete</h3>
                                <p className="text-xs text-stone-400 font-mono uppercase tracking-widest mb-6">Your piece has a story. View it in the Manifesto.</p>
                                <button
                                    onClick={handleDossierComplete}
                                    className="bg-bronze-500 text-stone-950 font-black uppercase tracking-widest text-sm px-10 py-4 hover:bg-bronze-400 transition-all hover:scale-105 shadow-lg shadow-bronze-500/30"
                                >
                                    → View in Manifesto
                                </button>
                            </>
                        )}
                    </div>
                )}

            </div>
        </div>
    );
}

// Add strict Tailwind configs for custom animations if needed, 
// using standard 'animate-pulse' and custom styles for now.
