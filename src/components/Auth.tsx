import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../App';
import { 
  Globe, 
  Mail, 
  User,
  Lock, 
  ArrowRight, 
  Github, 
  Chrome, 
  Eye, 
  EyeOff, 
  AlertCircle,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { toast } from 'sonner';

interface AuthProps {
  onSuccess?: () => void;
}

export default function Auth({ onSuccess }: AuthProps) {
  const { t } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      });
      if (error) throw error;
      onSuccess?.();
    } catch (err: any) {
      console.error(err);
      setError(err.message);
      toast.error(t('signInError'));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;
        toast.success('Welcome back!');
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: name
            }
          }
        });
        if (error) throw error;
        toast.success('Account created successfully! Please check your email for verification.');
      }
      onSuccess?.();
    } catch (err: any) {
      console.error(err);
      setError(err.message);
      toast.error(isLogin ? 'Login failed' : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      toast.error('Please enter your email address first');
      return;
    }
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      toast.success('Password reset email sent!');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50/30 p-6 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 opacity-40">
        <div className="absolute top-20 left-10 w-96 h-96 bg-accent/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-20 right-10 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[150px] animate-pulse delay-700" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-12 relative">
          <button 
            onClick={() => onSuccess?.()}
            className="absolute left-0 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-900 transition-colors"
          >
            <ArrowRight className="w-8 h-8 rotate-180" />
          </button>
          <div className="w-20 h-20 bg-accent rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-accent/20">
            <Globe className="text-white w-10 h-10" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tighter mb-3">
            {isLogin ? t('welcomeBackTitle') : t('createAccount')}
          </h1>
          <p className="text-lg text-slate-400 font-medium">
            {isLogin ? t('signInSubtitle') : t('signUpSubtitle')}
          </p>
        </div>

        <div className="glass-effect p-12 rounded-[40px] border border-white/20 shadow-2xl">
          {/* Social Auth */}
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center gap-4 bg-white border border-slate-100 py-5 rounded-2xl font-bold text-sm hover:bg-slate-50 transition-all mb-10 group shadow-sm"
          >
            <Chrome className="w-6 h-6 text-[#4285F4] group-hover:rotate-12 transition-transform" />
            {t('continueWithGoogle')}
          </button>

          <div className="relative mb-10">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-100"></div>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-[0.2em] font-bold">
              <span className="bg-white/80 backdrop-blur-sm px-6 text-slate-400 rounded-full">{t('orContinueWithEmail')}</span>
            </div>
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-6">
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2.5 block ml-1">{t('fullName')}</label>
                  <div className="relative">
                    <User className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-white/50 border border-slate-100 rounded-2xl py-5 pl-14 pr-5 text-sm focus:ring-4 focus:ring-accent/5 transition-all outline-none font-medium"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2.5 block ml-1">{t('emailAddress')}</label>
              <div className="relative">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/50 border border-slate-100 rounded-2xl py-5 pl-14 pr-5 text-sm focus:ring-4 focus:ring-accent/5 transition-all outline-none font-medium"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2.5 ml-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{t('password')}</label>
                {isLogin && (
                  <button 
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-[10px] font-bold text-accent uppercase tracking-widest hover:underline"
                  >
                    {t('forgotPassword')}
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/50 border border-slate-100 rounded-2xl py-5 pl-14 pr-14 text-sm focus:ring-4 focus:ring-accent/5 transition-all outline-none font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-5 bg-rose-50 rounded-2xl border border-rose-100 flex items-start gap-4">
                <AlertCircle className="w-6 h-6 text-rose-500 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-rose-600 leading-relaxed font-medium">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="saas-button-primary w-full py-5 flex items-center justify-center gap-3 group disabled:opacity-50 rounded-2xl shadow-xl shadow-accent/20"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  {isLogin ? t('signIn') : t('createAccount')}
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-10 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
            >
              {isLogin ? t('dontHaveAccount') + " " : t('alreadyHaveAccount') + " "}
              <span className="text-accent font-bold">{isLogin ? t('signUp') : t('signIn')}</span>
            </button>
          </div>
        </div>

        <div className="mt-16 text-center">
          <div className="flex items-center justify-center gap-3 text-[10px] font-bold text-slate-300 uppercase tracking-[0.3em] mb-5">
            <Sparkles className="w-4 h-4 text-accent" /> {t('secureAuth')}
          </div>
          <p className="text-[10px] text-slate-400 max-w-xs mx-auto leading-relaxed font-bold uppercase tracking-widest">
            {t('termsAgreement')}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
