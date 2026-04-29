import { useState, useRef } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ArrowUpRight, 
  Globe, 
  Info,
  Activity,
  Zap,
  ShieldCheck,
  Cpu,
  TrendingDown,
  BarChart as BarChartIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { toast } from 'sonner';

import { useAuth } from '../App';

const visaTrends = [
  { name: 'UK', approval: 85, processing: 15, volume: 400, resonance: 92 },
  { name: 'US', approval: 70, processing: 45, volume: 600, resonance: 78 },
  { name: 'Canada', approval: 78, processing: 30, volume: 500, resonance: 88 },
  { name: 'Australia', approval: 82, processing: 25, volume: 350, resonance: 85 },
  { name: 'Germany', approval: 92, processing: 10, volume: 200, resonance: 95 },
];

const COLORS = ['#2563eb', '#4f46e5', '#10b981', '#f59e0b', '#6366f1'];

export default function Insights() {
  const { t } = useAuth();
  const [activeTab, setActiveTab] = useState('approval');
  const reportRef = useRef<HTMLDivElement>(null);

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-10 space-y-10 pb-20" ref={reportRef}>
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-full text-blue-600 text-[10px] font-bold uppercase tracking-widest border border-blue-100">
            <Activity className="w-3 h-3" /> {t('realTimePredictiveAnalytics')}
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight">
            {t('intelligenceInsights')}
          </h1>
          <p className="text-lg text-gray-500 font-medium max-w-xl">
            {t('intelligenceInsightsDesc')}
          </p>
        </div>
      </header>

      {/* Top Row: Key Intelligence Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { 
            label: 'Global Approval Resonance', 
            value: '82.4%', 
            trend: '+5.2%', 
            icon: CheckCircle2, 
            color: 'text-emerald-600',
            bg: 'bg-emerald-50'
          },
          { 
            label: 'Avg. Processing Latency', 
            value: '24 Days', 
            trend: '-2.1d', 
            icon: Clock, 
            color: 'text-amber-600',
            bg: 'bg-amber-50'
          },
          { 
            label: 'Neural Success Probability', 
            value: '91.8%', 
            trend: 'Stable', 
            icon: Zap, 
            color: 'text-blue-600',
            bg: 'bg-blue-50'
          }
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm group hover:border-blue-600 transition-all"
          >
            <div className="flex items-center justify-between mb-6">
              <div className={`w-14 h-14 ${stat.bg} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm`}>
                <stat.icon className={`w-7 h-7 ${stat.color}`} />
              </div>
              <span className={`text-[10px] font-bold ${stat.color} bg-white px-3 py-1 rounded-full border border-gray-100 flex items-center gap-1 shadow-sm`}>
                {stat.trend.startsWith('+') ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {stat.trend}
              </span>
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">{stat.label}</p>
            <h3 className="text-3xl font-bold text-gray-900 tracking-tight">{stat.value}</h3>
          </motion.div>
        ))}
      </div>

      {/* Middle Row: Consular Performance Matrix */}
      <div className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
          <div className="space-y-1">
            <h3 className="text-2xl font-bold text-gray-900 tracking-tight">Consular Performance Matrix</h3>
            <p className="text-gray-400 text-sm font-medium">Comparative analysis of global jurisdiction protocols.</p>
          </div>
          <div className="flex bg-gray-50 p-1.5 rounded-2xl">
            {['approval', 'processing', 'resonance'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                  activeTab === tab ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={visaTrends}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} 
              />
              <Tooltip 
                contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.1)', padding: '20px' }}
                cursor={{ stroke: '#2563eb20', strokeWidth: 2 }}
              />
              <Area 
                type="monotone" 
                dataKey={activeTab} 
                stroke="#2563eb" 
                strokeWidth={4}
                fillOpacity={1} 
                fill="url(#colorValue)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Row: AI Forecast, Resonance Share, Intelligence Integrity */}
      <div className="flex md:grid md:grid-cols-3 gap-8 overflow-x-auto md:overflow-x-visible pb-4 md:pb-0 -mx-6 px-6 md:mx-0 md:px-0 scrollbar-hide">
        <div className="min-w-[280px] md:min-w-0 bg-blue-600 p-8 rounded-[40px] text-white shadow-2xl shadow-blue-200 relative overflow-hidden group">
          <div className="relative z-10">
            <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center mb-4 group-hover:rotate-12 transition-transform">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <h4 className="text-lg font-bold mb-2 tracking-tight text-white">AI Forecast</h4>
            <p className="text-blue-100 text-[10px] leading-relaxed font-medium">
              Predictive models suggest a 15% increase in approval resonance for Q2 2026 across the Schengen zone.
            </p>
          </div>
          <div className="absolute bottom-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-3xl -mr-12 -mb-12" />
        </div>

        <div className="min-w-[280px] md:min-w-0 bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900 tracking-tight">Resonance Share</h3>
            <BarChartIcon className="w-5 h-5 text-gray-300" />
          </div>
          <div className="h-[150px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={visaTrends}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={60}
                  paddingAngle={8}
                  dataKey="volume"
                >
                  {visaTrends.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 40px -10px rgb(0 0 0 / 0.1)', fontSize: '10px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-4">
            {visaTrends.map((entry, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>
 
        <div className="min-w-[280px] md:min-w-0 bg-gray-900 p-8 rounded-[40px] text-white relative overflow-hidden group shadow-2xl shadow-gray-200">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-5 h-5 text-blue-400" />
              </div>
              <h4 className="text-lg font-bold tracking-tight text-white">Intelligence Integrity</h4>
            </div>
            <p className="text-gray-400 text-[10px] leading-relaxed mb-6 font-medium">
              Insights synthesized from anonymized global mobility streams and official reports.
            </p>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Confidence</span>
                <span className="text-xs font-bold text-blue-400">99.9%</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Neural Sync</span>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                  <span className="text-xs font-bold text-blue-400">Active</span>
                </div>
              </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600/10 rounded-full blur-3xl -mr-24 -mt-24" />
        </div>
      </div>
    </div>
  );
}
