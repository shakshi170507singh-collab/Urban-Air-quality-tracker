import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { generatePersonalizedAdvice, generateChatResponse } from './server/geminiService.js';

// Custom plugin that embeds secure API endpoints directly in Vite dev server
function aircareDevApiPlugin(env) {
  return {
    name: 'aircare-api-middleware',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, 'http://localhost');

        if (!url.pathname.startsWith('/api/')) {
          return next();
        }

        // Set CORS headers
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          return res.end();
        }

        // Helper to parse JSON body
        const parseJson = () =>
          new Promise((resolve, reject) => {
            let body = '';
            req.on('data', (chunk) => {
              body += chunk;
            });
            req.on('end', () => {
              try {
                resolve(body ? JSON.parse(body) : {});
              } catch (e) {
                reject(new Error('Invalid JSON'));
              }
            });
            req.on('error', reject);
          });

        try {
          if (url.pathname === '/api/health' && req.method === 'GET') {
            const apiKey = process.env.GEMINI_API_KEY || env.GEMINI_API_KEY;
            const isConfigured = Boolean(apiKey && apiKey.trim() && apiKey !== 'your_gemini_api_key_here');

            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            return res.end(
              JSON.stringify({
                status: 'ok',
                geminiConfigured: isConfigured,
                model: process.env.GEMINI_MODEL || env.GEMINI_MODEL || 'gemini-2.5-flash',
                message: isConfigured
                  ? 'Gemini API is active on server'
                  : 'Running in rule-based offline mode. Add GEMINI_API_KEY in .env for live AI.',
              })
            );
          }

          if (url.pathname === '/api/personalized-advice' && req.method === 'POST') {
            const input = await parseJson();
            const advice = await generatePersonalizedAdvice(input);

            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            return res.end(JSON.stringify(advice));
          }

          if (url.pathname === '/api/chat' && req.method === 'POST') {
            const body = await parseJson();
            const reply = await generateChatResponse(body);

            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            return res.end(JSON.stringify(reply));
          }

          return next();
        } catch (err) {
          console.error('[AirCare Vite API Error]:', err);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          return res.end(JSON.stringify({ error: 'Server Error', details: err.message }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  // Populate process.env for backend modules
  if (env.GEMINI_API_KEY) {
    process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
  }
  if (env.GEMINI_MODEL) {
    process.env.GEMINI_MODEL = env.GEMINI_MODEL;
  }

  return {
    plugins: [react(), aircareDevApiPlugin(env)],
    server: {
      port: 5173,
    },
  };
});
