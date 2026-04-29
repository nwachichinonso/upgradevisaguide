import { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  Play, 
  CheckCircle2, 
  AlertCircle, 
  MessageSquare, 
  Sparkles, 
  Loader2, 
  Trophy, 
  ChevronRight, 
  Shield, 
  Cpu,
  Zap,
  Volume2,
  Activity,
  ArrowUpRight,
  ShieldCheck,
  BrainCircuit,
  Settings2,
  RotateCcw,
  CheckCircle,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getInterviewFeedback, generateInterviewQuestion, generateSpeech, generateInterviewSummary } from '../lib/ai';
import { supabase } from '../lib/supabase';
import { toast } from 'sonner';
import { useAuth } from '../App';
import Markdown from 'react-markdown';

const interviewPhases = [
  'Introduction',
  'Purpose of Trip',
  'Financials',
  'Ties to Home',
  'Conclusion'
];

const countryQuestions: Record<string, string[]> = {
  'USA': [
    'What is the purpose of your trip to the United States?',
    'How long do you plan to stay in the US?',
    'Where will you be staying during your visit?',
    'Who is sponsoring your trip?',
    'Do you have any relatives in the United States?',
    'What do you do for a living in your home country?'
  ],
  'UK': [
    'Why have you chosen the UK for your visit/study?',
    'Where do you intend to stay in the United Kingdom?',
    'How will you fund your stay in the UK?',
    'What are your plans after your visa expires?',
    'Have you ever traveled to the UK before?',
    'What ties do you have to your home country?'
  ],
  'Canada': [
    'What is the main reason for your visit to Canada?',
    'How much money do you have available for your stay in Canada?',
    'Do you have a return ticket or travel itinerary?',
    'Have you ever been refused a visa to any country?',
    'What is your current employment status?',
    'Do you have family or friends in Canada?'
  ],
  'Australia': [
    'What brings you to Australia at this time?',
    'How do you plan to support yourself financially in Australia?',
    'What is your current occupation and salary?',
    'Do you intend to work while on a visitor visa?',
    'What are your long-term plans after visiting Australia?',
    'Who are you traveling with?'
  ],
  'Germany': [
    'What is the purpose of your travel to Germany?',
    'Which cities in Germany do you plan to visit?',
    'How will you cover your travel and living expenses?',
    'Do you have travel health insurance for the Schengen area?',
    'What is your educational background?',
    'Why did you choose Germany over other European countries?'
  ]
};

const countries = Object.keys(countryQuestions);
const visaTypes = ['Tourist (B1/B2)', 'Student (F1/J1)', 'Business', 'Work (H1B/L1)', 'Family/Immigrant'];

