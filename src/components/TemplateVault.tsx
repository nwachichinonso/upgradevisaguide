import { useState } from 'react';
import { Search, FileText, Download, Eye, ChevronRight, CheckCircle2, Star, Info, FileSearch, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';

import { useAuth } from '../App';

export default function TemplateVault() {
  const { setActiveTab, t } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [previewTemplate, setPreviewTemplate] = useState<typeof templates[0] | null>(null);

  const templates = [
    { id: 1, title: t('sopTitle'), category: 'Student', format: 'DOCX', downloads: 1240, rating: 4.9, description: t('sopDesc') },
    { id: 2, title: t('visitorCoverTitle'), category: 'Visitor', format: 'PDF', downloads: 890, rating: 4.8, description: t('visitorCoverDesc') },
    { id: 3, title: t('empVerifyTitle'), category: 'Work', format: 'DOCX', downloads: 560, rating: 5.0, description: t('empVerifyDesc') },
    { id: 4, title: t('invitationTitle'), category: 'Visitor', format: 'PDF', downloads: 2100, rating: 4.7, description: t('invitationDesc') },
    { id: 5, title: t('businessPlanTitle'), category: 'Business', format: 'DOCX', downloads: 780, rating: 4.9, description: t('businessPlanDesc') },
  ];

  const filteredData = templates.filter(item => 
    item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTemplateContent = (id: number) => {
    const date = new Date().toLocaleDateString();
    switch (id) {
      case 1: return `STATEMENT OF PURPOSE\n--------------------\nDate: ${date}\n\nTo the Admissions Committee,\n\nI am writing to formally express my interest in the [Program Name] at [University Name].\n\n[Body of SOP]\n\nSincerely,\n[Your Name]`;
      case 2: return `COVER LETTER FOR VISITOR VISA\n-----------------------------\nDate: ${date}\n\nTo: The Visa Officer,\n\nSubject: Application for Visitor Visa\n\nDear Sir/Madam,\n\nI am writing to apply for a visitor visa to travel to [Country] from [Start Date] to [End Date].\n\n[Body of Letter]\n\nSincerely,\n[Your Name]`;
      case 3: return `EMPLOYMENT VERIFICATION LETTER\n------------------------------\nDate: ${date}\n\nTo Whom It May Concern,\n\nThis letter is to confirm that [Employee Name] is currently employed at [Company Name] as a [Job Title].\n\n[Body of Letter]\n\nBest Regards,\n[HR Manager Name]`;
      case 4: return `INVITATION LETTER FOR FAMILY\n----------------------------\nDate: ${date}\n\nTo: The Visa Officer,\n\nDear Sir/Madam,\n\nI, [Your Name], residing at [Your Address], would like to invite my [Relationship], [Guest Name], to visit me in [Country].\n\n[Body of Letter]\n\nSincerely,\n[Your Name]`;
      case 5: return `BUSINESS PLAN FOR STARTUP VISA\n------------------------------\nDate: ${date}\n\nEXECUTIVE SUMMARY\n-----------------\nProject Name: [Startup Name]\n\n1. Business Overview: [Brief description]\n2. Market Analysis: [Target market]\n\n[Full Business Plan Outline]`;
      default: return `VISA READINESS CERTIFICATE\n-------------------------\nDate: ${date}\nStatus: Verified`;
    }
  };

  const generateDocument = (template: typeof templates[0]) => {
    const content = getTemplateContent(template.id);
    const blob = new Blob([content.trim()], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${template.title.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`${template.title} generated and downloaded successfully!`);
  };

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-10 space-y-12 bg-slate-50/50 min-h-screen rounded-[48px]">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl lg:text-5xl font-serif font-medium text-slate-900 tracking-tight">{t('templateVault')}</h1>
          <p className="text-lg text-slate-500 font-medium max-w-xl">{t('templateVaultDesc')}</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder={t('searchTemplates')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium focus:ring-4 focus:ring-accent/5 transition-all outline-none shadow-sm placeholder:text-slate-400"
            />
          </div>
        </div>
      </header>

      {/* Main List */}
      <div className="space-y-6">
        {filteredData.map((template, i) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white p-10 rounded-[40px] border border-slate-100 shadow-sm hover:shadow-xl hover:border-accent/10 transition-all group relative overflow-hidden"
          >
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-8">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-accent/5 transition-colors shadow-inner">
                    <FileText className="w-8 h-8 text-slate-400 group-hover:text-accent transition-colors" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-serif font-medium text-slate-900 group-hover:text-accent transition-colors tracking-tight">{template.title}</h3>
                    <div className="flex items-center gap-4 text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">
                      <span className="flex items-center gap-1.5 bg-slate-50 px-3 py-1 rounded-full"><FileSearch className="w-3.5 h-3.5" /> {template.category}</span>
                      <span className="flex items-center gap-1.5"><Download className="w-3.5 h-3.5" /> {template.downloads}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1.5 text-amber-500 mb-2 justify-end">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="text-sm font-bold">{template.rating}</span>
                  </div>
                  <span className="bg-slate-900 text-white px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-slate-200">{template.format}</span>
                </div>
              </div>
              
              <p className="text-base text-slate-500 mb-10 leading-relaxed font-medium">
                {template.description}
              </p>

              <div className="flex items-center justify-between pt-8 border-t border-slate-50">
                <button 
                  onClick={() => setPreviewTemplate(template)}
                  className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-all group/btn"
                >
                  <Eye className="w-5 h-5 group-hover/btn:scale-110 transition-transform" /> Preview
                </button>
                <button 
                  onClick={() => generateDocument(template)}
                  className="bg-slate-900 text-white px-10 py-4 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-accent transition-all shadow-xl shadow-slate-200 flex items-center gap-3 active:scale-95"
                >
                  <Download className="w-4 h-4" /> Download Template
                </button>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full blur-3xl -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity" />
          </motion.div>
        ))}
      </div>

      {/* Horizontal Section Below Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-slate-900 p-12 rounded-[48px] text-white shadow-2xl shadow-slate-200 relative overflow-hidden group">
          <div className="relative z-10">
            <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center mb-8 group-hover:rotate-12 transition-transform shadow-xl">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-3xl font-serif font-medium mb-4 tracking-tight text-white">AI Template Architect</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-10 font-medium">
              Can't find the specific protocol? Our neural engine can architect a custom template tailored to your unique jurisdictional requirements.
            </p>
            <button 
              onClick={() => setActiveTab('chat')}
              className="w-full bg-accent text-white py-6 rounded-3xl font-bold text-sm uppercase tracking-widest hover:bg-accent-dark transition-all shadow-xl shadow-accent/20"
            >
              Initialize AI Generation
            </button>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl -mr-32 -mt-32" />
        </div>

        <div className="bg-white p-10 rounded-[40px] border border-slate-100 shadow-sm">
          <h4 className="font-serif font-medium text-xl text-slate-900 mb-6 tracking-tight">Quality Assurance</h4>
          <div className="space-y-6">
            {[
              'Legally reviewed by consular experts.',
              'Optimized for high success rates.',
              'Dynamic field customization.',
              'Updated for 2026 global protocols.'
            ].map((tip, i) => (
              <div key={i} className="flex gap-4 text-sm text-slate-500 leading-relaxed font-medium">
                <div className="w-6 h-6 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4 text-accent" />
                </div>
                {tip}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm">
          <div className="bg-white p-10 rounded-[40px] max-w-2xl w-full max-h-[80vh] overflow-y-auto shadow-2xl">
            <h2 className="text-2xl font-serif font-medium mb-6 text-slate-900">{previewTemplate.title}</h2>
            <pre className="text-sm text-slate-600 bg-slate-50 p-6 rounded-2xl whitespace-pre-wrap font-mono border border-slate-100">{getTemplateContent(previewTemplate.id)}</pre>
            <button 
              onClick={() => setPreviewTemplate(null)} 
              className="mt-8 w-full bg-slate-900 text-white py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-slate-800 transition-all"
            >
              Close Preview
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
