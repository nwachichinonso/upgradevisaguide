import { useState } from 'react';
import { motion } from 'motion/react';
import { Bell, Search, Globe, ExternalLink, Loader2, AlertTriangle, Info, ChevronRight } from 'lucide-react';
import { getVisaAlerts } from '../lib/ai';
import { allCountries } from '../data/countries';
import { toast } from 'sonner';

interface VisaAlertData {
  summary: string;
  updates: string[];
  alerts: string[];
  officialLinks: { title: string; url: string }[];
}

export default function VisaAlerts() {
  const [selectedCountry, setSelectedCountry] = useState('');
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [alertData, setAlertData] = useState<VisaAlertData | null>(null);
  const [showCountrySelector, setShowCountrySelector] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleFetchAlerts = async () => {
    if (!selectedCountry) {
      toast.error('Please select a country first');
      return;
    }
    setIsLoading(true);
    try {
      const data = await getVisaAlerts(selectedCountry, query || 'latest visa updates and policy changes');
      setAlertData(data);
      toast.success(`Latest alerts for ${selectedCountry} retrieved`);
    } catch (error) {
      console.error('Error fetching visa alerts:', error);
      toast.error('Failed to fetch latest visa information');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredCountries = allCountries.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto p-6 lg:p-10 space-y-10">
      <header className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 rounded-full text-amber-600 text-[10px] font-bold uppercase tracking-widest border border-amber-100 shadow-sm">
          <Bell className="w-3 h-3" /> Real-Time Intelligence
        </div>
        <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight">
          Visa <span className="text-amber-600">Alerts</span>
        </h1>
        <p className="text-xl text-gray-500 font-medium max-w-2xl">
          Get the latest visa information and policy updates directly from official sources like IRCC.
        </p>
      </header>

      <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-xl space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-2">Select Country</label>
            <button
              onClick={() => setShowCountrySelector(true)}
              className="w-full flex items-center justify-between px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-medium hover:bg-gray-100 transition-all"
            >
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-amber-600" />
                {selectedCountry || 'Choose a destination...'}
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-2">Specific Query (Optional)</label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="e.g., student visa for Canada"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-12 pr-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-amber-500/20 outline-none transition-all"
              />
            </div>
          </div>
        </div>

        <button
          onClick={handleFetchAlerts}
          disabled={isLoading || !selectedCountry}
          className="w-full py-5 bg-gray-900 text-white rounded-2xl font-bold text-sm uppercase tracking-widest hover:bg-amber-600 transition-all shadow-xl shadow-gray-200 flex items-center justify-center gap-3 disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Fetching Intelligence...
            </>
          ) : (
            <>
              <Bell className="w-5 h-5" />
              Fetch Latest Alerts
            </>
          )}
        </button>
      </div>

      {alertData && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Summary Card */}
          <div className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm">
            <h3 className="text-2xl font-bold text-gray-900 mb-6 tracking-tight flex items-center gap-3">
              <Info className="w-6 h-6 text-blue-500" /> Intelligence Summary
            </h3>
            <p className="text-gray-600 leading-relaxed font-medium">
              {alertData.summary}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Updates */}
            <div className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm">
              <h3 className="text-xl font-bold text-gray-900 mb-6 tracking-tight flex items-center gap-3">
                <Globe className="w-5 h-5 text-emerald-500" /> Recent Updates
              </h3>
              <ul className="space-y-4">
                {alertData.updates.map((update, i) => (
                  <li key={i} className="flex gap-3 text-sm text-gray-600 font-medium">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                    {update}
                  </li>
                ))}
              </ul>
            </div>

            {/* Alerts */}
            <div className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm">
              <h3 className="text-xl font-bold text-gray-900 mb-6 tracking-tight flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500" /> Critical Alerts
              </h3>
              <ul className="space-y-4">
                {alertData.alerts.length > 0 ? alertData.alerts.map((alert, i) => (
                  <li key={i} className="flex gap-3 text-sm text-gray-600 font-medium">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                    {alert}
                  </li>
                )) : (
                  <li className="text-sm text-gray-400 font-medium italic">No critical alerts detected at this time.</li>
                )}
              </ul>
            </div>
          </div>

          {/* Official Links */}
          <div className="bg-gray-900 p-10 rounded-[48px] text-white shadow-2xl">
            <h3 className="text-xl font-bold mb-6 tracking-tight flex items-center gap-3">
              <ExternalLink className="w-5 h-5 text-blue-400" /> Official Sources
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {alertData.officialLinks.map((link, i) => (
                <a
                  key={i}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-all group"
                >
                  <span className="text-sm font-bold truncate pr-4">{link.title}</span>
                  <ExternalLink className="w-4 h-4 text-gray-500 group-hover:text-white transition-colors" />
                </a>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Country Selector Modal */}
      {showCountrySelector && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[40px] w-full max-w-lg max-h-[80vh] overflow-hidden flex flex-col shadow-2xl"
          >
            <div className="p-8 border-b border-gray-100">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search country..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-medium outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar">
              {filteredCountries.map((country) => (
                <button
                  key={country.code}
                  onClick={() => {
                    setSelectedCountry(country.name);
                    setShowCountrySelector(false);
                    setSearchTerm('');
                  }}
                  className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-gray-50 transition-all group"
                >
                  <img 
                    src={`https://flagcdn.com/w40/${country.code.toLowerCase()}.png`} 
                    alt="" 
                    className="w-8 h-5 object-cover rounded shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                  <span className="font-bold text-gray-900 group-hover:text-amber-600 transition-colors">{country.name}</span>
                </button>
              ))}
            </div>
            <div className="p-6 border-t border-gray-100">
              <button
                onClick={() => setShowCountrySelector(false)}
                className="w-full py-4 text-sm font-bold uppercase tracking-widest text-gray-400 hover:text-gray-900 transition-colors"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
