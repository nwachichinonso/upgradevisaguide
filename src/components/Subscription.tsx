import { useState, useEffect } from 'react';
import { Check, Crown, Zap, Shield, Globe, MessageSquare, Star, Clock, CreditCard, Headphones, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { useAuth } from '../App';

export default function Subscription() {
  const { t, initiateExpertPayment } = useAuth();

  return (
    <div className="max-w-5xl mx-auto p-8 lg:p-12 space-y-12 bg-slate-50/30 min-h-screen">
      <header className="text-center max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-slate-900 mb-4 tracking-tight">Community Intelligence Protocol</h1>
        <p className="text-gray-500 font-medium">
          VisaGuideAI Pro is now 100% free for the global community. All premium intelligence assets have been unlocked for all verified members.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 rounded-[40px] bg-slate-900 text-white border border-black/5 shadow-2xl shadow-slate-200 flex flex-col items-center text-center space-y-6"
        >
          <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center shadow-lg shadow-accent/20">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold">Pro Assets Unlocked</h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            You now have unrestricted access to the Interview Simulator, Document Verifier, and Advanced Neural Sync features at no cost.
          </p>
          <div className="pt-6 w-full grid grid-cols-2 gap-4">
             <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Status</p>
                <p className="text-sm font-bold text-emerald-400">ACTIVE</p>
             </div>
             <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Protocol</p>
                <p className="text-sm font-bold text-white">UNLIMITED</p>
             </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-8 rounded-[40px] bg-white text-slate-900 border border-slate-100 shadow-sm flex flex-col items-center text-center space-y-6"
        >
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center shadow-sm">
            <Shield className="w-8 h-8 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold">Verified Member</h2>
          <p className="text-slate-500 text-sm leading-relaxed">
            Your account is verified under the global community protocol. All mobility trends and diplomatic data are synchronized in real-time.
          </p>
          <div className="pt-6 w-full grid grid-cols-2 gap-4 text-left">
             <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-bold text-slate-600">AI Verified</span>
             </div>
             <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-bold text-slate-600">Secure Audit</span>
             </div>
             <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-bold text-slate-600">No Ads</span>
             </div>
             <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-bold text-slate-600">24/7 Access</span>
             </div>
          </div>
        </motion.div>
      </div>

      {/* Expert Consultation Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="p-10 rounded-[48px] bg-blue-600 text-white relative overflow-hidden"
      >
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10">
          <div className="space-y-6 max-w-xl">
            <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
              <Headphones className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight">{t('contactImmigrationOfficer')}</h2>
            <p className="text-blue-100 text-base leading-relaxed font-medium">
              Need personalized legal advice or application processing support? Get a direct line to a certified professional for a flat fee of $80.
            </p>
          </div>
          <button 
            onClick={() => initiateExpertPayment()}
            className="bg-white text-blue-600 px-10 py-6 rounded-3xl font-bold text-sm uppercase tracking-widest hover:bg-blue-50 transition-all shadow-xl flex items-center gap-3"
          >
            {t('payForConsultation')} <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-[80px] -mr-32 -mt-32" />
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-12 border-t border-slate-100">
        <div className="flex flex-col items-center text-center gap-2">
          <Shield className="w-6 h-6 text-blue-600" />
          <span className="text-[10px] font-bold text-slate-900 uppercase tracking-widest">Protocol Secured</span>
        </div>
        <div className="flex flex-col items-center text-center gap-2">
          <Globe className="w-6 h-6 text-blue-600" />
          <span className="text-[10px] font-bold text-slate-900 uppercase tracking-widest">Global Sync</span>
        </div>
        <div className="flex flex-col items-center text-center gap-2">
          <MessageSquare className="w-6 h-6 text-blue-600" />
          <span className="text-[10px] font-bold text-slate-900 uppercase tracking-widest">Support Portal</span>
        </div>
        <div className="flex flex-col items-center text-center gap-2">
          <Crown className="w-6 h-6 text-blue-600" />
          <span className="text-[10px] font-bold text-slate-900 uppercase tracking-widest">Premium Assets</span>
        </div>
      </div>
    </div>
  );
}

function Loader2({ className }: { className?: string }) {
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
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}
