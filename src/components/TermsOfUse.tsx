import { motion } from 'motion/react';
import { FileText, CheckCircle, AlertCircle, Scale, ChevronLeft } from 'lucide-react';
import { useAuth } from '../App';

export default function TermsOfUse() {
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
          <FileText className="w-3 h-3" /> {t('operationalProtocols')}
        </div>
        <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight">
          {t('termsOf')} <span className="text-blue-600">{t('use')}</span>
        </h1>
        <p className="text-lg text-gray-500 font-medium max-w-2xl mx-auto">
          {t('termsOfUseDesc')}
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
              <CheckCircle className="w-5 h-5" />
            </div>
            1. Acceptance of Protocols
          </h2>
          <p className="text-gray-600 leading-relaxed font-medium">
            By accessing the Consular Global platform, you agree to be bound by these operational protocols. Our services are designed for professional mobility intelligence and must be used in accordance with international legal standards.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
              <Scale className="w-5 h-5" />
            </div>
            2. Intellectual Property
          </h2>
          <p className="text-gray-600 leading-relaxed font-medium">
            All intelligence reports, mobility data, and AI-generated insights provided through this platform are the intellectual property of Consular Global. Unauthorized distribution or commercial exploitation of our intelligence is strictly prohibited.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
              <AlertCircle className="w-5 h-5" />
            </div>
            3. Limitation of Liability
          </h2>
          <p className="text-gray-600 leading-relaxed font-medium">
            While we strive for 100% accuracy in our mobility intelligence, Consular Global acts as an advisory platform. Final visa and migration decisions are made by sovereign government entities. We are not liable for any outcomes based on our intelligence.
          </p>
        </section>

        <div className="pt-12 border-t border-gray-100 text-center">
          <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">Last Updated: March 26, 2026</p>
        </div>
      </motion.div>
    </div>
  );
}
