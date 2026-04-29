import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Loader2, Globe, ShieldCheck, Mic, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { safeGenerateContent, safeGenerateStream } from '../lib/ai';
import { useAuth } from '../App';
import LiveChat from './LiveChat';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  groundingMetadata?: any;
}

export default function Chat({ userIp }: { userIp: string | null }) {
  const { profile, t, apiKeyStatus } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: `${t('chatWelcome')} ${profile?.displayName || ''}`.trim() }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<'text' | 'voice'>('text');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      // Add an initial empty assistant message
      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);
      
      let fullResponse = '';
      await safeGenerateStream({
        systemPrompt: `You are an immigration expert for VisaGuideAI Pro. Provide accurate, structured visa advice based on official sources. Always include links to official government websites where possible. Be professional and empathetic. 
        The user is accessing from IP: ${userIp || 'Unknown'}. Use this information if relevant for regional context.`,
        userPrompt: userMessage,
        onChunk: (chunk) => {
          fullResponse += chunk;
          setMessages(prev => {
            const next = [...prev];
            next[next.length - 1] = { ...next[next.length - 1], content: fullResponse };
            return next;
          });
        }
      });
    } catch (error: any) {
      console.error('Chat error details:', error);
      let errorMessage = "Sorry, I encountered an error. Please try again later.";
      
      const serverError = error.response?.data?.error;
      const serverDetails = error.response?.data?.details;
      const serverDebug = error.response?.data?.debug;

      if (serverError) {
        const isApiKeyError = serverError.toLowerCase().includes("api key") || 
                             (serverDetails && JSON.stringify(serverDetails).toLowerCase().includes("api key"));
        
        if (isApiKeyError) {
          errorMessage = `### ⚠️ AI API Key Configuration Error

The server is reporting that the API key being used is **invalid**.

**How to fix:**
1. Check your AI Provider settings (OpenAI or other).
2. Go to **Settings -> Secrets** in this interface.
3. Add a secret named \`AI_API_KEY\` with your new key.
4. The server will restart automatically.

*Note: If you just added the key, please wait 30 seconds and try again.*`;
        } else {
          errorMessage = `### 🤖 AI Error\n\n${serverError}${serverDetails ? `\n\n**Details:** ${typeof serverDetails === 'string' ? serverDetails : JSON.stringify(serverDetails)}` : ''}`;
        }
      } else if (error.message?.includes("network") || error.code === "ERR_NETWORK") {
        errorMessage = "Network Error: Could not reach the AI server. Please check your internet connection.";
      } else if (error.message?.includes("quota") || error.status === 429) {
        errorMessage = "I'm currently receiving too many requests. Please try again in a moment.";
      }
      
      setMessages(prev => [...prev, { role: 'assistant', content: errorMessage }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-160px)] flex flex-col saas-card overflow-hidden">
      {/* Chat Header */}
      <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
        <div className="flex items-center gap-5">
          <div className="w-14 h-14 bg-accent rounded-2xl flex items-center justify-center shadow-lg shadow-accent/20">
            <Bot className="text-white w-7 h-7" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">{t('aiAssistant')}</h3>
            <div className="flex items-center gap-2.5 mt-1">
              <div className={`w-2 h-2 rounded-full ${apiKeyStatus?.configured ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
              <span className={`text-[10px] font-bold uppercase tracking-widest ${apiKeyStatus?.configured ? 'text-emerald-600' : 'text-rose-600'}`}>
                {apiKeyStatus?.configured ? 'Neural Sync Active' : 'Neural Sync Offline'}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-5">
          <div className="hidden sm:flex bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm">
            <button
              onClick={() => setMode('text')}
              className={`p-2.5 rounded-xl transition-all ${mode === 'text' ? 'bg-accent-soft text-accent' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <MessageSquare className="w-4 h-4" />
            </button>
            <button
              onClick={() => setMode('voice')}
              className={`p-2.5 rounded-xl transition-all ${mode === 'voice' ? 'bg-accent-soft text-accent' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <Mic className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-white px-4 py-2 rounded-full border border-slate-100 shadow-sm">
            <Sparkles className="w-4 h-4 text-accent" />
            Neural Core Architecture
          </div>
        </div>
      </div>

      {mode === 'voice' ? (
        <div className="flex-1 flex items-center justify-center p-8 bg-slate-50/10">
          <LiveChat />
        </div>
      ) : (
        <>
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-8 lg:p-12 space-y-10 scrollbar-hide">
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex gap-5 max-w-[85%] sm:max-w-[75%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm ${
                    msg.role === 'user' ? 'bg-accent-soft' : 'bg-accent'
                  }`}>
                    {msg.role === 'user' ? <User className="w-6 h-6 text-accent" /> : <Bot className="w-6 h-6 text-white" />}
                  </div>
                  <div className={`p-6 rounded-saas-lg text-base leading-relaxed font-medium ${
                    msg.role === 'user' 
                      ? 'bg-accent text-white rounded-tr-none shadow-lg shadow-accent/20' 
                      : 'bg-slate-50 text-slate-800 rounded-tl-none border border-slate-100'
                  }`}>
                    <div className={`prose prose-sm max-w-none ${msg.role === 'user' ? 'prose-invert' : 'prose-slate'} prose-p:leading-relaxed`}>
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                    {msg.groundingMetadata?.searchEntryPoint && (
                      <div className={`mt-8 pt-8 border-t ${msg.role === 'user' ? 'border-white/10' : 'border-slate-200'}`}>
                        <p className={`text-[10px] font-bold uppercase tracking-widest mb-4 ${msg.role === 'user' ? 'text-white/40' : 'text-slate-400'}`}>Verified Sources</p>
                        <div 
                          className={`text-xs ${msg.role === 'user' ? 'text-white/60' : 'text-slate-500'}`}
                          dangerouslySetInnerHTML={{ __html: msg.groundingMetadata.searchEntryPoint.htmlContent }} 
                        />
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex gap-5">
                  <div className="w-12 h-12 bg-accent rounded-2xl flex items-center justify-center shadow-sm">
                    <Bot className="w-6 h-6 text-white" />
                  </div>
                  <div className="bg-slate-50 p-6 rounded-saas-lg rounded-tl-none border border-slate-100">
                    <div className="flex gap-2">
                      <div className="w-2 h-2 bg-accent rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <div className="w-2 h-2 bg-accent rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <div className="w-2 h-2 bg-accent rounded-full animate-bounce" />
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-8 lg:p-10 border-t border-slate-100 bg-slate-50/30">
            <form onSubmit={handleSubmit} className="relative max-w-4xl mx-auto">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('askSomething')}
                className="w-full bg-white border border-slate-100 rounded-saas-lg py-6 pl-10 pr-20 text-base focus:ring-4 focus:ring-accent/5 transition-all outline-none shadow-saas placeholder:text-slate-400 font-medium"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-14 h-14 bg-accent text-white rounded-2xl flex items-center justify-center hover:bg-accent-hover transition-all shadow-lg shadow-accent/20 disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                <Send className="w-6 h-6 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>
            </form>
            <div className="flex items-center justify-center gap-6 mt-8">
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <ShieldCheck className="w-4 h-4 text-accent" />
                End-to-End Encrypted
              </div>
              <div className="w-1.5 h-1.5 rounded-full bg-slate-200" />
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                AI can make mistakes. Verify with official sources.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
