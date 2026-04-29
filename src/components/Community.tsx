import { useState, useEffect } from 'react';
import { 
  Users, 
  MessageSquare, 
  Share2, 
  Globe, 
  Search, 
  Filter, 
  MoreVertical, 
  Heart, 
  MessageCircle, 
  ArrowUpRight,
  Sparkles,
  ShieldCheck,
  UserPlus,
  Send,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../App';
import { supabase } from '../lib/supabase';
import { toast } from 'sonner';

interface Post {
  id: string;
  authorUid: string;
  authorName: string;
  authorRole: string;
  authorAvatar?: string;
  authorCountry: string;
  content: string;
  tags: string[];
  likes: number;
  commentsCount: number;
  createdAt: any;
  isVerified?: boolean;
}

export default function Community() {
  const { t, profile } = useAuth();
  const isAdmin = profile?.role === 'admin';
  const [searchTerm, setSearchTerm] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostTags, setNewPostTags] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchPosts = async () => {
      const { data, error } = await supabase
        .from('community_posts')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching posts:', error);
        return;
      }

      const mappedPosts = (data || []).map(p => ({
        id: p.id,
        authorUid: p.author_uid,
        authorName: p.author_name,
        authorRole: p.author_role,
        authorAvatar: p.author_avatar,
        authorCountry: p.author_country,
        content: p.content,
        tags: p.tags || [],
        likes: p.likes || 0,
        commentsCount: p.comments_count || 0,
        isVerified: p.is_verified,
        createdAt: p.created_at
      })) as Post[];

      setPosts(mappedPosts);
      setIsLoading(false);
    };

    fetchPosts();

    const channel = supabase
      .channel('community-posts-stream')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'community_posts' }, fetchPosts)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast.error('Please login to post');
      return;
    }

    if (!newPostContent.trim()) return;

    setIsSubmitting(true);
    try {
      const tags = newPostTags.split(',').map(t => t.trim()).filter(t => t !== '');
      
      const { error } = await supabase
        .from('community_posts')
        .insert({
          author_uid: session.user.id,
          author_name: profile?.displayName || 'Anonymous',
          author_avatar: profile?.photoURL || null,
          author_role: profile?.role === 'admin' ? 'Admin' : 'Community Member',
          author_country: profile?.country || 'Global',
          content: newPostContent,
          tags,
          likes: 0,
          comments_count: 0,
          is_verified: profile?.role === 'admin'
        });

      if (error) throw error;

      toast.success('Post shared with the community!');
      setShowCreateModal(false);
      setNewPostContent('');
      setNewPostTags('');
    } catch (error) {
      console.error('Create post error:', error);
      toast.error('Failed to share post');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLike = async (postId: string) => {
    try {
      // For simple demo, we just increment. In real app, we'd have a likes table to prevent duplicate likes.
      const { data: currentPost } = await supabase
        .from('community_posts')
        .select('likes')
        .eq('id', postId)
        .single();
      
      if (currentPost) {
        await supabase
          .from('community_posts')
          .update({ likes: (currentPost.likes || 0) + 1 })
          .eq('id', postId);
      }
    } catch (error) {
      console.error('Like error:', error);
    }
  };

  const filteredPosts = posts.filter(post => 
    post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.authorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-10 space-y-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-full text-blue-600 text-[10px] font-bold uppercase tracking-widest border border-blue-100 shadow-sm">
            <Globe className="w-3 h-3" /> {t('globalCitizenNetwork')}
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight">
            {t('community')}
          </h1>
          <p className="text-lg text-gray-500 font-medium max-w-xl">
            {t('communityDesc')}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-8 py-4 rounded-3xl text-sm font-bold uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-900/10 flex items-center gap-3 active:scale-95"
          >
            <UserPlus className="w-5 h-5" /> {t('joinDiscussion')}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Main Feed */}
        <div className="lg:col-span-12 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-8">
              <div className="relative group">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="text"
                  placeholder={t('searchCommunity')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white border border-gray-100 rounded-[32px] py-6 pl-16 pr-8 text-base focus:ring-4 focus:ring-blue-50 focus:border-blue-600 transition-all outline-none shadow-sm font-medium"
                />
              </div>

              <div className="space-y-6">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-20 space-y-4">
                    <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
                    <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Synchronizing Intelligence...</p>
                  </div>
                ) : filteredPosts.length === 0 ? (
                  <div className="bg-white p-12 rounded-[48px] border border-gray-100 text-center space-y-4">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto">
                      <MessageSquare className="w-10 h-10 text-gray-300" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">No transmissions found</h3>
                    <p className="text-gray-500 max-w-xs mx-auto">Be the first to share your migration intelligence with the network.</p>
                  </div>
                ) : (
                  <AnimatePresence mode="popLayout">
                    {filteredPosts.map((post, i) => (
                      <motion.div
                        key={post.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white p-8 rounded-[48px] border border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-600/20 transition-all group relative overflow-hidden"
                      >
                        <div className="flex items-start justify-between mb-8">
                          <div className="flex items-center gap-5">
                            <div className="w-16 h-16 rounded-[24px] overflow-hidden border-2 border-white shadow-lg group-hover:scale-110 transition-transform bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-xl">
                              {post.authorAvatar ? (
                                <img src={post.authorAvatar} alt={post.authorName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              ) : (
                                <span>{post.authorName[0]}</span>
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="text-xl font-bold text-gray-900 tracking-tight">{post.authorName}</h3>
                                {post.isVerified && <ShieldCheck className="w-4 h-4 text-blue-600" />}
                              </div>
                              <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">
                                {post.authorRole} • {post.authorCountry}
                              </p>
                            </div>
                          </div>
                          <button className="p-3 rounded-2xl bg-gray-50 text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-all">
                            <MoreVertical className="w-5 h-5" />
                          </button>
                        </div>

                        <p className="text-lg text-gray-700 leading-relaxed font-medium mb-8">
                          {post.content}
                        </p>

                        {post.tags && post.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-10">
                            {post.tags.map(tag => (
                              <span key={tag} className="px-4 py-1.5 bg-gray-50 text-gray-500 text-[10px] font-bold uppercase tracking-widest rounded-full border border-gray-100 group-hover:bg-blue-50 group-hover:text-blue-600 group-hover:border-blue-100 transition-all">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-8 border-t border-gray-100">
                          <div className="flex items-center gap-8">
                            <button 
                              onClick={() => handleLike(post.id)}
                              className="flex items-center gap-2 text-gray-400 hover:text-rose-500 transition-colors group/btn"
                            >
                              <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center group-hover/btn:bg-rose-50 transition-all">
                                <Heart className="w-5 h-5" />
                              </div>
                              <span className="text-sm font-bold">{post.likes}</span>
                            </button>
                            <button className="flex items-center gap-2 text-gray-400 hover:text-blue-600 transition-colors group/btn">
                              <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center group-hover/btn:bg-blue-50 transition-all">
                                <MessageCircle className="w-5 h-5" />
                              </div>
                              <span className="text-sm font-bold">{post.commentsCount}</span>
                            </button>
                          </div>
                          <button className="flex items-center gap-3 text-[10px] font-bold text-blue-600 uppercase tracking-widest group/share">
                            Share Intelligence <Share2 className="w-4 h-4 group-hover/share:scale-110 transition-transform" />
                          </button>
                        </div>
                        
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full blur-3xl -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>
            </div>

            <div className="lg:col-span-4 space-y-8">
              <div className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm relative overflow-hidden group">
                <div className="relative z-10">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center shadow-sm">
                      <ShieldCheck className="w-6 h-6 text-emerald-600" />
                    </div>
                    <h4 className="font-bold text-lg text-gray-900 tracking-tight">Verified Community</h4>
                  </div>
                  <p className="text-sm text-gray-500 leading-relaxed font-medium">
                    Our community is moderated to ensure high-quality migration intelligence. Verified members carry the blue shield.
                  </p>
                </div>
                <div className="absolute bottom-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl -mr-16 -mb-16" />
              </div>
            </div>
          </div>

          {/* Horizontal Top Contributors Section */}
          <div className="bg-gray-900 p-12 rounded-[56px] text-white shadow-2xl shadow-gray-200 relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center shadow-lg">
                    <Sparkles className="w-8 h-8 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-bold tracking-tight text-white">Top Contributors</h3>
                    <p className="text-gray-400 font-medium">The most active minds in our global network.</p>
                  </div>
                </div>
                <button className="flex items-center gap-3 text-xs font-bold text-blue-400 uppercase tracking-widest group bg-white/5 px-8 py-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-all">
                  View Leaderboard <ArrowUpRight className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { name: 'Sarah J.', points: '2.4k', role: 'Immigration Lawyer' },
                  { name: 'Marcus K.', points: '1.8k', role: 'Global HR Lead' },
                  { name: 'Yuki T.', points: '1.5k', role: 'Relocation Expert' }
                ].map((user, i) => (
                  <div key={i} className="flex items-center justify-between p-6 bg-white/5 rounded-[32px] border border-white/10 hover:bg-white/10 transition-all group cursor-pointer">
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center font-bold text-blue-400 text-lg">
                        {user.name[0]}
                      </div>
                      <div>
                        <p className="text-base font-bold text-white">{user.name}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{user.role}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-blue-400">{user.points}</p>
                      <p className="text-[8px] text-gray-500 font-bold uppercase tracking-widest">Points</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] -mr-48 -mt-48" />
          </div>
        </div>
      </div>

      {/* Create Post Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreateModal(false)}
              className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl overflow-hidden"
            >
              <div className="p-8 lg:p-12">
                <div className="flex items-center justify-between mb-10">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Share Intelligence</h2>
                      <p className="text-sm text-gray-500 font-medium">Contribute to the global network.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowCreateModal(false)}
                    className="p-3 rounded-2xl bg-gray-50 text-gray-400 hover:bg-gray-100 transition-all"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <form onSubmit={handleCreatePost} className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-4">Your Transmission</label>
                    <textarea
                      required
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      placeholder="What migration insights do you have to share?"
                      rows={5}
                      className="w-full px-8 py-6 bg-gray-50 border border-gray-100 rounded-[32px] focus:ring-4 focus:ring-blue-50 focus:border-blue-600 transition-all outline-none font-medium resize-none text-lg"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-4">Protocol Tags (comma separated)</label>
                    <input
                      type="text"
                      value={newPostTags}
                      onChange={(e) => setNewPostTags(e.target.value)}
                      placeholder="e.g. UKVisa, SuccessStory, HPI"
                      className="w-full px-8 py-6 bg-gray-50 border border-gray-100 rounded-[32px] focus:ring-4 focus:ring-blue-50 focus:border-blue-600 transition-all outline-none font-medium"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || !newPostContent.trim()}
                    className="w-full py-6 bg-blue-600 hover:bg-blue-700 text-white rounded-[32px] font-bold text-lg transition-all shadow-xl shadow-blue-900/20 flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                        Transmitting...
                      </>
                    ) : (
                      <>
                        <Send className="w-6 h-6" />
                        Broadcast Intelligence
                      </>
                    )}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
