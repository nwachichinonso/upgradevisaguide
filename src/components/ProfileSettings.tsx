import { useAuth } from '../App';
import { 
  User, 
  Mail, 
  Shield, 
  Bell, 
  Languages, 
  CreditCard, 
  ChevronRight, 
  Lock,
  Smartphone,
  History,
  MapPin,
  Globe,
  Zap,
  Headphones,
  FileText,
  CheckCircle2
} from 'lucide-react';
import { motion } from 'motion/react';

export default function ProfileSettings() {
  const { user, profile, logout, t, setActiveTab } = useAuth();

  const sections = [
    {
      title: t('account'),
      items: [
        { icon: User, label: t('personalInfo'), value: profile?.displayName },
        { icon: Mail, label: t('emailAddress'), value: user?.email },
        { icon: Smartphone, label: t('phoneNumber'), value: 'Not set' },
      ]
    },
    {
      title: t('locationAndIdentity'),
      items: [
        { icon: MapPin, label: t('currentLocation'), value: `${profile?.city || 'Unknown'}, ${profile?.country || 'Unknown'}` },
        { icon: Globe, label: t('ipAddress'), value: profile?.ip || 'Not detected' },
        { icon: History, label: t('memberSince'), value: profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'N/A' },
      ]
    },
    {
      title: t('preferences'),
      items: [
        { icon: Bell, label: t('notifications'), value: 'Enabled' },
        { icon: Languages, label: t('language'), value: 'English (US)' },
      ]
    },
    {
      title: t('legal'),
      items: [
        { icon: Headphones, label: t('contact'), value: 'Get support', onClick: () => setActiveTab('contact') },
        { icon: Shield, label: t('privacy'), value: 'Read policy', onClick: () => setActiveTab('privacy') },
        { icon: FileText, label: t('terms'), value: 'View terms', onClick: () => setActiveTab('terms') },
      ]
    }
  ];

  return (
    <div className="max-w-5xl mx-auto p-4 lg:p-8 space-y-8 bg-slate-50/30 min-h-screen">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight">{t('profileSettings')}</h1>
          <p className="text-sm text-slate-500 font-medium max-w-xl leading-relaxed">{t('profileSettingsDesc')}</p>
        </div>
        <button 
          onClick={logout}
          className="px-5 py-2.5 rounded-xl border border-rose-100 text-rose-500 text-[9px] font-bold uppercase tracking-widest hover:bg-rose-50 transition-all shadow-sm active:scale-95"
        >
          {t('logout')}
        </button>
      </header>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Profile Card */}
        <div className="w-full lg:w-[280px] flex-shrink-0">
          <div className="saas-card p-6 text-center relative overflow-hidden group">
            <div className="relative z-10">
              <div className="w-20 h-20 rounded-2xl bg-slate-50 mx-auto mb-4 flex items-center justify-center overflow-hidden border-2 border-white shadow-sm group-hover:scale-105 transition-transform duration-500">
                {profile?.photoURL ? (
                  <img src={profile.photoURL} alt="User" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <User className="w-8 h-8 text-accent" />
                )}
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-0.5 tracking-tight">{profile?.displayName}</h3>
              <p className="text-xs text-slate-400 font-medium mb-4">{user?.email}</p>
              
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-soft text-accent text-[9px] font-bold uppercase tracking-widest border border-accent/10 shadow-sm mb-6">
                <CheckCircle2 className="w-2.5 h-2.5" /> VERIFIED MEMBER
              </div>
              
              <div className="pt-6 border-t border-slate-100 grid grid-cols-2 gap-4">
                <div className="space-y-1 text-left">
                  <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{t('dailyQuota')}</p>
                  <p className="text-lg font-bold text-slate-900">{profile?.quota?.usedDaily || 0}/{profile?.quota?.daily || 0}</p>
                  <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-accent rounded-full transition-all duration-1000" 
                      style={{ width: `${((profile?.quota?.usedDaily || 0) / (profile?.quota?.daily || 1)) * 100}%` }}
                    />
                  </div>
                </div>
                <div className="space-y-1 text-left">
                  <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{t('monthlyQuota')}</p>
                  <p className="text-lg font-bold text-slate-900">{profile?.quota?.usedMonthly || 0}/{profile?.quota?.monthly || 0}</p>
                  <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500 rounded-full transition-all duration-1000" 
                      style={{ width: `${((profile?.quota?.usedMonthly || 0) / (profile?.quota?.monthly || 1)) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-24 h-24 bg-accent/5 rounded-full blur-[40px] -mr-12 -mt-12 group-hover:bg-accent/10 transition-colors duration-1000" />
          </div>
        </div>

        {/* Settings Sections */}
        <div className="flex-1 space-y-6">
          {sections.map((section, i) => (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="space-y-3"
            >
              <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-4">{section.title}</h4>
              <div className="saas-card overflow-hidden">
                {section.items.map((item, j) => (
                  <button
                    key={item.label}
                    onClick={item.onClick}
                    className={`w-full flex items-center justify-between p-4 hover:bg-slate-50/50 transition-all group ${
                      j !== section.items.length - 1 ? 'border-b border-slate-100' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">
                        <item.icon className="w-4 h-4 text-slate-400 group-hover:text-accent transition-colors" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-bold text-slate-900 tracking-tight">{item.label}</p>
                        <p className="text-xs text-slate-400 font-medium">{item.value}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-accent group-hover:translate-x-1 transition-all" />
                  </button>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
