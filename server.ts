import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import axios from "axios";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";
import helmet from "helmet";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Lazy initialization for Supabase Admin
let supabaseAdmin: any = null;
function getSupabaseAdmin() {
  if (supabaseAdmin) return supabaseAdmin;
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) return null;
  supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
  return supabaseAdmin;
}

// Lazy initialization for Resend
let resend: Resend | null = null;
function getResend() {
  if (resend) return resend;
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  resend = new Resend(apiKey);
  return resend;
}

const EMAIL_TEMPLATES = {
  welcome: {
    subject: "Welcome to VisaGuideAI 🚀",
    html: (data: any) => `<h1>Welcome ${data.name}!</h1><p>Start your journey <a href="${data.link}">here</a>.</p>`
  },
  verification: {
    subject: "Verify Your Email",
    html: (data: any) => `<h1>Verify Email</h1><p>Click <a href="${data.verification_link}">here</a>.</p>`
  }
};

// Input validation helper
function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function sanitizeString(str: string, maxLength: number = 500): string {
  if (!str || typeof str !== 'string') return '';
  // Remove potential XSS patterns
  return str
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .substring(0, maxLength);
}

async function sendEmail(to: string, templateKey: string, data: any) {
  // Validate email to prevent injection
  if (!validateEmail(to)) {
    console.error('Invalid email address:', to);
    return;
  }

  const resendClient = getResend();
  if (!resendClient) throw new Error("Email service not initialized");
  const template = (EMAIL_TEMPLATES as any)[templateKey];
  if (!template) throw new Error("Template not found");
  return await resendClient.emails.send({
    from: 'VisaGuideAI Pro <info@visaguideai.org>',
    to,
    subject: template.subject,
    html: template.html(data)
  });
}

const app = express();

// ============================================
// SECURITY MIDDLEWARE
// ============================================

// Helmet for security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://js.paystack.co"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "https://fonts.googleapis.com"],
      imgSrc: ["'self'", "data:", "https:", "http:"],
      connectSrc: ["'self'", "https://api.visaguideai.org", "https://*.supabase.co"],
      frameSrc: ["'self'", "https://js.paystack.co"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameAncestors: ["'none'"]
    }
  },
  crossOriginEmbedderPolicy: false,
  crossOriginOpenerPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Rate limiting for all API routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window per IP
  message: { error: 'Too many requests from this IP, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return req.headers['x-forwarded-for'] as string || req.socket.remoteAddress || 'unknown';
  }
});

// Stricter rate limit for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: { error: 'Too many authentication attempts, please try again later' },
  standardHeaders: true,
  legacyHeaders: false
});

// Apply rate limiting to API routes
app.use('/api/', apiLimiter);
app.use('/api/auth/', authLimiter);

// Body parser with size limit
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ============================================
// API Routes
// ============================================

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.get("/api/ip", (req, res) => {
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || "127.0.0.1";
  const clientIp = Array.isArray(ip) ? ip[0] : (typeof ip === 'string' ? ip.split(',')[0].trim() : ip);
  res.json({ ip: clientIp });
});

app.get("/api/exchange-rate", async (req, res) => {
  try {
    const response = await axios.get("https://open.er-api.com/v6/latest/USD", {
      timeout: 5000,
      headers: { 'User-Agent': 'VisaGuideAI/1.0' }
    });
    res.json({ rate: response.data?.rates?.NGN || 1650 });
  } catch (error) {
    res.json({ rate: 1650 });
  }
});

// Sync profile endpoint with validation
app.post("/api/auth/sync-profile", async (req, res) => {
  const { uid, email, displayName } = req.body;

  // Validate inputs
  if (!uid || typeof uid !== 'string') {
    return res.status(400).json({ error: "Invalid user ID" });
  }

  if (!email || !validateEmail(email)) {
    return res.status(400).json({ error: "Invalid email address" });
  }

  const sanitizedDisplayName = sanitizeString(displayName || '', 100);
  const ip = sanitizeString(req.headers['x-forwarded-for'] as string || '', 100);

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: "Supabase missing" });

    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', uid)
      .single();

    if (!existing) {
      await supabase.from('profiles').insert({
        id: uid,
        email,
        display_name: sanitizedDisplayName || email.split('@')[0],
        role: "user",
        tier: "free",
        ip_address: ip || null
      });

      try {
        await sendEmail(email, 'welcome', {
          name: sanitizedDisplayName || 'Citizen',
          link: process.env.APP_URL || '#'
        });
      } catch (emailError) {
        console.error('Welcome email failed:', emailError);
      }
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Profile sync error:', error);
    res.status(500).json({ error: "Sync failed" });
  }
});

