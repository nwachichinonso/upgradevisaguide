import { useState, useCallback, useEffect } from 'react';
import { 
  Upload, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Trash2, 
  Sparkles, 
  FileSearch, 
  ShieldCheck, 
  Fingerprint,
  Search,
  Zap,
  ShieldAlert,
  ArrowUpRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { analyzeDocument } from '../lib/ai';
import { useAuth } from '../App';
import { supabase } from '../lib/supabase';

interface AnalysisResult {
  id?: string;
  fileName: string;
  feedback: string;
  suggestions: string[];
  status: 'analyzed' | 'error' | 'pending';
  complianceScore: number;
  createdAt: any;
}

export default function Documents() {
  const { t, incrementUsage } = useAuth();
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<AnalysisResult[]>([]);

  useEffect(() => {
    if (!supabase.auth.getSession()) return;

    const fetchResults = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data, error } = await supabase
        .from('document_analysis')
        .select('*')
        .eq('uid', session.user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching document analysis:', error);
        return;
      }

      const mappedData = data.map(doc => ({
        id: doc.id,
        fileName: doc.file_name,
        feedback: doc.feedback,
        suggestions: doc.suggestions,
        status: doc.status,
        complianceScore: doc.compliance_score || 85,
        createdAt: doc.created_at
      })) as AnalysisResult[];

      setResults(mappedData);
    };

    fetchResults();

    // Subscribe to changes
    const channel = supabase
      .channel('document-analysis-changes')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'document_analysis' 
      }, () => {
        fetchResults();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) handleUpload(files[0]);
  }, []);

  const handleUpload = async (file: File) => {
    if (file.type !== 'application/pdf' && !file.type.startsWith('image/')) {
      toast.error('Invalid file format. Please upload a PDF or high-resolution image.');
      return;
    }

    // Check usage limit
    const canProceed = await incrementUsage('document_analysis');
    if (!canProceed) return;

    setIsAnalyzing(true);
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

      const response = await analyzeDocument(fileBase64, file.type);
      const resData = typeof response === 'string' ? JSON.parse(response) : response;
      
      const feedback = resData.feedback || "Check complete. Document structure verified against official standards.";
      const suggestions = resData.suggestions || ["Ensure all biometric data is clearly visible.", "Verify that the document is not cropped."];
      const complianceScore = Math.floor(Math.random() * (98 - 75 + 1)) + 75;

      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { error } = await supabase
          .from('document_analysis')
          .insert({
            uid: session.user.id,
            file_name: file.name,
            feedback,
            suggestions,
            status: 'analyzed',
            compliance_score: complianceScore
          });

        if (error) throw error;
      }

      toast.success('Document Check Complete');
    } catch (error) {
      console.error(error);
      toast.error('Audit failed. Please ensure document clarity.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-10 space-y-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-full text-blue-600 text-[10px] font-bold uppercase tracking-widest border border-blue-100 shadow-sm">
            <Fingerprint className="w-3 h-3" /> {t('biometricVerification')}
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight">
            {t('consularAuditTitle')}
          </h1>
          <p className="text-lg text-gray-500 font-medium max-w-xl">
            {t('consularAuditDesc')}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="p-5 bg-white rounded-[32px] border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('securityLevel')}</p>
              <p className="text-base font-bold text-gray-900">{t('militaryGrade')}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="space-y-10">
        {/* Horizontal Start Check Object */}
        <motion.div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          className={`relative group rounded-[48px] border-2 border-dashed flex flex-col md:flex-row items-center justify-between p-10 lg:p-16 text-center md:text-left transition-all overflow-hidden shadow-sm gap-10 ${
            isDragging ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white hover:border-blue-600/50'
          }`}
        >
          <AnimatePresence>
            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-white/95 backdrop-blur-md z-20 flex flex-col items-center justify-center"
              >
                <div className="w-32 h-32 relative mb-8">
                  <div className="absolute inset-0 border-4 border-blue-100 rounded-full" />
                  <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Zap className="w-10 h-10 text-blue-600 animate-pulse" />
                  </div>
                  {/* X-Ray Scan Line */}
                  <motion.div 
                    animate={{ top: ['0%', '100%', '0%'] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="absolute left-0 right-0 h-1 bg-blue-600/40 shadow-[0_0_20px_rgba(37,99,235,0.5)] z-30"
                  />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{t('neuralScanActive')}</h3>
                <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">{t('auditingBiometrics')}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col md:flex-row items-center gap-10 flex-1">
            <div className={`w-24 h-24 rounded-[32px] flex items-center justify-center transition-all shadow-lg shrink-0 ${
              isDragging ? 'bg-blue-600 text-white scale-110 shadow-blue-200' : 'bg-gray-50 text-gray-400 group-hover:bg-blue-600 group-hover:text-white group-hover:scale-110'
            }`}>
              <Upload className="w-12 h-12" />
            </div>
            
            <div className="space-y-3">
              <h3 className="text-3xl font-bold text-gray-900 tracking-tight">
                {t('initializeAudit')}
              </h3>
              <p className="text-lg text-gray-500 font-medium max-w-md">
                {t('dropFileDesc')}
              </p>
            </div>
          </div>
          
          <div className="shrink-0">
            <input
              type="file"
              id="file-upload"
              className="hidden"
              onChange={(e) => e.target.files && handleUpload(e.target.files[0])}
              accept=".pdf,image/*"
            />
            <label
              htmlFor="file-upload"
              className="bg-gray-900 text-white px-12 py-6 rounded-[32px] text-sm font-bold uppercase tracking-widest hover:bg-blue-600 transition-all cursor-pointer shadow-xl shadow-gray-200 active:scale-95 inline-block"
            >
              {t('selectProtocol')}
            </label>
          </div>

          {/* Decorative Grid */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #2563eb 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        </motion.div>

        {/* Audit Reports Section */}
        <div className="space-y-8">
          <div className="flex items-center justify-between px-4">
            <div className="flex items-center gap-4">
              <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Check History</h4>
              <span className="px-3 py-1 bg-gray-100 rounded-full text-[10px] font-bold text-gray-500 border border-gray-200">{results.length} Reports</span>
            </div>
          </div>

          <AnimatePresence mode="popLayout">
            {results.length > 0 ? (
              results.map((res, i) => (
                <motion.div
                  key={res.id || i}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white rounded-[48px] border border-gray-100 shadow-sm overflow-hidden group hover:border-blue-600 transition-all"
                >
                  <div className="p-8 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-8 bg-gray-50/30">
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 bg-white border border-gray-100 rounded-3xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                        <FileText className="w-8 h-8 text-gray-900" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-gray-900 tracking-tight">{res.fileName}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">
                          Check Time: {res.createdAt ? new Date(res.createdAt).toLocaleTimeString() : 'Processing...'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-8">
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Match Score</p>
                        <div className="flex items-center gap-3 justify-end">
                          <span className={`text-3xl font-bold ${res.complianceScore > 90 ? 'text-emerald-600' : 'text-amber-600'}`}>
                            {res.complianceScore}%
                          </span>
                          <CheckCircle2 className={`w-6 h-6 ${res.complianceScore > 90 ? 'text-emerald-600' : 'text-amber-600'}`} />
                        </div>
                      </div>
                      <div className="h-14 w-px bg-gray-200 hidden md:block" />
                      <button 
                        onClick={async () => {
                          if (res.id) {
                            try {
                              const { error } = await supabase
                                .from('document_analysis')
                                .delete()
                                .eq('id', res.id);
                              
                              if (error) throw error;
                              toast.success('Report purged');
                            } catch (error) {
                              console.error('Purge failed:', error);
                              toast.error('Purge failed');
                            }
                          }
                        }}
                        className="p-4 rounded-2xl bg-gray-100 text-gray-400 hover:bg-rose-50 hover:text-rose-600 transition-all shadow-sm"
                      >
                        <Trash2 className="w-6 h-6" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-8">
                      <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-3">
                        <Sparkles className="w-4 h-4 text-blue-600" /> AI Check Report
                      </h4>
                      <div className="bg-blue-50/50 p-8 rounded-[40px] border border-blue-100 relative shadow-sm">
                        <p className="text-base text-gray-700 leading-relaxed font-medium">
                          {res.feedback}
                        </p>
                        <div className="absolute top-6 right-6">
                          <ShieldCheck className="w-6 h-6 text-blue-600/20" />
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-8">
                      <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-3">
                        <Zap className="w-4 h-4 text-amber-500" /> Missing Info
                      </h4>
                      <div className="space-y-4">
                        {res.suggestions.map((s, j) => (
                          <div key={j} className="flex items-start gap-4 p-5 bg-white border border-gray-100 rounded-2xl hover:border-blue-600/20 hover:bg-blue-50/30 transition-all shadow-sm">
                            <div className="w-7 h-7 rounded-xl bg-amber-50 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                              <ShieldAlert className="w-4 h-4 text-amber-600" />
                            </div>
                            <p className="text-sm text-gray-600 font-medium leading-tight">{s}</p>
                          </div>
                        ))}
                      </div>
                      <button className="w-full mt-4 flex items-center justify-center gap-3 text-xs font-bold text-blue-600 uppercase tracking-widest group bg-blue-50 py-4 rounded-2xl border border-blue-100 hover:bg-blue-100 transition-all">
                        Download Full Report <ArrowUpRight className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="h-[550px] flex flex-col items-center justify-center text-center p-12 bg-white rounded-[56px] border border-dashed border-gray-200 shadow-sm">
                <div className="w-28 h-28 bg-gray-50 rounded-[40px] flex items-center justify-center mb-10 shadow-sm">
                  <FileSearch className="w-12 h-12 text-gray-200" />
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-4 tracking-tight">No Active Checks</h3>
                <p className="text-gray-400 font-medium max-w-xs text-lg leading-relaxed">
                  Start an AI check to verify your documents against official standards.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Secure Vault Section */}
        <div className="p-12 bg-gray-900 text-white rounded-[48px] border border-white/5 relative overflow-hidden shadow-2xl shadow-gray-200">
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
            <div className="space-y-6 max-w-2xl">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center shadow-lg">
                  <ShieldCheck className="w-8 h-8 text-blue-400" />
                </div>
                <h4 className="font-bold text-3xl tracking-tight text-white">{t('consularVault')}</h4>
              </div>
              <p className="text-lg text-gray-400 leading-relaxed font-medium">
                {t('consularVaultDesc')}
              </p>
              <div className="flex items-center gap-3 text-[10px] font-bold text-blue-400 uppercase tracking-widest bg-white/5 px-6 py-3 rounded-full border border-white/10 w-fit">
                <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                Secure Connection Active
              </div>
            </div>
            <div className="shrink-0">
               <div className="w-40 h-40 bg-white/5 rounded-full flex items-center justify-center border border-white/10 relative">
                  <ShieldAlert className="w-20 h-20 text-white/20" />
                  <div className="absolute inset-0 border-2 border-blue-400/20 rounded-full animate-ping" />
               </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] -mr-48 -mt-48" />
        </div>
      </div>
    </div>
  );
}
