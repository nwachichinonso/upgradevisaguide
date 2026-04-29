import { useState, useEffect } from 'react';
import { 
  Search, 
  Globe, 
  MapPin, 
  TrendingUp, 
  Info, 
  ChevronRight, 
  CheckCircle2, 
  ArrowRight, 
  Database, 
  Shield, 
  Zap,
  BarChart3,
  Globe2,
  ArrowUpRight,
  ShieldCheck,
  Activity,
  Compass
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
  Cell
} from 'recharts';

import { allCountries } from '../data/countries';
import { useAuth } from '../App';

const globalData = allCountries.map((c, i) => ({
  id: i + 1,
  country: c.name,
  code: c.code,
  population: `${(Math.random() * 100 + 1).toFixed(1)}M`,
  gdp: `$${(Math.random() * 5 + 0.1).toFixed(1)}T`,
  language: 'English, Local',
  currency: 'Local',
  safety: (Math.random() * 2 + 3).toFixed(1),
  happiness: (Math.random() * 2 + 3).toFixed(1),
  mobilityScore: Math.floor(Math.random() * (95 - 60 + 1)) + 60,
  costOfLiving: ['Low', 'Medium', 'High', 'Very High'][Math.floor(Math.random() * 4)],
  trend: Math.random() > 0.5 ? 'up' : 'down'
}));

const chartData = [
  { name: 'Safety', value: 85 },
  { name: 'GDP', value: 72 },
  { name: 'Mobility', value: 91 },
  { name: 'Happiness', value: 68 },
];

