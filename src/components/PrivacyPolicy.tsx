import { motion } from 'motion/react';
import { Shield, Lock, ShieldCheck, Eye, ChevronLeft } from 'lucide-react';
import { useAuth } from '../App';

export default function PrivacyPolicy() {
  const { t, setActiveTab } = useAuth();

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-10 space-y-10">
      <button 
        onClick={() => setActiveTab('dashboard')}
        className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-accent transition-colors"
      >
        <ChevronLeft className="w-4 h-4" /> {t('backDashboard')}
      </button>

      <header className="space-y-4 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-full text-blue-600 text-[10px] font-bold uppercase tracking-widest border border-blue-100 shadow-sm">
          <Shield className="w-3 h-3" /> {t('dataProtectionProtocol')}
        </div>
        <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight">
          {t('privacy')} <span className="text-blue-600">{t('policy')}</span>
        </h1>
        <p className="text-lg text-gray-500 font-medium max-w-2xl mx-auto">
          {t('privacyPolicyDesc')}
        </p>
      </header>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-10 lg:p-16 rounded-[48px] border border-gray-100 shadow-sm space-y-12"
      >
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
              <Lock className="w-5 h-5" />
            </div>
            1. Data Collection Protocols
          </h2>
          <p className="text-gray-600 leading-relaxed font-medium">
            We collect intelligence necessary to facilitate your global mobility journey. This includes personal identification, travel history, and professional credentials required for visa processing and mobility analysis.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
              <ShieldCheck className="w-5 h-5" />
            </div>
            2. Intelligence Utilization
          </h2>
          <p className="text-gray-600 leading-relaxed font-medium">
            Your data is utilized strictly for providing personalized mobility advice, generating intelligence reports, and facilitating connections with verified migration experts. We do not sell your intelligence to third-party entities.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
              <Eye className="w-5 h-5" />
            </div>
            3. Security Infrastructure
          </h2>
          <p className="text-gray-600 leading-relaxed font-medium">
            We employ enterprise-grade encryption and secure cloud infrastructure to protect your data. All transmissions are secured via TLS protocols, and sensitive documents are stored in encrypted vaults.
          </p>
        </section>

        <div className="pt-12 border-t border-gray-100 text-center">
          <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">Last Updated: March 26, 2026</p>
        </div>
      </motion.div>
    </div>
  );
}
