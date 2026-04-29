// In Vite, environment variables MUST start with VITE_ to be exposed to the client.
// Extract the URL and ensure it's a valid string. 
// We use a safe check to ensure it's not the literal name of the variable.
const getApiUrl = () => {
  const env = (import.meta as any).env;
  const url = env?.VITE_AI_API_URL || env?.NEXT_PUBLIC_AI_API_URL;
  
  // If the variable is missing or accidentally set to its own name string
  if (!url || url === 'VITE_AI_API_URL' || url === 'NEXT_PUBLIC_AI_API_URL') {
    return '';
  }
  return url;
};

const API_URL = getApiUrl();

export async function safeGenerateStream(params: {
  systemPrompt?: string;
  userPrompt: string;
  onChunk: (chunk: string) => void;
}) {
  try {
    const baseUrl = API_URL.startsWith('http') ? API_URL : '';
    const fullUrl = `${baseUrl}/api/stream`.replace(/\/+/g, '/').replace(':/', '://');

    const prompt = params.systemPrompt 
      ? `${params.systemPrompt}\n\n${params.userPrompt}` 
      : params.userPrompt;

    const res = await fetch(fullUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt }),
    });

    if (!res.ok) throw new Error(`Stream Error: ${res.statusText}`);

    const reader = res.body?.getReader();
    if (!reader) throw new Error("Stream not readable");

    const decoder = new TextDecoder();
    let done = false;

    while (!done) {
      const { value, done: doneReading } = await reader.read();
      done = doneReading;
      const chunkValue = decoder.decode(value);
      params.onChunk(chunkValue);
    }
  } catch (error) {
    console.error("Streaming AI Error:", error);
    throw error;
  }
}

export async function safeGenerateContent(params: {
  systemPrompt?: string;
  userPrompt: string;
  endpoint?: string;
}) {
  try {
    // If API_URL is an absolute URL, use it. Otherwise, fallback to relative path.
    const baseUrl = API_URL.startsWith('http') ? API_URL : '';
    const targetEndpoint = params.endpoint || '/api/ai';
    const fullUrl = `${baseUrl}${targetEndpoint}`.replace(/\/+/g, '/').replace(':/', '://');

    // Combine prompts into the format expected by the custom VPS API
    const prompt = params.systemPrompt 
    ? `${params.systemPrompt}\n\n${params.userPrompt}` 
    : params.userPrompt;

    console.log(`AI Request to: ${fullUrl}`);

    const res = await fetch(fullUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt }),
    });

    if (!res.ok) {
      throw new Error(`AI API Error: ${res.statusText}`);
    }

    const data = await res.json();
    return data.reply || data.content || data.message || "";
  } catch (error: any) {
    console.error("AI API Error:", error);
    throw error;
  }
}

export async function generateInterviewQuestion(country: string, visaType: string, phase: string, previousAnswer?: string) {
  const prompt = `Country: ${country}\nVisa Type: ${visaType}\nPhase: ${phase}${previousAnswer ? `\nPrevious Answer: ${previousAnswer}` : ""}`;
  
  return await safeGenerateContent({
    systemPrompt: "You are an expert visa consular officer. Generate realism, challenging, and context-aware interview questions. Return ONLY the question text.",
    userPrompt: prompt,
    endpoint: '/api/interview'
  });
}

export async function generateVisaAdvice(prompt: string) {
  return await safeGenerateContent({
    systemPrompt: "You are an immigration expert. Provide accurate, structured visa advice based on official sources.",
    userPrompt: prompt,
    endpoint: '/api/wizard'
  });
}

export async function analyzeDocument(fileBase64: string, mimeType: string) {
  const prompt = `Analyze this document (base64 string included) for visa application purposes. Identify the document type and check for validity. Document data: ${fileBase64.substring(0, 100)}... [truncated]`;
  
  const response = await safeGenerateContent({
    systemPrompt: "Analyze the document provided in the user prompt and return JSON with 'feedback' and 'suggestions'.",
    userPrompt: prompt,
    endpoint: '/api/analyze-doc'
  });
  
  try {
    return typeof response === 'string' ? JSON.parse(response) : response;
  } catch {
    return { feedback: response, suggestions: [] };
  }
}

export async function getInterviewFeedback(question: string, answer: string) {
  const prompt = `Question: ${question}\nAnswer: ${answer}`;
  
  const response = await safeGenerateContent({
    systemPrompt: "You are a visa interview coach. Provide a score (0-100) and tips in JSON format with 'score' and 'tips' (array).",
    userPrompt: prompt,
    endpoint: '/api/interview'
  });
  
  try {
    return typeof response === 'string' ? JSON.parse(response) : response;
  } catch {
    return { score: 0, tips: [response] };
  }
}

export async function getMobilityInsights(location: string) {
  const prompt = `Provide global mobility rankings, visa-free access data, and recent policy shifts for citizens of or travelers to ${location}.`;
  
  return await safeGenerateContent({
    systemPrompt: "You are an immigration data analyst.",
    userPrompt: prompt,
    endpoint: '/api/insights'
  });
}

export async function generateInterviewSummary(results: any[]) {
  const prompt = `Results:\n${results.map((r, i) => `Q${i+1}: ${r.question}\nA${i+1}: ${r.answer}`).join('\n\n')}`;

  return await safeGenerateContent({
    systemPrompt: "Provide a comprehensive, structured summary and actionable advice based on these interview results.",
    userPrompt: prompt,
    endpoint: '/api/interview'
  });
}

export async function getPassportIndexData(country: string) {
  const prompt = `Provide the following passport information for ${country}: rank, visaFree, visaOnArrival, visaRequired. Return as JSON.`;

  const response = await safeGenerateContent({
    userPrompt: prompt,
    endpoint: '/api/insights'
  });
  
  try {
    return typeof response === 'string' ? JSON.parse(response) : response;
  } catch {
    return {};
  }
}

export async function getVisaAlerts(country: string, query: string) {
  const prompt = `Fetch the latest visa information and policy updates for ${country}. \nUser Query: ${query}. Return JSON with 'summary', 'updates', 'alerts', 'officialLinks'.`;

  const response = await safeGenerateContent({
    userPrompt: prompt,
    endpoint: '/api/alerts'
  });
  
  try {
    return typeof response === 'string' ? JSON.parse(response) : response;
  } catch {
    return { summary: response, updates: [], alerts: [], officialLinks: [] };
  }
}

// Implementing browser-native Speech Synthesis (Text-to-Speech)
export async function generateSpeech(text: string) {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    console.warn("Speech generation not supported in this environment");
    return "";
  }

  // We return a special flag string to tell components to use local window.speechSynthesis
  // because we can't easily return a base64 from the native API without complex work.
  return "USE_BROWSER_TTS";
}

// Implementing browser-native transcription placeholder logic
export async function transcribeAudio(audioBlob: Blob) {
  console.warn("Transcription via direct blob not implemented for browser-native API. Use window.SpeechRecognition directly in components.");
  return "";
}
