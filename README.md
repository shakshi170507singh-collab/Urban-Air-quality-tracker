# AirCare — Your Personal Smog Survival Assistant 🌿

AirCare is a modern, responsive health-tech web application designed to help families living in polluted Indian cities make safer daily decisions during winter smog and severe air quality crises.

---

## 🌟 Key Features

### 1. Real-Time Air Quality (Open-Meteo API)
* **Official Open-Meteo Integration:** Fetches live atmospheric sensor and satellite data (Copernicus CAMS & NOAA GFS).
* **Bengaluru Default:** Automatically initializes with Bengaluru (`lat: 12.97194`, `lon: 77.59369`).
* **Instant City Search & Geocoding:** Search any city in India or globally with live autocomplete geocoding.
* **1-Click Major Indian Cities:** Fast switching between Bengaluru, Delhi, Mumbai, Kolkata, Chennai, Hyderabad, Pune, Lucknow, Patna, and Chandigarh.
* **US AQI (EPA 0–500 Standard):** Accurately labeled scale with dynamic color adaptation from Good (green) to Hazardous (maroon).
* **24-Hour Hourly Trend:** Interactive forecast chart highlighting the lowest-exposure outdoor window.
* **Precise Pollutant Breakdown:** Live PM2.5, PM10, Primary Pollutant, and observation timestamp. Never pretends demo data is real.

### 2. AI-Powered Personalization (Gemini API)
* **Secure Server-Side Architecture:** API keys are never exposed in client bundles or committed to GitHub.
* **Comprehensive Household Profiling:** Customizes advice for adults, children, seniors (65+), asthmatics, outdoor workers, and exercise preferences.
* **Schedule & Budget Adaptation:** Accounts for planned activities (school commute, office transit, errands) and budget levels.
* **10-Point Structured Guidance:**
  1. Overall atmospheric risk summary
  2. Personalized family recommendations
  3. Best available outdoor window (with explicit non-safe disclaimer)
  4. Indoor air improvement hacks
  5. Commute mode precautions
  6. Exercise adaptations
  7. Affordable solutions (DIY box fan filter, door draft stoppers)
  8. Scientific explanations (winter inversion, why plants don't replace HEPA, why cloth masks leak)
  9. Interactive prioritized safety checklist
  10. Shareable WhatsApp/SMS family alert message with one-click copy and direct share link.

### 3. Ask AirCare AI Assistant with Follow-Up Questions
* Context-aware conversational AI that factors in your current city's live AQI and family vulnerability.
* Provides **dynamic follow-up question pills** for seamless exploratory learning.
* Built-in clinical guardrails: no medical diagnoses, strict inhaler reminders for asthmatics, and resilient offline rule fallback.

---

## 🚀 Getting Started

### Prerequisites
* Node.js (v18.0.0 or higher)
* npm (v9.0.0 or higher)

### Installation
1. Extract the ZIP archive and open a terminal in the project directory:
   ```bash
   cd aircare
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

### (Optional) Gemini API Setup
For live generative advice from Google Gemini:
1. Obtain a free API key from [Google AI Studio](https://aistudio.google.com/).
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Add your key inside `.env`:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```
*(Note: If no API key is provided, AirCare runs automatically in high-fidelity offline rule intelligence mode with zero crashes).*

### Running the App
* **Start Development Server (Frontend + Secure Backend Middleware):**
  ```bash
  npm run dev
  ```
  Open `http://localhost:5173` in your browser.

* **Build for Production:**
  ```bash
  npm run build
  ```

* **Run Standalone Production Server:**
  ```bash
  npm run server
  ```

---

## 🛡️ Clinical & Safety Guardrails
* **No Medical Diagnoses:** AirCare provides environmental health risk containment, not medical treatment. Asthmatic and sensitive individuals are advised to follow their personal pulmonologist's action plan.
* **No False Safety Promises:** Days with elevated AQI are never labeled "safe". Afternoon dips are framed as *least polluted windows* requiring N95 protection.
* **No Plant Myth:** Clarifies that houseplants cannot substitute for mechanical HEPA air filtration against airborne PM2.5.

---

## 📦 Project Structure
```
aircare/
├── .env.example                     # Environment template
├── .gitignore                       # Protects secrets & node_modules
├── index.html                       # HTML entry point
├── package.json                     # Scripts & dependencies
├── vite.config.js                   # Vite config + secure server middleware
├── server/
│   ├── geminiService.js             # Gemini AI service, guardrails & fallback engine
│   └── index.js                     # Standalone Node.js HTTP API server
└── src/
    ├── App.css & App.jsx            # Main app shell & navigation views
    ├── index.css & main.jsx         # Global design system & theme
    ├── context/
    │   └── AppContext.jsx           # Global state, city selector & live data
    ├── services/
    │   └── airQualityService.js     # Open-Meteo Geocoding & Air Quality APIs
    ├── data/
    │   └── demoData.js              # Curated fallback knowledge base
    └── components/
        ├── Header/                  # City selector, geocoding search & refresh
        ├── Hero/                    # Dynamic AQI card with severity colors
        ├── TodaysAir/               # Metrics breakdown & 24h forecast chart
        ├── FamilyProfile/           # Household composition & activity inputs
        ├── AIPersonalizedPlan/      # 10-point structured AI survival plan
        ├── CleanerRoutine/          # Alternative commute & exercise routines
        ├── IndoorAirHacks/          # Affordable home air purification hacks
        ├── AskAirCare/              # Conversational AI with dynamic follow-ups
        └── Footer/                  # Disclaimer & metadata
```

---

## 📄 License
MIT License. Built for families in polluted Indian cities.