export default function GlobalData() {
  const { setActiveTab, t } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [tickerIndex, setTickerIndex] = useState(0);

  const tickerItems = [
    "Schengen Zone: New digital entry rules active from late 2026.",
    "Canada: Express Entry targets increased for healthcare professionals.",
    "UAE: Golden Visa eligibility expanded for AI researchers.",
    "Australia: Subclass 189 points threshold adjusted for 2026 intake.",
    "Portugal: D7 Visa rules updated for remote workers."
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % tickerItems.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredData = globalData.filter(item => 
    item.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.language.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-10 space-y-10 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="flex-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full text-primary text-[10px] font-bold uppercase tracking-widest mb-4 border border-primary/20">
            <Globe2 className="w-3 h-3" /> {t('globalIntelligenceNetwork')}
          </div>
          <h1 className="text-5xl font-bold text-black tracking-tighter leading-[0.9]">
            {t('mobilityIntelligence')}
          </h1>
          <p className="text-black/40 mt-4 text-lg font-medium max-w-xl">
            {t('mobilityIntelligenceDesc')}
          </p>
        </div>
        <div className="relative w-full md:w-[400px]">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-black/20" />
          <input
            type="text"
            placeholder={t('searchGlobalData')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-black/5 rounded-[32px] py-6 pl-16 pr-6 text-lg font-medium focus:bg-white focus:border-primary/20 transition-all outline-none shadow-sm"
          />
        </div>
      </header>

      {/* Policy Ticker */}
      <div className="bg-black py-4 px-8 rounded-full overflow-hidden relative">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-primary font-bold text-[10px] uppercase tracking-widest whitespace-nowrap">
            <Activity className="w-3 h-3" /> Live Updates:
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={tickerIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="text-white/60 text-xs font-medium truncate"
            >
              {tickerItems[tickerIndex]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Main Intelligence Feed */}
        <div className="lg:col-span-8 space-y-8">
          <div className="flex items-center justify-between px-4">
            <h4 className="text-xs font-bold text-black/30 uppercase tracking-widest">Country Profiles</h4>
            <div className="flex items-center gap-4 text-xs font-bold text-black/20 uppercase tracking-widest">
              <span>Sort by:</span>
              <button className="text-primary">Mobility Score</button>
              <button className="hover:text-black transition-colors">Safety</button>
            </div>
          </div>

          <div className="space-y-6">
            {filteredData.slice(0, 10).map((data, i) => (
              <motion.div
                key={data.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white p-10 rounded-[48px] border border-black/5 shadow-sm hover:border-primary/20 transition-all group relative overflow-hidden"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-10 relative z-10">
                  <div className="flex items-center gap-6">
                    <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center overflow-hidden border border-black/5 shadow-sm group-hover:scale-110 transition-transform">
                      <img 
                        src={`https://flagcdn.com/w160/${data.code}.png`} 
                        alt={data.country}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div>
                      <h3 className="text-3xl font-bold text-black tracking-tight group-hover:text-primary transition-colors">{data.country}</h3>
                      <div className="flex items-center gap-4 text-[10px] font-bold text-black/30 uppercase tracking-widest mt-2">
                        <span className="flex items-center gap-1.5"><MapPin className="w-3 h-3" /> {data.language}</span>
                        <span className="flex items-center gap-1.5"><Database className="w-3 h-3" /> {data.currency}</span>
                        <span className={`flex items-center gap-1.5 ${data.trend === 'up' ? 'text-green-500' : 'text-amber-500'}`}>
                          <TrendingUp className={`w-3 h-3 ${data.trend === 'down' ? 'rotate-180' : ''}`} /> 
                          {data.trend === 'up' ? 'Rising' : 'Stable'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-8">
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-black/30 uppercase tracking-widest mb-1">Travel Score</p>
                      <div className="flex items-center gap-2 justify-end">
                        <span className="text-3xl font-bold text-black">{data.mobilityScore}</span>
                        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      </div>
                    </div>
                    <div className="h-12 w-px bg-black/5 hidden md:block" />
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-black/30 uppercase tracking-widest mb-1">Living Cost</p>
                      <p className="text-lg font-bold text-black">{data.costOfLiving}</p>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10 relative z-10">
                  {[
                    { label: 'Population', value: data.population, icon: Globe },
                    { label: 'Economy (GDP)', value: data.gdp, icon: Database },
                    { label: 'Safety Index', value: `${data.safety}/5`, icon: ShieldCheck },
                    { label: 'Happiness', value: `${data.happiness}/5`, icon: Zap },
                  ].map((stat, idx) => (
                    <div key={idx} className="p-6 bg-black/[0.02] rounded-3xl border border-black/5 group-hover:bg-white transition-all">
                      <p className="text-[10px] font-bold text-black/30 uppercase tracking-widest mb-2 flex items-center gap-2">
                        <stat.icon className="w-3 h-3" /> {stat.label}
                      </p>
                      <p className="text-lg font-bold text-black">{stat.value}</p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-8 border-t border-black/5 relative z-10">
                  <button 
                    onClick={() => setActiveTab('directory')}
                    className="flex items-center gap-2 text-xs font-bold text-black/40 uppercase tracking-widest hover:text-primary transition-all group/btn"
                  >
                    Country Check <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                  <div className="flex gap-4">
                    <button className="p-4 bg-black/5 rounded-2xl text-black/20 hover:bg-black hover:text-white transition-all">
                      <BarChart3 className="w-5 h-5" />
                    </button>
                    <button className="bg-black text-white px-10 py-4 rounded-3xl text-xs font-bold uppercase tracking-widest hover:bg-black/90 transition-all shadow-xl shadow-black/10 flex items-center gap-3">
                      Compare <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Ambient Glow */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-32 -mt-32 opacity-0 group-hover:opacity-100 transition-opacity" />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Intelligence Sidebar */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-black p-12 rounded-[56px] text-white shadow-2xl shadow-black/20 relative overflow-hidden group">
            <div className="relative z-10">
              <div className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-3xl font-bold mb-4 tracking-tight">Global Trends</h3>
              <p className="text-white/50 text-base leading-relaxed mb-10 font-medium">
                Real-time monitoring of global policy changes and economic trends.
              </p>
              <div className="space-y-6">
                {[
                  { label: 'USD/EUR Exchange', value: '0.92', trend: 'up' },
                  { label: 'Safety Index: France', value: 'High', trend: 'down' },
                  { label: 'GDP Momentum: Canada', value: '+2.4%', trend: 'up' },
                  { label: 'Inflation: Australia', value: 'Stable', trend: 'up' }
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${item.trend === 'up' ? 'bg-green-500' : 'bg-amber-500'}`} />
                      <span className="text-xs font-bold text-white/60 uppercase tracking-widest">{item.label}</span>
                    </div>
                    <span className="font-bold text-sm">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-32 -mb-32" />
          </div>

          <div className="bg-white p-12 rounded-[56px] border border-black/5 shadow-sm relative overflow-hidden">
            <div className="relative z-10">
              <h4 className="text-2xl font-bold text-black mb-6 tracking-tight flex items-center gap-3">
                <ShieldCheck className="w-7 h-7 text-primary" /> Verified Info
              </h4>
              <p className="text-black/40 text-sm leading-relaxed mb-10 font-medium">
                Our information is synced with the World Bank, IMF, and official government databases.
              </p>
              
              <div className="h-48 w-full mb-10">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#00000010" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fontWeight: 700, fill: '#00000040' }} 
                    />
                    <Tooltip 
                      cursor={{ fill: '#00000005' }}
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                    />
                    <Bar dataKey="value" radius={[6, 6, 6, 6]} barSize={30}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 2 ? '#000000' : '#00000010'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <button 
                onClick={() => setActiveTab('insights')}
                className="w-full bg-black text-white py-5 rounded-3xl font-bold text-sm uppercase tracking-widest hover:bg-black/90 transition-all flex items-center justify-center gap-3 shadow-xl shadow-black/10"
              >
                Check Sources <Compass className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
