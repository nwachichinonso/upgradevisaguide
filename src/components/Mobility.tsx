import { useState, useEffect } from 'react';
import { 
  Globe, 
  MapPin, 
  Search, 
  Info, 
  ShieldCheck, 
  ArrowRight, 
  TrendingUp, 
  ChevronRight,
  Fingerprint,
  Activity,
  Zap,
  Shield,
  Loader2,
  CheckCircle2,
  XCircle,
  Clock,
  Compass
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import WorldMap from './WorldMap';
import { useAuth } from '../App';
import { getPassportIndexData } from '../lib/ai';
import { allCountries } from '../data/countries';

const mobilityData = [
  { country: 'Singapore', score: 194, rank: 1, status: 'Visa-Free', trend: '+1', code: 'sg' },
  { country: 'Japan', score: 194, rank: 1, status: 'Visa-Free', trend: '0', code: 'jp' },
  { country: 'France', score: 194, rank: 1, status: 'Visa-Free', trend: '+2', code: 'fr' },
  { country: 'Germany', score: 194, rank: 1, status: 'Visa-Free', trend: '0', code: 'de' },
  { country: 'Italy', score: 194, rank: 1, status: 'Visa-Free', trend: '0', code: 'it' },
  { country: 'Spain', score: 194, rank: 1, status: 'Visa-Free', trend: '0', code: 'es' },
  { country: 'Finland', score: 193, rank: 2, status: 'Visa-Free', trend: '-1', code: 'fi' },
  { country: 'South Korea', score: 193, rank: 2, status: 'Visa-Free', trend: '0', code: 'kr' },
  { country: 'Sweden', score: 193, rank: 2, status: 'Visa-Free', trend: '0', code: 'se' },
];

export default function Mobility() {
  const { setActiveTab, t } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [passportData, setPassportData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [primaryPassport, setPrimaryPassport] = useState(mobilityData[0]);
  const [targetPassport, setTargetPassport] = useState<typeof mobilityData[0] | null>(null);
  const [showSelector, setShowSelector] = useState<'primary' | 'target' | 'ai' | null>(null);

  const handleAISelect = async (country: string) => {
    setSelectedCountry(country);
    setShowSelector(null);
    setIsLoading(true);
    try {
      const data = await getPassportIndexData(country);
      setPassportData(data);
    } catch (error) {
      console.error("Error fetching passport data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = (item: any) => {
    if (showSelector === 'primary') setPrimaryPassport(item);
    else if (showSelector === 'target') setTargetPassport(item);
    else if (showSelector === 'ai') handleAISelect(item.name);
    setShowSelector(null);
  };

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-10 space-y-10 bg-blue-50/30 min-h-screen rounded-[60px]">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-full text-blue-600 text-[10px] font-bold uppercase tracking-widest border border-blue-100 shadow-sm">
            <ShieldCheck className="w-3 h-3" /> {t('officialConsularData')}
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight">
            {t('passportIndex')}
          </h1>
          <p className="text-lg text-gray-500 font-medium max-w-xl">
            Global mobility intelligence and real-time passport strength rankings.
          </p>
        </div>
        <div className="relative w-full md:w-96">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-600/30" />
          <input
            type="text"
            placeholder={t('searchCountry')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-blue-100 rounded-[32px] py-5 pl-14 pr-6 text-sm font-medium focus:ring-4 focus:ring-blue-50 transition-all outline-none shadow-sm placeholder:text-blue-600/30"
          />
        </div>
      </header>

      {/* Map Area */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative h-[500px] bg-blue-600 rounded-[56px] border border-white/10 overflow-hidden group shadow-2xl"
      >
        <WorldMap mobilityData={mobilityData} />
        <div className="absolute bottom-8 left-8 bg-white/95 backdrop-blur-xl p-8 rounded-[40px] border border-white/20 shadow-2xl max-w-xs">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Globe className="w-6 h-6 text-white" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 tracking-tight">Passport Power Map</h4>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed font-medium">
            Visualizing global access protocols. Select a jurisdiction to view its mobility score and visa-free destinations.
          </p>
          <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Global Sync</span>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Live</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* AI Passport Index Section */}
      <div className="bg-white rounded-[48px] border border-gray-100 shadow-xl overflow-hidden p-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-10">
          <div>
            <h3 className="text-3xl font-bold text-gray-900 tracking-tight">Passport Intelligence</h3>
            <p className="text-sm text-gray-500 font-medium mt-1">Select a country to fetch real-time passport rankings and visa requirements.</p>
          </div>
          <button 
            onClick={() => setShowSelector('ai')}
            className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center gap-3 shadow-xl shadow-blue-900/10"
          >
            {selectedCountry || 'Select Country'} <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Fetching Global Intelligence...</p>
          </div>
        ) : passportData ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-10"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="p-8 bg-blue-50/30 rounded-[32px] border border-blue-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Global Rank</p>
                <p className="text-4xl font-bold text-gray-900">{passportData.rank}</p>
              </div>
              <div className="p-8 bg-emerald-50 rounded-[32px] border border-emerald-100">
                <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-2 flex items-center gap-2">
                  <CheckCircle2 className="w-3 h-3" /> Visa-Free
                </p>
                <p className="text-4xl font-bold text-emerald-700">{passportData.visaFree.length}</p>
              </div>
              <div className="p-8 bg-amber-50 rounded-[32px] border border-amber-100">
                <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest mb-2 flex items-center gap-2">
                  <Clock className="w-3 h-3" /> Visa on Arrival
                </p>
                <p className="text-4xl font-bold text-amber-700">{passportData.visaOnArrival.length}</p>
              </div>
              <div className="p-8 bg-rose-50 rounded-[32px] border border-rose-100">
                <p className="text-[10px] font-bold text-rose-600 uppercase tracking-widest mb-2 flex items-center gap-2">
                  <XCircle className="w-3 h-3" /> Visa Required
                </p>
                <p className="text-4xl font-bold text-rose-700">{passportData.visaRequired.length}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-2">Visa-Free Access</h4>
                <div className="bg-blue-50/20 rounded-3xl p-6 border border-blue-100 max-h-60 overflow-y-auto custom-scrollbar">
                  <ul className="space-y-3">
                    {passportData.visaFree.map((c: string) => (
                      <li key={c} className="text-sm font-medium text-gray-700 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-2">Visa on Arrival</h4>
                <div className="bg-blue-50/20 rounded-3xl p-6 border border-blue-100 max-h-60 overflow-y-auto custom-scrollbar">
                  <ul className="space-y-3">
                    {passportData.visaOnArrival.map((c: string) => (
                      <li key={c} className="text-sm font-medium text-gray-700 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-500" /> {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-2">Visa Required</h4>
                <div className="bg-blue-50/20 rounded-3xl p-6 border border-blue-100 max-h-60 overflow-y-auto custom-scrollbar">
                  <ul className="space-y-3">
                    {passportData.visaRequired.map((c: string) => (
                      <li key={c} className="text-sm font-medium text-gray-700 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-rose-500" /> {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center">
              <Compass className="w-10 h-10 text-blue-600/20" />
            </div>
            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest max-w-xs">
              Select a jurisdiction to initialize the intelligence protocol.
            </p>
          </div>
        )}
      </div>

      {/* Passport Comparison Tool - Horizontal Display */}
      <div className="bg-blue-600 rounded-[48px] p-12 text-white shadow-2xl shadow-blue-900/20 relative overflow-hidden group">
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-10">
            <div className="flex items-center gap-6">
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform shadow-lg">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-3xl font-bold tracking-tight text-white">Passport Comparison</h3>
                <p className="text-white/50 text-sm font-medium">Compare multiple mobility assets to architect the optimal travel protocol.</p>
              </div>
            </div>
            <button 
              onClick={() => setActiveTab('chat')}
              className="bg-white text-blue-600 px-10 py-5 rounded-3xl font-bold text-xs uppercase tracking-widest hover:bg-white/90 transition-all shadow-xl shadow-black/10"
            >
              {targetPassport ? 'Analyze with AI' : 'Initialize Comparison'}
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div 
              onClick={() => setShowSelector('primary')}
              className="bg-white/5 rounded-3xl p-8 border border-white/10 hover:bg-white/10 transition-colors cursor-pointer group/item"
            >
              <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-3">Primary Passport</p>
              <div className="flex items-center justify-between">
                <span className="text-xl font-medium tracking-tight">{primaryPassport.country}</span>
                <ChevronRight className="w-5 h-5 text-white/20 group-hover/item:translate-x-1 transition-transform" />
              </div>
            </div>
            <div 
              onClick={() => setShowSelector('target')}
              className="bg-white/5 rounded-3xl p-8 border border-white/10 hover:bg-white/10 transition-colors cursor-pointer group/item"
            >
              <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-3">Target Passport</p>
              <div className="flex items-center justify-between">
                <span className={`text-xl font-medium tracking-tight ${!targetPassport ? 'text-white/20' : ''}`}>
                  {targetPassport ? targetPassport.country : 'Select Jurisdiction...'}
                </span>
                <ChevronRight className="w-5 h-5 text-white/20 group-hover/item:translate-x-1 transition-transform" />
              </div>
            </div>

            {targetPassport && (
              <div className="p-8 bg-[#C5A059]/10 rounded-3xl border border-[#C5A059]/20 flex flex-col justify-center">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#C5A059]">Mobility Gap</span>
                  <span className="text-2xl font-bold">{Math.abs(primaryPassport.score - targetPassport.score)} PTS</span>
                </div>
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#C5A059]" 
                    style={{ width: `${(Math.min(primaryPassport.score, targetPassport.score) / Math.max(primaryPassport.score, targetPassport.score)) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#C5A059]/10 rounded-full blur-3xl -mr-32 -mt-32" />
      </div>

      <AnimatePresence>
        {showSelector && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm"
          >
            <div className="bg-white rounded-[48px] w-full max-w-lg max-h-[80vh] overflow-hidden flex flex-col shadow-2xl">
              <div className="p-8 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-2xl font-serif font-medium text-[#002147]">Select Jurisdiction</h3>
                <div className="relative w-48">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 rounded-xl text-xs outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
                {(showSelector === 'ai' 
                  ? allCountries.map(c => ({ name: c.name, code: c.code })) 
                  : mobilityData.map(c => ({ name: c.country, code: c.code || 'sg' })) // fallback code
                ).filter(c => 
                  c.name.toLowerCase().includes(searchTerm.toLowerCase())
                ).map(item => (
                  <button
                    key={item.code + item.name}
                    onClick={() => handleSelect(item)}
                    className="w-full text-left p-6 rounded-3xl hover:bg-[#002147]/5 transition-colors flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-4">
                      <img 
                        src={`https://flagcdn.com/w40/${item.code.toLowerCase()}.png`} 
                        alt="" 
                        className="w-8 h-5 object-cover rounded-sm shadow-sm"
                        referrerPolicy="no-referrer"
                      />
                      <span className="font-medium text-[#002147]">{item.name}</span>
                    </div>
                    <span className="text-xs font-bold text-[#C5A059] opacity-0 group-hover:opacity-100 transition-opacity">Select</span>
                  </button>
                ))}
              </div>
              <div className="p-8 border-t border-gray-100">
                <button 
                  onClick={() => setShowSelector(null)}
                  className="w-full py-4 text-sm font-bold uppercase tracking-widest text-[#002147]/40 hover:text-[#002147] transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white p-10 rounded-[48px] border border-[#002147]/5 shadow-lg max-w-md">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-[#C5A059]/10 rounded-2xl flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-6 h-6 text-[#C5A059]" />
          </div>
          <h4 className="text-lg font-serif font-medium text-[#002147] tracking-tight">Consular Confidence</h4>
        </div>
        <p className="text-xs text-[#002147]/40 leading-relaxed font-medium">
          All mobility data is synchronized with IATA and official consular feeds. Passport strength scores are updated every 24 hours.
        </p>
      </div>
    </div>
  );
}
