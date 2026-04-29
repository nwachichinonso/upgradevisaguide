import React, { useState, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Loader2, Send } from 'lucide-react';
import { useAuth } from '../App';
import { safeGenerateContent, transcribeAudio, generateSpeech } from '../lib/ai';

export default function LiveChat() {
  const { t } = useAuth();
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [lastResponse, setLastResponse] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const startRecording = async () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onresult = async (event: any) => {
      const text = event.results[0][0].transcript;
      if (text) {
        handleTextInput(text);
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  const handleTextInput = async (text: string) => {
    setIsProcessing(true);
    try {
      // 1. Generate Content
      const response = await safeGenerateContent({
        systemPrompt: "You are a helpful visa assistant. Speak clearly and concisely. Respond as if in a conversation.",
        userPrompt: text
      });

      if (!response) throw new Error("No response from AI");
      setLastResponse(response);

      // 2. Play Audio using Browser native TTS
      const utterance = new SpeechSynthesisUtterance(response);
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      
    } catch (error) {
      console.error('Live Chat Error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const stopRecording = () => {
    // Recognition handled by native onend/onresult
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-white/50 backdrop-blur-sm rounded-3xl border border-white/20 shadow-xl w-full max-w-md">
      <audio ref={audioRef} onEnded={() => setIsSpeaking(false)} className="hidden" />
      
      <div className="relative mb-8">
        <button
          onMouseDown={startRecording}
          onMouseUp={stopRecording}
          onTouchStart={startRecording}
          onTouchEnd={stopRecording}
          disabled={isProcessing || isSpeaking}
          className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 ${
            isRecording ? 'bg-red-500 scale-110 pulse-ring' : 
            (isProcessing || isSpeaking) ? 'bg-indigo-400' : 'bg-indigo-600'
          } shadow-xl relative z-10`}
        >
          {isProcessing ? (
            <Loader2 className="w-12 h-12 text-white animate-spin" />
          ) : isSpeaking ? (
            <Volume2 className="w-12 h-12 text-white animate-pulse" />
          ) : isRecording ? (
            <Mic className="w-12 h-12 text-white" />
          ) : (
            <Mic className="w-12 h-12 text-white opacity-80" />
          )}
        </button>
        
        {isRecording && (
          <div className="absolute inset-0 rounded-full bg-red-400 animate-ping opacity-25" />
        )}
      </div>

      <h3 className="text-xl font-semibold text-gray-900 mb-2">
        {isRecording ? t('listening') : isProcessing ? 'AI is thinking...' : isSpeaking ? 'AI is speaking' : t('connectVoice')}
      </h3>
      
      <p className="text-gray-500 text-center mb-8 text-sm font-medium">
        {isRecording 
          ? "Release to send"
          : isProcessing 
            ? "Converting your voice to intelligence..." 
            : isSpeaking 
              ? "Listen to the consular advice."
              : "Hold button to speak with the AI assistant."}
      </p>

      {lastResponse && !isRecording && !isProcessing && (
        <div className="w-full bg-indigo-50/50 rounded-2xl p-4 border border-indigo-100/50 mb-6 max-h-32 overflow-y-auto">
          <p className="text-xs text-indigo-900 italic leading-relaxed">"{lastResponse}"</p>
        </div>
      )}

      {!isRecording && !isProcessing && !isSpeaking && (
        <div className="flex items-center gap-2 text-[10px] font-bold text-indigo-400 uppercase tracking-widest bg-white px-4 py-2 rounded-full border border-indigo-50 shadow-sm">
          Neural Voice Sync Ready
        </div>
      )}
    </div>
  );
}
