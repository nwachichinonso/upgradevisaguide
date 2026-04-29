import { useState } from 'react';
import { Search, MapPin, TrendingUp, ChevronRight, Globe, Sparkles, CheckCircle2, ArrowRight, ArrowLeft, FileText, ClipboardCheck, Info, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

const prPathways = [
  { 
    id: 1, 
    country: 'Canada', 
    title: 'Express Entry', 
    description: 'The fastest way for skilled workers to gain permanent residency in Canada.', 
    difficulty: 'Medium', 
    processingTime: '6-12 Months', 
    successRate: '75%', 
    url: '#',
    details: {
      overview: 'Express Entry is an online system used by the Canadian government to manage applications for permanent residence from skilled workers.',
      requirements: [
        'At least 1 year of continuous full-time work experience',
        'Language proficiency (CLB 7 or higher)',
        'Educational Credential Assessment (ECA)',
        'Sufficient settlement funds'
      ],
      steps: [
        'Check eligibility and get ECA',
        'Take language tests (IELTS/CELPIP)',
        'Create an Express Entry profile',
        'Receive an Invitation to Apply (ITA)',
        'Submit full application and documents'
      ]
    }
  },
  { 
    id: 2, 
    country: 'Australia', 
    title: 'Skilled Independent (189)', 
    description: 'A points-tested visa for skilled workers who are not sponsored.', 
    difficulty: 'High', 
    processingTime: '12-18 Months', 
    successRate: '60%', 
    url: '#',
    details: {
      overview: 'The Skilled Independent visa (subclass 189) is for points-tested skilled workers who are not sponsored by an employer or family member or nominated by a state or territory government.',
      requirements: [
        'Occupation on the relevant skilled occupation list',
        'Suitable skills assessment for the occupation',
        'At least 65 points on the points test',
        'Under 45 years of age'
      ],
      steps: [
        'Check occupation list and skills assessment',
        'Submit Expression of Interest (EOI) via SkillSelect',
        'Wait for invitation to apply',
        'Apply for the visa within 60 days of invitation'
      ]
    }
  },
  { 
    id: 3, 
    country: 'Germany', 
    title: 'EU Blue Card', 
    description: 'A residency permit for highly qualified non-EU nationals to work in Germany.', 
    difficulty: 'Low', 
    processingTime: '3-6 Months', 
    successRate: '90%', 
    url: '#',
    details: {
      overview: 'The EU Blue Card is a residence permit for university graduates from outside the EU who wish to take up highly qualified employment in Germany.',
      requirements: [
        'A German or recognized foreign university degree',
        'An employment contract or binding job offer',
        'Minimum annual gross salary of €45,300 (2024)',
        'Health insurance coverage'
      ],
      steps: [
        'Find a job in Germany meeting salary requirements',
        'Apply for a visa at the German embassy (if outside EU)',
        'Enter Germany and start working',
        'Apply for the Blue Card at the local Foreigners\' Authority'
      ]
    }
  },
  { 
    id: 4, 
    country: 'New Zealand', 
    title: 'Skilled Migrant Category', 
    description: 'A points-based system for skilled workers to live and work in NZ.', 
    difficulty: 'Medium', 
    processingTime: '9-15 Months', 
    successRate: '65%', 
    url: '#',
    details: {
      overview: 'The Skilled Migrant Category Resident Visa is for people who have the skills to contribute to New Zealand\'s economic growth.',
      requirements: [
        'Under 55 years of age',
        'Meet health and character requirements',
        'English language proficiency',
        'At least 6 points from skilled work, qualifications, or income'
      ],
      steps: [
        'Check eligibility and points',
        'Submit an Expression of Interest (EOI)',
        'Receive an Invitation to Apply (ITA)',
        'Submit residency application'
      ]
    }
  },
  { 
    id: 5, 
    country: 'Portugal', 
    title: 'D7 Visa', 
    description: 'A residency visa for retirees or people with passive income.', 
    difficulty: 'Low', 
    processingTime: '4-8 Months', 
    successRate: '85%', 
    url: '#',
    details: {
      overview: 'The D7 Visa, also known as the Passive Income Visa, is ideal for non-EU citizens who have a stable income from pensions, rentals, or investments.',
      requirements: [
        'Proof of stable passive income (min. €820/month)',
        'Clean criminal record',
        'Proof of accommodation in Portugal',
        'NIF (Portuguese tax number) and bank account'
      ],
      steps: [
        'Obtain NIF and open Portuguese bank account',
        'Gather documents and proof of income',
        'Apply for D7 visa at Portuguese consulate',
        'Travel to Portugal and attend SEF/AIMA appointment'
      ]
    }
  },
];

import { useAuth } from '../App';

export default function PRPathways() {
  const { setActiveTab, t } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('All');
  const [view, setView] = useState<'list' | 'guide' | 'eligibility'>('list');
  const [selectedPathway, setSelectedPathway] = useState<typeof prPathways[0] | null>(null);
  const [eligibilityForm, setEligibilityForm] = useState({
    age: '',
    education: '',
    experience: '',
    english: ''
  });
  const [eligibilityResult, setEligibilityResult] = useState<{ score: number; status: string } | null>(null);

  const countries = ['All', ...new Set(prPathways.map(p => p.country))];

  const filteredData = prPathways.filter(item => {
    const matchesSearch = item.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCountry = selectedCountry === 'All' || item.country === selectedCountry;
    return matchesSearch && matchesCountry;
  });

  const handleViewGuide = (pathway: typeof prPathways[0]) => {
    setSelectedPathway(pathway);
    setView('guide');
    window.scrollTo(0, 0);
  };

  const handleCheckEligibility = (pathway: typeof prPathways[0]) => {
    setSelectedPathway(pathway);
    setEligibilityResult(null);
    setEligibilityForm({ age: '', education: '', experience: '', english: '' });
    setView('eligibility');
    window.scrollTo(0, 0);
  };

  const calculateScore = () => {
    if (!eligibilityForm.age || !eligibilityForm.education || !eligibilityForm.experience || !eligibilityForm.english) {
      toast.error('Please fill in all fields');
      return;
    }

    let score = 0;
    // Age points
    if (eligibilityForm.age === '25-32') score += 30;
    else if (eligibilityForm.age === '18-24' || eligibilityForm.age === '33-44') score += 25;
    
    // Education points
    if (eligibilityForm.education === "Master's or PhD") score += 25;
    else if (eligibilityForm.education === "Bachelor's Degree") score += 15;
    
    // Experience points
    if (eligibilityForm.experience === '5+') score += 15;
    else if (eligibilityForm.experience === '3-5') score += 10;
    
    // English points
    if (eligibilityForm.english === 'Expert (8.0+)') score += 20;
    else if (eligibilityForm.english === 'Very Good (7.0-7.5)') score += 10;

    let status = 'Low Eligibility';
    if (score >= 65) status = 'Highly Eligible';
    else if (score >= 50) status = 'Eligible';

    setEligibilityResult({ score, status });
  };

  const renderGuide = () => {
    if (!selectedPathway) return null;
    return (
      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="space-y-10"
      >
        <button 
          onClick={() => setView('list')}
          className="flex items-center gap-2 text-gray-500 font-bold text-xs uppercase tracking-widest hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> {t('backToPathways')}
        </button>

        <div className="bg-white p-8 lg:p-12 rounded-[40px] border border-gray-100 shadow-sm space-y-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-full text-blue-600 text-[10px] font-bold uppercase tracking-widest border border-blue-100">
                <Globe className="w-3 h-3" /> {selectedPathway.country}
              </div>
              <h2 className="text-4xl font-bold text-gray-900 tracking-tight">{selectedPathway.title}</h2>
              <p className="text-lg text-gray-500 font-medium max-w-2xl">{selectedPathway.description}</p>
            </div>
            <div className="flex flex-col items-start md:items-end gap-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('successRate')}</span>
              <span className="text-3xl font-bold text-blue-600">{selectedPathway.successRate}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 flex items-center gap-4">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Processing Time</p>
                <p className="font-bold text-gray-900">{selectedPathway.processingTime}</p>
              </div>
            </div>
            <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 flex items-center gap-4">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                <TrendingUp className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Difficulty</p>
                <p className="font-bold text-gray-900">{selectedPathway.difficulty}</p>
              </div>
            </div>
            <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 flex items-center gap-4">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                <Sparkles className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Pathway Type</p>
                <p className="font-bold text-gray-900">Permanent Residency</p>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <section className="space-y-4">
              <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <Info className="w-6 h-6 text-blue-600" /> {t('overview')}
              </h3>
              <p className="text-gray-600 leading-relaxed font-medium">
                {selectedPathway.details.overview}
              </p>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <section className="space-y-4">
                <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                  <ClipboardCheck className="w-6 h-6 text-blue-600" /> {t('keyRequirements')}
                </h3>
                <ul className="space-y-3">
                  {selectedPathway.details.requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-3 text-gray-600 font-medium">
                      <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                      {req}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-4">
                <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                  <FileText className="w-6 h-6 text-blue-600" /> {t('applicationSteps')}
                </h3>
                <div className="space-y-4 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-blue-100">
                  {selectedPathway.details.steps.map((step, i) => (
                    <div key={i} className="flex items-start gap-4 relative">
                      <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-[10px] font-bold text-white z-10 shrink-0">
                        {i + 1}
                      </div>
                      <p className="text-gray-600 font-medium pt-0.5">{step}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>

          <div className="pt-10 border-t border-gray-100 flex flex-col sm:flex-row gap-4">
            <button 
              onClick={() => setView('eligibility')}
              className="flex-1 bg-blue-600 text-white py-5 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
            >
              {t('checkMyEligibility')}
            </button>
            <button 
              onClick={() => setActiveTab('expert')}
              className="flex-1 bg-gray-900 text-white py-5 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-gray-800 transition-all"
            >
              {t('consultWithExpert')}
            </button>
          </div>
        </div>
      </motion.div>
    );
  };

  const renderEligibility = () => {
    if (!selectedPathway) return null;
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="space-y-10"
      >
        <button 
          onClick={() => setView('guide')}
          className="flex items-center gap-2 text-gray-500 font-bold text-xs uppercase tracking-widest hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> {t('backToGuide')}
        </button>

        <div className="bg-white p-8 lg:p-12 rounded-[40px] border border-gray-100 shadow-sm max-w-3xl mx-auto space-y-10">
          <div className="text-center space-y-4">
            <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center mx-auto shadow-sm">
              <ClipboardCheck className="w-10 h-10 text-blue-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">{t('eligibilityChecker')}</h2>
            <p className="text-gray-500 font-medium">Find out if you qualify for the {selectedPathway.title} pathway in {selectedPathway.country}.</p>
          </div>

          <div className="space-y-8">
            {!eligibilityResult ? (
              <>
                <div className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('whatIsYourAge')}</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {['18-24', '25-32', '33-44', '45+'].map(ageRange => (
                        <button 
                          key={ageRange} 
                          onClick={() => setEligibilityForm(prev => ({ ...prev, age: ageRange }))}
                          className={`py-3 rounded-xl border text-sm font-bold transition-all ${
                            eligibilityForm.age === ageRange 
                              ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200' 
                              : 'border-gray-100 text-gray-600 hover:border-blue-600 hover:text-blue-600'
                          }`}
                        >
                          {ageRange}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('highestEducation')}</label>
                    <select 
                      value={eligibilityForm.education}
                      onChange={(e) => setEligibilityForm(prev => ({ ...prev, education: e.target.value }))}
                      className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-4 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-600/20"
                    >
                      <option value="">Select Education</option>
                      <option value="Master's or PhD">Master's or PhD</option>
                      <option value="Bachelor's Degree">Bachelor's Degree</option>
                      <option value="Post-Secondary Diploma">Post-Secondary Diploma</option>
                      <option value="High School">High School</option>
                    </select>
                  </div>

                  <div className="space-y-3">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('yearsOfExperience')}</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {['0-1', '1-3', '3-5', '5+'].map(expRange => (
                        <button 
                          key={expRange} 
                          onClick={() => setEligibilityForm(prev => ({ ...prev, experience: expRange }))}
                          className={`py-3 rounded-xl border text-sm font-bold transition-all ${
                            eligibilityForm.experience === expRange 
                              ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200' 
                              : 'border-gray-100 text-gray-600 hover:border-blue-600 hover:text-blue-600'
                          }`}
                        >
                          {expRange}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('englishProficiency')}</label>
                    <select 
                      value={eligibilityForm.english}
                      onChange={(e) => setEligibilityForm(prev => ({ ...prev, english: e.target.value }))}
                      className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-4 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-600/20"
                    >
                      <option value="">Select Score Range</option>
                      <option value="Expert (8.0+)">Expert (8.0+)</option>
                      <option value="Very Good (7.0-7.5)">Very Good (7.0-7.5)</option>
                      <option value="Competent (6.0-6.5)">Competent (6.0-6.5)</option>
                      <option value="Basic (Below 6.0)">Basic (Below 6.0)</option>
                    </select>
                  </div>
                </div>

                <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100 flex items-start gap-4">
                  <AlertCircle className="w-6 h-6 text-blue-600 shrink-0 mt-1" />
                  <p className="text-sm text-blue-800 font-medium leading-relaxed">
                    This is a preliminary check. Official eligibility is determined by the respective government immigration authorities.
                  </p>
                </div>

                <button 
                  onClick={calculateScore}
                  className="w-full bg-gray-900 text-white py-5 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl shadow-gray-200"
                >
                  {t('calculateScore')}
                </button>
              </>
            ) : (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center space-y-8 py-6"
              >
                <div className="space-y-2">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Your Estimated Score</p>
                  <div className="text-6xl font-black text-blue-600">{eligibilityResult.score}</div>
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold border ${
                    eligibilityResult.status === 'Highly Eligible' ? 'bg-green-50 text-green-600 border-green-100' :
                    eligibilityResult.status === 'Eligible' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                    'bg-orange-50 text-orange-600 border-orange-100'
                  }`}>
                    {eligibilityResult.status}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button 
                    onClick={() => setActiveTab('expert')}
                    className="bg-blue-600 text-white py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                  >
                    Talk to an Expert
                  </button>
                  <button 
                    onClick={() => setEligibilityResult(null)}
                    className="bg-gray-100 text-gray-600 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-gray-200 transition-all"
                  >
                    Recalculate
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-10 space-y-10">
      <AnimatePresence mode="wait">
        {view === 'list' ? (
          <motion.div 
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-10"
          >
            <header className="flex flex-col items-start gap-8">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-full text-blue-600 text-[10px] font-bold uppercase tracking-widest border border-blue-100">
                  <Globe className="w-3 h-3" /> {t('globalPRPathways')}
                </div>
                <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight">
                  {t('prPathways')} <span className="text-blue-600">2026</span>
                </h1>
                <p className="text-lg text-gray-500 font-medium max-w-xl">
                  {t('prPathwaysDesc')}
                </p>
              </div>
              
              <div className="flex flex-col md:flex-row gap-4 w-full">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder={t('searchPR')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-white border border-gray-100 rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-blue-600/20 transition-all outline-none shadow-sm"
                  />
                </div>
                
                <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 custom-scrollbar">
                  {countries.map(country => (
                    <button
                      key={country}
                      onClick={() => setSelectedCountry(country)}
                      className={`px-6 py-3 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                        selectedCountry === country 
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                          : 'bg-white text-gray-500 border border-gray-100 hover:border-blue-200'
                      }`}
                    >
                      {country}
                    </button>
                  ))}
                </div>
              </div>
            </header>

            <div className="space-y-10">
              <div className="space-y-8">
                {filteredData.length > 0 ? (
                  filteredData.map((item, i) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm hover:shadow-md transition-all group hover:border-blue-600"
                    >
                      <div className="flex flex-col items-start gap-6 mb-8">
                        <div className="flex flex-col items-start gap-5">
                          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                            <MapPin className="w-8 h-8 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="text-2xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors tracking-tight">{item.title}</h3>
                            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-gray-400 mt-2">
                              <span className="flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded-lg"><Globe className="w-3.5 h-3.5" /> {item.country}</span>
                              <span className="flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded-lg"><TrendingUp className="w-3.5 h-3.5" /> Success: {item.successRate}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-left">
                          <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">Processing Time</p>
                          <p className="text-xl font-bold text-gray-900">{item.processingTime}</p>
                        </div>
                      </div>
                      
                      <p className="text-gray-500 mb-10 leading-relaxed font-medium">
                        {item.description}
                      </p>

                      <div className="flex flex-col items-start gap-6 pt-8 border-t border-gray-100">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100">Difficulty: {item.difficulty}</span>
                        </div>
                        <div className="flex gap-4 w-full">
                          <button 
                            onClick={() => handleViewGuide(item)}
                            className="flex-1 flex items-center justify-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-widest group-hover:gap-3 transition-all bg-blue-50 py-4 rounded-2xl border border-blue-100 hover:bg-blue-600 hover:text-white"
                          >
                            View Full Guide <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleCheckEligibility(item)}
                            className="flex-1 bg-gray-900 text-white py-4 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg shadow-gray-200"
                          >
                            Check Eligibility
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="bg-white p-12 rounded-[40px] border border-dashed border-gray-200 text-center space-y-4">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto">
                      <Search className="w-8 h-8 text-gray-300" />
                    </div>
                    <p className="text-gray-500 font-medium">No pathways found for your criteria.</p>
                    <button 
                      onClick={() => {setSearchTerm(''); setSelectedCountry('All');}}
                      className="text-blue-600 font-bold text-xs uppercase tracking-widest"
                    >
                      Clear Filters
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-gray-900 p-10 rounded-[40px] text-white shadow-2xl shadow-gray-200 relative overflow-hidden group">
                  <div className="relative z-10">
                    <h3 className="text-2xl font-bold mb-4 flex items-center gap-3 tracking-tight text-white">
                      <Sparkles className="w-6 h-6 text-blue-400" /> PR Trends 2026
                    </h3>
                    <p className="text-gray-400 text-sm leading-relaxed mb-10 font-medium">
                      Countries like Germany and Portugal are making it easier for skilled workers to gain residency.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        'Germany: New Points System',
                        'Portugal: Digital Nomad PR',
                        'Canada: Category-Based Draws',
                        'Australia: State Nomination'
                      ].map((trend, i) => (
                        <div key={i} className="flex items-center gap-3 text-xs bg-white/5 p-3 rounded-xl border border-white/10 hover:bg-white/10 transition-all cursor-pointer group">
                          <CheckCircle2 className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
                          <span className="font-bold text-gray-300 group-hover:text-white transition-colors">{trend}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full blur-3xl -mr-16 -mt-16" />
                </div>

                <div className="bg-white p-10 rounded-[40px] border border-gray-100 shadow-sm relative overflow-hidden group">
                  <div className="relative z-10">
                    <h4 className="font-bold text-xl text-gray-900 mb-4 tracking-tight">Expert Advice</h4>
                    <p className="text-gray-500 text-sm leading-relaxed mb-10 font-medium">
                      Permanent residency is a long-term goal. Start by choosing the right visa that leads to PR.
                    </p>
                    <button 
                      onClick={() => setActiveTab('expert')}
                      className="w-full bg-blue-50 text-blue-600 py-5 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center gap-3 border border-blue-100"
                    >
                      Talk to an Expert <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="absolute bottom-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full blur-3xl -mr-16 -mb-16" />
                </div>
              </div>
            </div>
          </motion.div>
        ) : view === 'guide' ? (
          renderGuide()
        ) : (
          renderEligibility()
        )}
      </AnimatePresence>
    </div>
  );
}
