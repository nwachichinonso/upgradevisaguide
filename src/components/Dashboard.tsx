import { useAuth } from '../App';
import { useState, useEffect, useRef } from 'react';
import { 
  TrendingUp, 
  Users, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  ArrowUpRight,
  Globe2,
  FileText,
  Crown,
  Wand2,
  BookOpen,
  GraduationCap,
  Milestone,
  LifeBuoy,
  BarChart3,
  Database,
  Fingerprint,
  Box,
  ShieldCheck,
  Mic,
  Headphones,
  Brain
} from 'lucide-react';
import { motion } from 'motion/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { supabase } from '../lib/supabase';
import { toast } from 'sonner';

const data = [
  { name: 'Jan', value: 400 },
  { name: 'Feb', value: 300 },
  { name: 'Mar', value: 600 },
  { name: 'Apr', value: 800 },
  { name: 'May', value: 500 },
  { name: 'Jun', value: 900 },
];

export default function Dashboard() {
  const { profile, setActiveTab, t, initiateExpertPayment } = useAuth();
  const isPremium = true;
  const [counts, setCounts] = useState({
    active: 0,
    approved: 0,
    pendingDocs: 0,
    communityPosts: 0,
    interviewSessions: 0
  });
  const trendRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const uid = session.user.id;

      // 1. Visa Applications
      const { data: apps } = await supabase
        .from('visa_applications')
        .select('status')
        .eq('uid', uid);

      // 2. Document Analysis
      const { data: docs } = await supabase
        .from('document_analysis')
        .select('status')
        .eq('uid', uid);

      // 3. Community Posts
      const { count: postCount } = await supabase
        .from('community_posts')
        .select('*', { count: 'exact', head: true })
        .eq('author_uid', uid);

      // 4. Interview Sessions
      const { count: sessionCount } = await supabase
        .from('interview_sessions')
        .select('*', { count: 'exact', head: true })
        .eq('uid', uid);

      setCounts({
        active: (apps || []).filter(a => a.status !== 'approved' && a.status !== 'rejected').length,
        approved: (apps || []).filter(a => a.status === 'approved').length,
        pendingDocs: (docs || []).filter(d => d.status === 'pending').length,
        communityPosts: postCount || 0,
        interviewSessions: sessionCount || 0
      });
    };

    fetchData();

    // Set up real-time subscriptions
    const channel = supabase
      .channel('dashboard-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'visa_applications' }, fetchData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'document_analysis' }, fetchData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'community_posts' }, fetchData)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const stats = [
    { label: t('activeApplications'), value: counts.active.toString(), icon: Clock, color: 'text-primary', bg: 'bg-primary/10' },
    { label: t('visasApproved'), value: counts.approved.toString(), icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
    { label: t('communityPosts'), value: counts.communityPosts.toString(), icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: t('interviewsCompleted'), value: counts.interviewSessions.toString(), icon: Brain, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  return (
    <div className="max-w-7xl mx-auto p-8 lg:p-12 space-y-10 bg-slate-50/30 min-h-screen">
      {/* Breadcrumbs / Status */}
      <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
        <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
        {t('liveProtocolDashboard')}
      </div>

      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-2">
          <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight">
            {t('dashboard')}
          </h1>
          <p className="text-lg text-slate-500 font-medium">
            {t('helpingWithPassport')}
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={() => initiateExpertPayment()}
            className="px-6 py-3 bg-[#F27D26] text-white rounded-xl font-bold text-xs shadow-lg shadow-orange-200 hover:scale-105 transition-all flex items-center gap-2"
          >
            <Headphones className="w-4 h-4" /> {t('payForConsultation')}
          </button>
          <button 
            onClick={() => setActiveTab('wizard')}
            className="px-6 py-3 bg-accent text-white rounded-xl font-bold text-xs shadow-lg shadow-accent/20 hover:scale-105 transition-all"
          >
            {t('visaWizard')}
          </button>
        </div>
      </header>

      {/* Passport Strength Card - Expanded */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900 rounded-[20px] p-6 text-white relative overflow-hidden group cursor-pointer"
        onClick={() => setActiveTab('mobility')}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/10 backdrop-blur-xl rounded-xl flex items-center justify-center shadow-xl border border-white/10 shrink-0">
              <Globe2 className="w-6 h-6 text-accent" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold tracking-tight text-white">{t('passportIndex')}</h3>
              <p className="text-slate-400 text-xs font-medium leading-tight">
                {t('mobilityScoreTop')}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-6 ml-auto md:ml-0">
            <div className="text-right">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{t('globalScore')}</p>
              <span className="text-4xl font-extrabold text-white tracking-tighter">184</span>
            </div>
            <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-slate-900 hover:scale-110 transition-transform shrink-0">
              <ArrowUpRight className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 rounded-full blur-[80px] -mr-32 -mt-32" />
      </motion.div>

      {/* Main Feature Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900 rounded-[20px] p-4 text-white relative overflow-hidden group cursor-pointer"
        onClick={() => setActiveTab('chat')}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-white/10 backdrop-blur-xl rounded-lg flex items-center justify-center shadow-xl border border-white/10 shrink-0">
              <Brain className="w-5 h-5 text-accent" />
            </div>
            <div className="space-y-0.5">
              <h2 className="text-base font-bold tracking-tight text-white">{t('smartAiIntelligence')}</h2>
              <p className="text-slate-400 text-[10px] leading-tight max-w-xs">
                {t('smartAiIntelligenceDesc')}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 ml-auto md:ml-0">
            <button className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-slate-900 hover:scale-110 transition-transform shrink-0">
              <ArrowUpRight className="w-4 h-4" />
            </button>

            <div className="hidden md:block relative">
              <div className="w-24 h-24 bg-accent/20 rounded-full blur-[30px] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              <Brain className="w-12 h-12 text-white/5 relative z-10" />
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-48 h-48 bg-accent/10 rounded-full blur-[80px] -mr-24 -mt-24" />
      </motion.div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: t('expertHelp'), icon: Headphones, tab: 'expert', color: 'bg-[#F27D26]', desc: t('expertHelpAction') },
          { label: t('visaLinks'), icon: Globe2, tab: 'directory', color: 'bg-slate-800', desc: t('visaLinksAction') },
          { label: t('scholarships'), icon: GraduationCap, tab: 'scholarships', color: 'bg-[#10B981]', desc: t('scholarshipsAction') },
          { label: t('prPathways'), icon: Milestone, tab: 'pr-pathways', color: 'bg-[#6366F1]', desc: t('prPathwaysAction') },
          { label: t('asylumHelper'), icon: LifeBuoy, tab: 'asylum', color: 'bg-[#EF4444]', desc: t('asylumHelperAction') },
          { label: t('insights'), icon: BarChart3, tab: 'insights', color: 'bg-slate-700', desc: t('insightsAction') },
          { label: t('visaWizard'), icon: Wand2, tab: 'wizard', color: 'bg-accent', desc: t('visaWizardAction') },
          { label: t('blog'), icon: BookOpen, tab: 'blog', color: 'bg-slate-900', desc: t('blogAction') },
        ].map((action) => (
          <button
            key={action.label}
            onClick={() => setActiveTab(action.tab)}
            className="flex flex-col items-start gap-6 p-8 saas-card group text-left"
          >
            <div className={`w-14 h-14 ${action.color} rounded-2xl flex items-center justify-center text-white group-hover:scale-110 transition-transform shadow-lg`}>
              <action.icon className="w-7 h-7" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-slate-900 mb-1">{action.label}</h4>
              <p className="text-xs text-slate-400 font-medium">{action.desc}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Intelligence Feed */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          ref={trendRef}
          className="lg:col-span-2 p-12 saas-card relative overflow-hidden group"
        >
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-12">
              <div>
                <h3 className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">{t('mobilityTrends')}</h3>
                <p className="text-base text-slate-400 font-medium">{t('approvalVelocity')}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex gap-3 bg-slate-50 p-2 rounded-2xl">
                  {['7D', '1M', '6M'].map((p) => (
                    <button key={p} className={`px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${p === '1M' ? 'bg-white text-accent shadow-saas' : 'text-slate-400 hover:text-slate-900'}`}>
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#635BFF" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#635BFF" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.1)', padding: '20px' }}
                  />
                  <Area type="monotone" dataKey="value" stroke="#635BFF" strokeWidth={4} fillOpacity={1} fill="url(#colorValue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] -mr-64 -mt-64 opacity-50 group-hover:opacity-100 transition-opacity duration-1000" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-blue-600 rounded-[48px] p-10 text-white shadow-xl shadow-blue-100 relative overflow-hidden group flex flex-col justify-between"
        >
          <div className="relative z-10 space-y-6">
            <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
              <Headphones className="w-7 h-7 text-white" />
            </div>
            <h4 className="text-3xl font-bold tracking-tight leading-tight">
              {t('contactImmigrationOfficer')}
            </h4>
            <p className="text-blue-100 text-sm leading-relaxed font-medium">
              Join 500+ successful applicants who secured their visas through our verified professional network.
            </p>
          </div>
          <button 
            onClick={() => initiateExpertPayment()}
            className="w-full bg-white text-blue-600 py-6 rounded-[24px] font-bold text-xs uppercase tracking-widest hover:bg-blue-50 transition-all flex items-center justify-center gap-3 mt-10 shadow-lg group/btn"
          >
            {t('payForConsultation')} <ArrowUpRight className="w-5 h-5 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
          </button>
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-[60px] -mr-24 -mt-24" />
        </motion.div>
      </div>

      {/* Recent Activity - Full Width Horizontal */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="p-8 saas-card"
      >
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center shadow-inner">
              <Clock className="w-5 h-5 text-slate-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 tracking-tight">{t('recentActivity')}</h3>
              <p className="text-xs text-slate-400 font-medium">{t('approvalVelocity')}</p>
            </div>
          </div>
          <button 
            onClick={() => setActiveTab('documents')}
            className="text-[10px] font-bold text-accent uppercase tracking-widest hover:underline"
          >
            {t('accessFullAuditLogs')}
          </button>
        </div>
        
        <div className="flex gap-6 overflow-x-auto pb-4 custom-scrollbar">
          {[
            { title: t('activityDocCheckCanada'), time: t('time2h'), status: t('statusVerified'), icon: FileText, color: 'text-accent', bg: 'bg-accent-soft' },
            { title: t('activityIdentityVerify'), time: t('time5h'), status: t('statusSuccess'), icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { title: t('activityPolicyShiftPortugal'), time: t('timeYesterday'), status: t('statusAlert'), icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-50' },
            { title: t('activityVisaPlanCreated'), time: t('time2d'), status: t('statusSaved'), icon: ArrowUpRight, color: 'text-slate-900', bg: 'bg-slate-50' },
            { title: t('activityDocCheckCanada'), time: t('time3d'), status: t('statusVerified'), icon: FileText, color: 'text-accent', bg: 'bg-accent-soft' },
          ].map((activity, i) => (
            <div key={i} className="flex items-center gap-4 group cursor-pointer min-w-[240px] p-4 rounded-2xl bg-slate-50/50 hover:bg-white hover:shadow-lg transition-all border border-transparent hover:border-slate-100">
              <div className={`w-10 h-10 rounded-xl ${activity.bg} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-all shadow-sm`}>
                <activity.icon className={`w-5 h-5 ${activity.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-900 group-hover:text-accent transition-colors tracking-tight truncate">{activity.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{activity.time}</span>
                  <span className="w-0.5 h-0.5 rounded-full bg-slate-200" />
                  <span className={`text-[8px] font-bold uppercase tracking-widest ${activity.color}`}>{activity.status}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* High-Yield Pathways */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="p-12 saas-card"
      >
        <div className="flex items-center justify-between mb-12">
          <div>
            <h3 className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">{t('featuredDestinations')}</h3>
            <p className="text-base text-slate-400 font-medium">{t('optimalJurisdictions')}</p>
          </div>
          <button 
            onClick={() => setActiveTab('wizard')}
            className="saas-button-secondary px-8 py-4"
          >
            {t('architectNewPath')}
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { name: t('countryJapan'), visa: t('visaFree'), img: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&q=80&w=400' },
            { name: t('countryPortugal'), visa: t('visaD7'), img: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&q=80&w=400' },
            { name: t('countryCanada'), visa: t('visaExpressEntry'), img: 'https://images.unsplash.com/photo-1503614472-8c93d56e92ce?auto=format&fit=crop&q=80&w=400' },
            { name: t('countryAustralia'), visa: t('visaSkilledWork'), img: 'https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?auto=format&fit=crop&q=80&w=400' },
          ].map((dest, i) => (
            <div 
              key={dest.name}
              className="group relative h-60 rounded-saas-lg overflow-hidden cursor-pointer shadow-saas"
              onClick={() => setActiveTab('wizard')}
            >
              <img 
                src={dest.img} 
                alt={dest.name} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
              <div className="absolute bottom-8 left-8 right-8">
                <p className="text-xl font-bold text-white mb-2 tracking-tight">{dest.name}</p>
                <p className="text-[10px] font-bold text-accent uppercase tracking-widest">{dest.visa}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Live Intelligence Ticker */}
      <div className="bg-slate-900 text-white py-8 px-12 rounded-[40px] overflow-hidden relative shadow-2xl shadow-slate-200">
        <div className="flex items-center gap-16 animate-marquee whitespace-nowrap">
          {[
            t('liveNews1'),
            t('liveNews2'),
            t('liveNews3'),
            t('liveNews4'),
            t('liveNews5'),
          ].map((news, i) => (
            <div key={i} className="flex items-center gap-6">
              <div className="w-3 h-3 rounded-full bg-accent animate-pulse shadow-[0_0_15px_rgba(242,125,38,0.6)]" />
              <span className="text-xs font-bold uppercase tracking-widest text-slate-300">{news}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
