export type UserRole = 'user' | 'admin';
export type UserTier = 'pro';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  providerId?: string;
  role: UserRole;
  tier: UserTier;
  daily_usage_count: number;
  monthly_usage_count: number;
  last_daily_reset: string;
  last_monthly_reset: string;
  visa_helper_used: boolean;
  chat_ai_used: boolean;
  country?: string;
  region?: string;
  city?: string;
  ip_address?: string;
  ip?: string;
  createdAt: any;
  passExpiry?: string;
  quota?: {
    daily: number;
    monthly: number;
    usedDaily?: number;
    usedMonthly?: number;
  };
}

export interface VisaLink {
  id: string;
  country_name: string;
  country_code: string;
  visa_type: string;
  application_link: string;
  official_website: string;
  region: string;
  last_updated: number;
}

export interface UsageLog {
  id: string;
  user_id: string;
  feature_id: string;
  action: string;
  metadata?: any;
  created_at: any;
}

export interface DocumentAnalysis {
  id: string;
  uid: string;
  fileName: string;
  status: 'pending' | 'analyzed' | 'error';
  feedback?: string;
  suggestions?: string[];
  createdAt: string;
}
