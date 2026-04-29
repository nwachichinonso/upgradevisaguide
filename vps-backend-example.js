/**
 * VISA GUIDE AI - VPS BACKEND SERVER (Node.js)
 * 
 * Instructions:
 * 1. Copy this file to your VPS.
 * 2. Run: npm init -y
 * 3. Run: npm install express cors body-parser axios
 * 4. Run: node vps-backend-example.js
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const axios = require('axios');

const app = express();
const PORT = 3001; // You can change this, but update Nginx later

// IMPORTANT: Replace 'your-vercel-domain.vercel.app' with your actual Vercel URL
// Or use '*' to allow all (less secure but easier for testing)
app.use(cors({
  origin: '*',
  methods: ['POST', 'GET', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));

app.use(bodyParser.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'API is running' });
});

// AI Generation Endpoint
app.post('/api/ai', async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  try {
    console.log('Generating response for prompt...');
    
    // Call local Ollama instance
    const ollamaResponse = await axios.post('http://127.0.0.1:11434/api/generate', {
      model: 'llama3', // Make sure you ran 'ollama pull llama3'
      prompt: prompt,
      stream: false
    });

    // Format response to match what your frontend expects
    const reply = ollamaResponse.data.response;

    res.json({
      reply: reply,
      model: 'llama3-vps'
    });
  } catch (error) {
    console.error('Ollama Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to contact Ollama', 
      details: error.message 
    });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`AI Gateway Server running on http://localhost:${PORT}`);
});
