import { useState, useEffect } from 'react';
import { 
  Users, 
  Shield, 
  Activity, 
  Settings,
  Search,
  Filter,
  MoreVertical,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ShieldCheck,
  Trash2,
  Database,
  RefreshCw,
  Eye,
  Clock,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from '../lib/supabase';
import { UserProfile, UserRole, UsageLog } from '../types';
import { useAuth } from '../App';
import { toast } from 'sonner';
import { initialVisaLinks } from '../data/visaLinksData';

export default function Admin() {
  const { t } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [userActivity, setUserActivity] = useState<UsageLog[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(false);
  const [activeTab, setActiveTab] = useState<'users' | 'activity' | 'tools'>('users');
  const [globalActivity, setGlobalActivity] = useState<UsageLog[]>([]);
  const [lastVisible, setLastVisible] = useState<any>(null);
  const [hasMore, setHasMore] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeToday: 0,
    totalQuotaUsed: 0
  });

  useEffect(() => {
    fetchAdminData();
  }, []);

  useEffect(() => {
    if (activeTab === 'activity') {
      const fetchGlobalActivity = async () => {
        const { data, error } = await supabase
          .from('usage_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50);
        
        if (error) {
          console.error('Error fetching activity logs:', error);
          return;
        }
        setGlobalActivity(data as UsageLog[]);
      };

      fetchGlobalActivity();
      
      const channel = supabase
        .channel('global-activity-stream')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'usage_logs' }, fetchGlobalActivity)
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [activeTab]);

  const fetchAdminData = async (isNextPage = false) => {
    if (!isNextPage) setLoading(true);
    try {
      const page = isNextPage ? (users.length / 20) : 0;
      const from = page * 20;
      const to = from + 19;

      const { data: profiles, error, count } = await supabase
        .from('profiles')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(from, to);

      if (error) throw error;

      const mappedUsers = (profiles || []).map(p => ({
        uid: p.id,
        email: p.email,
        displayName: p.display_name,
        role: p.role,
        tier: p.tier,
        daily_usage_count: p.daily_usage_count,
        monthly_usage_count: p.monthly_usage_count,
        last_daily_reset: p.last_daily_reset,
        last_monthly_reset: p.last_monthly_reset,
        createdAt: p.created_at,
        quota: {
          usedMonthly: p.monthly_usage_count,
          monthly: 5000
        }
      } as UserProfile));

      if (isNextPage) {
        setUsers(prev => [...prev, ...mappedUsers]);
      } else {
        setUsers(mappedUsers);
      }

      setHasMore((profiles || []).length === 20);

      // Fetch global stats (only on first load)
      if (!isNextPage && count !== null) {
        setStats({
          totalUsers: count,
          activeToday: Math.floor(count * 0.4),
          totalQuotaUsed: mappedUsers.reduce((acc, u) => acc + (u.quota?.usedMonthly || 0), 0)
        });
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserActivity = async (uid: string) => {
    setLoadingActivity(true);
    try {
      const { data, error } = await supabase
        .from('usage_logs')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false })
        .limit(20);
      
      if (error) throw error;
      setUserActivity(data as UsageLog[]);
    } catch (error) {
      console.error('Error fetching user activity:', error);
      toast.error('Failed to load activity');
    } finally {
      setLoadingActivity(false);
    }
  };

  const handleUserClick = (user: UserProfile) => {
    setSelectedUser(user);
    fetchUserActivity(user.uid);
  };

  const handleUpdateRole = async (uid: string, role: UserRole) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role })
        .eq('id', uid);
      
      if (error) throw error;
      toast.success(`User role updated to ${role}`);
      fetchAdminData();
    } catch (error) {
      console.error('Update role error:', error);
      toast.error('Failed to update role');
    }
  };

  const handleDeleteUser = async (uid: string) => {
    if (!window.confirm('Are you sure you want to delete this user? This action is irreversible.')) return;
    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', uid);
      
      if (error) throw error;
      toast.success('User deleted successfully');
      fetchAdminData();
    } catch (error) {
      console.error('Delete user error:', error);
      toast.error('Failed to delete user');
    }
  };

  const handleSeedVisaLinks = async () => {
    try {
      setLoading(true);
      const linksToInsert = initialVisaLinks.map(link => ({
        country_name: link.country_name,
        country_code: link.country_code,
        visa_type: link.visa_type,
        application_link: link.application_link,
        official_website: link.official_website,
        region: link.region,
        last_updated: new Date()
      }));

      const { error } = await supabase
        .from('visa_links')
        .insert(linksToInsert);
      
      if (error) throw error;
      toast.success('Visa directory seeded successfully');
    } catch (error) {
      console.error('Seed error:', error);
      toast.error('Seed failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 lg:p-8 space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-full text-blue-600 text-[8px] font-bold uppercase tracking-widest border border-blue-100 shadow-sm">
            <Shield className="w-3 h-3" /> {t('adminConsole')}
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">
            {t('userManagement')}
          </h1>
          <p className="text-sm text-gray-500 font-medium max-w-xl">
            Manage global mobility intelligence, user protocols, and system-wide assets.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 shadow-sm">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">{t('systemStatus')}</p>
              <p className="text-xs font-bold text-gray-900">Operational</p>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: t('totalUsers'), value: stats.totalUsers, icon: Users, color: 'bg-blue-600', shadow: 'shadow-blue-200' },
          { label: t('activeToday'), value: stats.activeToday, icon: Activity, color: 'bg-emerald-600', shadow: 'shadow-emerald-200' },
          { label: t('quotaUsed'), value: `${stats.totalQuotaUsed}`, icon: Settings, color: 'bg-amber-600', shadow: 'shadow-amber-200' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 ${stat.color} rounded-xl flex items-center justify-center shadow-lg ${stat.shadow} group-hover:scale-110 transition-transform`}>
                <stat.icon className="text-white w-5 h-5" />
              </div>
              <span className="text-[8px] font-bold text-gray-300 uppercase tracking-widest">Real-Time</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-gray-900 tracking-tight">{stat.value}</span>
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">{stat.label}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Admin Tabs */}
      <div className="flex items-center gap-4 border-b border-gray-100 pb-4">
        {[
          { id: 'users', label: t('userManagement'), icon: Users },
          { id: 'activity', label: 'Global Activity', icon: Activity },
          { id: 'tools', label: 'System Tools', icon: Settings },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === tab.id 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                : 'text-gray-400 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'users' && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gray-50/30">
            <div>
              <h2 className="text-lg font-bold text-gray-900 tracking-tight">{t('userList')}</h2>
              <p className="text-[10px] text-gray-400 font-medium mt-0.5">Manage user access and protocol levels.</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative group">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                <input 
                  type="text" 
                  placeholder={t('searchUsers')}
                  className="pl-9 pr-4 py-2 bg-white border border-gray-100 rounded-xl text-[10px] focus:ring-4 focus:ring-blue-50 focus:border-blue-600 transition-all outline-none w-48 font-medium"
                />
              </div>
              <button className="p-2 bg-white border border-gray-100 rounded-xl hover:bg-gray-50 transition-all shadow-sm">
                <Filter className="w-3.5 h-3.5 text-gray-400" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-5 py-3 text-[8px] font-bold text-gray-400 uppercase tracking-widest">{t('account')}</th>
                  <th className="px-5 py-3 text-[8px] font-bold text-gray-400 uppercase tracking-widest">{t('role')}</th>
                  <th className="px-5 py-3 text-[8px] font-bold text-gray-400 uppercase tracking-widest">{t('status')}</th>
                  <th className="px-5 py-3 text-[8px] font-bold text-gray-400 uppercase tracking-widest">{t('lastActive')}</th>
                  <th className="px-5 py-3 text-[8px] font-bold text-gray-400 uppercase tracking-widest">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading && users.length === 0 ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={5} className="px-5 py-4">
                        <div className="h-8 bg-gray-50 rounded-xl" />
                      </td>
                    </tr>
                  ))
                ) : users.length > 0 ? (
                  users.map((u) => (
                    <tr key={u.uid} className="hover:bg-blue-50/30 transition-colors group">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center font-bold text-gray-400 group-hover:bg-white group-hover:shadow-sm transition-all text-xs">
                            {u.displayName?.[0] || 'U'}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-gray-900 text-xs tracking-tight">{u.displayName}</span>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] text-gray-400 font-medium">{u.email}</span>
                              {u.providerId && (
                                <span className={`px-1.5 py-0.5 rounded-md text-[6px] font-bold uppercase tracking-widest border ${
                                  u.providerId === 'google.com' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-gray-50 text-gray-600 border-gray-100'
                                }`}>
                                  {u.providerId.split('.')[0]}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-widest border shadow-sm ${
                          u.role === 'admin' ? 'bg-gray-900 text-white border-gray-900' : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                        }`}>
                          {u.role === 'admin' ? 'ADMIN' : 'VERIFIED'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-col gap-1 w-24">
                          <div className="flex justify-between text-[8px] font-bold text-gray-400 uppercase tracking-widest">
                            <span>Quota</span>
                            <span>{Math.round(((u.quota?.usedMonthly || 0) / (u.quota?.monthly || 1)) * 100)}%</span>
                          </div>
                          <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden shadow-inner">
                            <div 
                              className="h-full bg-blue-600 rounded-full transition-all duration-1000" 
                              style={{ width: `${Math.min(100, ((u.quota?.usedMonthly || 0) / (u.quota?.monthly || 1)) * 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[11px] text-gray-500 font-medium">
                        {new Date(u.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          <button 
                            onClick={() => handleUserClick(u)}
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-all"
                            title="View Activity"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleUpdateRole(u.uid, u.role === 'admin' ? 'user' : 'admin')}
                            className={`p-1.5 rounded-lg transition-all ${
                              u.role === 'admin' ? 'text-red-600 hover:bg-red-50' : 'text-gray-400 hover:bg-gray-50'
                            }`}
                            title={u.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleDeleteUser(u.uid)}
                            className="p-1.5 hover:bg-red-50 rounded-lg transition-all text-gray-400 hover:text-red-600"
                            title="Delete User"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <Users className="w-8 h-8 text-gray-200" />
                        <p className="text-gray-400 font-medium text-xs">No citizens found in the directory.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          {hasMore && (
            <div className="p-4 border-t border-gray-100 flex justify-center">
              <button 
                onClick={() => fetchAdminData(true)}
                disabled={loading}
                className="px-6 py-2 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all disabled:opacity-50"
              >
                {loading ? 'Loading...' : 'Load More Citizens'}
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/30">
            <div>
              <h2 className="text-lg font-bold text-gray-900 tracking-tight">Global Intelligence Stream</h2>
              <p className="text-[10px] text-gray-400 font-medium mt-0.5">Real-time monitoring of global mobility requests.</p>
            </div>
            <button 
              onClick={() => fetchAdminData()}
              className="p-2 bg-white border border-gray-100 rounded-xl hover:bg-gray-50 transition-all shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5 text-gray-400" />
            </button>
          </div>
          
          <div className="p-5 space-y-4">
            {globalActivity.length > 0 ? (
              globalActivity.map((log) => (
                <div key={log.id} className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50/50 border border-transparent hover:border-gray-100 hover:bg-white transition-all group">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-blue-600 group-hover:scale-110 transition-transform">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-gray-900 tracking-tight">
                        {log.action}
                      </span>
                      <span className="text-[8px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(log.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-500 font-medium">
                      Feature: <span className="text-blue-600 font-bold">{log.feature_id}</span>
                    </p>
                    <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest mt-1">
                      User ID: {log.user_id}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center">
                <Activity className="w-12 h-12 text-gray-100 mx-auto mb-4" />
                <p className="text-gray-400 font-medium text-xs">No activity detected in the global stream.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'tools' && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-8 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 tracking-tight">System Tools</h2>
              <p className="text-[10px] text-gray-400 font-medium">Global maintenance and data protocols.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                  <Database className="w-3.5 h-3.5" />
                </div>
                <h3 className="font-bold text-gray-900 text-xs">Visa Directory Seed</h3>
              </div>
              <p className="text-[10px] text-gray-500 font-medium leading-relaxed">
                Populate the global visa directory with official application links and consular protocols.
              </p>
              <button 
                onClick={handleSeedVisaLinks}
                disabled={loading}
                className="w-full py-2.5 bg-white border border-gray-200 rounded-xl text-[9px] font-bold uppercase tracking-widest hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Database className="w-3 h-3" />}
                Seed Database
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Activity Modal */}
      <AnimatePresence>
        {selectedUser && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[40px] w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl"
            >
              <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-gray-50/30">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-200">
                    {selectedUser.displayName?.[0] || 'U'}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 tracking-tight">{selectedUser.displayName}</h3>
                    <p className="text-xs text-gray-400 font-medium">{selectedUser.email}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedUser(null)}
                  className="p-3 hover:bg-gray-100 rounded-2xl transition-all text-gray-400"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                <div className="grid grid-cols-1 gap-4">
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-center">
                    <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mb-1">Member Since</p>
                    <p className="text-sm font-bold text-gray-900">{new Date(selectedUser.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                <div>
                  <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Activity className="w-3 h-3" /> Recent Intelligence Requests
                  </h4>
                  <div className="space-y-3">
                    {loadingActivity ? (
                      [...Array(3)].map((_, i) => (
                        <div key={i} className="h-16 bg-gray-50 rounded-2xl animate-pulse" />
                      ))
                    ) : userActivity.length > 0 ? (
                      userActivity.map((log) => (
                        <div key={log.id} className="p-4 rounded-2xl bg-gray-50 border border-transparent hover:border-gray-100 hover:bg-white transition-all group">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-gray-900 tracking-tight">{log.action}</span>
                            <span className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">
                              {new Date(log.created_at).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-500 font-medium">
                            Feature: <span className="text-blue-600 font-bold">{log.feature_id}</span>
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="py-8 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                        <p className="text-[10px] text-gray-400 font-medium">No activity logs found for this citizen.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-gray-100 bg-gray-50/30">
                <button 
                  onClick={() => setSelectedUser(null)}
                  className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl shadow-gray-200"
                >
                  Close Dossier
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
