import { useState, useEffect, createContext, useContext } from 'react';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Search, 
  FileText, 
  Globe, 
  Settings, 
  LogOut, 
  User,
  Menu,
  X,
  ShieldCheck,
  Shield,
  Sparkles,
  ChevronRight,
  Mic,
  Bell,
  Languages,
  Lock,
  CreditCard,
  Wand2,
  BookOpen,
  GraduationCap,
  MapPin,
  LifeBuoy,
  BarChart3,
  Newspaper,
  Headphones,
  FolderTree,
  Database,
  CheckCircle2,
  Compass,
  ShieldCheck as ShieldCheckIcon,
  Mic2,
  Cpu,
  Milestone,
  Fingerprint,
  ChevronLeft,
  Clock,
  ShieldAlert,
  Users,
  Box,
  Link,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Toaster, toast } from 'sonner';
import { usePaystackPayment } from 'react-paystack';
import { supabase } from './lib/supabase';
import { User as SupabaseUser } from '@supabase/supabase-js';
import { UserProfile } from './types';
import { translations } from './translations';

// Components
import Dashboard from './components/Dashboard';
import Chat from './components/Chat';
import Directory from './components/Directory';
import Documents from './components/Documents';
import InterviewPrep from './components/InterviewPrep';
import Mobility from './components/Mobility';
import ProfileSettings from './components/ProfileSettings';
import Subscription from './components/Subscription';
import VisaWizard from './components/VisaWizard';
import Intelligence from './components/Intelligence';
import VisaAlerts from './components/VisaAlerts';
import Scholarships from './components/Scholarships';
import PRPathways from './components/PRPathways';
import AsylumHelper from './components/AsylumHelper';
import Insights from './components/Insights';
import Blog from './components/Blog';
import Community from './components/Community';
import ExpertHelp from './components/ExpertHelp';
import TemplateVault from './components/TemplateVault';
import GlobalData from './components/GlobalData';
import Admin from './components/Admin';
import Auth from './components/Auth';

import PrivacyPolicy from './components/PrivacyPolicy';
import TermsOfUse from './components/TermsOfUse';
import Contact from './components/Contact';

const AuthContext = createContext<{
  user: SupabaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  signIn: () => Promise<void>;
  logout: () => Promise<void>;
  setActiveTab: (tab: string) => void;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  incrementUsage: (feature: string) => Promise<boolean>;
  initiateExpertPayment: (onSuccess?: () => void) => void;
  t: (key: string) => string;
  language: string;
  setLanguage: (lang: string) => void;
  apiKeyStatus: { configured: boolean };
}>({
  user: null,
  profile: null,
  loading: true,
  signIn: async () => {},
  logout: async () => {},
  setActiveTab: () => {},
  updateProfile: async () => {},
  incrementUsage: async () => false,
  initiateExpertPayment: () => {},
  t: (key: string) => key,
  language: 'English',
  setLanguage: () => {},
  apiKeyStatus: { configured: false },
});

export const useAuth = () => useContext(AuthContext);

