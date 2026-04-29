import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : new Proxy({} as any, {
      get(_, prop) {
        if (prop === 'auth') {
          return {
            getSession: () => Promise.resolve({ data: { session: null }, error: null }),
            onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
            signInWithOAuth: () => Promise.resolve({ error: new Error('Supabase not configured') }),
            signOut: () => Promise.resolve({ error: null }),
            getUser: () => Promise.resolve({ data: { user: null }, error: null }),
          };
        }
        if (prop === 'from') {
          return (table: string) => ({
            select: (columns?: string) => ({
              eq: (column: string, value: any) => ({
                single: () => Promise.resolve({ data: null, error: null }),
                maybeSingle: () => Promise.resolve({ data: null, error: null }),
                order: (column: string, options?: any) => ({ 
                  limit: (count: number) => Promise.resolve({ data: [], error: null }) 
                })
              }),
              order: (column: string, options?: any) => ({ 
                limit: (count: number) => Promise.resolve({ data: [], error: null }) 
              }),
              limit: (count: number) => Promise.resolve({ data: [], error: null })
            }),
            insert: (values: any) => Promise.resolve({ data: null, error: null }),
            upsert: (values: any) => Promise.resolve({ data: null, error: null }),
            update: (values: any) => ({
              eq: (column: string, value: any) => Promise.resolve({ data: null, error: null })
            }),
            delete: () => ({
              eq: (column: string, value: any) => Promise.resolve({ data: null, error: null })
            })
          });
        }
        return (...args: any[]) => {
          console.warn(`Supabase method ${String(prop)} called but client is not configured.`);
          return Promise.resolve({ data: null, error: new Error('Supabase not configured') });
        };
      }
    });

export type UserProfile = {
  id: string;
  email: string | null;
  display_name: string | null;
  photo_url: string | null;
  tier: 'pro';
  role: 'user' | 'admin';
  last_deadline_reminder_sent_at: string | null;
  last_doc_reminder_sent_at: string | null;
  last_abandoned_reminder_sent_at: string | null;
  last_payment_reminder_sent_at: string | null;
  last_upgrade_reminder_sent_at: string | null;
  has_pending_documents: boolean;
  application_status: string | null;
  payment_status: string | null;
  target_country: string | null;
  pass_expiry: string | null;
  language: string;
  created_at: string;
};
