// ============================================
// AirCare — Secure Backend Server
// Zero-dependency Node.js HTTP API server
// Handles /api/personalized-advice, /api/chat, and /api/health
// Keeps GEMINI_API_KEY safe and never exposed to client
// ============================================

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generatePersonalizedAdvice, generateChatResponse } from './geminiService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

// Load .env file manually if process.env.GEMINI_API_KEY is not already in environment
function loadEnvFile() {
  const envPath = path.join(projectRoot, '.env');
  if (fs.existsSync(envPath)) {
    try {
      const content = fs.readFileSync(envPath, 'utf8');
      content.split(/\r?\n/).forEach((line) => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          const eqIdx = trimmed.indexOf('=');
          if (eqIdx !== -1) {
            const key = trimmed.slice(0, eqIdx).trim();
            let val = trimmed.slice(eqIdx + 1).trim();
            // Remove surrounding quotes if present
            if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
              val = val.slice(1, -1);
            }
            if (!process.env[key]) {
              process.env[key] = val;
            }
          }
        }
      });
      console.log('[AirCare Server] Loaded environment variables from .env');
    } catch (e) {
      console.warn('[AirCare Server] Notice: Could not read .env file:', e.message);
    }
  }
}

loadEnvFile();

const PORT = process.env.PORT || 3001;

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      // Safeguard against large payloads (> 1MB)
      if (body.length > 1e6) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(new Error('Malformed JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  setCorsHeaders(res);

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  try {
    // 1. Health & Config endpoint
    if (pathname === '/api/health' && req.method === 'GET') {
      const apiKey = process.env.GEMINI_API_KEY;
      const isConfigured = Boolean(apiKey && apiKey.trim() && apiKey !== 'your_gemini_api_key_here');

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          status: 'ok',
          service: 'AirCare API',
          geminiConfigured: isConfigured,
          model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
          message: isConfigured
            ? 'Gemini API key is active on backend'
            : 'Gemini API key is not set. Offline rule engine active.',
        })
      );
      return;
    }

    // 2. Personalized Advice Endpoint
    if (pathname === '/api/personalized-advice' && req.method === 'POST') {
      const input = await parseJsonBody(req);
      const advice = await generatePersonalizedAdvice(input);

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(advice));
      return;
    }

    // 3. Ask AirCare Chat Endpoint
    if (pathname === '/api/chat' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      const chatResponse = await generateChatResponse(body);

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(chatResponse));
      return;
    }

    // 404 for unknown API routes
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: `Route ${pathname} not found` }));
  } catch (err) {
    console.error(`[AirCare Server Error] ${req.method} ${pathname}:`, err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        error: 'Internal Server Error',
        details: err.message,
      })
    );
  }
});

// Start listening if run directly via CLI
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  server.listen(PORT, () => {
    console.log(`[AirCare Backend] Server running on http://localhost:${PORT}`);
    console.log(`[AirCare Backend] Gemini configured: ${Boolean(process.env.GEMINI_API_KEY)}`);
  });
}

export default server;
