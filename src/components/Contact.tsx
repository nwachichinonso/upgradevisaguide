import { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Phone, Globe, Send, MessageSquare, ChevronLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../App';

export default function Contact() {
  const { t, setActiveTab } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success("Message transmitted. Our intelligence team will respond shortly.");
    }, 1500);
  };

  return (
    <div className="max-w-5xl mx-auto p-6 lg:p-10 space-y-10">
      <button 
        onClick={() => setActiveTab('dashboard')}
        className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-accent transition-colors mb-6"
      >
        <ChevronLeft className="w-4 h-4" /> {t('backDashboard')}
      </button>
      <header className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-full text-blue-600 text-[10px] font-bold uppercase tracking-widest border border-blue-100 shadow-sm">
          <Mail className="w-3 h-3" /> {t('globalCommunications')}
        </div>
        <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight">
          {t('connectWith')} <span className="text-blue-600">{t('intelligence')}</span>
        </h1>
        <p className="text-xl text-gray-500 font-medium max-w-2xl">
          {t('contactDesc')}
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-6 overflow-x-auto pb-8 custom-scrollbar snap-x">
        {/* 1. Global Headquarters */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm hover:shadow-md transition-shadow min-w-[320px] lg:min-w-[400px] snap-start"
        >
          <div className="flex flex-col gap-6">
            <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-sm shrink-0">
              <Globe className="w-7 h-7" />
            </div>
            <div className="flex-1">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Global Headquarters</p>
              <h3 className="text-2xl font-bold text-gray-900 tracking-tight">Geneva, Switzerland</h3>
              <p className="text-gray-500 text-sm mt-1 font-medium leading-relaxed">Strategic Operations & Diplomatic Relations</p>
            </div>
            <div className="pt-6 border-t border-gray-50">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Timezone</p>
              <p className="text-sm font-bold text-gray-900">Central European Time (GMT+1)</p>
            </div>
          </div>
        </motion.div>

        {/* 2. Intelligence Desk */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm hover:shadow-md transition-shadow min-w-[320px] lg:min-w-[400px] snap-start"
        >
          <div className="flex flex-col gap-6">
            <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center shadow-sm shrink-0">
              <Mail className="w-7 h-7" />
            </div>
            <div className="flex-1">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Intelligence Desk</p>
              <h3 className="text-2xl font-bold text-gray-900 tracking-tight break-all">info@visaguideai.org</h3>
              <p className="text-gray-500 text-sm mt-1 font-medium leading-relaxed">Direct Protocol Inquiries & Case Analysis</p>
            </div>
            <div className="pt-6 border-t border-gray-50 flex items-center gap-4">
              <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Emergency</p>
                <p className="text-sm font-bold text-gray-900">+1 (888) CONSULAR</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* 3. Contact Object (Form) */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm min-w-[320px] lg:min-w-[500px] snap-start"
        >
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 tracking-tight mb-1">Transmission Protocol</h2>
              <p className="text-gray-500 text-xs font-medium">Secure end-to-end encrypted message delivery.</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest ml-2">Full Name</label>
                  <input 
                    required
                    type="text" 
                    placeholder="John Doe"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-50 focus:border-blue-600 transition-all outline-none text-sm font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest ml-2">Email Address</label>
                  <input 
                    required
                    type="email" 
                    placeholder="john@example.com"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-50 focus:border-blue-600 transition-all outline-none text-sm font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest ml-2">Subject Protocol</label>
                <select className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-50 focus:border-blue-600 transition-all outline-none text-sm font-medium appearance-none">
                  <option>General Intelligence Inquiry</option>
                  <option>Visa Protocol Assistance</option>
                  <option>Technical Support</option>
                  <option>Partnership Proposal</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest ml-2">Message</label>
                <textarea 
                  required
                  rows={3}
                  placeholder="Describe your inquiry..."
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-50 focus:border-blue-600 transition-all outline-none text-sm font-medium resize-none"
                ></textarea>
              </div>

              <button 
                disabled={isSubmitting}
                className="w-full py-4 bg-gray-900 hover:bg-black text-white rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Transmitting...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Send Request
                  </>
                )}
              </button>
            </form>
          </div>
        </motion.div>

        {/* 4. Real-Time Support */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gray-900 p-8 rounded-[32px] text-white shadow-xl shadow-gray-200 min-w-[320px] lg:min-w-[400px] snap-start"
        >
          <div className="flex flex-col gap-6 h-full">
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center shrink-0">
              <MessageSquare className="w-8 h-8 text-blue-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold tracking-tight text-white mb-2">Real-Time Support</h3>
              <p className="text-gray-400 text-sm leading-relaxed font-medium">
                Our AI-driven intelligence desk is available 24/7 for immediate protocol guidance and live assistance.
              </p>
            </div>
            <button className="w-full py-4 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold text-sm transition-all shadow-lg shadow-blue-900/20">
              Initialize Live Chat
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
