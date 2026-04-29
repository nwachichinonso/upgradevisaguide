# Consular Pro - Global Mobility Intelligence Platform

Consular Pro is a production-ready, high-compliance mobility platform designed to streamline the visa application process through neural analysis and diplomatic intelligence.

## Features

- **Visa Wizard**: A multi-step architected path for visa applications with real-time AI advice.
- **Document Audit**: AI-powered document analysis to ensure high-compliance and audit readiness.
- **Visa Interview**: A neural interview lab with real-time voice-to-text transcription and diplomatic resonance scoring.
- **Passport Index**: Real-time global mobility rankings and visa-free access data.
- **PR Pathways**: Intelligence on permanent residency and long-term mobility objectives.
- **Scholarships**: Curated academic pursuit opportunities in top-tier jurisdictions.
- **Template Vault**: High-compliance document templates (SOP, Cover Letters, etc.).
- **Admin Console**: System-wide user management and protocol monitoring.

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Framer Motion, Lucide React, Sonner.
- **Backend**: Express.js (Node.js) with Vite middleware.
- **Database & Auth**: Firebase (Firestore, Authentication).
- **AI Engine**: Google Gemini API (@google/genai).
- **Payments**: Paystack Integration.

## Getting Started

### Prerequisites

- Node.js (v18+)
- npm or yarn
- Firebase Project
- Google Gemini API Key
- Paystack API Keys

### Installation

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables in a `.env` file (see `.env.example`).
4. Start the development server:
   ```bash
   npm run dev
   ```

### Environment Variables

Required variables:
- `GEMINI_API_KEY`: Your Google Gemini API key.
- `PAYSTACK_SECRET_KEY`: Your Paystack Secret Key (for server-side verification).
- `VITE_PAYSTACK_PUBLIC_KEY`: Your Paystack Public Key (for client-side integration).
- Firebase configuration (handled via `firebase-applet-config.json` in this environment).

## Security & Compliance

- **Data Encryption**: All user data is encrypted and handled via secure Firebase protocols.
- **PII Protection**: Strict Firestore rules ensure that personally identifiable information is only accessible by the owner or authorized admins.
- **Audit Readiness**: All document audits are performed using high-fidelity neural models to ensure compliance with consular standards.

## License

Proprietary - All Rights Reserved.
# upgradevisaguide
