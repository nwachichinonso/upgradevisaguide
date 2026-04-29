-- VisaGuide AI Pro - Supabase Database Schema
-- Run this in your Supabase SQL Editor to set up all required tables

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROFILES TABLE (extends Supabase auth.users)
-- ============================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT,
  photo_url TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  tier TEXT DEFAULT 'free' CHECK (tier IN ('free', 'pro', 'premium')),
  country TEXT,
  region TEXT,
  city TEXT,
  ip_address TEXT,
  daily_usage_count INTEGER DEFAULT 0,
  monthly_usage_count INTEGER DEFAULT 0,
  last_daily_reset TIMESTAMPTZ DEFAULT NOW(),
  last_monthly_reset TIMESTAMPTZ DEFAULT NOW(),
  visa_helper_used BOOLEAN DEFAULT FALSE,
  chat_ai_used BOOLEAN DEFAULT FALSE,
  pass_expiry TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- USAGE LOGS - Track feature usage for billing
-- ============================================
CREATE TABLE IF NOT EXISTS usage_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  feature_id TEXT NOT NULL,
  action TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- VISA SUCCESS PREDICTIONS
-- ============================================
CREATE TABLE IF NOT EXISTS visa_predictions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  destination_country TEXT NOT NULL,
  origin_country TEXT NOT NULL,
  visa_type TEXT NOT NULL,
  success_score INTEGER NOT NULL CHECK (success_score BETWEEN 0 AND 100),
  positive_factors JSONB DEFAULT '[]',
  negative_factors JSONB DEFAULT '[]',
  neutral_factors JSONB DEFAULT '[]',
  recommendations JSONB DEFAULT '[]',
  prediction_metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- DOCUMENT ANALYSES
-- ============================================
CREATE TABLE IF NOT EXISTS document_analyses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_url TEXT,
  document_type TEXT,
  compliance_score INTEGER CHECK (compliance_score BETWEEN 0 AND 100),
  feedback TEXT,
  suggestions JSONB DEFAULT '[]',
  issues_critical JSONB DEFAULT '[]',
  issues_warning JSONB DEFAULT '[]',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'analyzed', 'error')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- CHAT HISTORY
-- ============================================
CREATE TABLE IF NOT EXISTS chat_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  session_id UUID DEFAULT uuid_generate_v4(),
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- VISA APPLICATIONS TRACKER
-- ============================================
CREATE TABLE IF NOT EXISTS visa_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  destination_country TEXT NOT NULL,
  visa_type TEXT NOT NULL,
  status TEXT DEFAULT 'planning' CHECK (status IN ('planning', 'in_progress', 'submitted', 'approved', 'rejected', 'withdrawn')),
  submission_date DATE,
  decision_date DATE,
  rejection_reason TEXT,
  application_reference TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PAYMENTS
-- ============================================
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  currency TEXT DEFAULT 'USD',
  provider TEXT NOT NULL CHECK (provider IN ('paystack', 'stripe')),
  provider_reference TEXT UNIQUE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- EXPERT CONSULTATIONS
-- ============================================
CREATE TABLE IF NOT EXISTS expert_consultations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  payment_id UUID REFERENCES payments(id),
  expert_name TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'scheduled', 'completed', 'cancelled')),
  scheduled_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- VISA ALERTS SUBSCRIPTIONS
-- ============================================
CREATE TABLE IF NOT EXISTS visa_alerts_subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  country TEXT NOT NULL,
  visa_types JSONB DEFAULT '[]',
  email_notifications BOOLEAN DEFAULT TRUE,
  push_notifications BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- REJECTION ANALYSES
