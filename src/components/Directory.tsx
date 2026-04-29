import { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Globe, 
  ChevronRight, 
  ExternalLink, 
  Filter, 
  MapPin,
  ShieldCheck,
  Zap,
  ArrowUpRight,
  Info,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Fingerprint
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../App';
import { supabase } from '../lib/supabase';
import { VisaLink } from '../types';
import { initialVisaLinks } from '../data/visaLinksData';

export default function Directory() {
  const { t } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [visaLinks, setVisaLinks] = useState<VisaLink[]>([]);
  const [loading, setLoading] = useState(true);

  const regions = useMemo(() => {
    const uniqueRegions = Array.from(new Set(visaLinks.map(link => link.region)));
    return ['All', ...uniqueRegions.sort()];
  }, [visaLinks]);

  useEffect(() => {
    const fetchVisaLinks = async () => {
      const { data, error } = await supabase
        .from('visa_links')
        .select('*')
        .order('country_name', { ascending: true });

      if (error) {
        console.error('Error fetching visa links:', error);
        // Fallback to initial data on error
        setVisaLinks(initialVisaLinks as VisaLink[]);
        setLoading(false);
        return;
      }

      if (data && data.length > 0) {
        setVisaLinks(data as VisaLink[]);
      } else {
        setVisaLinks(initialVisaLinks as VisaLink[]);
      }
      setLoading(false);
    };

    fetchVisaLinks();

    const channel = supabase
      .channel('visa-links-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'visa_links' }, fetchVisaLinks)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredData = visaLinks.filter(item => {
    const matchesSearch = item.country_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.visa_type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRegion = selectedRegion === 'All' || item.region === selectedRegion;
    return matchesSearch && matchesRegion;
  });

  if (loading) {
    return (
      <div className="h-[600px] flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-10 space-y-10 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full text-primary text-[10px] font-bold uppercase tracking-widest mb-2 border border-primary/20">
            <ShieldCheck className="w-3 h-3" /> {t('officialSource')}
          </div>
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">{t('globalDirectory')}</h1>
          <p className="text-lg text-gray-500 font-medium max-w-xl">{t('globalDirectoryDesc')}</p>
        </div>
        <div className="relative w-full md:w-96">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-black/20" />
          <input
            type="text"
            placeholder={t('searchDirectory')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-black/5 rounded-2xl py-4 pl-14 pr-6 text-sm font-medium focus:ring-2 focus:ring-primary/20 transition-all outline-none shadow-sm"
          />
        </div>
      </header>

      {/* Region Filter */}
      <div className="flex items-center gap-4 overflow-x-auto pb-4 no-scrollbar">
        {regions.map((region) => (
          <button
            key={region}
            onClick={() => setSelectedRegion(region)}
            className={`px-8 py-4 rounded-full text-sm font-bold uppercase tracking-widest transition-all whitespace-nowrap border ${
              selectedRegion === region 
                ? 'bg-black text-white border-black shadow-xl shadow-black/10' 
                : 'bg-white text-black/40 border-black/5 hover:border-black/20'
            }`}
          >
            {region}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between px-4">
          <span className="text-xs font-bold text-black/30 uppercase tracking-widest">{t('visaProtocols')}</span>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-black/20">{filteredData.length} Results</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredData.length > 0 ? (
            filteredData.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.02 }}
                className="bg-white p-8 rounded-[40px] border border-black/5 text-black hover:border-primary/30 hover:shadow-2xl hover:shadow-black/5 transition-all relative overflow-hidden group flex flex-col h-full"
              >
                  <div className="flex flex-col items-start gap-6 relative z-10 h-full w-full">
                    <div className="flex items-center justify-between w-full">
                      <div className="w-16 h-16 rounded-2xl flex items-center justify-center overflow-hidden border border-black/5 shrink-0">
                        <img 
                          src={`https://flagcdn.com/w80/${item.country_code.toLowerCase()}.png`} 
                          alt={item.country_name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="px-3 py-1 rounded-full text-[8px] font-bold uppercase tracking-widest bg-black/5 text-black/40">
                        {item.region}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-2xl tracking-tight truncate mb-1">{item.country_name}</p>
                      <p className="text-sm font-medium truncate text-black/40">
                        {item.visa_type}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 w-full mt-4">
                      <a 
                        href={item.application_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 py-3 bg-black text-white rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-primary transition-colors shadow-lg shadow-black/10"
                      >
                        Portal <ExternalLink className="w-3 h-3" />
                      </a>
                      <a 
                        href={item.official_website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 py-3 bg-gray-50 text-black border border-black/5 rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-gray-100 transition-colors"
                      >
                        Official <Globe className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full p-20 text-center bg-white rounded-[48px] border border-dashed border-black/10">
              <Globe className="w-12 h-12 text-black/5 mx-auto mb-4" />
              <p className="text-black/40 font-bold text-xl tracking-tight">No jurisdictions match your search</p>
              <button 
                onClick={() => { setSearchTerm(''); setSelectedRegion('All'); }}
                className="mt-4 text-primary font-bold uppercase tracking-widest text-xs hover:underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