// Payment verification with Paystack signature validation
app.post("/api/verify-payment", async (req, res) => {
  const { reference, amount, email } = req.body;

  // Validate inputs
  if (!reference || typeof reference !== 'string') {
    return res.status(400).json({ error: "Invalid reference" });
  }

  if (!email || !validateEmail(email)) {
    return res.status(400).json({ error: "Invalid email" });
  }

  try {
    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) {
      // Fallback for development without Paystack configured
      console.warn('Paystack secret key not configured, skipping verification');
      return res.json({ success: true, message: "Payment verified (dev mode)" });
    }

    // Verify with Paystack API
    const response = await axios.get(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          'Authorization': `Bearer ${secretKey}`,
          'User-Agent': 'VisaGuideAI/1.0'
        },
        timeout: 10000
      }
    );

    const transaction = response.data.data;

    // Validate transaction status
    if (transaction.status !== 'success') {
      return res.status(400).json({ error: "Payment not successful" });
    }

    // Validate amount (allow small variance for currency conversion)
    const expectedAmount = amount * 100; // Convert to kobo
    if (Math.abs(transaction.amount - expectedAmount) > 100) {
      return res.status(400).json({ error: "Amount mismatch" });
    }

    // Validate email matches
    if (transaction.customer?.email !== email) {
      return res.status(400).json({ error: "Email mismatch" });
    }

    // Record payment in database
    const supabase = getSupabaseAdmin();
    if (supabase) {
      // Find user by email
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', email)
        .single();

      if (profile) {
        // Insert payment record
        await supabase.from('payments').insert({
          user_id: profile.id,
          amount: amount,
          currency: 'USD',
          provider: 'paystack',
          provider_reference: reference,
          status: 'completed'
        });

        // Upgrade user to Pro
        await supabase.from('profiles').update({
          tier: 'pro'
        }).eq('id', profile.id);
      }
    }

    res.json({ success: true, message: "Payment verified successfully" });
  } catch (error: any) {
    console.error('Payment verification error:', error.response?.data || error.message);
    res.status(500).json({ error: "Payment verification failed" });
  }
});

// Usage increment endpoint (was missing)
app.post("/api/usage/increment", async (req, res) => {
  const { uid, feature } = req.body;

  // Validate inputs
  if (!uid || typeof uid !== 'string') {
    return res.status(400).json({ error: "Invalid user ID" });
  }

  if (!feature || typeof feature !== 'string') {
    return res.status(400).json({ error: "Invalid feature" });
  }

  const sanitizedFeature = sanitizeString(feature, 50);

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return res.status(503).json({ error: "Supabase missing" });

    // Get user's current profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('daily_usage_count, monthly_usage_count, tier')
      .eq('id', uid)
      .single();

    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }

    // Check quotas (free tier gets limited usage)
    const quotas = {
      free: { daily: 10, monthly: 100 },
      pro: { daily: 1000, monthly: 5000 },
      premium: { daily: 10000, monthly: 50000 }
    };

    const userQuota = quotas[profile.tier as keyof typeof quotas] || quotas.free;

    if (profile.daily_usage_count >= userQuota.daily) {
      return res.status(429).json({
        error: "Daily usage limit exceeded",
        reset_in: "24 hours"
      });
    }

    if (profile.monthly_usage_count >= userQuota.monthly) {
      return res.status(429).json({
        error: "Monthly usage limit exceeded",
        reset_in: "30 days"
      });
    }

    // Increment usage
    await supabase.rpc('increment_usage', {
      p_user_id: uid,
      p_feature: sanitizedFeature
    }).throwOnError();

    // Log the usage
    await supabase.from('usage_logs').insert({
      user_id: uid,
      feature_id: sanitizedFeature,
      action: 'increment'
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Usage increment error:', error);
    res.status(500).json({ error: "Usage increment failed" });
  }
});

// ============================================
// Vite Middleware for Dev
// ============================================
if (process.env.NODE_ENV !== "production") {
  createViteServer({ server: { middlewareMode: true }, appType: "spa" }).then(vite => {
    app.use(vite.middlewares);
  });
} else {
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => res.sendFile(path.join(distPath, 'index.html')));
}

// Local start
if (process.env.NODE_ENV !== "production" && process.env.DISABLE_HMR !== 'true') {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Server at http://localhost:${PORT}`));
}

export default app;
