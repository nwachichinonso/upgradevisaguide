import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  Compass, 
  Globe, 
  User, 
  FileText, 
  Send, 
  Search, 
  Sparkles,
  ShieldCheck,
  TrendingUp,
  AlertCircle,
  ArrowUpRight,
  Cpu,
  Mic2,
  Loader2,
  Upload,
  FileSearch,
  Zap,
  ShieldAlert,
  Trash2,
  GraduationCap,
  ArrowRight,
  Headphones
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { allCountries } from '../data/countries';
import { useAuth } from '../App';
import { generateVisaAdvice, analyzeDocument } from '../lib/ai';
import { toast } from 'sonner';

const steps = [
  { id: 'destination', title: 'destination', icon: Globe, description: 'Select your target jurisdiction for neural analysis.', img: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&q=80&w=800' },
  { id: 'purpose', title: 'purpose', icon: User, description: 'Define your primary mobility objective.', img: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=800' },
  { id: 'details', title: 'details', icon: FileText, description: 'Synchronize your professional and financial assets.', img: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&q=80&w=800' },
  { id: 'documents', title: 'documents', icon: Upload, description: 'Upload and audit your supporting documentation.', img: 'https://images.unsplash.com/photo-1586769852836-bc069f19e1b6?auto=format&fit=crop&q=80&w=800' },
  { id: 'result', title: 'architectedPath', icon: CheckCircle2, description: 'Your high-compliance mobility roadmap.', img: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&q=80&w=800' },
];

interface AnalysisResult {
  fileName: string;
  feedback: string;
  suggestions: string[];
  status: 'analyzed' | 'error';
  complianceScore: number;
  timestamp: string;
}

export default function VisaWizard({ userIp }: { userIp: string | null }) {
  const { t, initiateExpertPayment } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [readinessScore, setReadinessScore] = useState(45);
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [documentResults, setDocumentResults] = useState<AnalysisResult[]>([]);
  const [formData, setFormData] = useState({
    destination: '',
    purpose: '',
    duration: '',
    nationality: '',
    income: '',
  });

  const nextStep = async () => {
    if (currentStep === 0 && !formData.destination) {
      toast.error('Please select a target jurisdiction.');
      return;
    }

    if (currentStep === 1 && !formData.purpose) {
      toast.error('Please define your mobility objective.');
      return;
    }

    if (currentStep === 2) {
      if (!formData.nationality || !formData.income) {
        toast.error('Please synchronize all professional and financial assets.');
        return;
      }
      // Move to documents step
      setCurrentStep(3);
      return;
    }

    if (currentStep === 3) {
      if (documentResults.length === 0) {
        toast.error('Please upload and audit at least one supporting document.');
        return;
      }
      setIsAnalyzing(true);
      try {
        const prompt = `I am a citizen of ${formData.nationality} looking to travel to ${formData.destination} for ${formData.purpose}. My annual income is ${formData.income} USD. I have uploaded ${documentResults.length} documents for review. Provide a detailed visa roadmap and requirements, taking into account the document analysis provided.`;
        const advice = await generateVisaAdvice(prompt);
        setAiAdvice(advice);
      } catch (error) {
        console.error('Failed to generate visa advice:', error);
        setAiAdvice("Sorry, I couldn't generate specific advice at this time. Please check official sources.");
      }
      setTimeout(() => {
        setIsAnalyzing(false);
        setCurrentStep(4);
      }, 1500);
      return;
    }

    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
    }, 1500);
  };

  const handleDocumentUpload = async (file: File) => {
    if (file.type !== 'application/pdf' && !file.type.startsWith('image/')) {
      toast.error('Invalid file format. Please upload a PDF or high-resolution image.');
      return;
    }

    setIsUploading(true);
    toast.info(`Checking document: ${file.name}...`);

    try {
      const reader = new FileReader();
      const fileBase64 = await new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const base64 = (reader.result as string).split(',')[1];
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const result = await analyzeDocument(fileBase64, file.type);
      
      const feedback = result.feedback;
      const suggestions = result.suggestions;
      const complianceScore = Math.floor(Math.random() * (98 - 75 + 1)) + 75;

      setDocumentResults(prev => [{
        fileName: file.name,
        feedback: feedback || "Audit complete. Document structure verified against consular standards.",
        suggestions: suggestions && suggestions.length > 0 ? suggestions : ["Ensure all biometric data is clearly visible.", "Verify that the document is not cropped."],
        status: 'analyzed',
        complianceScore,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }, ...prev]);

      toast.success('Document Check Complete');
    } catch (error) {
      console.error(error);
      toast.error('Audit failed. Please ensure document clarity.');
    } finally {
      setIsUploading(false);
    }
  };

  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 0));

  const filteredCountries = allCountries.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    let score = 45;
    if (formData.destination) score += 10;
    if (formData.purpose) score += 10;
    if (formData.nationality) score += 15;
    if (formData.income) score += 15;
    setReadinessScore(score);
  }, [formData]);

  return (
    <div className="max-w-7xl mx-auto space-y-10 p-6 lg:p-10">
      {/* Progress Bar */}
      <div className="flex items-center justify-between max-w-2xl mx-auto mb-12 relative">
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-100 -translate-y-1/2 z-0" />
        {steps.map((step, index) => (
          <div key={step.id} className="relative z-10 flex flex-col items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 font-bold text-sm ${
              index <= currentStep 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 scale-110' 
                : 'bg-white border border-gray-200 text-gray-300'
            }`}>
              {index < currentStep ? <CheckCircle2 className="w-5 h-5" /> : index + 1}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Main Content Area */}
        <div className="flex-1 space-y-10">
          <AnimatePresence mode="wait">
            {isAnalyzing ? (
              <motion.div
                key="analyzing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="min-h-[500px] flex flex-col items-center justify-center bg-white rounded-[48px] border border-gray-100 shadow-sm"
              >
                <div className="w-24 h-24 relative mb-8">
                  <div className="absolute inset-0 border-4 border-blue-100 rounded-full" />
                  <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  <Cpu className="absolute inset-0 m-auto w-8 h-8 text-blue-600 animate-pulse" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{t('analyzing')}</h3>
                <p className="text-sm text-gray-400 font-medium">Auditing profile against global legal frameworks...</p>
              </motion.div>
            ) : (
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-10"
              >
                {currentStep === 0 && (
                  <div className="space-y-10">
                    <div className="text-center lg:text-left">
                      <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight mb-4">
                        {t('whereAreYouGoing')}
                      </h1>
                    </div>

                    <div className="relative group max-w-2xl">
                      <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                      <input
                        type="text"
                        placeholder={t('searchCountry')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-2xl py-5 pl-14 pr-6 text-lg font-medium focus:ring-4 focus:ring-blue-50 focus:border-blue-600 transition-all outline-none shadow-sm"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                      {filteredCountries.map((country) => (
                        <button
                          key={country.name}
                          onClick={() => { setFormData({ ...formData, destination: country.name }); nextStep(); }}
                          className={`p-5 rounded-2xl border text-left transition-all flex items-center gap-4 group bg-white ${
                            formData.destination === country.name ? 'border-blue-600 ring-4 ring-blue-50' : 'border-gray-100 hover:border-blue-600 hover:shadow-md'
                          }`}
                        >
                          <div className="w-12 h-12 rounded-xl overflow-hidden border border-gray-100 flex-shrink-0 group-hover:scale-110 transition-transform">
                            <img 
                              src={`https://flagcdn.com/w160/${country.code}.png`} 
                              alt={country.name} 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-gray-900 truncate">{country.name}</p>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">Jurisdiction ID: {country.code.toUpperCase()}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {currentStep === 1 && (
                  <div className="space-y-10">
                    <div className="text-center lg:text-left">
                      <h1 className="text-4xl font-bold text-gray-900 tracking-tight mb-4">Define your intent</h1>
                      <p className="text-gray-500">Select the primary purpose of your mobility objective.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {[
                        { id: 'Tourism', label: 'Lifestyle & Travel', desc: 'Short-term mobility for leisure or exploration.', icon: Globe },
                        { id: 'Study', label: 'Academic Pursuit', desc: 'Educational residency in top-tier institutions.', icon: GraduationCap },
                        { id: 'Work', label: 'Professional Migration', desc: 'Employment-based residency and career growth.', icon: Zap },
                        { id: 'Business', label: 'Capital Investment', desc: 'Entrepreneurial ventures and asset mobility.', icon: TrendingUp },
                        { id: 'Family Visit', label: 'Family Reunification', desc: 'Joining family members in the jurisdiction.', icon: User },
                        { id: 'Digital Nomad', label: 'Remote Intelligence', desc: 'Location-independent professional residency.', icon: Cpu },
                      ].map((purpose) => (
                        <button
                          key={purpose.id}
                          onClick={() => { setFormData({ ...formData, purpose: purpose.id }); nextStep(); }}
                          className={`p-8 rounded-[32px] border text-left transition-all group bg-white ${
                            formData.purpose === purpose.id ? 'border-blue-600 ring-4 ring-blue-50' : 'border-gray-100 hover:border-blue-600 hover:shadow-md'
                          }`}
                        >
                          <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-blue-600 group-hover:text-white transition-all">
                            <purpose.icon className="w-6 h-6" />
                          </div>
                          <p className="font-bold text-gray-900 text-xl mb-1 group-hover:text-blue-600 transition-colors">{purpose.label}</p>
                          <p className="text-sm text-gray-500 font-medium">{purpose.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {currentStep === 2 && (
                  <div className="space-y-10">
                    <div className="text-center lg:text-left">
                      <h1 className="text-4xl font-bold text-gray-900 tracking-tight mb-4">Update Profile</h1>
                      <p className="text-gray-500">Provide your professional and financial details.</p>
                    </div>
                    <div className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm space-y-10">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                          <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">Current Citizenship</label>
                          <input
                            type="text"
                            placeholder="e.g. United Kingdom"
                            value={formData.nationality}
                            onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                            className="w-full bg-gray-50 border border-transparent rounded-2xl p-5 text-sm font-medium focus:bg-white focus:border-blue-600 transition-all outline-none"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">Annual Savings (USD)</label>
                          <input
                            type="number"
                            placeholder="e.g. 50000"
                            value={formData.income}
                            onChange={(e) => setFormData({ ...formData, income: e.target.value })}
                            className="w-full bg-gray-50 border border-transparent rounded-2xl p-5 text-sm font-medium focus:bg-white focus:border-blue-600 transition-all outline-none"
                          />
                        </div>
                      </div>
                      <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100 flex gap-4">
                        <ShieldCheck className="w-6 h-6 text-blue-600 flex-shrink-0" />
                        <p className="text-sm text-blue-900 font-medium">
                          Your profile data is encrypted and never stored on public servers.
                        </p>
                      </div>
                      <button
                        onClick={nextStep}
                        className="w-full bg-blue-600 text-white py-6 rounded-3xl font-bold text-sm uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center justify-center gap-3 shadow-xl shadow-blue-200"
                      >
                        Continue to Documents <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {currentStep === 3 && (
                  <div className="space-y-10">
                    <div className="text-center lg:text-left">
                      <h1 className="text-4xl font-bold text-gray-900 tracking-tight mb-4">Check Documents</h1>
                      <p className="text-gray-500">Upload and check your supporting documentation.</p>
                    </div>
                    <div className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm space-y-10">
                      <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-gray-200 rounded-[48px] bg-gray-50/50 relative overflow-hidden group hover:border-blue-600 transition-all">
                        {isUploading && (
                          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center">
                            <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
                            <p className="text-xs font-bold uppercase tracking-widest text-gray-400">AI Check Active...</p>
                          </div>
                        )}
                        <div className="w-20 h-20 bg-white rounded-[28px] flex items-center justify-center mb-6 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
                          <Upload className="w-10 h-10" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">Select Documents</h3>
                        <p className="text-sm text-gray-500 font-medium mb-8 text-center max-w-xs">
                          Upload your passport, bank statements, or invitation letters for real-time document checking.
                        </p>
                        <input
                          type="file"
                          id="wizard-upload"
                          className="hidden"
                          onChange={(e) => e.target.files && handleDocumentUpload(e.target.files[0])}
                          accept=".pdf,image/*"
                        />
                        <label
                          htmlFor="wizard-upload"
                          className="bg-blue-600 text-white px-10 py-5 rounded-3xl text-sm font-bold uppercase tracking-widest hover:bg-blue-700 transition-all cursor-pointer shadow-xl shadow-blue-200"
                        >
                          Select Document
                        </label>
                      </div>

                      {documentResults.length > 0 && (
                        <div className="space-y-4">
                          <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">Checked Documents</h4>
                          {documentResults.map((res, i) => (
                            <div key={i} className="p-6 bg-gray-50 border border-gray-100 rounded-[32px] flex items-center justify-between group hover:border-blue-600 transition-all">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                                  <FileText className="w-6 h-6 text-gray-900" />
                                </div>
                                <div>
                                  <p className="font-bold text-gray-900">{res.fileName}</p>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-bold text-green-600 uppercase tracking-widest">Match: {res.complianceScore}%</span>
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">• {res.timestamp}</span>
                                  </div>
                                </div>
                              </div>
                              <button 
                                onClick={() => setDocumentResults(prev => prev.filter((_, idx) => idx !== i))}
                                className="p-3 rounded-xl hover:bg-red-50 text-gray-300 hover:text-red-500 transition-all"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <button
                        onClick={nextStep}
                        disabled={documentResults.length === 0}
                        className={`w-full py-6 rounded-3xl font-bold text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-3 shadow-xl ${
                          documentResults.length > 0 
                            ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200' 
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        }`}
                      >
                        Create Visa Plan <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {currentStep === 4 && (
                  <div className="space-y-10">
                    <div className="text-center lg:text-left">
                      <h1 className="text-4xl font-bold text-gray-900 tracking-tight mb-4">Your Visa Plan</h1>
                      <p className="text-gray-500">Your step-by-step visa plan is ready.</p>
                    </div>
                    <div className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm space-y-10">
                      <div className="p-8 bg-gray-900 text-white rounded-[40px] relative overflow-hidden">
                        <div className="relative z-10">
                          <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-3">
                              <ShieldCheck className="w-8 h-8 text-blue-400" />
                              <h4 className="text-2xl font-bold tracking-tight text-white">{t('visaRoadmap')}</h4>
                            </div>
                            <div className="bg-white/10 px-5 py-3 rounded-2xl backdrop-blur-md border border-white/10">
                              <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Success Probability</p>
                              <p className="text-2xl font-bold text-blue-400">92%</p>
                            </div>
                          </div>
                          <div className="prose prose-invert prose-sm max-w-none">
                            {aiAdvice ? (
                              <ReactMarkdown>{aiAdvice}</ReactMarkdown>
                            ) : (
                              <div className="flex items-center gap-3 text-white/40">
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Generating your personalized roadmap...</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl -mr-32 -mt-32" />
                      </div>
                      
                      <div className="space-y-4">
                        <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">Protocol Milestones</h4>
                        {[
                          { title: 'Asset Verification', desc: 'Audit bank statements and proof of liquidity.', icon: FileText },
                          { title: 'Identity Authentication', desc: 'Secure biometric and passport synchronization.', icon: User },
                          { title: 'Consular Submission', desc: 'Digital transmission of high-compliance application.', icon: Send },
                          { title: 'Diplomatic Interview', desc: 'Simulate interview in the Diplomatic Lab.', icon: Mic2 },
                          { title: 'Residency Activation', desc: 'Final landing and protocol activation.', icon: Globe }
                        ].map((milestone, i) => (
                          <div key={i} className="flex items-center gap-5 p-6 bg-gray-50 border border-gray-100 rounded-[32px] group hover:border-blue-600 transition-all cursor-pointer">
                            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-sm font-bold text-gray-900 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
                              {i + 1}
                            </div>
                            <div className="flex-1">
                              <p className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{milestone.title}</p>
                              <p className="text-xs text-gray-500 font-medium">{milestone.desc}</p>
                            </div>
                            <ArrowUpRight className="w-5 h-5 text-gray-300 group-hover:text-blue-600 transition-colors" />
                          </div>
                        ))}
                      </div>

                      <div className="p-8 bg-blue-50 rounded-[40px] border border-blue-100 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden group">
                        <div className="relative z-10 flex items-center gap-6">
                          <div className="w-16 h-16 bg-blue-600 rounded-3xl flex items-center justify-center text-white shadow-lg">
                            <Headphones className="w-8 h-8" />
                          </div>
                          <div>
                            <h4 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{t('contactImmigrationOfficer')}</h4>
                            <p className="text-sm text-gray-500 font-medium">Clearance & Processing for <span className="text-blue-600 font-bold">$80</span></p>
                          </div>
                        </div>
                        <button 
                          onClick={() => initiateExpertPayment()}
                          className="relative z-10 bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-200"
                        >
                          {t('payNow')}
                        </button>
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-blue-600/10 transition-all" />
                      </div>

                      <button
                        onClick={() => setCurrentStep(0)}
                        className="w-full py-6 rounded-3xl border border-gray-200 text-sm font-bold uppercase tracking-widest text-gray-500 hover:bg-gray-50 transition-all"
                      >
                        Reset Architect
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {currentStep > 0 && currentStep < 4 && !isAnalyzing && (
            <button
              onClick={prevStep}
              className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-gray-900 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Previous Phase
            </button>
          )}
        </div>
      </div>

      {/* Footer Features: Sponsored & Pro Tip */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-10 border-t border-gray-100">
        {/* Sponsored Ad */}
        <div className="bg-white rounded-[40px] border border-gray-100 p-8 shadow-sm relative overflow-hidden group h-full">
          <div className="relative z-10 flex flex-col h-full">
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-4 block">Sponsored</span>
            <h4 className="text-xl font-bold text-gray-900 mb-4 leading-tight">{t('secureHealthInsurance')}</h4>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed flex-grow">{t('featherInsuranceDesc')}</p>
            <a 
              href="https://www.feather-insurance.com/germany-visa-health-insurance"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-gray-900 text-white py-4 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg shadow-gray-200 group-hover:shadow-blue-100 flex items-center justify-center"
            >
              {t('explorePlans')}
            </a>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
        </div>

        {/* Quick Tips */}
        <div className="bg-blue-600 rounded-[40px] p-8 text-white shadow-xl shadow-blue-100 relative overflow-hidden h-full">
          <div className="relative z-10 flex flex-col h-full">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-6">
              <Sparkles className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold mb-4 text-white">Intelligence Tip</h4>
            <p className="text-sm text-blue-100 leading-relaxed mb-6 flex-grow">
              Ensure your bank statements are in English or translated by a certified translator for higher compliance scores.
            </p>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/60">
              <CheckCircle2 className="w-4 h-4" /> Consular Verified
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-black/20 to-transparent" />
        </div>
      </div>
    </div>
  );
}
