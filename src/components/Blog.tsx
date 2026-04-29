import { useState } from 'react';
import { Search, Newspaper, Calendar, User, ArrowRight, ChevronRight, TrendingUp, Sparkles, Clock } from 'lucide-react';
import { motion } from 'motion/react';

import { useAuth } from '../App';

const blogPosts = [
  { id: 1, title: 'The Future of Digital Nomad Visas in 2026', category: 'Trends', author: 'Sarah Jenkins', date: '2026-03-22', readTime: '5 min', image: 'https://picsum.photos/seed/nomad/800/600', excerpt: 'How remote work is reshaping immigration policies across Europe and Asia.', url: 'https://visaguide.world/digital-nomad-visa/' },
  { id: 2, title: '5 Common Mistakes in UK Visitor Visa Applications', category: 'Guides', author: 'David Chen', date: '2026-03-18', readTime: '8 min', image: 'https://picsum.photos/seed/london/800/600', excerpt: 'Avoid these pitfalls to ensure your application is approved the first time.', url: 'https://visaguide.world/uk-visa/' },
  { id: 3, title: 'Canada Express Entry: What to Expect in the Next Draw', category: 'News', author: 'Emily Watson', date: '2026-03-15', readTime: '4 min', image: 'https://picsum.photos/seed/canada/800/600', excerpt: 'Analysis of recent CRS score trends and category-based invitations.', url: 'https://visaguide.world/canada-visa/' },
  { id: 4, title: 'Navigating the US Student Visa Interview', category: 'Tips', author: 'Michael Ross', date: '2026-03-10', readTime: '6 min', image: 'https://picsum.photos/seed/student/800/600', excerpt: 'Expert tips on how to prepare and what to say during your F-1 interview.', url: 'https://visaguide.world/us-visa/' },
  { id: 5, title: 'New Immigration Rules for Germany: The Opportunity Card', category: 'Policy', author: 'Hans Mueller', date: '2026-03-05', readTime: '7 min', image: 'https://picsum.photos/seed/germany/800/600', excerpt: 'Everything you need to know about the new points-based job seeker visa.', url: 'https://visaguide.world/germany-visa/' },
];

export default function Blog() {
  const { t, initiateExpertPayment } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = blogPosts.filter(item => 
    item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-10 space-y-10 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">{t('visaGuideBlog')}</h1>
          <p className="text-lg text-gray-500 font-medium max-w-xl">{t('blogDesc')}</p>
        </div>
        <div className="relative w-full md:w-96">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-black/20" />
          <input
            type="text"
            placeholder={t('searchArticles')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-black/5 rounded-2xl py-4 pl-14 pr-6 text-sm font-medium focus:ring-2 focus:ring-primary/20 transition-all outline-none shadow-sm"
          />
        </div>
      </header>

      {/* Featured Post */}
      <motion.a
        href={blogPosts[0].url}
        target="_blank"
        rel="noopener noreferrer"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative h-[500px] rounded-[48px] overflow-hidden group cursor-pointer block"
      >
        <img 
          src={blogPosts[0].image} 
          alt={blogPosts[0].title} 
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 p-12 text-white max-w-2xl">
          <div className="flex items-center gap-4 mb-4">
            <span className="bg-primary px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">{blogPosts[0].category}</span>
            <span className="text-xs font-medium text-white/60 flex items-center gap-1"><Clock className="w-3 h-3" /> {blogPosts[0].readTime} read</span>
          </div>
          <h2 className="text-4xl font-bold mb-4 leading-tight text-white">{blogPosts[0].title}</h2>
          <p className="text-white/70 mb-8 line-clamp-2 font-medium">{blogPosts[0].excerpt}</p>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold">{blogPosts[0].author}</p>
              <p className="text-xs text-white/40">{blogPosts[0].date}</p>
            </div>
          </div>
        </div>
      </motion.a>

      {/* Immigration Officer Consultation CTA */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900 rounded-[48px] p-10 text-white shadow-2xl relative overflow-hidden group"
      >
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-3">
              <div className="px-3 py-1 bg-accent/20 border border-accent/30 rounded-full text-[10px] font-bold text-accent uppercase tracking-widest leading-none">Intelligence Access</div>
            </div>
            <h3 className="text-3xl font-bold tracking-tight">Need specific guidance for your application?</h3>
            <p className="text-slate-400 text-base font-medium leading-relaxed">
              Skip the uncertainty. Connect with a certified immigration professional for a complete clearance check and filing assistance.
            </p>
          </div>
          <button 
            onClick={() => initiateExpertPayment()}
            className="bg-white text-slate-900 px-10 py-5 rounded-3xl font-bold text-sm uppercase tracking-widest hover:scale-105 transition-all flex items-center gap-3 shrink-0"
          >
            {t('payForConsultation')} <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-accent/10 rounded-full blur-[80px] -mr-32 -mt-32" />
      </motion.div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredData.slice(1).map((post, i) => (
          <motion.a
            key={post.id}
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white rounded-[40px] border border-black/5 overflow-hidden shadow-sm hover:shadow-xl transition-all group block"
          >
            <div className="h-48 overflow-hidden relative">
              <img 
                src={post.image} 
                alt={post.title} 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 left-4 bg-white/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest text-primary">
                {post.category}
              </div>
            </div>
            <div className="p-8">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-bold text-black/20 uppercase tracking-widest">{post.date}</span>
                <span className="text-[10px] font-bold text-black/20 uppercase tracking-widest flex items-center gap-1"><Clock className="w-3 h-3" /> {post.readTime}</span>
              </div>
              <h3 className="text-xl font-bold text-black mb-4 group-hover:text-primary transition-colors line-clamp-2">{post.title}</h3>
              <p className="text-sm text-black/50 mb-8 line-clamp-3 leading-relaxed font-medium">
                {post.excerpt}
              </p>
              <div className="flex items-center justify-between pt-6 border-t border-black/5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#f5f5f0] flex items-center justify-center">
                    <User className="w-4 h-4 text-black/40" />
                  </div>
                  <span className="text-xs font-bold text-black/60">{post.author}</span>
                </div>
                <div className="text-primary group-hover:translate-x-1 transition-transform">
                  <ChevronRight className="w-5 h-5" />
                </div>
              </div>
            </div>
          </motion.a>
        ))}
      </div>

      {/* Newsletter */}
      <div className="bg-[#f5f5f0] rounded-[48px] p-16 text-center">
        <div className="max-w-xl mx-auto">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Sparkles className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-3xl font-serif font-medium text-black mb-4">Stay Ahead of the Curve</h2>
          <p className="text-black/50 mb-8">Get the latest immigration news and visa updates delivered straight to your inbox every week.</p>
          <div className="flex flex-col sm:flex-row gap-4">
            <input 
              type="email" 
              placeholder="Enter your email address" 
              className="flex-1 bg-white border border-black/5 rounded-full px-8 py-4 text-sm focus:ring-2 focus:ring-primary/20 transition-all outline-none"
            />
            <button className="bg-primary text-white px-12 py-4 rounded-full font-bold text-sm hover:bg-primary-dark transition-all shadow-lg shadow-primary/20">
              Subscribe
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
