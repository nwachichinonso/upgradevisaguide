import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Target,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Minus,
  Sparkles,
  ArrowRight,
  RefreshCcw,
  Download,
  Shield,
  Clock,
  FileText,
  Upload,
  Loader2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useAuth } from '../App';
import { toast } from 'sonner';
import { allCountries } from '../data/countries';
import { safeGenerateContent } from '../lib/ai';
import { supabase } from '../lib/supabase';

interface PredictionResult {
  success_score: number;
  positive_factors: string[];
  negative_factors: string[];
  neutral_factors: string[];
  recommendations: string[];
  analysis: string;
}

interface FormData {
  destination_country: string;
  origin_country: string;
  visa_type: string;
  age: string;
  gender: string;
  education: string;
  employment_status: string;
  annual_income: string;
  savings: string;
  travel_history: string;
  previous_refusals: string;
  family_ties: string;
  purpose_detailed: string;
}

const visaTypes = [
  'Tourist Visa',
  'Student Visa',
  'Work Visa',
  'Business Visa',
  'Family Visit Visa',
  'Digital Nomad Visa',
  'Investor Visa',
  'Transit Visa'
];

const educationLevels = [
  'High School',
  'Bachelor\'s Degree',
  'Master\'s Degree',
  'PhD/Doctorate',
  'Professional Certification',
  'Vocational Training'
];

const employmentStatuses = [
  'Employed Full-time',
  'Employed Part-time',
  'Self-employed',
  'Business Owner',
  'Student',
  'Unemployed',
  'Retired',
  'Homemaker'
];