-- ============================================
CREATE TABLE IF NOT EXISTS rejection_analyses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  application_id UUID REFERENCES visa_applications(id),
  primary_reason TEXT NOT NULL,
  secondary_reasons JSONB DEFAULT '[]',
  fixable BOOLEAN DEFAULT TRUE,
  appeal_strategy TEXT,
  reapply_timeline TEXT,
  success_probability_after_fix INTEGER CHECK (success_probability_after_fix BETWEEN 0 AND 100),
  analysis_metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_usage_logs_user_id ON usage_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_usage_logs_created_at ON usage_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_visa_predictions_user_id ON visa_predictions(user_id);
CREATE INDEX IF NOT EXISTS idx_document_analyses_user_id ON document_analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_history_user_id ON chat_history(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_history_session_id ON chat_history(session_id);
CREATE INDEX IF NOT EXISTS idx_visa_applications_user_id ON visa_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_provider_reference ON payments(provider_reference);
CREATE INDEX IF NOT EXISTS idx_expert_consultations_user_id ON expert_consultations(user_id);
CREATE INDEX IF NOT EXISTS idx_visa_alerts_subscriptions_user_id ON visa_alerts_subscriptions(user_id);

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE visa_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE visa_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE expert_consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE visa_alerts_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE rejection_analyses ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can only see/edit their own profile
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Usage Logs: Users can only see their own logs
CREATE POLICY "Users can view own usage logs" ON usage_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own usage logs" ON usage_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Visa Predictions: Users can only see their own predictions
CREATE POLICY "Users can view own predictions" ON visa_predictions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own predictions" ON visa_predictions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Document Analyses: Users can only see their own analyses
CREATE POLICY "Users can view own document analyses" ON document_analyses
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own document analyses" ON document_analyses
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Chat History: Users can only see their own chat
CREATE POLICY "Users can view own chat history" ON chat_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create chat history" ON chat_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Visa Applications: Users can only see their own applications
CREATE POLICY "Users can view own applications" ON visa_applications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own applications" ON visa_applications
  FOR ALL USING (auth.uid() = user_id);

-- Payments: Users can only see their own payments
CREATE POLICY "Users can view own payments" ON payments
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own payments" ON payments
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Expert Consultations: Users can only see their own consultations
CREATE POLICY "Users can view own consultations" ON expert_consultations
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own consultations" ON expert_consultations
  FOR ALL USING (auth.uid() = user_id);

-- Visa Alerts: Users can only see their own subscriptions
CREATE POLICY "Users can manage own alert subscriptions" ON visa_alerts_subscriptions
  FOR ALL USING (auth.uid() = user_id);

-- Rejection Analyses: Users can only see their own analyses
CREATE POLICY "Users can view own rejection analyses" ON rejection_analyses
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own rejection analyses" ON rejection_analyses
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================
-- ADMIN POLICIES (for admin role)
-- ============================================

-- Admin can view all data (for support and analytics)
CREATE POLICY "Admins can view all profiles" ON profiles
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can view all usage logs" ON usage_logs
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can view all payments" ON payments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================
-- FUNCTIONS AND TRIGGERS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_visa_applications_updated_at
  BEFORE UPDATE ON visa_applications
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_visa_alerts_subscriptions_updated_at
  BEFORE UPDATE ON visa_alerts_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name, role, tier)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', SPLIT_PART(NEW.email, '@', 1)),
    'user',
    'free'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- DAILY/MONTHLY USAGE RESET FUNCTION
-- ============================================

CREATE OR REPLACE FUNCTION reset_daily_usage()
RETURNS void AS $$
BEGIN
  UPDATE profiles
  SET daily_usage_count = 0,
      last_daily_reset = NOW()
  WHERE last_daily_reset < NOW() - INTERVAL '1 day';
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION reset_monthly_usage()
RETURNS void AS $$
BEGIN
  UPDATE profiles
  SET monthly_usage_count = 0,
      last_monthly_reset = NOW()
  WHERE last_monthly_reset < NOW() - INTERVAL '1 month';
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- SEED DATA (Optional - for testing)
-- ============================================

-- You can add seed data here for testing if needed
-- INSERT INTO profiles (id, email, display_name, role, tier) VALUES ...
