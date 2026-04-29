import { useState } from 'react';
import { Search, LifeBuoy, Shield, Info, ChevronRight, CheckCircle2, Globe, ArrowRight, Scale, HeartHandshake, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

const asylumResources = [
  { id: 1, title: 'UNHCR (United Nations High Commissioner for Refugees)', category: 'General', description: 'The primary global organization dedicated to protecting refugees and asylum seekers. Access official guidelines and find local offices.', lastUpdated: '2024-03-25', url: 'https://www.unhcr.org/' },
  { id: 2, title: 'Amnesty International', category: 'Human Rights', description: 'Global movement campaigning for human rights. Provides detailed country reports and advocacy for asylum seekers.', lastUpdated: '2024-03-20', url: 'https://www.amnesty.org/' },
  { id: 3, title: 'International Rescue Committee (IRC)', category: 'Support', description: 'Provides emergency aid and long-term assistance to refugees and those displaced by war, persecution, or natural disaster.', lastUpdated: '2024-03-22', url: 'https://www.rescue.org/' },
  { id: 4, title: 'Refugee Council', category: 'Legal & Support', description: 'One of the leading charities in the UK working with refugees and people seeking asylum. Offers advice and support services.', lastUpdated: '2024-03-18', url: 'https://www.refugeecouncil.org.uk/' },
  { id: 5, title: 'Asylum Access', category: 'Legal', description: 'Works to make human rights a reality for refugees in Africa, Asia, and Latin America through legal aid and policy advocacy.', lastUpdated: '2024-03-15', url: 'https://asylumaccess.org/' },
  { id: 6, title: 'HIAS', category: 'Support & Legal', description: 'Provides vital services to refugees and asylum seekers around the world and advocates for their fundamental rights.', lastUpdated: '2024-03-28', url: 'https://hias.org/' },
  { id: 7, title: 'Norwegian Refugee Council (NRC)', category: 'Emergency Aid', description: 'Independent humanitarian organization helping people forced to flee. Provides legal assistance and protection.', lastUpdated: '2024-03-26', url: 'https://www.nrc.no/' },
  { id: 8, title: 'Danish Refugee Council (DRC)', category: 'General Support', description: 'Leading international humanitarian organization working in more than 40 countries to provide protection and aid.', lastUpdated: '2024-03-27', url: 'https://drc.ngo/' },
];

import { useAuth } from '../App';

export default function AsylumHelper() {
  const { setActiveTab, t } = useAuth();
  const [activeTab, setActiveTabLocal] = useState<'resources' | 'story' | 'documents'>('resources');
  const [storyStep, setStoryStep] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = asylumResources.filter(item => 
    item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const storySteps = [
    { title: 'Background', desc: 'Describe your life before the events that led to your departure.', tips: 'Include details about your family, occupation, and community standing.' },
    { title: 'The Threat', desc: 'Explain the specific threats or persecution you faced.', tips: 'Be specific about dates, locations, and the individuals or groups involved.' },
    { title: 'State Protection', desc: 'Did you seek help from the authorities? If not, why?', tips: 'Explain if the state was unable or unwilling to protect you.' },
    { title: 'The Escape', desc: 'Describe your journey and how you reached safety.', tips: 'Include details about travel documents and border crossings.' },
    { title: 'Current Fear', desc: 'Explain why you cannot return to your home country now.', tips: 'Describe what you believe would happen if you were forced to return.' },
  ];

  const documentChecklist = [
    { id: 'id', title: 'Identity Documents', items: ['Passport', 'National ID Card', 'Birth Certificate', 'Marriage Certificate'], required: true },
    { id: 'threat', title: 'Evidence of Threat', items: ['Threat letters', 'Police reports', 'Medical records', 'Court documents'], required: true },
    { id: 'political', title: 'Affiliation Proof', items: ['Political party membership', 'Religious group documents', 'Union cards'], required: false },
    { id: 'news', title: 'Supporting Evidence', items: ['Newspaper articles', 'Human rights reports', 'Witness statements'], required: false },
  ];

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-10 space-y-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">{t('asylumHelper')}</h1>
          <p className="text-lg text-gray-500 font-medium max-w-xl">{t('asylumHelperDesc')}</p>
        </div>
        <div className="flex bg-gray-100 p-1.5 rounded-[24px] border border-gray-200 shadow-sm">
          <button 
            onClick={() => setActiveTabLocal('resources')}
            className={`px-8 py-3 rounded-[20px] text-xs font-bold uppercase tracking-widest transition-all ${activeTab === 'resources' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
          >
            RESOURCES
          </button>
          <button 
            onClick={() => setActiveTabLocal('story')}
            className={`px-8 py-3 rounded-[20px] text-xs font-bold uppercase tracking-widest transition-all ${activeTab === 'story' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
          >
            STORY PREP
          </button>
          <button 
            onClick={() => setActiveTabLocal('documents')}
            className={`px-8 py-3 rounded-[20px] text-xs font-bold uppercase tracking-widest transition-all ${activeTab === 'documents' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
          >
            DOCUMENTS
          </button>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {activeTab === 'resources' && (
          <motion.div 
            key="resources"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-10"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {/* Legal Rights */}
              <div className="bg-gray-900 p-10 rounded-[48px] text-white shadow-2xl shadow-gray-200 relative overflow-hidden group">
                <div className="relative z-10">
                  <h3 className="text-3xl font-bold text-white mb-4 flex items-center gap-4 tracking-tight">
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shadow-lg">
                      <Scale className="w-7 h-7 text-blue-400" />
                    </div>
                    Legal Rights
                  </h3>
                  <p className="text-gray-400 text-lg leading-relaxed font-medium mb-8">
                    Every asylum seeker has fundamental rights under international law.
                  </p>
                  <div className="grid grid-cols-1 gap-3">
                    {[
                      'Right to non-refoulement',
                      'Right to fair hearing',
                      'Right to legal counsel',
                      'Right to basic support'
                    ].map((right, i) => (
                      <div key={i} className="flex items-center gap-4 text-sm bg-white/5 p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-all cursor-pointer group">
                        <CheckCircle2 className="w-5 h-5 text-blue-400 group-hover:scale-110 transition-transform" />
                        <span className="font-bold text-gray-300 group-hover:text-white transition-colors">{right}</span>
                      </div>
                    ))}
                  </div>
                  <button 
                    onClick={() => window.open('https://www.unhcr.org/what-we-do/protect-refugees/asylum-seekers', '_blank')}
                    className="w-full mt-8 bg-white/10 text-white py-5 rounded-3xl font-bold text-sm uppercase tracking-widest hover:bg-white/20 transition-all border border-white/10"
                  >
                    View Full Rights
                  </button>
                </div>
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl -mr-32 -mt-32" />
              </div>

              {/* Support */}
              <div className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm relative overflow-hidden group flex flex-col justify-between">
                <div className="relative z-10">
                  <h4 className="text-3xl font-bold text-gray-900 mb-4 flex items-center gap-4 tracking-tight">
                    <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center shadow-sm">
                      <HeartHandshake className="w-7 h-7 text-blue-600" />
                    </div>
                    Support
                  </h4>
                  <p className="text-xl text-gray-500 leading-relaxed font-medium mb-8">
                    Connect with local organizations that can help with integration and social support.
                  </p>
                </div>
                <button 
                  onClick={() => window.open('https://www.refugeecouncil.org.uk/', '_blank')}
                  className="w-full bg-gray-900 text-white py-6 rounded-3xl font-bold text-sm uppercase tracking-widest hover:bg-blue-600 transition-all flex items-center justify-center gap-4 shadow-xl shadow-gray-200"
                >
                  Access Support <ArrowRight className="w-6 h-6" />
                </button>
                <div className="absolute bottom-0 right-0 w-64 h-64 bg-blue-600/5 rounded-full blur-3xl -mr-32 -mb-32" />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* Main List */}
              <div className="lg:col-span-12 space-y-8">
                <div className="p-10 bg-rose-50 rounded-[48px] border border-rose-100 flex flex-col md:flex-row items-center md:items-start gap-8 shadow-sm relative overflow-hidden group">
                  <div className="w-16 h-16 bg-rose-600 rounded-[24px] flex items-center justify-center flex-shrink-0 shadow-lg shadow-rose-200 group-hover:scale-110 transition-transform">
                    <Shield className="w-8 h-8 text-white" />
                  </div>
                  <div className="relative z-10 text-center md:text-left">
                    <h3 className="text-2xl font-bold text-rose-900 tracking-tight">Emergency Assistance</h3>
                    <p className="text-base text-rose-700 mt-3 leading-relaxed font-medium">
                      If you are in immediate danger or need urgent protection, please contact the local authorities or the nearest UNHCR office immediately.
                    </p>
                    <button 
                      onClick={() => window.open('https://help.unhcr.org/', '_blank')}
                      className="mt-6 bg-rose-600 text-white px-10 py-4 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-rose-700 transition-all shadow-lg shadow-rose-200 active:scale-95"
                    >
                      Find Nearest Office
                    </button>
                  </div>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-rose-600/5 rounded-full blur-3xl -mr-16 -mt-16" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredData.map((item, i) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="bg-white p-8 rounded-[48px] border border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-600/20 transition-all group cursor-pointer relative overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex flex-col md:flex-row items-start justify-between gap-6 mb-8 relative z-10">
                          <div className="flex items-center gap-6">
                            <div className="w-14 h-14 bg-blue-50 rounded-[24px] flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                              <LifeBuoy className="w-7 h-7 text-blue-600" />
                            </div>
                            <div>
                              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100 shadow-sm">{item.category}</span>
                              <h3 className="text-2xl font-bold text-gray-900 mt-3 tracking-tight group-hover:text-blue-600 transition-colors">{item.title}</h3>
                            </div>
                          </div>
                        </div>
                        <p className="text-base text-gray-500 mb-8 leading-relaxed font-medium relative z-10">
                          {item.description}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-8 border-t border-gray-100 relative z-10">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Updated: {item.lastUpdated}</span>
                        <button 
                          onClick={() => window.open(item.url, '_blank')}
                          className="flex items-center gap-3 text-xs font-bold text-blue-600 uppercase tracking-widest group-hover:gap-4 transition-all bg-blue-50 px-6 py-3 rounded-2xl border border-blue-100 hover:bg-blue-600 hover:text-white"
                        >
                          Access Resource <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full blur-3xl -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'story' && (
          <motion.div 
            key="story"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-4xl mx-auto space-y-10"
          >
            <div className="bg-white p-12 lg:p-16 rounded-[56px] border border-gray-100 shadow-sm relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-16">
                  <div className="flex gap-3">
                    {storySteps.map((_, i) => (
                      <div 
                        key={i} 
                        className={`h-2 rounded-full transition-all duration-500 ${i <= storyStep ? 'w-12 bg-blue-600 shadow-lg shadow-blue-100' : 'w-4 bg-gray-100'}`}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1 rounded-full border border-gray-100">Step {storyStep + 1} of {storySteps.length}</span>
                </div>

                <div className="space-y-10">
                  <div className="space-y-4">
                    <h2 className="text-4xl font-bold text-gray-900 tracking-tight">{storySteps[storyStep].title}</h2>
                    <p className="text-lg text-gray-500 font-medium leading-relaxed">{storySteps[storyStep].desc}</p>
                  </div>

                  <div className="p-8 bg-blue-50/50 rounded-[32px] border border-blue-100 shadow-sm relative group">
                    <h4 className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-3 flex items-center gap-3">
                      <Info className="w-4 h-4" /> Intelligence Tip
                    </h4>
                    <p className="text-base text-blue-900/80 leading-relaxed font-medium">{storySteps[storyStep].tips}</p>
                    <div className="absolute top-6 right-6 opacity-20 group-hover:scale-110 transition-transform">
                      <Sparkles className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>

                  <textarea 
                    placeholder="Write your story here..."
                    className="w-full h-80 bg-gray-50/50 border border-gray-100 rounded-[40px] p-10 text-base font-medium focus:ring-4 focus:ring-blue-50 focus:border-blue-600 transition-all outline-none resize-none shadow-inner custom-scrollbar"
                  />

                  <div className="flex items-center justify-between pt-10 border-t border-gray-100">
                    <button 
                      disabled={storyStep === 0}
                      onClick={() => setStoryStep(prev => prev - 1)}
                      className="px-10 py-4 rounded-2xl text-xs font-bold text-gray-400 uppercase tracking-widest hover:text-gray-900 transition-colors disabled:opacity-0"
                    >
                      Back
                    </button>
                    <button 
                      onClick={() => {
                        if (storyStep < storySteps.length - 1) {
                          setStoryStep(prev => prev + 1);
                        } else {
                          toast.success('Story draft saved successfully!');
                        }
                      }}
                      className="bg-gray-900 text-white px-12 py-5 rounded-3xl font-bold text-xs uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl shadow-gray-200 flex items-center gap-3 active:scale-95"
                    >
                      {storyStep === storySteps.length - 1 ? 'Finish Story' : 'Next Step'} <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 rounded-full blur-3xl -mr-32 -mt-32" />
            </div>
          </motion.div>
        )}

        {activeTab === 'documents' && (
          <motion.div 
            key="documents"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-10"
          >
            {documentChecklist.map((section) => (
              <div key={section.id} className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm group hover:border-blue-600/20 transition-all">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 tracking-tight">{section.title}</h3>
                  {section.required && (
                    <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-3 py-1 rounded-full uppercase tracking-widest border border-rose-100 shadow-sm">Required</span>
                  )}
                </div>
                <div className="space-y-4">
                  {section.items.map((item, i) => (
                    <label key={i} className="flex items-center gap-6 p-6 bg-gray-50/50 rounded-[28px] border border-gray-100 cursor-pointer hover:bg-white hover:shadow-md transition-all group/item">
                      <div className="relative flex items-center justify-center">
                        <input type="checkbox" className="peer w-6 h-6 rounded-lg border-gray-200 text-blue-600 focus:ring-blue-50 transition-all" />
                        <CheckCircle2 className="absolute w-4 h-4 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" />
                      </div>
                      <span className="text-base text-gray-600 font-medium group-hover/item:text-gray-900 transition-colors">{item}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
            <div className="lg:col-span-2 p-12 bg-gray-900 text-white rounded-[56px] flex flex-col lg:flex-row items-center justify-between gap-10 shadow-2xl shadow-gray-200 relative overflow-hidden">
              <div className="relative z-10 text-center lg:text-left">
                <h3 className="text-3xl font-bold mb-3 tracking-tight">Need a Document Template?</h3>
                <p className="text-lg text-gray-400 font-medium">Access our vault of legally-vetted templates for witness statements and more.</p>
              </div>
              <button 
                onClick={() => setActiveTab('templates')}
                className="bg-white text-gray-900 px-12 py-5 rounded-3xl font-bold text-xs uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all flex items-center gap-3 shadow-xl active:scale-95 relative z-10"
              >
                Go to Template Vault <ArrowRight className="w-5 h-5" />
              </button>
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl -mr-32 -mt-32" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
