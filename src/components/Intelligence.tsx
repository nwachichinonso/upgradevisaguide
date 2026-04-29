import { useState } from 'react';
import { Search, Globe, Info, BookOpen, ExternalLink, ChevronRight, TrendingUp, ShieldCheck, Headphones, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

const intelligenceData = [
  { country: 'United Kingdom', code: 'gb', category: 'General', title: 'Standard Visitor Visa Rules', description: 'Updated rules for 2024, including the new ETA requirement for certain nationalities.', lastUpdated: '2024-03-20', img: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&q=80&w=400' },
  { country: 'United States', code: 'us', category: 'Student', title: 'F-1 Visa Interview Prep', description: 'Common questions and required documents for student visa interviews.', lastUpdated: '2024-03-15', img: 'https://images.unsplash.com/photo-1485738422979-f5c462d49f74?auto=format&fit=crop&q=80&w=400' },
  { country: 'Canada', code: 'ca', category: 'PR', title: 'Express Entry Draw Trends', description: 'Analysis of recent CRS score cut-offs and invitation trends.', lastUpdated: '2024-03-18', img: 'https://images.unsplash.com/photo-1503614472-8c93d56e92ce?auto=format&fit=crop&q=80&w=400' },
  { country: 'Australia', code: 'au', category: 'Work', title: 'Skilled Independent Visa (189)', description: 'Updated occupation list and points test criteria for 2024.', lastUpdated: '2024-03-10', img: 'https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?auto=format&fit=crop&q=80&w=400' },
  { country: 'Germany', code: 'de', category: 'Work', title: 'Opportunity Card (Chancenkarte)', description: 'New points-based system for job seekers in Germany.', lastUpdated: '2024-03-22', img: 'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&q=80&w=400' },
];

import { useAuth } from '../App';

export default function Intelligence() {
  const { setActiveTab, t, initiateExpertPayment } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = intelligenceData.filter(item => 
    item.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-10 space-y-10">
      <header className="flex flex-col items-start gap-8">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">{t('researchIntelligence')}</h1>
          <p className="text-lg text-gray-500 font-medium max-w-xl">{t('researchIntelligenceDesc')}</p>
        </div>
        <div className="relative w-full md:w-96 group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
          <input
            type="text"
            placeholder={t('searchIntelligence')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-gray-100 rounded-[24px] py-4 pl-14 pr-6 text-sm focus:ring-4 focus:ring-blue-50 focus:border-blue-600 transition-all outline-none shadow-sm font-medium"
          />
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Main List */}
        <div className="lg:col-span-8 space-y-6">
          {filteredData.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white p-8 rounded-[48px] border border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-600/20 transition-all group cursor-pointer relative overflow-hidden"
            >
              <div className="flex flex-col items-start gap-6 mb-8 relative z-10">
                <div className="flex flex-col items-start gap-6">
                  <div className="w-20 h-20 rounded-[32px] overflow-hidden border border-gray-100 flex-shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                    <img 
                      src={item.img} 
                      alt={item.country} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100 shadow-sm">{item.category}</span>
                    <h3 className="text-2xl font-bold text-gray-900 mt-3 tracking-tight group-hover:text-blue-600 transition-colors">{item.title}</h3>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1 rounded-full border border-gray-100 shadow-sm">{t('lastUpdated')}: {item.lastUpdated}</span>
              </div>
              <p className="text-base text-gray-500 mb-8 leading-relaxed font-medium relative z-10">
                {item.description}
              </p>
              <div className="flex flex-col items-start gap-6 pt-8 border-t border-gray-100 relative z-10">
                <div className="flex items-center gap-3 text-sm font-bold text-gray-400 uppercase tracking-widest">
                  <Globe className="w-4 h-4 text-blue-600" /> {item.country}
                </div>
                <button 
                  onClick={() => setActiveTab('directory')}
                  className="w-full flex items-center justify-center gap-3 text-xs font-bold text-blue-600 uppercase tracking-widest group-hover:gap-4 transition-all bg-blue-50 px-6 py-3 rounded-2xl border border-blue-100 hover:bg-blue-600 hover:text-white"
                >
                  {t('readFullProtocol')} <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full blur-3xl -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.div>
          ))}
        </div>

        {/* Sidebar Insights */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-blue-600 p-10 rounded-[48px] text-white shadow-xl shadow-blue-100 relative overflow-hidden group">
            <div className="relative z-10 space-y-6">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                <Headphones className="w-6 h-6 text-white" />
              </div>
              <h4 className="text-2xl font-bold tracking-tight">{t('contactImmigrationOfficer')}</h4>
              <p className="text-blue-100 text-sm leading-relaxed font-medium">
                Professional guidance and application processing assistance for a flat fee of $80.
              </p>
              <button 
                onClick={() => initiateExpertPayment()}
                className="w-full bg-white text-blue-600 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-blue-50 transition-all flex items-center justify-center gap-2 group/btn"
              >
                {t('payNow')} <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </button>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
          </div>

          <div className="bg-gray-900 p-10 rounded-[48px] text-white shadow-2xl shadow-gray-200 relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-2xl font-bold mb-8 flex items-center gap-4 tracking-tight text-white">
                <div className="w-10 h-10 bg-white/10 rounded-2xl flex items-center justify-center shadow-lg">
                  <TrendingUp className="w-6 h-6 text-blue-400" />
                </div>
                {t('trendingProtocols')}
              </h3>
              <div className="space-y-4">
                {[
                  'UK Graduate Visa Updates',
                  'US EB-5 Investment Minimums',
                  'Canada Post-Grad Work Permit',
                  'EU Schengen Digitalization'
                ].map((trend, i) => (
                  <div key={i} className="flex items-center justify-between p-5 bg-white/5 rounded-[24px] border border-white/10 hover:bg-white/10 transition-all cursor-pointer group">
                    <span className="text-sm font-bold text-gray-300 group-hover:text-white transition-colors">{trend}</span>
                    <ArrowUpRight className="w-5 h-5 text-blue-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl -mr-32 -mt-32" />
          </div>

          <div className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm relative overflow-hidden group">
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center shadow-sm">
                  <ShieldCheck className="w-6 h-6 text-emerald-600" />
                </div>
                <h4 className="font-bold text-lg text-gray-900 tracking-tight">Official Info Only</h4>
              </div>
              <p className="text-sm text-gray-500 leading-relaxed font-medium">
                Our information comes directly from government websites and official news to ensure 100% accuracy.
              </p>
            </div>
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl -mr-16 -mb-16" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ArrowUpRight({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M7 7h10v10" />
      <path d="M7 17 17 7" />
    </svg>
  );
}