export default function App() {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    if (['privacy', 'terms', 'contact'].includes(hash)) return hash;
    return 'dashboard';
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [language, setLanguage] = useState('en');
  const [apiKeyStatus] = useState({ 
    configured: !!(import.meta as any).env?.VITE_AI_API_URL || !!(import.meta as any).env?.VITE_AI_API_KEY 
  });
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [micPermissionRequested, setMicPermissionRequested] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    // If the hash contains an access token or error from Supabase, don't clear it
    // Supabase needs this hash to complete the OAuth login
    const currentHash = window.location.hash;
    const isAuthHash = currentHash.includes('access_token=') || 
                      currentHash.includes('refresh_token=') || 
                      currentHash.includes('error_description=');
    
    if (isAuthHash) return;

    if (['privacy', 'terms', 'contact'].includes(activeTab)) {
      window.location.hash = activeTab;
    } else {
      // Only clear the hash if it's not empty and not an auth hash
      if (window.location.hash) {
        window.location.hash = '';
      }
    }
  }, [activeTab]);

  const t = (key: string) => {
    return translations[language]?.[key] || translations['en']?.[key] || key;
  };

  const languageOptions = [
    { code: 'en', name: 'English' },
    { code: 'fr', name: 'Français' },
    { code: 'ar', name: 'العربية' },
    { code: 'es', name: 'Español' },
    { code: 'de', name: 'Deutsch' },
    { code: 'zh', name: '中文' },
  ];

  useEffect(() => {
    // Update document direction for RTL languages
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if ((activeTab === 'chat' || activeTab === 'interview') && !micPermissionRequested && user) {
      const requestMicPermission = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          // Stop the stream immediately after getting permission
          stream.getTracks().forEach(track => track.stop());
          toast.success('Microphone access granted');
          setMicPermissionRequested(true);
        } catch (error) {
          console.error('Microphone access denied:', error);
          toast.error('Microphone access denied. Some features may not work.');
          setMicPermissionRequested(true);
        }
      };
      requestMicPermission();
    }
  }, [activeTab, micPermissionRequested, user]);

  const languages = [
    { name: 'English', code: 'en', flag: 'us' },
    { name: 'Français', code: 'fr', flag: 'fr' },
    { name: 'العربية', code: 'ar', flag: 'sa' },
    { name: 'Español', code: 'es', flag: 'es' },
    { name: 'Deutsch', code: 'de', flag: 'de' },
    { name: '中文', code: 'zh', flag: 'cn' },
  ];

  useEffect(() => {
    // Splash screen timer
    const timer = setTimeout(() => setShowSplash(false), 2500);
    
    // Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user || null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      const currentUser = session?.user || null;
      setUser(currentUser);
      
      if (currentUser) {
        await fetchProfile(currentUser.id);
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  const fetchProfile = async (uid: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', uid)
        .single();

      if (error) throw error;
      
      if (data) {
        // Everyone gets pro-level quotas now
        const tierQuota = { daily: 1000, monthly: 5000 };

        // Map snake_case to camelCase
        setProfile({
          uid: data.id,
          email: data.email,
          displayName: data.display_name,
          role: data.role,
          tier: data.tier,
          daily_usage_count: data.daily_usage_count,
          monthly_usage_count: data.monthly_usage_count,
          last_daily_reset: data.last_daily_reset,
          last_monthly_reset: data.last_monthly_reset,
          visa_helper_used: data.visa_helper_used,
          chat_ai_used: data.chat_ai_used,
          country: data.country,
          createdAt: data.created_at,
          passExpiry: data.pass_expiry,
          quota: {
            daily: tierQuota.daily,
            monthly: tierQuota.monthly,
            usedDaily: data.daily_usage_count || 0,
            usedMonthly: data.monthly_usage_count || 0
          }
        } as UserProfile);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async () => {
    setShowAuth(true);
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
      toast.success('Signed out successfully');
    } catch (error) {
      toast.error('Failed to sign out');
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    try {
      // Map camelCase back to snake_case for Supabase
      const dbUpdates: any = {};
      if (updates.displayName !== undefined) dbUpdates.display_name = updates.displayName;
      if (updates.role !== undefined) dbUpdates.role = updates.role;
      if (updates.tier !== undefined) dbUpdates.tier = updates.tier;
      if (updates.country !== undefined) dbUpdates.country = updates.country;
      if (updates.visa_helper_used !== undefined) dbUpdates.visa_helper_used = updates.visa_helper_used;
      if (updates.chat_ai_used !== undefined) dbUpdates.chat_ai_used = updates.chat_ai_used;
      
      const { error } = await supabase
        .from('profiles')
        .update(dbUpdates)
        .eq('id', user.id);

      if (error) throw error;
      setProfile(prev => prev ? { ...prev, ...updates } : null);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    }
  };

  const incrementUsage = async (feature: string) => {
    if (!user) return false;
    try {
      const response = await fetch('/api/usage/increment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: user.id, feature })
      });
      if (response.ok) {
        // Refresh profile to get updated counts
        const { data: data, error: error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        
        if (data) {
          const tierQuota = { daily: 1000, monthly: 5000 };

          setProfile({
            uid: data.id,
            email: data.email,
            displayName: data.display_name,
            photoURL: data.photo_url,
            role: data.role,
            tier: data.tier,
            daily_usage_count: data.daily_usage_count,
            monthly_usage_count: data.monthly_usage_count,
            last_daily_reset: data.last_daily_reset,
            last_monthly_reset: data.last_monthly_reset,
            visa_helper_used: data.visa_helper_used,
            chat_ai_used: data.chat_ai_used,
            country: data.country,
            createdAt: data.created_at,
            passExpiry: data.pass_expiry,
            quota: {
              daily: tierQuota.daily,
              monthly: tierQuota.monthly,
              usedDaily: data.daily_usage_count || 0,
              usedMonthly: data.monthly_usage_count || 0
            }
          } as UserProfile);
        }
        return true;
      } else {
        const error = await response.json();
        toast.error(error.error || 'Usage limit exceeded');
        return false;
      }
    } catch (error) {
      console.error('Usage increment error:', error);
      return false;
    }
  };

  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isMobile) setIsSidebarOpen(false);
    else setIsSidebarOpen(true);
  }, [isMobile]);

  const [userIp, setUserIp] = useState<string | null>(null);
  const [exchangeRate, setExchangeRate] = useState<number>(1600);

  useEffect(() => {
    const fetchRate = async () => {
      try {
        const response = await fetch('/api/exchange-rate');
        if (!response.ok) {
          console.warn('Exchange rate fetch failed:', response.status);
          return;
        }
        const data = await response.json();
        if (data && typeof data.rate === 'number') {
          setExchangeRate(data.rate);
        }
      } catch (error) {
        // Silently fail and use default rate to avoid cluttering console with network errors
        // especially in dev environments where the server might be restarting
        console.warn('Could not fetch real-time exchange rate, using fallback.');
      }
    };
    fetchRate();
  }, []);

  useEffect(() => {
    const fetchIp = async () => {
      try {
        const response = await fetch('/api/ip');
        if (!response.ok) {
          console.warn('IP fetch failed:', response.status);
          return;
        }
        const data = await response.json();
        if (data && data.ip) {
          setUserIp(data.ip);
        }
      } catch (error) {
        // Silently fail or use a generic IP
        console.warn('Could not determine client IP.');
      }
    };
    fetchIp();
  }, []);

  const paystackConfig = {
    reference: (new Date()).getTime().toString(),
    email: user?.email || 'guest@example.com',
    amount: Math.round(80 * exchangeRate * 100), // $80 converted to kobo
    publicKey: (import.meta as any).env.VITE_PAYSTACK_PUBLIC_KEY || 'pk_test_placeholder',
  };

  const initializePayment = usePaystackPayment(paystackConfig);

  const initiateExpertPayment = (onSuccess?: () => void) => {
    if (!user) {
      toast.info("Please sign in to proceed with the $80 consultation.");
      signIn();
      return;
    }
    initializePayment({
      onSuccess: () => {
        toast.success("Payment successful! An immigration officer will contact you shortly.");
        if (onSuccess) onSuccess();
        setActiveTab('expert');
      },
      onClose: () => toast.error("Payment cancelled.")
    });
  };

  const contextValue = { 
    user, 
    profile, 
    loading, 
    signIn, 
    logout, 
    setActiveTab, 
    updateProfile,
    incrementUsage,
    initiateExpertPayment,
    t, 
    language, 
    setLanguage,
    apiKeyStatus
  };

  if (showSplash) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#2563EB] text-white overflow-hidden">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex flex-col items-center"
        >
          <div className="w-32 h-32 bg-white rounded-[40px] flex items-center justify-center mb-8 shadow-2xl shadow-black/20 overflow-hidden group">
            <div className="w-full h-full bg-[#2563EB] flex items-center justify-center relative">
              <div className="absolute inset-0 bg-white/10 rounded-full scale-75 border-4 border-white/30" />
              <Globe className="text-white w-16 h-16 relative z-10" />
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">
            <span className="text-white">VisaGuide</span>
            <span className="text-black">AI</span>
            <span className="text-white"> Pro</span>
          </h1>
          <p className="text-white font-bold tracking-[0.3em] uppercase text-[10px]">Global Travel Info</p>
        </motion.div>
        <div className="absolute bottom-12 flex flex-col items-center gap-4">
          <div className="w-48 h-1 bg-white/20 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 2.5, ease: "easeInOut" }}
              className="h-full bg-white"
            />
          </div>
          <span className="text-[10px] font-bold text-white uppercase tracking-widest">Loading</span>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-bg-light">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  const landingFooterNavItems = [
    { label: t('features'), href: '#features' },
    { label: t('pricing'), href: '#pricing' },
    { label: t('contact'), onClick: () => setActiveTab('contact') },
    { label: t('privacy'), onClick: () => setActiveTab('privacy') },
    { label: t('terms'), onClick: () => setActiveTab('terms') },
  ];

  if (!user) {
    if (showAuth) {
      return (
        <AuthContext.Provider value={contextValue}>
          <Auth onSuccess={() => setShowAuth(false)} />
          <Toaster position="top-right" expand={true} richColors />
        </AuthContext.Provider>
      );
    }

    if (activeTab === 'privacy') {
      return (
        <AuthContext.Provider value={contextValue}>
          <PrivacyPolicy />
        </AuthContext.Provider>
      );
    }
    if (activeTab === 'terms') {
      return (
        <AuthContext.Provider value={contextValue}>
          <TermsOfUse />
        </AuthContext.Provider>
      );
    }
    if (activeTab === 'contact') {
      return (
        <AuthContext.Provider value={contextValue}>
          <Contact />
        </AuthContext.Provider>
      );
    }

    return (
      <AuthContext.Provider value={contextValue}>
        <div className="min-h-screen w-full bg-white overflow-x-hidden">
        {/* Landing Header */}
        <header className="fixed top-0 left-0 right-0 z-50 glass-effect border-b border-slate-100">
          <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center shadow-lg shadow-accent/20">
                <Globe className="text-white w-6 h-6" />
              </div>
              <span className="font-bold text-xl text-slate-900 tracking-tight">VisaGuideAI <span className="text-accent">Pro</span></span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <div className="relative group">
                <button className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">
                  <Languages className="w-4 h-4" />
                  {languages.find(l => l.code === language)?.name || 'English'}
                </button>
                <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-slate-100 rounded-2xl shadow-saas-card opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setLanguage(lang.code);
                        toast.success(`Language changed to ${lang.name}`);
                      }}
                      className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 transition-colors text-left"
                    >
                      <img 
                        src={`https://flagcdn.com/w40/${lang.flag}.png`} 
                        alt={lang.name}
                        className="w-5 h-4 object-cover rounded-sm"
                      />
                      <span className="text-sm font-medium text-slate-700">{lang.name}</span>
                    </button>
                  ))}
                </div>
              </div>
              <a href="#features" className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">{t('features')}</a>
              <a href="#pricing" className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">{t('pricing')}</a>
              <button onClick={signIn} className="saas-button-primary">
                {t('getStarted')}
              </button>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="pt-48 pb-32 px-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full -z-20 bg-gradient-to-b from-slate-50 to-white" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-40">
            <div className="absolute top-20 left-10 w-96 h-96 bg-accent/10 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-20 right-10 w-[500px] h-[500px] bg-blue-400/10 rounded-full blur-[150px] animate-pulse delay-700" />
          </div>
          
          <div className="max-w-7xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-accent-soft rounded-full text-accent text-xs font-bold uppercase tracking-widest mb-10 border border-accent/10"
            >
              <Sparkles className="w-3 h-3" /> {t('aiPoweredImmigrationIntelligence')}
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-6xl md:text-8xl lg:text-9xl font-extrabold text-slate-900 tracking-tighter mb-10 leading-[0.9] max-w-5xl mx-auto"
            >
              {t('heroTitle')}
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl md:text-2xl text-slate-500 max-w-3xl mx-auto mb-16 leading-relaxed font-medium"
            >
              {t('heroSubtitle')}
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-6"
            >
              <button 
                onClick={signIn}
                className="saas-button-primary px-12 py-5 text-lg group"
              >
                <Globe className="w-6 h-6 group-hover:rotate-12 transition-transform" /> {t('startJourney')}
              </button>
              <button className="saas-button-secondary px-12 py-5 text-lg">
                {t('globalData')}
              </button>
            </motion.div>
          </div>
        </section>

        {/* Trust Bar */}
        <section className="py-12 border-y border-black/5 bg-white/50">
          <div className="max-w-7xl mx-auto px-6">
            <p className="text-center text-[10px] font-bold text-black/30 uppercase tracking-[0.3em] mb-8">{t('trustedBy')}</p>
            <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
              {['GlobalLink', 'VisaFlow', 'NomadHub', 'TravelSafe', 'ExpatPro'].map((brand) => (
                <span key={brand} className="text-xl font-serif italic font-bold text-black">{brand}</span>
              ))}
            </div>
          </div>
        </section>

        {/* How it Works */}
        <section className="py-40 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-24">
              <h2 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tighter mb-6">{t('journeySimplified')}</h2>
              <p className="text-xl text-slate-500 max-w-2xl mx-auto font-medium leading-relaxed">{t('journeySimplifiedDesc')}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              {[
                { step: '01', title: t('step1Title'), desc: t('step1Desc'), img: 'https://images.unsplash.com/photo-1454165833767-027ffea9e778?auto=format&fit=crop&q=80&w=600' },
                { step: '02', title: t('step2Title'), desc: t('step2Desc'), img: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&q=80&w=600' },
                { step: '03', title: t('step3Title'), desc: t('step3Desc'), img: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=600' },
              ].map((item, i) => (
                <div key={i} className="relative group">
                  <div className="mb-10 overflow-hidden rounded-saas-xl aspect-video border border-slate-100 shadow-saas">
                    <img 
                      src={item.img} 
                      alt={item.title} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="text-[120px] font-extrabold text-slate-900/5 absolute top-48 -left-6 group-hover:text-accent/10 transition-colors duration-500 leading-none select-none">{item.step}</div>
                  <h3 className="text-3xl font-bold text-slate-900 mb-4 relative z-10 tracking-tight">{item.title}</h3>
                  <p className="text-lg text-slate-500 leading-relaxed relative z-10 font-medium">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-40 bg-slate-50/50 relative">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-10">
              <div className="max-w-3xl">
                <h2 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tighter mb-6">{t('intelligenceForTraveler')}</h2>
                <p className="text-xl text-slate-500 font-medium leading-relaxed">{t('intelligenceForTravelerDesc')}</p>
              </div>
              <button onClick={signIn} className="saas-button-secondary px-8 py-4 flex items-center gap-3">
                {t('exploreAllFeatures')} <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {[
                { title: t('visaWizard'), desc: 'Instant requirements for 200+ countries with personalized roadmaps.', icon: Wand2, color: 'bg-slate-900' },
                { title: t('aiAssistant'), desc: '24/7 expert guidance on complex immigration laws and procedures.', icon: MessageSquare, color: 'bg-slate-900' },
                { title: t('interviewSim'), desc: 'Voice-based mock interviews with real-time confidence and pace analysis.', icon: Mic, color: 'bg-slate-900' },
                { title: t('docVerifier'), desc: 'AI-powered analysis to ensure your documents meet strict embassy standards.', icon: FileText, color: 'bg-slate-900' },
                { title: t('asylumHelper'), desc: 'Compassionate, step-by-step guidance for story and document preparation.', icon: LifeBuoy, color: 'bg-slate-900' },
                { title: t('templateVault'), desc: 'Access a collection of templates for visa letters, statements, and more.', icon: FolderTree, color: 'bg-slate-900' },
                { title: t('passportIndex'), desc: 'Real-time global mobility rankings and visa-free access data.', icon: Search, color: 'bg-slate-900' },
              ].map((f, i) => (
                <div key={i} className="saas-card p-12 group">
                  <div className={`w-16 h-16 ${f.color} group-hover:bg-accent rounded-2xl flex items-center justify-center mb-10 shadow-saas group-hover:rotate-6 transition-all duration-300`}>
                    <f.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">{f.title}</h3>
                  <p className="text-slate-500 text-base leading-relaxed font-medium">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-40 bg-white">
          <div className="max-width-7xl mx-auto px-6">
            <div className="text-center mb-24">
              <h2 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tighter mb-6">Now 100% Free for Everyone.</h2>
              <p className="text-xl text-slate-500 font-medium">We've opened all premium AI immigration tools to the global community.</p>
            </div>

            <div className="max-w-4xl mx-auto">
              <div className="p-16 rounded-saas-xl bg-slate-900 text-white flex flex-col relative overflow-hidden shadow-saas-card text-center">
                <div className="absolute top-0 right-0 bg-accent text-white px-8 py-3 text-[10px] font-bold uppercase tracking-widest rounded-bl-2xl shadow-lg">Community Access</div>
                <h3 className="text-3xl font-bold mb-6 tracking-tight">Full Intelligence Protocol</h3>
                <div className="text-7xl font-extrabold text-white tracking-tighter mb-12">$0<span className="text-xl text-slate-500 font-bold tracking-normal">/forever</span></div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left mb-16">
                  {['Unlimited AI Intelligence', 'Interview Simulator', 'Document Verifier', 'Priority Expert Support', 'PR Pathway Analysis', 'Template Vault Access', 'Passport Mobility Index', 'Visa Global Directory'].map((item) => (
                    <div key={item} className="flex items-center gap-4 text-base text-slate-300 font-medium">
                      <CheckCircle2 className="w-5 h-5 text-accent" /> {item}
                    </div>
                  ))}
                </div>
                
                <button onClick={signIn} className="saas-button-primary py-6 text-xl">Get Started for Free</button>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-40 bg-slate-50/50">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
              {[
                { name: 'Sarah Jenkins', role: 'Digital Nomad', avatar: 'https://i.pravatar.cc/150?u=sarah', quote: 'VisaGuideAI turned a stressful 3-month process into a 2-week breeze. The Interview Sim is a game changer.' },
                { name: 'David Chen', role: 'International Student', avatar: 'https://i.pravatar.cc/150?u=david', quote: 'The Document Verifier caught a critical error in my bank statements that would have led to a rejection.' },
                { name: 'Elena Rodriguez', role: 'Business Traveler', avatar: 'https://i.pravatar.cc/150?u=elena', quote: 'Finally, a platform that understands the complexity of global mobility. The AI assistant is incredibly knowledgeable.' },
              ].map((t, i) => (
                <div key={i} className="flex flex-col saas-card p-12">
                  <div className="flex gap-1.5 mb-10">
                    {[...Array(5)].map((_, i) => <Sparkles key={i} className="w-5 h-5 text-accent" />)}
                  </div>
                  <p className="text-2xl font-bold text-slate-900 mb-12 leading-relaxed tracking-tight">"{t.quote}"</p>
                  <div className="mt-auto flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-white shadow-saas">
                      <img 
                        src={t.avatar} 
                        alt={t.name} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-lg tracking-tight">{t.name}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-24 border-t border-slate-100 bg-white">
          <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-start justify-between gap-16">
            <div className="flex flex-col gap-6 max-w-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center shadow-lg shadow-accent/20">
                  <Globe className="text-white w-6 h-6" />
                </div>
                <span className="font-bold text-xl text-slate-900 tracking-tight">VisaGuideAI <span className="text-accent">Pro</span></span>
              </div>
              <p className="text-base text-slate-500 font-medium leading-relaxed">Empowering global citizens with AI-driven immigration intelligence. Your journey, simplified.</p>
            </div>
            <div className="flex flex-wrap gap-16 md:gap-24">
              <div className="flex flex-col gap-6">
                <span className="text-[10px] font-bold text-slate-900 uppercase tracking-widest">Product</span>
                <div className="flex flex-col gap-4">
                  {landingFooterNavItems.slice(0, 2).map((item, i) => (
                    <a key={i} href={item.href} className="text-sm text-slate-500 font-medium hover:text-accent transition-colors">{item.label}</a>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-6">
                <span className="text-[10px] font-bold text-slate-900 uppercase tracking-widest">Support & Legal</span>
                <div className="flex flex-col gap-4">
                  {landingFooterNavItems.slice(2).map((item, i) => (
                    <button key={i} onClick={item.onClick} className="text-sm text-slate-500 font-medium hover:text-accent hover:underline text-left transition-colors cursor-pointer">{item.label}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-6 mt-24 pt-8 border-t border-slate-50 flex flex-col md:flex-row items-center justify-between gap-6">
            <p className="text-xs text-slate-400 font-medium">© 2026 VisaGuideAI Pro. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <button className="text-slate-400 hover:text-slate-900 transition-colors"><Globe className="w-5 h-5" /></button>
              <button className="text-slate-400 hover:text-slate-900 transition-colors"><Languages className="w-5 h-5" /></button>
            </div>
          </div>
        </footer>
      </div>
      </AuthContext.Provider>
    );
  }

  const isAdmin = profile?.role === 'admin' || user?.email === 'ne9ice@gmail.com';

  const handleProAccess = (itemId: string, itemLabel: string) => {
    setActiveTab(itemId);
    if (isMobile) setIsSidebarOpen(false);
  };

  const coreItems = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard, isPro: false },
    { id: 'wizard', label: t('visaWizard'), icon: Wand2, isPro: false },
    { id: 'chat', label: t('aiAssistant'), icon: MessageSquare, isPro: false },
    { id: 'doc-analysis', label: t('docAnalysis'), icon: FileText, isPro: true },
    { id: 'visa-alerts', label: t('visaAlerts'), icon: Bell, isPro: true },
  ];

  const researchItems = [
    { id: 'mobility', label: t('passportIndex'), icon: Globe, isPro: false },
    { id: 'scholarships', label: t('scholarships'), icon: GraduationCap, isPro: false },
    { id: 'pr-pathways', label: t('prPathways'), icon: Milestone, isPro: false },
    { id: 'asylum', label: t('asylumHelper'), icon: LifeBuoy, isPro: false },
    { id: 'templates', label: t('templateVault'), icon: FolderTree, isPro: false },
    { id: 'directory', label: t('visaLinks'), icon: Link, isPro: false },
    { id: 'interview', label: t('interviewSim'), icon: Mic2, isPro: false },
    { id: 'insights', label: t('insights'), icon: BarChart3, isPro: false },
    { id: 'blog', label: t('blog'), icon: BookOpen, isPro: false },
  ];

  const toolItems = [
    { id: 'expert', label: t('expertHelp'), icon: Headphones, isPro: false },
  ];

  const adminItems = [
    { id: 'admin', label: 'Admin Panel', icon: ShieldCheck, isPro: false },
  ];

  const settingsItem = { id: 'settings', label: t('settings'), icon: Settings, isPro: false };

  return (
    <AuthContext.Provider value={contextValue}>
      <div className="h-screen flex bg-[#F8F9FA] overflow-hidden relative font-sans">
        <Toaster position="top-right" />
        
        {/* Mobile Overlay */}
        <AnimatePresence>
          {isMobile && isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            />
          )}
        </AnimatePresence>

        {/* Sidebar */}
        <motion.aside 
          initial={false}
          animate={{ 
            width: isSidebarOpen ? 280 : 80,
            x: isMobile && !isSidebarOpen ? -280 : 0
          }}
          className={`bg-white border-r border-slate-100 flex flex-col z-50 ${isMobile ? 'fixed inset-y-0 left-0 shadow-saas-card' : 'relative'}`}
        >
          {/* Logo Section */}
          <div className="p-8 flex items-center gap-3">
            <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center text-white shadow-lg shadow-accent/20 shrink-0">
              <Globe className="w-6 h-6" />
            </div>
            {isSidebarOpen && (
              <div className="flex items-center gap-1">
                <span className="text-xl font-bold tracking-tight text-slate-900">VisaGuide</span>
                <span className="text-xl font-bold tracking-tight text-accent">AI</span>
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-4 space-y-8 overflow-y-auto custom-scrollbar">
            {/* Main Menu */}
            <div>
              {isSidebarOpen && (
                <h3 className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] mb-4">
                  {t('mainMenu')}
                </h3>
              )}
              <div className="space-y-1">
                {coreItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (item.isPro) {
                        handleProAccess(item.id, item.label);
                      } else {
                        setActiveTab(item.id);
                        if (isMobile) setIsSidebarOpen(false);
                      }
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                      activeTab === item.id 
                        ? 'bg-accent text-white shadow-lg shadow-accent/20' 
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <item.icon className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                      activeTab === item.id ? 'scale-110' : 'group-hover:scale-110'
                    }`} />
                    {isSidebarOpen && <span className="text-[13px] font-semibold tracking-tight">{item.label}</span>}
                  </button>
                ))}
              </div>
            </div>

            {/* Research & Intelligence */}
            <div>
              {isSidebarOpen && (
                <h3 className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] mb-4">
                  RESEARCH & INTELLIGENCE
                </h3>
              )}
              <div className="space-y-1">
                {researchItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleProAccess(item.id, item.label)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                      activeTab === item.id 
                        ? 'bg-accent text-white shadow-lg shadow-accent/20' 
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <item.icon className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                      activeTab === item.id ? 'scale-110' : 'group-hover:scale-110'
                    }`} />
                    {isSidebarOpen && (
                      <div className="flex-1 flex items-center justify-between min-w-0">
                        <span className="text-[13px] font-semibold tracking-tight truncate">{item.label}</span>
                        {item.isPro && (
                          <span className="bg-amber-100 text-amber-600 text-[8px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider ml-2">PRO</span>
                        )}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Premium Tools */}
            <div>
              {isSidebarOpen && (
                <h3 className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] mb-4">
                  PREMIUM TOOLS
                </h3>
              )}
              <div className="space-y-1">
                {toolItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleProAccess(item.id, item.label)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                      activeTab === item.id 
                        ? 'bg-accent text-white shadow-lg shadow-accent/20' 
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <item.icon className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                      activeTab === item.id ? 'scale-110' : 'group-hover:scale-110'
                    }`} />
                    {isSidebarOpen && (
                      <div className="flex-1 flex items-center justify-between min-w-0">
                        <span className="text-[13px] font-semibold tracking-tight truncate">{item.label}</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Admin Section */}
            {isAdmin && (
              <div>
                {isSidebarOpen && (
                  <h3 className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] mb-4">
                    ADMINISTRATION
                  </h3>
                )}
                <div className="space-y-1">
                  {adminItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        if (isMobile) setIsSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                        activeTab === item.id 
                          ? 'bg-accent text-white shadow-lg shadow-accent/20' 
                          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <item.icon className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                        activeTab === item.id ? 'scale-110' : 'group-hover:scale-110'
                      }`} />
                      {isSidebarOpen && (
                        <div className="flex-1 flex items-center justify-between min-w-0">
                           <span className="text-[13px] font-semibold tracking-tight truncate">{item.label}</span>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Settings Section - Visible to all */}
            <div>
              {isSidebarOpen && (
                <h3 className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] mb-4">
                  PREFERENCES & SUPPORT
                </h3>
              )}
              <div className="space-y-1">
                <button
                  onClick={() => {
                    setActiveTab(settingsItem.id);
                    if (isMobile) setIsSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                    activeTab === settingsItem.id 
                      ? 'bg-accent text-white shadow-lg shadow-accent/20' 
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <settingsItem.icon className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                    activeTab === settingsItem.id ? 'scale-110' : 'group-hover:scale-110'
                  }`} />
                  {isSidebarOpen && (
                    <div className="flex-1 flex items-center justify-between min-w-0">
                      <span className="text-[13px] font-semibold tracking-tight truncate">{settingsItem.label}</span>
                    </div>
                  )}
                </button>

                <button
                  onClick={() => {
                    setActiveTab('community');
                    if (isMobile) setIsSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                    activeTab === 'community' 
                      ? 'bg-accent text-white shadow-lg shadow-accent/20' 
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Users className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                    activeTab === 'community' ? 'scale-110' : 'group-hover:scale-110'
                  }`} />
                  {isSidebarOpen && (
                    <div className="flex-1 flex items-center justify-between min-w-0">
                      <span className="text-[13px] font-semibold tracking-tight truncate">{t('communitySupport')}</span>
                    </div>
                  )}
                </button>
              </div>
            </div>
          </nav>

          {/* User Profile Section */}
          <div className="p-4 border-t border-slate-100">
            <div className={`flex flex-col gap-4 p-4 rounded-2xl bg-slate-50 ${isSidebarOpen ? '' : 'items-center'}`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-sm">
                  {profile?.photoURL ? (
                    <img src={profile.photoURL} alt="User" className="w-full h-full object-cover rounded-full" referrerPolicy="no-referrer" />
                  ) : (
                    <span>{profile?.displayName?.charAt(0) || user?.email?.charAt(0).toUpperCase()}</span>
                  )}
                </div>
                {isSidebarOpen && (
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{profile?.displayName || t('globalCitizen')}</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                      {isAdmin ? 'ADMIN' : 'VERIFIED MEMBER'}
                    </p>
                  </div>
                )}
              </div>
              {isSidebarOpen && (
                <button 
                  onClick={logout}
                  className="w-full bg-slate-900 text-white py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-colors"
                >
                  LOGOUT
                </button>
              )}
            </div>
          </div>
        </motion.aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
          {/* Top Navigation */}
          <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 shrink-0 z-30 shadow-sm">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="lg:hidden p-2 text-slate-500 hover:bg-slate-50 rounded-xl"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative">
                <button
                  onClick={() => setShowLanguageMenu(!showLanguageMenu)}
                  className="p-2 text-slate-500 hover:bg-slate-50 rounded-xl transition-all border border-transparent hover:border-slate-100"
                >
                  <Languages className="w-5 h-5" />
                </button>
                {showLanguageMenu && (
                  <div className={`absolute top-full mt-2 right-0 w-48 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-50`}>
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setLanguage(lang.code);
                          setShowLanguageMenu(false);
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-2 text-xs transition-colors ${
                          language === lang.code ? 'bg-slate-50 text-slate-900 font-bold' : 'text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        <img 
                          src={`https://flagcdn.com/w40/${lang.flag}.png`} 
                          alt={lang.name}
                          className="w-5 h-3 object-cover rounded-sm shadow-sm"
                        />
                        {lang.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                {activeTab === 'dashboard' && <Dashboard />}
                {activeTab === 'wizard' && <VisaWizard userIp={userIp} />}
                {activeTab === 'chat' && <Chat userIp={userIp} />}
                {activeTab === 'intelligence' && <Intelligence />}
                {activeTab === 'scholarships' && <Scholarships />}
                {activeTab === 'pr-pathways' && <PRPathways />}
                {activeTab === 'asylum' && <AsylumHelper />}
                {activeTab === 'insights' && <Insights />}
                {activeTab === 'blog' && <Blog />}
                {activeTab === 'community' && <Community />}
                {activeTab === 'global-data' && <GlobalData />}
                {activeTab === 'mobility' && <Mobility />}
                {activeTab === 'subscription' && <Subscription />}
                {activeTab === 'admin' && <Admin />}
                {activeTab === 'contact' && <Contact />}
                {activeTab === 'privacy' && <PrivacyPolicy />}
                {activeTab === 'terms' && <TermsOfUse />}
                {activeTab === 'settings' && <ProfileSettings />}
                
                {/* Content Area */}
                {activeTab === 'doc-analysis' && <Documents />}
                {activeTab === 'visa-alerts' && <VisaAlerts />}
                {activeTab === 'templates' && <TemplateVault />}
                {activeTab === 'directory' && <Directory />}
                {activeTab === 'interview' && <InterviewPrep />}
                {activeTab === 'expert' && <ExpertHelp />}
                {activeTab === 'documents' && <Documents />}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </AuthContext.Provider>
  );
}
