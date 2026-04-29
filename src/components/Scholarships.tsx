import { useState } from 'react';
import { Search, GraduationCap, MapPin, Calendar, DollarSign, ExternalLink, ChevronRight, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

const scholarships = [
  { id: 1, title: 'Chevening Scholarships 2026/2027', country: 'United Kingdom', amount: 'Full Funding', deadline: '2025-11-04', level: 'Master\'s', description: 'The UK government\'s international awards program for global leaders to study in the UK.', url: 'https://www.chevening.org/scholarships/' },
  { id: 2, title: 'Commonwealth Scholarships', country: 'United Kingdom', amount: 'Full Funding', deadline: '2025-10-18', level: 'Master\'s & PhD', description: 'Scholarships for students from developing Commonwealth countries to study in the UK.', url: 'https://cscuk.fcdo.gov.uk/scholarships/' },
  { id: 3, title: 'Rhodes Scholarship', country: 'United Kingdom', amount: 'Full Funding', deadline: '2025-10-01', level: 'Postgraduate', description: 'One of the oldest and most prestigious international scholarship programs, supporting students to study at the University of Oxford.', url: 'https://www.rhodeshouse.ox.ac.uk/scholarships/the-rhodes-scholarship/' },
  { id: 4, title: 'Clarendon Fund Scholarships', country: 'United Kingdom', amount: 'Full Funding', deadline: '2026-01-20', level: 'Graduate', description: 'A major graduate scholarship scheme at the University of Oxford, offering around 150 new scholarships every year.', url: 'https://www.ox.ac.uk/clarendon' },
  { id: 5, title: 'Fulbright Foreign Student Program', country: 'United States', amount: 'Full Funding', deadline: '2025-10-15', level: 'Graduate', description: 'Enables graduate students and young professionals to study and conduct research in the US.', url: 'https://foreign.fulbrightonline.org/' },
  { id: 6, title: 'DAAD Scholarships', country: 'Germany', amount: 'Stipend + Fees', deadline: '2025-12-01', level: 'Various', description: 'Supports international students and researchers to pursue degrees in Germany.', url: 'https://www.daad.de/en/study-and-research-in-germany/scholarships-and-funding/' },
  { id: 7, title: 'Vanier Canada Graduate Scholarships', country: 'Canada', amount: '$50,000/year', deadline: '2025-11-01', level: 'PhD', description: 'Attracts and retains world-class doctoral students to Canadian universities.', url: 'https://vanier.gc.ca/en/home-accueil.html' },
  { id: 8, title: 'Australia Awards 2026', country: 'Australia', amount: 'Full Funding', deadline: '2025-04-30', level: 'Various', description: 'Prestigious international scholarships funded by the Australian Government for study in Australia.', url: 'https://www.dfat.gov.au/people-to-people/australia-awards/australia-awards-scholarships' },
  { id: 9, title: 'Gates Cambridge Scholarship', country: 'United Kingdom', amount: 'Full Funding', deadline: '2025-12-03', level: 'Postgraduate', description: 'Scholarships for outstanding applicants from countries outside the UK to study at Cambridge.', url: 'https://www.gatescambridge.org/' },
  { id: 10, title: 'Erasmus Mundus Joint Masters', country: 'European Union', amount: 'Full Funding', deadline: '2026-01-15', level: 'Master\'s', description: 'High-level integrated study programs delivered by an international partnership of HEIs.', url: 'https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students/erasmus-mundus-joint-masters' },
  { id: 11, title: 'MEXT Scholarship', country: 'Japan', amount: 'Full Funding', deadline: '2025-05-20', level: 'Various', description: 'Scholarships offered by the Japanese Ministry of Education, Culture, Sports, Science and Technology.', url: 'https://www.mext.go.jp/en/policy/education/highered/title02/special02/sso02/1374094.htm' },
  { id: 12, title: 'Swiss Government Excellence Scholarships', country: 'Switzerland', amount: 'Stipend + Fees', deadline: '2025-11-30', level: 'PhD & Research', description: 'Scholarships for foreign researchers and artists to study at Swiss public universities.', url: 'https://www.sbfi.admin.ch/sbfi/en/home/education/scholarships-and-grants/swiss-government-excellence-scholarships.html' },
];

import { useAuth } from '../App';

export default function Scholarships() {
  const { setActiveTab, t } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('All');

  const countries = ['All', ...new Set(scholarships.map(s => s.country))];

  const filteredData = scholarships.filter(item => {
    const matchesSearch = item.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCountry = selectedCountry === 'All' || item.country === selectedCountry;
    return matchesSearch && matchesCountry;
  });

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-10 space-y-10">
      <header className="flex flex-col items-start gap-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-full text-blue-600 text-[10px] font-bold uppercase tracking-widest border border-blue-100">
            <GraduationCap className="w-3 h-3" /> {t('globalEducationFunding')}
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight">
            {t('scholarships')} <span className="text-blue-600">2026/2027</span>
          </h1>
          <p className="text-lg text-gray-500 font-medium max-w-xl">
            {t('scholarshipsDesc')}
          </p>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4 w-full">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder={t('searchScholarships')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-gray-100 rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-blue-600/20 transition-all outline-none shadow-sm"
            />
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 custom-scrollbar">
            {countries.map(country => (
              <button
                key={country}
                onClick={() => setSelectedCountry(country)}
                className={`px-6 py-3 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  selectedCountry === country 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                    : 'bg-white text-gray-500 border border-gray-100 hover:border-blue-200'
                }`}
              >
                {country}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="space-y-10">
        {/* Main List */}
        <div className="space-y-8">
          {filteredData.length > 0 ? (
            filteredData.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm hover:shadow-md transition-all group hover:border-blue-600"
              >
                <div className="flex flex-col items-start gap-6 mb-8">
                  <div className="flex flex-col items-start gap-5">
                    <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                      <GraduationCap className="w-8 h-8 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors tracking-tight">{item.title}</h3>
                      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-gray-400 mt-2">
                        <span className="flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded-lg"><MapPin className="w-3.5 h-3.5" /> {item.country}</span>
                        <span className="flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded-lg"><Calendar className="w-3.5 h-3.5" /> Deadline: {item.deadline}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">Funding</p>
                    <p className="text-xl font-bold text-gray-900">{item.amount}</p>
                  </div>
                </div>
                
                <p className="text-gray-500 mb-10 leading-relaxed font-medium">
                  {item.description}
                </p>

                <div className="flex flex-col items-start gap-6 pt-8 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100">{item.level}</span>
                  </div>
                  <a 
                    href={item.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-widest group-hover:gap-3 transition-all bg-blue-50 py-4 rounded-2xl border border-blue-100 hover:bg-blue-600 hover:text-white"
                  >
                    Apply Now <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="bg-white p-12 rounded-[40px] border border-dashed border-gray-200 text-center space-y-4">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto">
                <Search className="w-8 h-8 text-gray-300" />
              </div>
              <p className="text-gray-500 font-medium">No scholarships found for your criteria.</p>
              <button 
                onClick={() => {setSearchTerm(''); setSelectedCountry('All');}}
                className="text-blue-600 font-bold text-xs uppercase tracking-widest"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>

        {/* Bottom Sections - Horizontal */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-gray-900 p-10 rounded-[40px] text-white shadow-2xl shadow-gray-200 relative overflow-hidden group">
            <div className="relative z-10">
              <h3 className="text-2xl font-bold mb-4 flex items-center gap-3 tracking-tight text-white">
                <Sparkles className="w-6 h-6 text-blue-400" /> AI Matchmaker
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed mb-10 font-medium">
                Let our AI analyze your profile and find the best scholarships you qualify for.
              </p>
              <button 
                onClick={() => setActiveTab('chat')}
                className="w-full bg-blue-600 text-white py-5 rounded-2xl font-bold text-sm hover:bg-blue-700 transition-all shadow-xl shadow-blue-900/20"
              >
                Start Matching
              </button>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full blur-3xl -mr-16 -mt-16" />
          </div>

          <div className="bg-white p-10 rounded-[40px] border border-gray-100 shadow-sm">
            <h4 className="font-bold text-xl text-gray-900 mb-6 tracking-tight">Quick Tips</h4>
            <div className="space-y-6">
              {[
                'Start your search 12 months early.',
                'Tailor your personal statement.',
                'Get strong recommendation letters.',
                'Check English proficiency requirements.'
              ].map((tip, i) => (
                <div key={i} className="flex gap-4 text-sm text-gray-500 leading-relaxed font-medium">
                  <div className="w-2 h-2 rounded-full bg-blue-600 mt-2 flex-shrink-0 shadow-sm shadow-blue-200" />
                  {tip}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