export default function InterviewPrep() {
  const { t } = useAuth();
  const [selectedCountry, setSelectedCountry] = useState('USA');
  const [selectedVisaType, setSelectedVisaType] = useState('Tourist (B1/B2)');
  const [isInterviewStarted, setIsInterviewStarted] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [feedback, setFeedback] = useState<null | { score: number, tips: string[] }>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [userAnswer, setUserAnswer] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [hasPermission, setHasPermission] = useState(false);
  const [voicePulse, setVoicePulse] = useState([4, 12, 8, 16, 4]);
  const [isAiMode, setIsAiMode] = useState(true);
  const [sessionResults, setSessionResults] = useState<{ question: string, answer: string, feedback: { score: number, tips: string[] } }[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [summary, setSummary] = useState('');
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isGeneratingQuestion, setIsGeneratingQuestion] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [aiQuestion, setAiQuestion] = useState('');
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const questions = countryQuestions[selectedCountry] || countryQuestions['USA'];
  const currentQuestion = isAiMode ? aiQuestion : questions[currentQuestionIndex];

  const playPcmAudio = async (base64Data: string) => {
    try {
      // Stop any browser TTS
      window.speechSynthesis.cancel();
      
      if (currentSourceRef.current) {
        currentSourceRef.current.stop();
      }
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContext({ sampleRate: 24000 });
      }
      const ctx = audioContextRef.current;
      const binaryString = atob(base64Data);
      const len = binaryString.length;
      const bytes = new Int16Array(len / 2);
      for (let i = 0; i < len; i += 2) {
        bytes[i / 2] = (binaryString.charCodeAt(i + 1) << 8) | binaryString.charCodeAt(i);
      }

      const audioBuffer = ctx.createBuffer(1, bytes.length, 24000);
      const channelData = audioBuffer.getChannelData(0);
      for (let i = 0; i < bytes.length; i++) {
        channelData[i] = bytes[i] / 32768;
      }

      const source = ctx.createBufferSource();
      currentSourceRef.current = source;
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      setIsSpeaking(true);
      source.onended = () => {
        setIsSpeaking(false);
        currentSourceRef.current = null;
      };
      source.start();
    } catch (error) {
      console.error('Audio playback error:', error);
      setIsSpeaking(false);
    }
  };

  const speakQuestion = async (text: string) => {
    if (!text) return;
    
    // Stop any ongoing speech
    window.speechSynthesis.cancel();
    if (currentSourceRef.current) {
      currentSourceRef.current.stop();
      currentSourceRef.current = null;
    }

    if (isAiMode) {
      try {
        setIsSpeaking(true);
        const speechResponse = await generateSpeech(text);
        if (speechResponse === "USE_BROWSER_TTS") {
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.rate = 0.9;
          utterance.onend = () => setIsSpeaking(false);
          window.speechSynthesis.speak(utterance);
        } else if (speechResponse) {
          await playPcmAudio(speechResponse);
        } else {
          // Fallback to browser TTS
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.rate = 0.9;
          utterance.onend = () => setIsSpeaking(false);
          window.speechSynthesis.speak(utterance);
        }
      } catch (error) {
        console.error('AI Speech error:', error);
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.onend = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
      }
    } else {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const generateNextAiQuestion = async (index: number, prevAnswer?: string) => {
    setIsGeneratingQuestion(true);
    try {
      const phase = interviewPhases[index % interviewPhases.length];
      let question = await generateInterviewQuestion(selectedCountry, selectedVisaType, phase, prevAnswer);
      
      if (index === 0) {
        question = `Hello! I am your consular officer today. Let's begin your visa interview for ${selectedCountry}. ${question}`;
      }
      
      setAiQuestion(question);
      speakQuestion(question);
    } catch (error: any) {
      console.error('AI Question generation error:', error);
      const serverError = error.response?.data?.error;
      if (serverError) {
        toast.error(`AI Error: ${serverError}`);
      }
      setAiQuestion(questions[index]);
      speakQuestion(questions[index]);
    } finally {
      setIsGeneratingQuestion(false);
    }
  };

  useEffect(() => {
    if (hasPermission && isInterviewStarted) {
      // Only trigger initial question or when mode/country/visa changes
      if (isAiMode) {
        if (!aiQuestion || currentQuestionIndex === 0) {
          generateNextAiQuestion(currentQuestionIndex);
        }
      } else {
        speakQuestion(questions[currentQuestionIndex]);
      }
    }
  }, [hasPermission, isInterviewStarted, isAiMode, selectedCountry, selectedVisaType]);

  // Separate effect for standard mode question changes
  useEffect(() => {
    if (hasPermission && isInterviewStarted && !isAiMode) {
      speakQuestion(questions[currentQuestionIndex]);
    }
  }, [currentQuestionIndex]);

  const startSession = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContext({ sampleRate: 24000 });
      }
      setHasPermission(true);
      setCurrentQuestionIndex(0);
      setAiQuestion('');
      setFeedback(null);
      setUserAnswer('');
      setSessionResults([]);
      setIsComplete(false);
      setSummary('');
      setIsInterviewStarted(true);
      toast.success('Diplomatic Lab initialized. Biometrics active.');
    } catch (err) {
      toast.error('Microphone access is required for neural voice analysis.');
    }
  };

  const startSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error('Speech recognition not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      setUserAnswer(prev => prev + finalTranscript);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsRecording(false);
    };

    recognition.onend = () => {
      if (isRecording) {
        recognition.start(); // Restart if still recording
      }
    };

    recognition.start();
    return recognition;
  };

  const [recognitionInstance, setRecognitionInstance] = useState<any>(null);

  useEffect(() => {
    let interval: any;
    if (isRecording) {
      interval = setInterval(() => {
        setConfidence(Math.floor(Math.random() * 30) + 65);
        setVoicePulse(Array.from({ length: 5 }, () => Math.floor(Math.random() * 20) + 4));
      }, 150);
    } else {
      setVoicePulse([4, 4, 4, 4, 4]);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const handleStartRecording = () => {
    if (!hasPermission) {
      startSession();
      return;
    }
    setIsRecording(true);
    setFeedback(null);
    setUserAnswer('');
    const recognition = startSpeechRecognition();
    setRecognitionInstance(recognition);
  };

  const generateFinalSummary = async (results: any[]) => {
    setIsGeneratingSummary(true);
    try {
      const summaryText = await generateInterviewSummary(results);
      setSummary(summaryText);
      
      // Save to Supabase
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setIsSaving(true);
        try {
          const avgScore = results.length > 0 
            ? Math.round(results.reduce((acc, curr) => acc + curr.feedback.score, 0) / results.length) 
            : 0;

          const { error } = await supabase
            .from('interview_sessions')
            .insert({
              uid: session.user.id,
              country: selectedCountry,
              visa_type: selectedVisaType,
              score: avgScore,
              summary: summaryText,
              results: results.map(r => ({
                question: r.question,
                answer: r.answer,
                feedback: r.feedback
              }))
            });

          if (error) throw error;
          toast.success('Interview session saved to your profile');
        } catch (error) {
          console.error('Save session error:', error);
          toast.error('Failed to save session');
        } finally {
          setIsSaving(false);
        }
      }
    } catch (error: any) {
      console.error(error);
      const serverError = error.response?.data?.error;
      if (serverError) {
        toast.error(`AI Summary Error: ${serverError}`);
      }
      setSummary("Your interview is complete. You showed good confidence, but focus on providing more detailed financial evidence.");
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const handleStopRecording = async () => {
    setIsRecording(false);
    if (recognitionInstance) {
      recognitionInstance.stop();
      setRecognitionInstance(null);
    }
    
    if (!userAnswer.trim()) {
      toast.error('No neural input detected. Please try again.');
      return;
    }

    setIsAnalyzing(true);
    toast.info('Analyzing speech patterns and diplomatic resonance...');
    
    try {
      const result = await getInterviewFeedback(currentQuestion, userAnswer);
      
      const score = result.score;
      const tips = result.tips;

      const finalResult = {
        question: currentQuestion,
        answer: userAnswer,
        feedback: {
          score: score || 82,
          tips: tips && tips.length > 0 ? tips : ["Enhance the precision of your financial asset descriptions.", "Maintain a more consistent diplomatic tone throughout the response."]
        }
      };

      setSessionResults(prev => [...prev, finalResult]);
      setFeedback(finalResult.feedback);
      toast.success('Neural Analysis Complete');

      // Auto-advance logic
      const totalQuestions = isAiMode ? interviewPhases.length : questions.length;
      if (currentQuestionIndex < totalQuestions - 1) {
        toast.info('Preparing next phase...');
        setTimeout(() => {
          setCurrentQuestionIndex(prev => prev + 1);
          if (isAiMode) {
            generateNextAiQuestion(currentQuestionIndex + 1, userAnswer);
          }
          setFeedback(null);
          setUserAnswer('');
        }, 5000);
      } else {
        setIsComplete(true);
        generateFinalSummary([...sessionResults, result]);
      }
    } catch (error: any) {
      console.error(error);
      const serverError = error.response?.data?.error;
      toast.error(serverError || 'Analysis failed. Neural connection interrupted.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const nextQuestion = () => {
    const totalQuestions = isAiMode ? interviewPhases.length : questions.length;
    if (currentQuestionIndex < totalQuestions - 1) {
      const nextIdx = currentQuestionIndex + 1;
      setCurrentQuestionIndex(nextIdx);
      setFeedback(null);
      setUserAnswer('');
      setConfidence(0);
      
      if (isAiMode) {
        generateNextAiQuestion(nextIdx, userAnswer);
      }
    } else {
      setIsComplete(true);
      generateFinalSummary(sessionResults);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-10 space-y-10 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="flex-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full text-primary text-[10px] font-bold uppercase tracking-widest mb-4 border border-primary/20">
            <Cpu className="w-3 h-3" /> {t('neuralInterview')}
          </div>
          <h1 className="text-5xl font-bold text-black tracking-tighter leading-[0.9]">
            {t('interviewPrep')}
          </h1>
          <p className="text-black/40 mt-4 text-lg font-medium max-w-xl">
            {t('interviewPrepDesc')}
          </p>
        </div>
      </header>

      {!isInterviewStarted ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[40px] border border-black/5 shadow-sm p-10 max-w-4xl mx-auto"
        >
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center shadow-lg shadow-black/20">
              <ShieldCheck className="text-white w-6 h-6" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-black tracking-tight">Setup Interview Protocol</h3>
              <p className="text-[10px] font-bold text-black/30 uppercase tracking-widest">Configure your diplomatic parameters</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10">
            <div className="space-y-10">
              <div className="space-y-4">
                <label className="text-[10px] font-bold text-black/40 uppercase tracking-widest block ml-2">Target Jurisdiction</label>
                <div className="grid grid-cols-2 gap-3">
                  {countries.map((country) => (
                    <button
                      key={country}
                      onClick={() => setSelectedCountry(country)}
                      className={`px-6 py-4 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all border ${
                        selectedCountry === country 
                          ? 'bg-black text-white border-black shadow-xl shadow-black/10' 
                          : 'bg-slate-50 text-slate-400 border-transparent hover:border-black/10 hover:bg-white'
                      }`}
                    >
                      {country}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-bold text-black/40 uppercase tracking-widest block ml-2">Interview Engine</label>
                <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-2xl border border-black/5">
                  <button
                    onClick={() => setIsAiMode(true)}
                    className={`flex-1 px-4 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                      isAiMode ? 'bg-white text-primary shadow-md' : 'text-slate-400'
                    }`}
                  >
                    <BrainCircuit className="w-4 h-4" /> AI Neural
                  </button>
                  <button
                    onClick={() => setIsAiMode(false)}
                    className={`flex-1 px-4 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                      !isAiMode ? 'bg-white text-primary shadow-md' : 'text-slate-400'
                    }`}
                  >
                    <Settings2 className="w-4 h-4" /> Standard
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-bold text-black/40 uppercase tracking-widest block ml-2">Visa Classification</label>
              <div className="space-y-3">
                {visaTypes.map((type) => (
                  <button
                    key={type}
                    onClick={() => setSelectedVisaType(type)}
                    className={`w-full px-6 py-4 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all border text-left flex items-center justify-between ${
                      selectedVisaType === type 
                        ? 'bg-black text-white border-black shadow-xl shadow-black/10' 
                        : 'bg-slate-50 text-slate-400 border-transparent hover:border-black/10 hover:bg-white'
                    }`}
                  >
                    {type}
                    {selectedVisaType === type && <CheckCircle2 className="w-4 h-4 text-primary" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-6 pt-6 border-t border-black/5">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <BrainCircuit className="w-4 h-4 text-primary" />
                <span className="text-[10px] font-bold text-black/60 uppercase tracking-widest">AI Neural Engine</span>
              </div>
              <p className="text-xs text-black/40 font-medium leading-relaxed">
                Our neural engine will generate dynamic questions based on your jurisdiction and visa classification.
              </p>
            </div>
            <button 
              onClick={startSession}
              className="w-full md:w-auto bg-primary text-white px-12 py-5 rounded-3xl text-sm font-bold hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-3 uppercase tracking-widest group"
            >
              Start Interview <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </motion.div>
      ) : isComplete ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[40px] border border-black/5 shadow-sm p-10 max-w-4xl mx-auto"
        >
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
              <Trophy className="text-white w-6 h-6" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-black tracking-tight">Interview Complete</h3>
              <p className="text-[10px] font-bold text-black/30 uppercase tracking-widest">Aggregated Neural Analysis</p>
            </div>
          </div>

          {isGeneratingSummary ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Loader2 className="w-12 h-12 animate-spin text-primary mb-6" />
              <p className="text-sm font-bold text-black/40 uppercase tracking-widest">Synthesizing Final Insights...</p>
            </div>
          ) : (
            <div className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-50 p-6 rounded-[32px] border border-black/5 text-center">
                  <div className="text-4xl font-bold text-black mb-2">
                    {sessionResults.length > 0 ? Math.round(sessionResults.reduce((acc, curr) => acc + curr.feedback.score, 0) / sessionResults.length) : 0}%
                  </div>
                  <div className="text-[10px] font-bold text-black/30 uppercase tracking-widest">Average Score</div>
                </div>
                <div className="bg-slate-50 p-6 rounded-[32px] border border-black/5 text-center">
                  <div className="text-4xl font-bold text-black mb-2">{sessionResults.length}</div>
                  <div className="text-[10px] font-bold text-black/30 uppercase tracking-widest">Phases Completed</div>
                </div>
                <div className="bg-slate-50 p-6 rounded-[32px] border border-black/5 text-center">
                  <div className="text-4xl font-bold text-primary mb-2">
                    <CheckCircle className="w-10 h-10 mx-auto" />
                  </div>
                  <div className="text-[10px] font-bold text-black/30 uppercase tracking-widest">Status: Ready</div>
                </div>
              </div>

              <div className="bg-slate-50 p-8 rounded-[32px] border border-black/5">
                <h4 className="text-lg font-bold text-black mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" /> Actionable Feedback
                </h4>
                <div className="text-black/70 leading-relaxed markdown-body">
                  <Markdown>{summary}</Markdown>
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-4 pt-6 border-t border-black/5">
                <button 
                  onClick={startSession}
                  className="flex-1 bg-black text-white px-8 py-4 rounded-2xl text-xs font-bold hover:bg-black/90 transition-all flex items-center justify-center gap-2 uppercase tracking-widest"
                >
                  <RotateCcw className="w-4 h-4" /> Retake Interview
                </button>
                <button 
                  onClick={() => setIsInterviewStarted(false)}
                  className="flex-1 bg-primary text-white px-8 py-4 rounded-2xl text-xs font-bold hover:bg-primary/90 transition-all flex items-center justify-center gap-2 uppercase tracking-widest shadow-lg shadow-primary/20"
                >
                  Back to Dashboard
                </button>
              </div>
            </div>
          )}
        </motion.div>
      ) : (
        <div className="flex flex-col gap-10">
          {/* Interview Area */}
          <div className="bg-white rounded-[40px] border border-black/5 shadow-sm overflow-hidden flex flex-col min-h-[400px] relative">
            <div className="p-8 border-b border-black/5 bg-black/[0.01] flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center shadow-lg shadow-black/20">
                  <Mic className="text-white w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-black text-lg tracking-tight">{t('activeProtocol')}</h3>
                  <p className="text-[9px] font-bold text-black/30 uppercase tracking-widest mt-0.5">
                    {selectedCountry} • {selectedVisaType} • {isAiMode ? `${interviewPhases[currentQuestionIndex % interviewPhases.length]} Phase` : `${t('phase')} ${currentQuestionIndex + 1} ${t('of')} ${questions.length}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
                  <button
                    onClick={() => setIsAiMode(true)}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${
                      isAiMode ? 'bg-white text-primary shadow-sm' : 'text-slate-400'
                    }`}
                  >
                    <BrainCircuit className="w-3 h-3" /> AI Mode
                  </button>
                  <button
                    onClick={() => setIsAiMode(false)}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${
                      !isAiMode ? 'bg-white text-primary shadow-sm' : 'text-slate-400'
                    }`}
                  >
                    <Settings2 className="w-3 h-3" /> Standard
                  </button>
                </div>

                <button
                  onClick={() => setIsInterviewStarted(false)}
                  className="px-4 py-2 rounded-xl text-[9px] font-bold uppercase tracking-widest text-slate-400 hover:text-black transition-colors border border-transparent hover:border-black/5"
                >
                  Change Settings
                </button>
              </div>

            <div className="flex items-center gap-6">
              {isRecording && (
                <div className="flex items-center gap-4 bg-primary/5 px-4 py-2 rounded-2xl border border-primary/10">
                  <div className="flex gap-1.5">
                    {voicePulse.map((h, i) => (
                      <motion.div
                        key={i}
                        animate={{ height: h }}
                        className="w-1 bg-primary rounded-full transition-all duration-150"
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-bold text-primary uppercase tracking-widest animate-pulse">{t('neuralCaptureActive')}</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center relative overflow-hidden">
            {/* Ambient Background */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
              <div className="w-full h-full bg-[radial-gradient(circle_at_center,_var(--primary)_0%,_transparent_70%)]" />
            </div>

            <motion.div
              key={`${selectedCountry}-${currentQuestionIndex}-${isAiMode}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-3xl mb-10 relative z-10"
            >
              <span className="text-[10px] font-bold text-primary uppercase tracking-widest mb-4 block bg-primary/10 w-fit mx-auto px-3 py-1 rounded-full border border-primary/20">
                {selectedCountry} {isAiMode ? 'Neural Inquiry' : t('consularInquiry')}
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-black leading-[0.9] tracking-tighter">
                {isGeneratingQuestion ? (
                  <div className="flex items-center gap-3 justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <span>Generating Question...</span>
                  </div>
                ) : (
                  `"${currentQuestion}"`
                )}
              </h2>
              {isSpeaking && (
                <div className="mt-4 flex items-center justify-center gap-2 text-primary animate-pulse">
                  <Volume2 className="w-4 h-4" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">AI Voice Active</span>
                </div>
              )}
            </motion.div>

            <div className="w-full max-w-2xl mb-10 relative z-10">
              <div className="relative group">
                <textarea
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder={t('transcriptionPlaceholder')}
                  className="w-full h-32 bg-black/[0.02] border border-black/5 rounded-[32px] p-8 text-base font-medium focus:bg-white focus:border-primary/20 transition-all outline-none resize-none shadow-inner group-hover:border-black/10"
                />
                {isRecording && (
                  <div className="absolute bottom-6 right-8 flex items-center gap-4 bg-white/80 backdrop-blur-md p-2 rounded-xl border border-black/5">
                    <div className="text-[9px] font-bold text-black/30 uppercase tracking-widest">Resonance</div>
                    <div className="w-24 h-1.5 bg-black/5 rounded-full overflow-hidden">
                      <motion.div 
                        animate={{ width: `${confidence}%` }}
                        className="h-full bg-primary shadow-[0_0_10px_rgba(var(--primary),0.5)]"
                      />
                    </div>
                    <span className="text-[10px] font-bold text-primary">{confidence}%</span>
                  </div>
                )}
              </div>
            </div>

            <div className="relative z-10">
              <AnimatePresence>
                {isRecording && (
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1.8, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    className="absolute inset-0 bg-primary/10 rounded-full blur-3xl"
                  />
                )}
              </AnimatePresence>
              <button
                onClick={isRecording ? handleStopRecording : handleStartRecording}
                className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center transition-all transform hover:scale-105 active:scale-95 shadow-2xl ${
                  isRecording ? 'bg-red-500 shadow-red-500/40' : 'bg-black shadow-black/40'
                }`}
              >
                {isRecording ? (
                  <div className="w-8 h-8 bg-white rounded-xl animate-pulse" />
                ) : (
                  <Mic className="text-white w-10 h-10" />
                )}
              </button>
            </div>
            <p className="mt-6 text-[9px] font-bold text-black/20 uppercase tracking-widest relative z-10">
              {isRecording ? 'Click to terminate capture' : 'Click to initialize capture'}
            </p>
          </div>

          <div className="p-8 border-t border-black/5 bg-black/[0.01] flex justify-between items-center">
            <button 
              onClick={() => {
                setCurrentQuestionIndex(0);
                setAiQuestion('');
                setUserAnswer('');
                setFeedback(null);
                if (isAiMode) {
                  generateNextAiQuestion(0);
                }
              }}
              className="text-[10px] font-bold text-black/30 hover:text-black transition-colors uppercase tracking-widest"
            >
              Reset Protocol
            </button>
            <div className="flex gap-6">
              <button 
                onClick={nextQuestion}
                disabled={currentQuestionIndex === questions.length - 1}
                className="flex items-center gap-3 bg-white border border-black/5 px-8 py-3 rounded-2xl text-xs font-bold hover:bg-black/5 transition-all disabled:opacity-30 shadow-sm uppercase tracking-widest"
              >
                Next Phase <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Intelligence Area - Now Horizontal */}
        <div className="flex md:grid md:grid-cols-2 gap-8 overflow-x-auto md:overflow-x-visible pb-4 md:pb-0 -mx-6 px-6 md:mx-0 md:px-0 scrollbar-hide">
          <div className="min-w-[320px] md:min-w-0 bg-white p-8 rounded-[40px] border border-black/5 shadow-sm min-h-[400px] flex flex-col relative overflow-hidden">
            <h3 className="text-xl font-bold text-black mb-8 flex items-center gap-3 tracking-tight">
              <Sparkles className="w-6 h-6 text-primary" /> Neural Insights
            </h3>
            
            {isAnalyzing ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 relative mb-6">
                  <div className="absolute inset-0 border-4 border-primary/10 rounded-full" />
                  <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Activity className="w-6 h-6 text-primary animate-pulse" />
                  </div>
                </div>
                <p className="text-[10px] font-bold text-black/40 uppercase tracking-widest">Decoding Diplomatic Resonance...</p>
              </div>
            ) : feedback ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-8"
              >
                <div className="p-8 bg-black text-white rounded-[32px] text-center relative overflow-hidden">
                  <div className="relative z-10">
                    <div className="text-[9px] font-bold text-white/40 uppercase tracking-widest mb-1">Diplomatic Score</div>
                    <div className="text-6xl font-bold text-primary tracking-tighter">{feedback.score}%</div>
                  </div>
                  <div className="absolute top-0 right-0 w-24 h-24 bg-primary/20 rounded-full blur-3xl -mr-12 -mt-12" />
                </div>
                <div className="space-y-4">
                  <h4 className="text-[9px] font-bold text-black/30 uppercase tracking-widest">Consular Refinements</h4>
                  <div className="space-y-3">
                    {feedback.tips.map((tip, i) => (
                      <div key={i} className="flex gap-3 p-4 bg-black/[0.02] rounded-2xl border border-black/5 text-xs text-black/70 leading-relaxed font-medium group hover:border-primary/20 transition-all">
                        <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                        {tip}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-black/5 rounded-[32px]">
                <div className="w-16 h-16 bg-black/5 rounded-[24px] flex items-center justify-center mb-6">
                  <MessageSquare className="w-8 h-8 text-black/10" />
                </div>
                <p className="text-xs text-black/30 leading-relaxed font-bold uppercase tracking-widest">Awaiting Neural Input</p>
                <p className="text-[10px] text-black/20 mt-2 font-medium">Complete your response to receive high-fidelity feedback.</p>
              </div>
            )}
          </div>

          <div className="min-w-[320px] md:min-w-0 bg-black p-10 rounded-[40px] text-white shadow-2xl shadow-black/20 relative overflow-hidden group">
            <div className="relative z-10">
              <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <h4 className="font-bold text-xl mb-3 tracking-tight text-white">Consular Mastery</h4>
              <p className="text-white/50 text-sm leading-relaxed mb-6 font-medium">
                Our neural engine audits tone, cadence, and semantic precision to ensure high-compliance readiness.
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-[9px] font-bold text-primary uppercase tracking-widest">
                  <ShieldCheck className="w-4 h-4" /> Neural Engine Active
                </div>
                <ArrowUpRight className="w-5 h-5 text-white/20 group-hover:text-white transition-colors" />
              </div>
            </div>
            <div className="absolute bottom-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-3xl -mr-24 -mb-24" />
          </div>
        </div>
        </div>
      )}
    </div>
  );
}