export default function VisaSuccessPredictor() {
  const { user, profile, t, incrementUsage } = useAuth();
  const [step, setStep] = useState<'form' | 'analyzing' | 'result'>('form');
  const [searchDestination, setSearchDestination] = useState('');
  const [searchOrigin, setSearchOrigin] = useState('');
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    destination_country: '',
    origin_country: '',
    visa_type: 'Tourist Visa',
    age: '',
    gender: '',
    education: '',
    employment_status: '',
    annual_income: '',
    savings: '',
    travel_history: 'None',
    previous_refusals: 'No',
    family_ties: 'No',
    purpose_detailed: ''
  });

  const filteredDestinations = allCountries.filter(c =>
    c.name.toLowerCase().includes(searchDestination.toLowerCase())
  );

  const filteredOrigins = allCountries.filter(c =>
    c.name.toLowerCase().includes(searchOrigin.toLowerCase())
  );

  const analyzeVisaSuccess = async () => {
    if (!user) {
      toast.error('Please sign in to use the Visa Success Predictor');
      return;
    }

    // Validate required fields
    if (!formData.destination_country || !formData.origin_country || !formData.age || !formData.education || !formData.employment_status) {
      toast.error('Please fill in all required fields');
      return;
    }

    setStep('analyzing');
    setExpandedSection(null);

    try {
      // Increment usage
      await incrementUsage('visa_success_predictor');

      const prompt = `Analyze visa success probability for the following applicant:

DESTINATION: ${formData.destination_country}
ORIGIN: ${formData.origin_country}
VISA TYPE: ${formData.visa_type}

APPLICANT PROFILE:
- Age: ${formData.age}
- Gender: ${formData.gender}
- Education: ${formData.education}
- Employment: ${formData.employment_status}
- Annual Income: $${formData.annual_income} USD
- Savings: $${formData.savings} USD
- Travel History: ${formData.travel_history}
- Previous Visa Refusals: ${formData.previous_refusals}
- Family Ties in Destination: ${formData.family_ties}
- Purpose: ${formData.purpose_detailed}

Provide a comprehensive visa success analysis in JSON format with the following structure:
{
  "success_score": number (0-100),
  "positive_factors": string[] (2-4 factors that strengthen the application),
  "negative_factors": string[] (0-3 factors that weaken the application),
  "neutral_factors": string[] (0-2 contextual factors),
  "recommendations": string[] (3-5 actionable steps to improve success chances),
  "analysis": string (2-3 paragraph detailed assessment)
}

Be realistic and specific. Consider factors like:
- Economic ties to home country
- Travel history and passport strength
- Purpose clarity and documentation requirements
- Current bilateral relations
- Typical approval rates for this route`;

      const response = await safeGenerateContent({
        systemPrompt: 'You are an expert immigration analyst with deep knowledge of global visa policies. Provide honest, data-driven assessments. Always be constructive - even when pointing out weaknesses, suggest how to address them.',
        userPrompt: prompt,
        endpoint: '/api/visa-predict'
      });

      // Parse the response
      let parsedResponse: PredictionResult;
      try {
        // Try to extract JSON from the response
        const jsonMatch = response.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsedResponse = JSON.parse(jsonMatch[0]);
        } else {
          parsedResponse = JSON.parse(response);
        }
      } catch {
        // Fallback: create a basic response from the text
        parsedResponse = {
          success_score: 50,
          positive_factors: ['Incomplete analysis - please consult an expert'],
          negative_factors: [],
          neutral_factors: [],
          recommendations: ['Please try again with more specific information'],
          analysis: response
        };
      }

      setPrediction(parsedResponse);

      // Save prediction to database
      try {
        await supabase.from('visa_predictions').insert({
          user_id: user.id,
          destination_country: formData.destination_country,
          origin_country: formData.origin_country,
          visa_type: formData.visa_type,
          success_score: parsedResponse.success_score,
          positive_factors: parsedResponse.positive_factors,
          negative_factors: parsedResponse.negative_factors,
          neutral_factors: parsedResponse.neutral_factors,
          recommendations: parsedResponse.recommendations,
          prediction_metadata: formData
        });
      } catch (dbError) {
        console.error('Failed to save prediction:', dbError);
      }

      setStep('result');
      toast.success('Visa success analysis complete!');
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error('Failed to analyze visa success. Please try again.');
      setStep('form');
      setExpandedSection(null);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600';
    if (score >= 60) return 'text-amber-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 60) return 'bg-amber-500';
    if (score >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent Chances';
    if (score >= 60) return 'Good Chances';
    if (score >= 40) return 'Moderate Chances';
    return 'Challenging';
  };

  const downloadPrediction = () => {
    const content = `
VISA SUCCESS PREDICTION REPORT
Generated: ${new Date().toLocaleString()}

APPLICANT PROFILE:
- Destination: ${formData.destination_country}
- Origin: ${formData.origin_country}
- Visa Type: ${formData.visa_type}
- Age: ${formData.age}
- Education: ${formData.education}
- Employment: ${formData.employment_status}

RESULTS:
Success Score: ${prediction?.success_score}/100 (${getScoreLabel(prediction?.success_score || 0)})

POSITIVE FACTORS:
${prediction?.positive_factors.map(f => `✓ ${f}`).join('\n')}

NEGATIVE FACTORS:
${prediction?.negative_factors.length ? prediction.negative_factors.map(f => `✗ ${f}`).join('\n') : 'None identified'}

RECOMMENDATIONS:
${prediction?.recommendations.map((r, i) => `${i + 1}. ${r}`).join('\n')}

ANALYSIS:
${prediction?.analysis}

---
This report is for informational purposes only and does not guarantee visa approval.
Consult with a licensed immigration attorney for legal advice.
    `.trim();

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `visa-prediction-${formData.destination_country}-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Report downloaded');
  };

  const resetForm = () => {
    setStep('form');
    setPrediction(null);
    setExpandedSection(null);
    setFormData({
      destination_country: '',
      origin_country: '',
      visa_type: 'Tourist Visa',
      age: '',
      gender: '',
      education: '',
      employment_status: '',
      annual_income: '',
      savings: '',
      travel_history: 'None',
      previous_refusals: 'No',
      family_ties: 'No',
      purpose_detailed: ''
    });
  };

  return (
    <div className="max-w-5xl mx-auto p-6 lg:p-10 space-y-10">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-widest mb-4 rounded-full border border-emerald-100">
          <Sparkles className="w-3 h-3" /> AI-Powered Analysis
        </div>
        <h1 className="text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
          Visa Success Predictor
        </h1>
        <p className="text-xl text-slate-500 font-medium max-w-2xl mx-auto">
          Get an AI-powered assessment of your visa approval chances before you apply
        </p>
      </div>

      <AnimatePresence mode="wait">
        {step === 'form' && (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-10"
          >
            {/* Step 1: Basic Info */}
            <div className="bg-white rounded-[48px] border border-slate-100 p-10 shadow-sm">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold">1</div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">Visa Information</h3>
                  <p className="text-slate-500 text-sm">Tell us about the visa you're applying for</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Destination Country */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Destination Country *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search country..."
                      value={searchDestination}
                      onChange={(e) => setSearchDestination(e.target.value)}
                      className="w-full bg-slate-50 border border-transparent rounded-2xl p-5 text-sm font-medium focus:bg-white focus:border-blue-600 transition-all outline-none"
                    />
                    {searchDestination && (
                      <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-100 rounded-2xl shadow-lg max-h-64 overflow-y-auto z-10">
                        {filteredDestinations.map((country) => (
                          <button
                            key={country.name}
                            onClick={() => {
                              setFormData({ ...formData, destination_country: country.name });
                              setSearchDestination('');
                            }}
                            className="w-full flex items-center gap-3 p-4 hover:bg-slate-50 transition-colors text-left"
                          >
                            <img
                              src={`https://flagcdn.com/w40/${country.code}.png`}
                              alt={country.name}
                              className="w-6 h-4 object-cover rounded-sm"
                              referrerPolicy="no-referrer"
                            />
                            <span className="text-sm font-medium text-slate-700">{country.name}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {formData.destination_country && (
                    <div className="flex items-center gap-2 text-emerald-600 text-xs font-bold">
                      <CheckCircle2 className="w-3 h-3" />
                      {formData.destination_country}
                    </div>
                  )}
                </div>

                {/* Origin Country */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Citizenship (Origin) *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search country..."
                      value={searchOrigin}
                      onChange={(e) => setSearchOrigin(e.target.value)}
                      className="w-full bg-slate-50 border border-transparent rounded-2xl p-5 text-sm font-medium focus:bg-white focus:border-blue-600 transition-all outline-none"
                    />
                    {searchOrigin && (
                      <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-100 rounded-2xl shadow-lg max-h-64 overflow-y-auto z-10">
                        {filteredOrigins.map((country) => (
                          <button
                            key={country.name}
                            onClick={() => {
                              setFormData({ ...formData, origin_country: country.name });
                              setSearchOrigin('');
                            }}
                            className="w-full flex items-center gap-3 p-4 hover:bg-slate-50 transition-colors text-left"
                          >
                            <img
                              src={`https://flagcdn.com/w40/${country.code}.png`}
                              alt={country.name}
                              className="w-6 h-4 object-cover rounded-sm"
                              referrerPolicy="no-referrer"
                            />
                            <span className="text-sm font-medium text-slate-700">{country.name}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {formData.origin_country && (
                    <div className="flex items-center gap-2 text-emerald-600 text-xs font-bold">
                      <CheckCircle2 className="w-3 h-3" />
                      {formData.origin_country}
                    </div>
                  )}
                </div>

                {/* Visa Type */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Visa Type *
                  </label>
                  <select
                    value={formData.visa_type}
                    onChange={(e) => setFormData({ ...formData, visa_type: e.target.value })}
                    className="w-full bg-slate-50 border border-transparent rounded-2xl p-5 text-sm font-medium focus:bg-white focus:border-blue-600 transition-all outline-none appearance-none"
                  >
                    {visaTypes.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                {/* Purpose */}
                <div className="space-y-3 md:col-span-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Purpose of Travel (Detailed)
                  </label>
                  <textarea
                    placeholder="Describe your travel purpose in detail. The more specific, the better our analysis."
                    value={formData.purpose_detailed}
                    onChange={(e) => setFormData({ ...formData, purpose_detailed: e.target.value })}
                    rows={3}
                    className="w-full bg-slate-50 border border-transparent rounded-2xl p-5 text-sm font-medium focus:bg-white focus:border-blue-600 transition-all outline-none resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Personal Info */}
            <div className="bg-white rounded-[48px] border border-slate-100 p-10 shadow-sm">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold">2</div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">Personal Information</h3>
                  <p className="text-slate-500 text-sm">Help us understand your profile better</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Age */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Age *
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 28"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="w-full bg-slate-50 border border-transparent rounded-2xl p-5 text-sm font-medium focus:bg-white focus:border-blue-600 transition-all outline-none"
                  />
                </div>

                {/* Gender */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Gender
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full bg-slate-50 border border-transparent rounded-2xl p-5 text-sm font-medium focus:bg-white focus:border-blue-600 transition-all outline-none"
                  >
                    <option value="">Select...</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>

                {/* Education */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Education Level *
                  </label>
                  <select
                    value={formData.education}
                    onChange={(e) => setFormData({ ...formData, education: e.target.value })}
                    className="w-full bg-slate-50 border border-transparent rounded-2xl p-5 text-sm font-medium focus:bg-white focus:border-blue-600 transition-all outline-none"
                  >
                    <option value="">Select...</option>
                    {educationLevels.map((level) => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>

                {/* Employment Status */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Employment Status *
                  </label>
                  <select
                    value={formData.employment_status}
                    onChange={(e) => setFormData({ ...formData, employment_status: e.target.value })}
                    className="w-full bg-slate-50 border border-transparent rounded-2xl p-5 text-sm font-medium focus:bg-white focus:border-blue-600 transition-all outline-none"
                  >
                    <option value="">Select...</option>
                    {employmentStatuses.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>

                {/* Annual Income */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Annual Income (USD)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 50000"
                    value={formData.annual_income}
                    onChange={(e) => setFormData({ ...formData, annual_income: e.target.value })}
                    className="w-full bg-slate-50 border border-transparent rounded-2xl p-5 text-sm font-medium focus:bg-white focus:border-blue-600 transition-all outline-none"
                  />
                </div>

                {/* Savings */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Total Savings (USD)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 20000"
                    value={formData.savings}
                    onChange={(e) => setFormData({ ...formData, savings: e.target.value })}
                    className="w-full bg-slate-50 border border-transparent rounded-2xl p-5 text-sm font-medium focus:bg-white focus:border-blue-600 transition-all outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Step 3: Travel History */}
            <div className="bg-white rounded-[48px] border border-slate-100 p-10 shadow-sm">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold">3</div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">Travel History & Ties</h3>
                  <p className="text-slate-500 text-sm">Your previous travel and connections</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Travel History */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Travel History
                  </label>
                  <select
                    value={formData.travel_history}
                    onChange={(e) => setFormData({ ...formData, travel_history: e.target.value })}
                    className="w-full bg-slate-50 border border-transparent rounded-2xl p-5 text-sm font-medium focus:bg-white focus:border-blue-600 transition-all outline-none"
                  >
                    <option value="None">No international travel</option>
                    <option value="Limited">1-2 countries visited</option>
                    <option value="Moderate">3-5 countries visited</option>
                    <option value="Extensive">6+ countries visited</option>
                    <option value="Strong">Traveled to visa-required countries (US, UK, Schengen)</option>
                  </select>
                </div>

                {/* Previous Refusals */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Previous Visa Refusals
                  </label>
                  <select
                    value={formData.previous_refusals}
                    onChange={(e) => setFormData({ ...formData, previous_refusals: e.target.value })}
                    className="w-full bg-slate-50 border border-transparent rounded-2xl p-5 text-sm font-medium focus:bg-white focus:border-blue-600 transition-all outline-none"
                  >
                    <option value="No">No previous refusals</option>
                    <option value="Yes - 1">Yes, 1 refusal</option>
                    <option value="Yes - 2+">Yes, 2+ refusals</option>
                  </select>
                </div>

                {/* Family Ties */}
                <div className="space-y-3 md:col-span-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Family Ties in Destination Country
                  </label>
                  <select
                    value={formData.family_ties}
                    onChange={(e) => setFormData({ ...formData, family_ties: e.target.value })}
                    className="w-full bg-slate-50 border border-transparent rounded-2xl p-5 text-sm font-medium focus:bg-white focus:border-blue-600 transition-all outline-none"
                  >
                    <option value="No">No family members</option>
                    <option value="Distant">Distant relatives (cousins, etc.)</option>
                    <option value="Close - Not Dependent">Close family (siblings, parents) - not dependent</option>
                    <option value="Close - Dependent">Close family - financially dependent</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Analyze Button */}
            <button
              onClick={analyzeVisaSuccess}
              disabled={!formData.destination_country || !formData.origin_country || !formData.age || !formData.education || !formData.employment_status}
              className={`w-full py-6 rounded-3xl font-bold text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-3 shadow-xl ${
                formData.destination_country && formData.origin_country && formData.age && formData.education && formData.employment_status
                  ? 'bg-gradient-to-r from-blue-600 to-emerald-600 text-white hover:from-blue-700 hover:to-emerald-700 shadow-blue-200'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Target className="w-5 h-5" />
              Analyze My Visa Success
            </button>
          </motion.div>
        )}

        {step === 'analyzing' && (
          <motion.div
            key="analyzing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-[600px] flex flex-col items-center justify-center bg-white rounded-[48px] border border-slate-100 shadow-sm"
          >
            <div className="relative mb-8">
              <div className="w-32 h-32 relative">
                <div className="absolute inset-0 border-4 border-blue-100 rounded-full" />
                <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Target className="w-12 h-12 text-blue-600 animate-pulse" />
                </div>
              </div>
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Analyzing Your Profile</h3>
            <p className="text-slate-500 font-medium text-center max-w-md">
              Our AI is comparing your profile against thousands of successful and refused applications for {formData.destination_country}...
            </p>
            <div className="mt-8 flex items-center gap-2 text-sm text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin" />
              This may take up to 30 seconds
            </div>
          </motion.div>
        )}

        {step === 'result' && prediction && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Score Card */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-[48px] p-10 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl -mr-48 -mt-48" />
              <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl -ml-48 -mb-48" />

              <div className="relative z-10">
                <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-8">
                  <div>
                    <h2 className="text-3xl font-bold mb-2">Your Visa Success Score</h2>
                    <p className="text-slate-400">
                      {formData.origin_country} → {formData.destination_country} ({formData.visa_type})
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={downloadPrediction}
                      className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-2xl text-sm font-bold uppercase tracking-widest transition-all flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" /> Download Report
                    </button>
                    <button
                      onClick={resetForm}
                      className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-2xl text-sm font-bold uppercase tracking-widest transition-all flex items-center gap-2"
                    >
                      <RefreshCcw className="w-4 h-4" /> New Analysis
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-8">
                  <div className="relative">
                    <div className="w-40 h-40 rounded-full border-8 border-slate-700 flex items-center justify-center">
                      <div className="text-center">
                        <div className={`text-5xl font-extrabold ${getScoreColor(prediction.success_score)}`}>
                          {prediction.success_score}
                        </div>
                        <div className="text-xs text-slate-400 uppercase tracking-widest mt-1">out of 100</div>
                      </div>
                    </div>
                    <div className={`absolute inset-0 rounded-full border-8 ${getScoreBg(prediction.success_score)} border-t-transparent animate-spin`} style={{ animationDuration: '2s' }} />
                  </div>
                  <div>
                    <div className={`text-3xl font-bold ${getScoreColor(prediction.success_score)} mb-2`}>
                      {getScoreLabel(prediction.success_score)}
                    </div>
                    <div className="max-w-md">
                      <p className="text-slate-400">
                        {expandedSection === 'analysis'
                          ? prediction.analysis
                          : prediction.analysis.length > 200
                            ? `${prediction.analysis.substring(0, 200)}...`
                            : prediction.analysis}
                      </p>
                      {prediction.analysis.length > 200 && (
                        <button
                          type="button"
                          onClick={() => setExpandedSection(expandedSection === 'analysis' ? null : 'analysis')}
                          className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all"
                        >
                          {expandedSection === 'analysis' ? 'Show less' : 'Show full analysis'}
                          {expandedSection === 'analysis' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Positive Factors */}
            <div className="bg-white rounded-[48px] border border-emerald-100 p-10 shadow-sm">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">Positive Factors</h3>
                  <p className="text-slate-500 text-sm">{prediction.positive_factors.length} factors working in your favor</p>
                </div>
              </div>
              <div className="space-y-4">
                {prediction.positive_factors.map((factor, i) => (
                  <div key={i} className="flex items-start gap-4 p-5 bg-emerald-50 rounded-2xl border border-emerald-100">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <p className="text-slate-700 font-medium">{factor}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Negative Factors */}
            <div className="bg-white rounded-[48px] border border-orange-100 p-10 shadow-sm">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">Areas of Concern</h3>
                  <p className="text-slate-500 text-sm">{prediction.negative_factors.length || 'No major'} factors that may weaken your application</p>
                </div>
              </div>
              {prediction.negative_factors.length > 0 ? (
                <div className="space-y-4">
                  {prediction.negative_factors.map((factor, i) => (
                    <div key={i} className="flex items-start gap-4 p-5 bg-orange-50 rounded-2xl border border-orange-100">
                      <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                      <p className="text-slate-700 font-medium">{factor}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-100 text-center">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                  <p className="text-emerald-700 font-bold">No significant negative factors identified!</p>
                </div>
              )}
            </div>

            {/* Neutral Factors */}
            <div className="bg-white rounded-[48px] border border-slate-100 p-10 shadow-sm">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-600">
                  <Minus className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">Neutral / Contextual Factors</h3>
                  <p className="text-slate-500 text-sm">{prediction.neutral_factors.length || 'No'} contextual factors</p>
                </div>
              </div>

              {prediction.neutral_factors.length > 0 ? (
                <div className="space-y-4">
                  {prediction.neutral_factors.map((factor, i) => (
                    <div key={i} className="flex items-start gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-100">
                      <Minus className="w-5 h-5 text-slate-500 flex-shrink-0 mt-0.5" />
                      <p className="text-slate-700 font-medium">{factor}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                  <Minus className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                  <p className="text-slate-700 font-bold">No contextual factors identified!</p>
                </div>
              )}
            </div>

            {/* Recommendations */}
            <div className="bg-white rounded-[48px] border border-blue-100 p-10 shadow-sm">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600">
                  <Target className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">Actionable Recommendations</h3>
                  <p className="text-slate-500 text-sm">Steps to improve your approval chances</p>
                </div>
              </div>
              <div className="space-y-4">
                {prediction.recommendations.map((rec, i) => (
                  <div key={i} className="flex items-start gap-4 p-5 bg-blue-50 rounded-2xl border border-blue-100">
                    <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {i + 1}
                    </div>
                    <p className="text-slate-700 font-medium">{rec}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="bg-gradient-to-r from-blue-600 to-emerald-600 rounded-[48px] p-10 text-white relative overflow-hidden">
              <div className="relative z-10 text-center">
                <h3 className="text-3xl font-bold mb-4">Ready to Apply with Confidence?</h3>
                <p className="text-blue-100 mb-8 max-w-xl mx-auto">
                  Get a personalized visa roadmap with step-by-step instructions, document checklist, and expert review.
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  <button className="px-8 py-4 bg-white text-blue-600 rounded-2xl font-bold text-sm uppercase tracking-widest hover:bg-blue-50 transition-all shadow-lg">
                    Start Visa Application
                  </button>
                  <button className="px-8 py-4 bg-blue-700/50 hover:bg-blue-700 rounded-2xl font-bold text-sm uppercase tracking-widest transition-all">
                    Consult an Expert
                  </button>
                </div>
              </div>
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
