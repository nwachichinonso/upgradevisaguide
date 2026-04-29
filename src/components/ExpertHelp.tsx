import { useState } from 'react';
import { Search, User, Star, MessageSquare, Video, Calendar, Globe, Shield, CheckCircle2, ArrowRight, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

import { useAuth } from '../App';

const experts = [
  { id: 1, name: 'Dr. Elena Vance', role: 'Immigration Lawyer', country: 'United States', rating: 4.9, reviews: 124, price: '$150/hr', image: 'https://picsum.photos/seed/elena/200/200', specialties: ['EB-1', 'O-1', 'H-1B'] },
  { id: 2, name: 'Marcus Thorne', role: 'Visa Consultant', country: 'United Kingdom', rating: 4.8, reviews: 89, price: '$100/hr', image: 'https://picsum.photos/seed/marcus/200/200', specialties: ['Skilled Worker', 'Student', 'Innovator'] },
  { id: 3, name: 'Anya Petrova', role: 'Relocation Expert', country: 'Germany', rating: 5.0, reviews: 56, price: '$80/hr', image: 'https://picsum.photos/seed/anya/200/200', specialties: ['EU Blue Card', 'Job Seeker', 'Family Reunion'] },
  { id: 4, name: 'Li Wei', role: 'Immigration Specialist', country: 'Canada', rating: 4.7, reviews: 210, price: '$120/hr', image: 'https://picsum.photos/seed/li/200/200', specialties: ['Express Entry', 'PNP', 'Study Permit'] },
  { id: 5, name: 'Sofia Rodriguez', role: 'Legal Advisor', country: 'Spain', rating: 4.9, reviews: 78, price: '$90/hr', image: 'https://picsum.photos/seed/sofia/200/200', specialties: ['Golden Visa', 'Digital Nomad', 'Non-Lucrative'] },
];

export default function ExpertHelp() {
  const { t, setActiveTab, initiateExpertPayment } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = experts.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.specialties.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-10 space-y-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-sans font-bold text-black">{t('expertHelp')}</h1>
          <p className="text-black/50">{t('expertHelpDesc')}</p>
        </div>
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-black/20" />
          <input
            type="text"
            placeholder={t('searchExperts')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-black/5 rounded-2xl py-3 pl-12 pr-4 text-sm focus:ring-2 focus:ring-primary/20 transition-all outline-none shadow-sm"
          />
        </div>
      </header>

      {/* Primary Consultation Call-to-Action */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-blue-600 rounded-[48px] p-10 text-white shadow-xl shadow-blue-100 flex flex-col lg:flex-row items-center justify-between gap-10 overflow-hidden relative"
      >
        <div className="relative z-10 space-y-6 max-w-2xl">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-blue-200" />
            <span className="text-xs font-bold uppercase tracking-widest text-blue-100">Certified Professional Service</span>
          </div>
          <h2 className="text-4xl lg:text-5xl font-bold tracking-tight">
            {t('contactImmigrationOfficer')} for {t('consultationFee')}
          </h2>
          <p className="text-blue-100 text-lg font-medium leading-relaxed">
            {t('officerConsultationDesc')}
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <button 
              onClick={() => initiateExpertPayment()}
              className="bg-white text-blue-600 px-10 py-5 rounded-3xl font-bold text-sm uppercase tracking-widest hover:bg-blue-50 transition-all shadow-lg flex items-center gap-3"
            >
              {t('payForConsultation')} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="relative z-10 w-full lg:w-96 aspect-square rounded-[40px] overflow-hidden shadow-2xl border-4 border-white/20">
          <img 
            src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=800" 
            alt="Immigration Officer" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-blue-600/60 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6">
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20">
              <p className="text-xs font-bold text-white mb-1">Status: Online</p>
              <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
                <div className="bg-green-400 h-full w-full" />
              </div>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-white/5 rounded-full blur-3xl -mr-64 -mt-64" />
      </motion.div>

      {/* Featured Experts */}
      <div className="flex flex-row gap-8 overflow-x-auto pb-8 snap-x scrollbar-hide -mx-6 px-6 lg:mx-0 lg:px-0">
        {filteredData.map((expert, i) => (
          <motion.div
            key={expert.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="min-w-[320px] md:min-w-[400px] bg-white rounded-[48px] border border-black/5 p-8 shadow-sm hover:shadow-md transition-all group snap-center"
          >
            <div className="flex items-center gap-6 mb-8">
              <div className="relative">
                <img 
                  src={expert.image} 
                  alt={expert.name} 
                  className="w-20 h-20 rounded-3xl object-cover shadow-lg shadow-black/10"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 border-4 border-white rounded-full" />
              </div>
              <div>
                <h3 className="text-xl font-sans font-bold text-black group-hover:text-primary transition-colors">{expert.name}</h3>
                <p className="text-xs font-bold text-black/30 uppercase tracking-widest">{expert.role}</p>
                <div className="flex items-center gap-1 text-amber-500 mt-1">
                  <Star className="w-3 h-3 fill-current" />
                  <span className="text-xs font-bold">{expert.rating}</span>
                  <span className="text-[10px] text-black/20 font-medium">({expert.reviews} reviews)</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-8">
              {expert.specialties.map((s, idx) => (
                <span key={idx} className="bg-[#f5f5f0] px-3 py-1 rounded-full text-[10px] font-bold text-black/60 uppercase tracking-widest">
                  {s}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="p-4 bg-[#f5f5f0] rounded-2xl">
                <p className="text-[10px] font-bold text-black/30 uppercase tracking-widest mb-1">Country</p>
                <p className="text-sm font-bold text-black flex items-center gap-2"><Globe className="w-3 h-3" /> {expert.country}</p>
              </div>
              <div className="p-4 bg-[#f5f5f0] rounded-2xl">
                <p className="text-[10px] font-bold text-black/30 uppercase tracking-widest mb-1">Rate</p>
                <p className="text-sm font-bold text-black">{expert.price}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => setActiveTab('contact')}
                className="flex items-center justify-center gap-2 bg-black text-white py-4 rounded-full text-xs font-bold hover:bg-black/90 transition-all"
              >
                <Video className="w-4 h-4" /> Book Call
              </button>
              <button 
                onClick={() => setActiveTab('contact')}
                className="flex items-center justify-center gap-2 bg-primary/10 text-primary py-4 rounded-full text-xs font-bold hover:bg-primary/20 transition-all"
              >
                <MessageSquare className="w-4 h-4" /> Message
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Trust Banner */}
      <div className="bg-black rounded-[48px] p-12 text-white flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="max-w-xl">
          <h2 className="text-3xl font-sans font-bold mb-4 text-blue-600">Verified Experts</h2>
          <p className="text-white/50 text-sm leading-relaxed">
            Every expert on our platform is checked to ensure they are licensed and have a history of success.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-8">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-primary" />
            <div>
              <p className="text-xl font-bold">100%</p>
              <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Verified</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-8 h-8 text-primary" />
            <div>
              <p className="text-xl font-bold">500+</p>
              <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Success Stories</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
