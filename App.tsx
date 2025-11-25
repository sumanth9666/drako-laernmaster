import React, { useState, useEffect, useRef, useCallback } from 'react';
import { LiveService } from './services/liveService';
import { COLORS, LEARNING_CONTENT, ORB_COLORS, VOICE_MAPPING } from './constants';
import { LearningMode, MessageLog } from './types';

// Icons
const MicIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
);
const MicOffIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="1" y1="1" x2="23" y2="23"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12"/><line x1="12" x2="12" y1="19" y2="22"/><path d="M10.86 5A3 3 0 0 1 12 2a3 3 0 0 1 3 3v5c0 .52-.1 1.01-.28 1.47"/><path d="M19 10v2a7 7 0 0 1-10.79 6.21"/></svg>
);

// Background Component: Dark, Atmospheric, Chinese School Lattice
const ChineseDragonBackground = () => (
  <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none bg-[#0B0C10]" aria-hidden="true">
    {/* Deep Gradient */}
    <div className="absolute inset-0 bg-gradient-to-b from-[#050608] via-[#0B0C10] to-[#121418]"></div>

    {/* Traditional Lattice Pattern (Subtle) */}
    <svg className="absolute w-full h-full opacity-[0.05] text-[#E3B341]" xmlns="http://www.w3.org/2000/svg">
        <pattern id="lattice" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M0 0h40v40H0z" fill="none"/>
            <path d="M0 20h40M20 0v40" stroke="currentColor" strokeWidth="1"/>
            <rect x="15" y="15" width="10" height="10" stroke="currentColor" strokeWidth="1" fill="none" transform="rotate(45 20 20)"/>
        </pattern>
        <rect width="100%" height="100%" fill="url(#lattice)" />
    </svg>

    {/* Corner Decorations (Chinese Frame Style) */}
    <div className="absolute top-4 left-4 w-16 h-16 border-t-2 border-l-2 border-[#E3B341]/20 rounded-tl-lg"></div>
    <div className="absolute top-4 right-4 w-16 h-16 border-t-2 border-r-2 border-[#E3B341]/20 rounded-tr-lg"></div>
    <div className="absolute bottom-4 left-4 w-16 h-16 border-b-2 border-l-2 border-[#E3B341]/20 rounded-bl-lg"></div>
    <div className="absolute bottom-4 right-4 w-16 h-16 border-b-2 border-r-2 border-[#E3B341]/20 rounded-br-lg"></div>

    {/* Central Glow */}
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#20C997]/5 rounded-full blur-3xl"></div>
  </div>
);

// Audio Player for managing the queue of PCM data
class AudioStreamPlayer {
  private context: AudioContext;
  private nextStartTime: number = 0;
  private queue: Float32Array[] = [];
  private isPlaying: boolean = false;

  constructor() {
    this.context = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  }

  public async play(pcmData: ArrayBuffer) {
    const float32Data = new Float32Array(pcmData.byteLength / 2);
    const dataView = new DataView(pcmData);
    for (let i = 0; i < pcmData.byteLength / 2; i++) {
        float32Data[i] = dataView.getInt16(i * 2, true) / 32768.0;
    }

    const buffer = this.context.createBuffer(1, float32Data.length, 24000);
    buffer.getChannelData(0).set(float32Data);

    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.connect(this.context.destination);

    const currentTime = this.context.currentTime;
    if (this.nextStartTime < currentTime) {
        this.nextStartTime = currentTime;
    }
    source.start(this.nextStartTime);
    this.nextStartTime += buffer.duration;
  }
  
  public async close() {
      await this.context.close();
  }
}

export default function App() {
  const [mode, setMode] = useState<LearningMode>(LearningMode.LEARN);
  const [isActive, setIsActive] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(!!process.env.API_KEY);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageLog[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const liveService = useRef<LiveService | null>(null);
  const audioPlayer = useRef<AudioStreamPlayer | null>(null);

  // Dynamic Styles based on mode
  const getGlowColor = () => ORB_COLORS[mode];

  useEffect(() => {
    // Set CSS variable for Orb
    document.documentElement.style.setProperty('--orb-color', getGlowColor());
  }, [mode]);

  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleModeSwitch = useCallback((newMode: LearningMode) => {
      setMode(newMode);
  }, []);

  const handleTranscript = useCallback((message: MessageLog) => {
      setMessages(prev => [...prev, message]);
  }, []);

  const stopSession = useCallback(async () => {
    if (liveService.current) {
      await liveService.current.disconnect();
      liveService.current = null;
    }
    if (audioPlayer.current) {
        await audioPlayer.current.close();
        audioPlayer.current = null;
    }
    setIsActive(false);
  }, []);

  const startSession = useCallback(async () => {
    if (!process.env.API_KEY) {
      alert("No API Key found in environment.");
      return;
    }
    await stopSession();
    setError(null);
    setIsActive(true);
    setMessages([]); // Clear previous chat

    audioPlayer.current = new AudioStreamPlayer();

    liveService.current = new LiveService({
      apiKey: process.env.API_KEY,
      onAudioData: (data) => {
        audioPlayer.current?.play(data);
      },
      onModeSwitch: handleModeSwitch,
      onTranscript: handleTranscript,
      onError: (err) => {
        setError(err.message);
        stopSession();
      },
      onClose: () => {
        setIsActive(false);
      }
    });

    await liveService.current.connect(mode);
  }, [mode, stopSession, handleModeSwitch, handleTranscript]);

  useEffect(() => {
    if (isActive) {
      startSession();
    }
  }, [mode]); 

  useEffect(() => {
     if (!process.env.API_KEY) {
        setHasApiKey(false);
     }
  }, []);

  if (!hasApiKey) {
      return (
          <div className="flex h-screen w-full items-center justify-center bg-[#0B0C10] text-[#E3B341] relative font-['Cinzel']">
              <ChineseDragonBackground />
              <div className="text-center z-10 relative">
                  <h1 className="text-3xl tracking-widest">DRAKO LEARNMASTER</h1>
                  <p className="mt-4 font-['Noto_Serif_SC'] text-[#F1F3F5] opacity-70">Please configure process.env.API_KEY</p>
              </div>
          </div>
      )
  }

  return (
    <div className="h-screen flex flex-col items-center relative overflow-hidden text-[#F1F3F5]">
      
      <ChineseDragonBackground />

      {/* Main Layout Container */}
      <div className="z-10 flex flex-col w-full max-w-4xl h-full py-8 px-8">
        
        {/* Header Section */}
        <header className="text-center space-y-2 flex-none">
          <h1 className="text-3xl md:text-5xl font-['Cinzel'] text-[#E3B341] tracking-widest drop-shadow-lg uppercase">
            Drako Learnmaster
          </h1>
          <div className="h-[1px] w-24 bg-[#E3B341]/50 mx-auto"></div>
          <p className="text-xs md:text-sm font-['Cinzel'] text-[#A1A1AA] tracking-[0.2em] uppercase">
            Where Wisdom Meets Active Recall
          </p>
        </header>

        {/* Middle Content Area: Orb + Conversation */}
        <div className="flex-1 flex flex-col items-center justify-center min-h-0 gap-6 my-4">
            
            {/* The Orb - Slightly Smaller to fit chat */}
            <div className="relative flex-none flex items-center justify-center">
                <div className={`orb-container transition-all duration-1000 transform scale-75 md:scale-90 ${isActive ? 'opacity-100' : 'opacity-60'}`}>
                    <div className="orb-outer-ring"></div>
                    <div className="orb-ring"></div>
                    <div className="orb-core"></div>
                </div>
            </div>

            {/* Conversation Log (Scrollable Area) */}
            <div className="flex-1 w-full max-w-2xl overflow-y-auto px-4 space-y-4 scrollbar-hide z-20 min-h-[150px] mask-gradient-b">
                 {messages.length === 0 && isActive && (
                     <div className="text-center text-[#A1A1AA] font-['Noto_Serif_SC'] italic opacity-50 mt-10">
                         Listen to the Dragon...
                     </div>
                 )}
                 {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] px-5 py-3 rounded-xl border backdrop-blur-sm transition-all duration-500
                            ${msg.sender === 'user' 
                                ? 'border-[#E3B341]/40 bg-[#E3B341]/5 text-[#E3B341] rounded-br-none' 
                                : 'border-[#20C997]/30 bg-[#20C997]/5 text-[#F1F3F5] rounded-bl-none shadow-[0_0_15px_rgba(32,201,151,0.1)]'
                            }`}>
                            <p className="font-['Noto_Serif_SC'] text-sm md:text-base leading-relaxed">{msg.text}</p>
                        </div>
                    </div>
                 ))}
                 <div ref={messagesEndRef} />
            </div>

        </div>

        {/* Footer Section: Controls */}
        <div className="flex-none w-full flex flex-col items-center gap-6">
            
            {/* Status Text */}
            <div className="h-6">
                 {isActive && (
                    <p className="text-xs font-['Cinzel'] font-bold animate-pulse tracking-widest uppercase text-[#E3B341]">
                        {mode === LearningMode.LEARN && "Transmitting Knowledge"}
                        {mode === LearningMode.QUIZ && "Awaiting Your Wisdom"}
                        {mode === LearningMode.TEACH_BACK && "Evaluating Mastery"}
                    </p>
                )}
            </div>

            {/* Mode Selection */}
            <div className="flex gap-6 md:gap-12">
                {Object.values(LearningMode).map((m) => (
                    <button
                        key={m}
                        onClick={() => setMode(m)}
                        className={`text-xs md:text-sm font-['Cinzel'] font-bold tracking-widest uppercase transition-all duration-300 relative py-2
                            ${mode === m 
                                ? 'text-[#E3B341] scale-105' 
                                : 'text-[#71717A] hover:text-[#A1A1AA]'}`}
                    >
                        {m.replace('_', ' ')}
                        <span className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-[#E3B341] transition-transform duration-300 ${mode === m ? 'scale-x-100' : 'scale-x-0'}`}></span>
                    </button>
                ))}
            </div>

            {/* Main Action Button */}
            <button
                onClick={isActive ? stopSession : startSession}
                className={`group relative px-8 py-3 font-['Cinzel'] font-bold tracking-widest uppercase transition-all duration-500 overflow-hidden
                    ${isActive ? 'text-[#E3B341]' : 'text-[#E3B341]'}`}
            >
                <div className={`absolute inset-0 border border-[#E3B341] transition-all duration-300 ${isActive ? 'bg-[#E3B341]/10' : 'bg-transparent group-hover:bg-[#E3B341]/5'}`}></div>
                <div className="absolute inset-[3px] border border-[#E3B341]/30"></div>
                <span className="relative flex items-center gap-3 text-sm">
                    {isActive ? <><MicOffIcon /> End Lesson</> : <><MicIcon /> Begin Lesson</>}
                </span>
            </button>

            {/* Error Message */}
            {error && (
                <div className="text-red-400 text-xs bg-red-900/20 px-4 py-2 border border-red-900/50 rounded">
                    {error}
                </div>
            )}
        </div>
      </div>
    </div>
  );
}