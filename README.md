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

