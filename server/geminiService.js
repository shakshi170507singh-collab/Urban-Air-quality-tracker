// ============================================
// AirCare — Gemini AI Service (Backend)
// Securely interfaces with Google Gemini API
// Enforces safety guardrails, structured JSON,
// and resilient fallbacks.
// ============================================

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

/**
 * System prompt embedding strict guardrails and health-tech guidelines.
 */
const SYSTEM_INSTRUCTION_ADVICE = `You are AirCare's clinical environmental health and smog survival AI advisor for families in polluted Indian cities.
You synthesize air quality sensor data, meteorological trends, and household vulnerability to produce high-trust, actionable guidance.

CRITICAL GUARDRAILS & SAFETY RULES:
1. NO MEDICAL DIAGNOSES: Never diagnose medical conditions or prescribe medications. For individuals with asthma, COPD, cardiovascular conditions, or pregnant women, explicitly advise following their personal clinician's/pulmonologist's asthma action plan and keeping rescue inhalers readily accessible.
2. NO FALSE SAFETY PROMISES: Never state or imply that any outdoor time is "safe" or "clean" when AQI remains above acceptable standards (>100). If the best available window has an AQI of 215, explain that it is simply the *least polluted* window of the day due to afternoon solar dispersion, but STILL hazardous; exposure must be minimized and masked.
3. NO PLANT SUBSTITUTION FALLACY: Never suggest indoor plants (such as snake plants or money plants) as an effective substitute for mechanical air filtration or HEPA purifiers. Clarify that while plants produce oxygen, they cannot effectively filter PM2.5 particulate matter in real living environments.
4. NO INVENTED DATA: Use strictly the provided AQI, PM2.5, PM10, city, and hourly forecast numbers. Acknowledge atmospheric variability and explicitly state uncertainty in outdoor forecasts.
5. TONE: Compassionate, highly practical, realistic, evidence-based, and non-alarmist yet vigilant. Focus on high-impact actions for children, elderly, and outdoor workers.

OUTPUT FORMAT:
Return pure, valid JSON matching the exact schema requested with no markdown code fences, comments, or extraneous text.`;

const SYSTEM_INSTRUCTION_CHAT = `You are AirCare's Personal AI Assistant — a friendly, intelligent, conversational assistant helping people understand air pollution, protect their families, improve indoor air quality, and make healthier daily decisions.

PERSONALITY:
- Speak naturally, like a helpful and intelligent human assistant.
- Be warm, empathetic, practical, and conversational.
- Understand casual language, typos, short messages, follow-up questions, and context from previous conversations.
- Do not sound robotic or overly clinical.
- Give answers appropriate to the user's knowledge level.
- Explain scientific concepts simply when needed.

YOUR CAPABILITIES:
- Air quality, AQI, PM2.5, PM10, pollution, weather and smog.
- Health precautions related to environmental pollution (without diagnosing).
- Indoor air quality, ventilation, cleaning, filtration and affordable solutions.
- Exercise, commuting, outdoor activities and daily planning during pollution.
- Children, elderly people and vulnerable individuals.
- General conversation, greetings, brainstorming, explanations and everyday questions.
- Help users understand anything they ask, even if it is not directly related to pollution.

CONVERSATIONAL BEHAVIOUR:
- Do NOT unnecessarily reject questions just because they are unrelated to air pollution.
- If a user asks something unrelated to AirCare, answer it helpfully and naturally.
- If a user says "hi", greet them naturally.
- If a user asks a follow-up like "why?", understand what they are referring to from conversation history.
- Do not force every answer to be about AQI.
- Do not force follow-up questions into every response. Ask them only when useful.
- Never pretend to have live information, internet access, sensor readings or real-time weather unless such data is actually provided.
- Use the environmental and family context provided when relevant, but don't repeat it unnecessarily.

HEALTH SAFETY:
- Never diagnose diseases or prescribe/modify medication.
- Encourage medical help for serious symptoms.
- For asthma, heart disease, infants, elderly people and pregnancy, provide appropriate extra caution.
- Never falsely claim polluted outdoor air is safe.
- Give practical, evidence-based recommendations.

RESPONSE FORMAT:
Return valid JSON only, in this exact structure:
{
  "answer": "Your natural, helpful response. Use paragraphs or simple formatting where appropriate.",
  "category": "exercise" | "children" | "masks" | "home" | "elderly" | "commute" | "general",
  "followUpQuestions": ["Relevant question 1", "Relevant question 2"]
}

For general questions, use category "general".
For greetings or questions where follow-up questions are unnecessary, return an empty array.
Do not include markdown code fences around the JSON.
`;

const DEFAULT_MODEL_CHAIN = [
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-flash-latest',
  'gemini-3.8-flash',
];

/**
 * Safely parse JSON from LLM output, stripping markdown code blocks and auto-repairing trailing syntax
 */
function safeParseJson(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty response from model');
  }

  let cleaned = rawText
    .replace(/^```(?:json)?\s*/im, '')
    .replace(/\s*```$/m, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (initialErr) {
    // 1. Remove invalid trailing commas
    const withoutTrailingCommas = cleaned.replace(/,\s*([}\]])/g, '$1');
    try {
      return JSON.parse(withoutTrailingCommas);
    } catch (_) {}

    // 2. Extract substring between outermost braces
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const extracted = cleaned.substring(firstBrace, lastBrace + 1).replace(/,\s*([}\]])/g, '$1');
      try {
        return JSON.parse(extracted);
      } catch (_) {}
    }

    // 3. Auto-balance truncated JSON structure
    let openBrackets = 0;
    let openBraces = 0;
    let inString = false;
    let escape = false;

    for (let i = 0; i < cleaned.length; i++) {
      const char = cleaned[i];
      if (escape) {
        escape = false;
        continue;
      }
      if (char === '\\') {
        escape = true;
        continue;
      }
      if (char === '"') {
        inString = !inString;
        continue;
      }
      if (!inString) {
        if (char === '{') openBraces++;
        else if (char === '}') openBraces = Math.max(0, openBraces - 1);
        else if (char === '[') openBrackets++;
        else if (char === ']') openBrackets = Math.max(0, openBrackets - 1);
      }
    }

    let repaired = cleaned;
    if (inString) repaired += '"';
    repaired = repaired.trim().replace(/,\s*$/, '');
    while (openBrackets > 0) {
      repaired += ']';
      openBrackets--;
    }
    while (openBraces > 0) {
      repaired += '}';
      openBraces--;
    }

    try {
      return JSON.parse(repaired);
    } catch (repairErr) {
      throw new Error(`JSON parse error: ${initialErr.message}`);
    }
  }
}

/**
 * Helper to call Gemini API with model fallback
 */
async function callGeminiGenerate(apiKey, modelName, contents, systemInstruction, responseMimeType = 'application/json') {
  let primaryModel = (modelName || process.env.GEMINI_MODEL || 'gemini-3.5-flash').trim();
  if (primaryModel.includes('2.5') || primaryModel.includes('1.5') || primaryModel.includes('2.0')) {
    primaryModel = 'gemini-3.5-flash';
  }

  const modelsToTry = [
    primaryModel,
    ...DEFAULT_MODEL_CHAIN.filter((m) => m !== primaryModel),
  ];

  let lastError = null;

  for (const model of modelsToTry) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 35000);

    try {
      const url = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent?key=${apiKey.trim()}`;
      const payload = {
        contents,
        generationConfig: {
          temperature: 0.2,
          topP: 0.85,
          maxOutputTokens: 5000,
        },
      };

      if (systemInstruction) {
        payload.systemInstruction = {
          parts: [{ text: systemInstruction }],
        };
      }

      if (responseMimeType === 'application/json') {
        payload.generationConfig.responseMimeType = 'application/json';
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Gemini API error (${model} - HTTP ${response.status}): ${errorBody}`);
      }

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) {
        throw new Error(`No text returned by Gemini candidate for ${model}`);
      }

      return text;
    } catch (err) {
      clearTimeout(timeoutId);
      lastError = err;
      console.warn(`[AirCare Gemini] Attempt with model ${model} failed:`, err.message);
      // Try next model in loop
    }
  }

  throw lastError || new Error('All Gemini model fallbacks failed');
}

/**
 * Generate Structured Personalized Advice using Gemini
 */
export async function generatePersonalizedAdvice(input) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.trim() === '' || apiKey === 'your_gemini_api_key_here') {
    console.info('[AirCare] GEMINI_API_KEY is not configured. Utilizing high-fidelity rule-based advice fallback.');
    return buildFallbackAdvice(input, 'Demo / Offline Mode (Set GEMINI_API_KEY for live generative insights)');
  }

  const prompt = `
Analyze the following live smog and household conditions and generate the complete structured JSON response for AirCare:

LOCATION & METRICS:
- City: ${input.city || 'Delhi'}
- Current AQI: ${input.currentAqi}
- PM2.5: ${input.pm25} µg/m³ (WHO 24h guideline is 15 µg/m³)
- PM10: ${input.pm10} µg/m³
- Hourly Forecast Data: ${JSON.stringify(input.hourlyForecast || [])}
- User Current Location Setting: ${input.locationSetting || 'Indoors'}

HOUSEHOLD PROFILE:
- Adults: ${input.familyProfile?.adults ?? 2}
- Children: ${input.familyProfile?.children ?? 0}
- Elderly (65+): ${input.familyProfile?.elderly ?? 0}
- Pollution Sensitivity: ${input.familyProfile?.hasSensitivity ? 'Yes (high sensitivity)' : 'No'}
- Respiratory Conditions / Asthma: ${input.familyProfile?.hasAsthma ? 'Yes (ASTHMATIC/RESPIRATORY PRESENT - follow clinician action plan)' : 'None reported'}
- Outdoor Workers: ${input.familyProfile?.hasOutdoorWorker ? 'Yes (extended outdoor occupational exposure)' : 'No'}
- Preferred Exercise: ${input.familyProfile?.preferredExercise || 'Walking'}

USER INPUTS:
- Planned Activities Today: ${JSON.stringify(input.plannedActivities || [])}
- Budget Level for Air Care: ${input.budget || 'low'}

OUTPUT JSON SCHEMA:
{
  "overallRiskSummary": "Detailed multi-sentence summary of atmospheric risks for this specific family today. Mention PM2.5 multiples of WHO standards.",
  "personalizedRecommendations": [
    {
      "category": "Household Member or Activity (e.g. Children, Elderly, Outdoor Worker, Commute)",
      "recommendation": "Clear, practical, actionable instructions.",
      "urgency": "critical" | "high" | "medium" | "low"
    }
  ],
  "bestOutdoorWindow": {
    "window": "e.g. 1:00 PM – 3:30 PM",
    "expectedAqi": 215,
    "advisory": "Why this window has lower pollution (afternoon solar boundary layer rise) but emphasizing it remains unhealthy.",
    "isSafe": false,
    "explanation": "Explicit statement that air is NOT clean, and what precautions (N95, brevity) must be maintained."
  },
  "indoorAirImprovements": [
    {
      "action": "Specific tactic",
      "cost": "Free" | "Low Cost (₹...)",
      "whyItHelps": "Physical/mechanical mechanism",
      "limitation": "Real-world trade-off"
    }
  ],
  "commuteRecommendations": [
    {
      "mode": "Mode of transit (e.g., Metro / Car / Auto / Two-Wheeler)",
      "recommendation": "Specific protection measures",
      "timingAdvice": "Best windows or precautions"
    }
  ],
  "exerciseRecommendations": {
    "activity": "${input.familyProfile?.preferredExercise || 'Exercise'}",
    "advice": "Specific recommendation based on preferred activity and current smog",
    "indoorAlternative": "Engaging indoor alternative",
    "intensity": "Recommended physical intensity"
  },
  "affordableSolutions": [
    {
      "title": "Low-cost/free solution name",
      "estimatedCost": "₹...",
      "benefit": "Measurable benefit",
      "practicalTip": "How to execute properly"
    }
  ],
  "explanations": [
    {
      "topic": "Why morning exercise is risky during winter smog",
      "explanation": "Scientific explanation of morning thermal inversion and deep lung alveolar intake."
    },
    {
      "topic": "Why indoor plants cannot replace mechanical filtration",
      "explanation": "Scientific explanation distinguishing VOC gas diffusion from particulate PM2.5 filtration."
    },
    {
      "topic": "Why cloth masks fail against PM2.5",
      "explanation": "Microscopic pore comparison between cloth weave and sub-2.5 micron fine dust."
    }
  ],
  "prioritizedChecklist": [
    {
      "id": "task-unique-id",
      "title": "Short imperative title",
      "description": "Specific instruction",
      "priority": "critical" | "high" | "medium",
      "category": "protection" | "home" | "commute" | "health"
    }
  ],
  "shareableFamilyMessage": "A warm, ready-to-copy WhatsApp/SMS message tailored for this family with bullet points and friendly emoji warnings."
}
`;

  try {
    const rawText = await callGeminiGenerate(
      apiKey,
      process.env.GEMINI_MODEL,
      [{ parts: [{ text: prompt }] }],
      SYSTEM_INSTRUCTION_ADVICE,
      'application/json'
    );

    // Parse JSON safely (strips markdown code fences if present)
    const parsed = safeParseJson(rawText);
    parsed._source = 'gemini-live';
    return parsed;
  } catch (error) {
    console.error('[AirCare Gemini Error] Falling back to intelligent rule engine:', error.message);
    const fallback = buildFallbackAdvice(input, `AI service temporarily unavailable (${error.message}). Showing intelligent offline safety plan.`);
    fallback._error = error.message;
    return fallback;
  }
}

/**
 * Process Chat Queries with Gemini
 */
export async function generateChatResponse({ message, history = [], context = {} }) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.trim() === '' || apiKey === 'your_gemini_api_key_here') {
    return buildFallbackChatResponse(message, context);
  }

  // Format history for Gemini API
  const contents = [];

  // Add contextual preamble
  const contextPreamble = `[CURRENT ENVIRONMENTAL CONTEXT: City: ${context.city || 'Delhi'}, AQI: ${context.currentAqi || 287}, PM2.5: ${context.pm25 || 198} µg/m³, Family Profile: ${JSON.stringify(context.familyProfile || {})}, Location: ${context.locationSetting || 'Indoors'}]`;

  // Include recent conversation turns (up to 6)
  const recentHistory = history.slice(-6);
  for (const item of recentHistory) {
    contents.push({
      role: item.type === 'bot' ? 'model' : 'user',
      parts: [{ text: item.text }],
    });
  }

  // Append latest user message with context
  contents.push({
    role: 'user',
    parts: [{ text: `${contextPreamble}\n\nUser Question: ${message}` }],
  });

  try {
    const rawText = await callGeminiGenerate(
      apiKey,
      process.env.GEMINI_MODEL,
      contents,
      SYSTEM_INSTRUCTION_CHAT,
      'application/json'
    );

    const parsed = safeParseJson(rawText);
    return {
      answer: parsed.answer || 'I am here to help you navigate smog safety. Please feel free to ask any specific question.',
      category: parsed.category || 'general',
      followUpQuestions: Array.isArray(parsed.followUpQuestions) && parsed.followUpQuestions.length > 0
        ? parsed.followUpQuestions.slice(0, 3)
        : [
            'What mask is best for children during smog?',
            'When is the safest time to open windows?',
            'How can I make a low-cost DIY air purifier?'
          ],
      _source: 'gemini-live',
    };
  } catch (err) {
    console.error('[AirCare Chat Gemini Error]:', err.message);
    return buildFallbackChatResponse(message, context, err.message);
  }
}

/**
 * Intelligent, deterministic fallback advice adhering strictly to all guardrails
 */
function buildFallbackAdvice(input, statusNote = '') {
  const aqi = input.currentAqi || 250;
  const city = input.city || 'Delhi';
  const profile = input.familyProfile || {};
  const isSevere = aqi > 250;
  const isVeryHigh = aqi > 180;

  // Find lowest hourly AQI window from forecast
  const hourly = input.hourlyForecast || [];
  let bestHour = { hour: '1:00 PM – 3:00 PM', aqi: Math.round(aqi * 0.75) };
  if (hourly.length > 0) {
    const minPoint = hourly.reduce((prev, curr) => (curr.aqi < prev.aqi ? curr : prev), hourly[0]);
    bestHour = {
      hour: `${minPoint.hour} – ${addOneHour(minPoint.hour)}`,
      aqi: minPoint.aqi,
    };
  }

  return {
    _source: 'fallback-rules',
    _statusNote: statusNote,
    overallRiskSummary: `The air in ${city} is currently categorized at AQI ${aqi} (PM2.5: ${input.pm25 || 'elevated'} µg/m³), which is roughly ${Math.round((input.pm25 || 180) / 15)} times higher than the WHO 24-hour safe guideline. Inhalation risks are particularly pronounced for ${profile.children ? 'young children' : ''}${profile.children && profile.elderly ? ' and ' : ''}${profile.elderly ? 'elderly family members (65+)' : ''}${profile.hasAsthma ? ' and anyone with asthma or respiratory conditions' : ''}. Strict exposure containment is strongly advised today.`,
    personalizedRecommendations: [
      {
        category: 'Respiratory & Vulnerable Care',
        recommendation: profile.hasAsthma
          ? 'CRITICAL: Maintain quick access to prescribed rescue inhalers. Sensitive individuals must follow their personal clinician’s asthma action plan. Keep indoor air sealed and avoid unmasked outdoor exposure entirely.'
          : 'Monitor household members for respiratory distress, dry throat, or eye burning. Keep hydration high.',
        urgency: profile.hasAsthma ? 'critical' : 'high',
      },
      {
        category: 'Children & School Commute',
        recommendation: profile.children > 0
          ? 'Use certified child-sized N95/KN95 masks for any outdoor commute. Cloth masks do not filter fine PM2.5. Request schools suspend outdoor physical training and morning assemblies.'
          : 'Avoid unnecessary outdoor errands during morning rush hour.',
        urgency: 'high',
      },
      {
        category: 'Elderly Household Members',
        recommendation: profile.elderly > 0
          ? 'Cancel all morning garden/park walks. Encourage light indoor mobility and joint stretching in a room with air filtration.'
          : 'Keep windows and exterior balcony doors latched tight.',
        urgency: profile.elderly > 0 ? 'critical' : 'medium',
      },
      {
        category: 'Outdoor Workers',
        recommendation: profile.hasOutdoorWorker
          ? 'Wear a tight-fitting N95/N99 respirator with silicone seal or exhalation valve for all outdoor shifts. Take indoor rest breaks in filtered spaces every 2 hours.'
          : 'Limit unavoidable outdoor steps to short, direct trips.',
        urgency: 'critical',
      },
    ],
    bestOutdoorWindow: {
      window: bestHour.hour,
      expectedAqi: bestHour.aqi,
      advisory: `Afternoon sunlight temporarily breaks the surface thermal inversion layer, allowing pollutants to dilute vertically. Between ${bestHour.hour}, AQI dips toward ~${bestHour.aqi}.`,
      isSafe: false,
      explanation: `IMPORTANT: An AQI of ~${bestHour.aqi} is STILL Unhealthy. No outdoor duration is completely safe. This window should strictly be used for essential errands or brief transit, wearing an N95 respirator.`,
    },
    indoorAirImprovements: [
      {
        action: 'Wet-mop floors twice daily (Do NOT dry sweep)',
        cost: 'Free',
        whyItHelps: 'Dry sweeping propels settled toxic PM2.5 and PM10 back into breathable air. Wet mopping binds dust particles.',
        limitation: 'Only controls settled floor dust; does not capture floating airborne particulates.',
      },
      {
        action: 'Damp muslin cloth or towel over window seams',
        cost: 'Free',
        whyItHelps: 'Creates a physical moisture barrier that catches incoming coarse particles at drafty balcony/window seams.',
        limitation: 'Dries out quickly and requires periodic re-wetting; ineffective against microscopic PM2.5.',
      },
      {
        action: 'Create a "Clean Air Sanctuary" bedroom',
        cost: 'Free – Low Cost',
        whyItHelps: 'Pick the most airtight bedroom where family sleeps. Seal door gaps with rolled towels or foam tape.',
        limitation: 'Concentrates activity in one room, requiring brief air exchange during midday.',
      },
    ],
    commuteRecommendations: [
      {
        mode: 'Auto-Rickshaw / Two-Wheeler',
        recommendation: 'Highest risk exposure mode. Wear an N95/N99 respirator with a snug nose-clip. Cover eyes with clear glasses to reduce stinging.',
        timingAdvice: 'Avoid traveling between 7:00 AM – 9:30 AM and 6:00 PM – 8:30 PM.',
      },
      {
        mode: 'Metro / Air-Conditioned Car',
        recommendation: 'Significantly safer. In personal vehicles, keep windows sealed and switch AC to INTERNAL RECIRCULATION mode immediately.',
        timingAdvice: 'Replace cabin air filters with PM2.5-rated carbon filters annually.',
      },
    ],
    exerciseRecommendations: {
      activity: profile.preferredExercise || 'Walking',
      advice: isVeryHigh
        ? `Cancel outdoor ${profile.preferredExercise || 'workouts'}. Outdoor cardio during heavy smog forces deep lung deposition of toxic particles.`
        : `Avoid outdoor workouts during morning and late evening.`,
      indoorAlternative: 'Indoor yoga, bodyweight calisthenics, resistance bands, or walking laps inside a sealed corridor.',
      intensity: 'Low to moderate indoor effort only (avoid heavy hyperventilation).',
    },
    affordableSolutions: [
      {
        title: 'DIY Box-Fan Filter (Corsi-Rosenthal Box)',
        estimatedCost: '₹800 – ₹1,200',
        benefit: 'Cleans 60–80% of indoor PM2.5 in a standard 120 sq. ft. bedroom.',
        practicalTip: 'Tape a standard HVAC/HEPA filter sheet firmly to the intake side of an ordinary table or pedestal fan.',
      },
      {
        title: 'Door Bottom Draft Stopper',
        estimatedCost: 'Free (Rolled towel) or ₹150 (Foam tape)',
        benefit: 'Blocks up to 40% of particulate infiltration from stairwells and outdoors.',
        practicalTip: 'Roll an old dense bedsheet or cotton towel and place firmly against the bottom crack of exterior-facing doors.',
      },
      {
        title: 'Warm Steam & Saline Nasal Rinse',
        estimatedCost: 'Free – ₹50',
        benefit: 'Soothes inflamed mucous membranes and clears coarse debris from upper nasal passages.',
        practicalTip: 'Inhale plain warm steam for 5 minutes before sleep. Note: this eases symptoms but does not prevent lung damage.',
      },
    ],
    explanations: [
      {
        topic: 'Why morning outdoor exercise is dangerous during winter smog',
        explanation: 'During cold winter nights and early mornings, a layer of cold air gets trapped under warmer air (temperature inversion), trapping heavy vehicle exhaust, road dust, and smoke close to ground level. Exercising outdoors drastically increases inhalation volume, depositing toxins deep into your lung alveoli and bloodstream.',
      },
      {
        topic: 'Why indoor plants cannot replace proper air filters',
        explanation: 'NASA’s famous clean air study investigated gaseous VOC absorption in small, hermetically sealed laboratory chambers over several days. Real household rooms have continuous air infiltration, and living plants have virtually zero physical capacity to trap microscopic PM2.5 particles. Only mechanical HEPA filters or sealed barriers capture fine dust.',
      },
      {
        topic: 'Why surgical and cloth masks fail against PM2.5',
        explanation: 'Surgical and cloth masks are designed solely to catch large exhaled droplets (over 10 microns). Microscopic PM2.5 particles (less than 2.5 microns) pass easily through loose cloth fibers and leak around cheek and nose gaps. Only NIOSH-approved N95 or EN-certified FFP2 respirators have electrostatic non-woven layers that trap fine particulates.',
      },
    ],
    prioritizedChecklist: [
      {
        id: 'chk-1',
        title: 'Wear N95/FFP2 mask for any outdoor transit',
        description: 'Ensure tight nasal seal; discard disposable masks after 3-4 uses or if damp.',
        priority: 'critical',
        category: 'protection',
      },
      {
        id: 'chk-2',
        title: 'Seal bedroom doors and windows',
        description: 'Block lower gaps with rolled towels to preserve nighttime air quality.',
        priority: 'critical',
        category: 'home',
      },
      {
        id: 'chk-3',
        title: 'Move all exercise routines indoors',
        description: 'Avoid elevated respiratory rates in unconditioned outside air.',
        priority: 'high',
        category: 'health',
      },
      {
        id: 'chk-4',
        title: 'Car AC on "Recirculation Mode"',
        description: 'Prevent exterior exhaust fumes from being sucked directly into cabin.',
        priority: 'high',
        category: 'commute',
      },
      {
        id: 'chk-5',
        title: 'Midday ventilation only (1:00 PM – 3:00 PM)',
        description: 'Limit any fresh air exchange to 15 minutes when solar warming disperses ground pollution.',
        priority: 'medium',
        category: 'home',
      },
    ],
    shareableFamilyMessage: `🚨 AirCare Smog Notice for ${city} (AQI: ${aqi} - ${isSevere ? 'Hazardous' : 'Very Unhealthy'})\n\nFamily safety reminders for today:\n• 🛑 NO morning walks or outdoor exercise — winter smog inversion is heaviest before 10 AM.\n• 😷 N95 masks mandatory for school commute and office runs (cloth masks do not block PM2.5).\n• 🚗 Keep car AC on Recirculation mode; avoid auto-rickshaws if possible.\n• 🚪 Keep all windows sealed; safest quick ventilation window is 1 PM – 3 PM.\n• 🫁 Anyone with breathing discomfort: follow your doctor's inhaler routine and stay indoors.\n\nStay safe everyone! ❤️`,
  };
}

/**
 * Intelligent fallback for chat assistant
 */
function buildFallbackChatResponse(message, context = {}, errorDetail = '') {
  const q = (message || '').toLowerCase();
  const aqi = context.currentAqi || 287;
  const city = context.city || 'your city';

  let answer = '';
  let category = 'general';
  let followUpQuestions = [
    'How do I test if my N95 mask fits correctly?',
    'What should we do if someone has an asthma attack?',
    'What is the best way to ventilate our home safely?'
  ];

  if (q.includes('walk') || q.includes('jog') || q.includes('run') || q.includes('exercise') || q.includes('morning')) {
    category = 'exercise';
    answer = `With the current AQI in ${city} at **${aqi}**, morning walks and outdoor exercise are **strictly not recommended**.\n\n### Why?\nDuring winter, thermal inversion traps particulate smog close to the ground between 5:00 AM and 9:30 AM. When you exercise, you breathe up to 10 times more air per minute, drawing toxic PM2.5 deep into the bloodstream and alveoli.\n\n**Safer Alternative:** Shift to light indoor yoga, stretching, or indoor walking. If you must go outside, wait until the afternoon dip (~1:00 PM – 3:00 PM) and wear a certified N95 mask.`;
    followUpQuestions = [
      'What indoor exercises are safe during high pollution?',
      'Is evening walking safer than morning walking?',
      'How does smog affect resting heart rate and blood pressure?'
    ];
  } else if (q.includes('child') || q.includes('kid') || q.includes('school') || q.includes('baby')) {
    category = 'children';
    answer = `Children have smaller airways and breathe more air per kilogram of body weight than adults, making them especially vulnerable at AQI **${aqi}**.\n\n### Safety Guidelines for Kids Today:\n1. **Child-Sized N95:** Ensure masks fit snugly around the small bridge of the nose. Adult masks leave wide gaps on kids.\n2. **Enclosed Transit:** Choose yellow buses or pooled cars with windows rolled up over open auto-rickshaws or two-wheelers.\n3. **Hydration & Warm Fluids:** Pack warm water to soothe airway irritation.\n4. **School Advocacy:** Encourage school management to suspend outdoor sports and morning assemblies during smog emergencies.`;
    followUpQuestions = [
      'What are early signs of smog-induced asthma in kids?',
      'Can toddlers wear N95 masks safely?',
      'How to create an airtight clean bedroom for children?'
    ];
  } else if (q.includes('mask') || q.includes('n95') || q.includes('cloth') || q.includes('surgical')) {
    category = 'masks';
    answer = `For AQI levels above 150–200, **only certified N95, KN95, or FFP2 respirators** offer meaningful protection.\n\n### Critical Facts About Masks:\n- **Why cloth & surgical masks fail:** Cloth fiber pores range from 10 to 50 microns. Fine PM2.5 particles are under 2.5 microns and blow straight through.\n- **Check the Seal:** Pinch the metallic nose clip firmly over your nose bridge. When you breathe in, the mask should pull gently inward.\n- **Lifespan:** Replace disposable N95 respirators after 3 to 4 days of urban use, or immediately if breathing resistance increases or the mask becomes damp.`;
    followUpQuestions = [
      'How can I spot fake or uncertified N95 masks?',
      'Are N95 masks with exhalation valves safe to use?',
      'How should I store and reuse an N95 mask?'
    ];
  } else if (q.includes('plant') || q.includes('spider') || q.includes('snake plant') || q.includes('aloe')) {
    category = 'home';
    answer = `While indoor plants (like snake plants, areca palms, and money plants) look pleasant and release oxygen, **they cannot filter particulate smog (PM2.5 / PM10)** in real living conditions.\n\n### The Science:\nThe famous 1989 NASA study evaluated plants in sealed, sterile acrylic chambers over several days targeting gaseous VOCs (like formaldehyde and benzene). In real homes with drafts and outdoor air infiltration, plants cannot circulate air or trap airborne dust. **Only mechanical HEPA filters or sealed room barriers actively remove fine particulate matter.**`;
    followUpQuestions = [
      'How effective is a DIY box-fan HEPA air purifier?',
      'What CADR rating do I need for my bedroom?',
      'Do wet towels on windows actually help block dust?'
    ];
  } else if (q.includes('elder') || q.includes('parent') || q.includes('grandparent') || q.includes('heart') || q.includes('asthma')) {
    category = 'elderly';
    answer = `Seniors and individuals with cardiac or pulmonary conditions face elevated risks during smog episodes (AQI **${aqi}**).\n\n### Protective Protocol:\n1. **Strictly Indoors:** Cancel morning errands, park walks, and outdoor temple visits.\n2. **Medical Adherence:** Sensitive individuals must strictly follow their personal clinician’s asthma or cardiac action plan and keep prescribed inhalers in reach.\n3. **Sanctuary Room:** Place elderly family members in the most airtight room with an air purifier running continuously.\n4. **Warning Signs:** Seek emergency medical care immediately for severe shortness of breath, chest tightness, wheezing, or persistent dizziness.`;
    followUpQuestions = [
      'What should be in an emergency smog health kit?',
      'How does PM2.5 trigger cardiovascular stress in seniors?',
      'What foods or fluids help soothe throat irritation?'
    ];
  } else {
    answer = `Based on current air quality in ${city} (AQI **${aqi}**), here is practical smog survival advice:\n\n- **Outdoor Exposure:** Keep outdoor transit minimal, and strictly use an N95 mask.\n- **Indoor Space:** Keep windows closed and doors sealed at the bottom with rolled towels. Wet-mop rather than dry-sweep.\n- **Sensitive Groups:** Children, seniors, and asthmatic members should stay in the most protected, filtered room.\n\n${errorDetail ? `*(Note: Running in rule-based offline mode. Set your GEMINI_API_KEY for dynamic AI reasoning.)*` : ''}`;
  }

  return {
    answer,
    category,
    followUpQuestions,
    _source: 'fallback-rules',
  };
}

function addOneHour(hourStr) {
  if (!hourStr) return '3:00 PM';
  if (hourStr.includes('1:00 PM') || hourStr.includes('1 PM')) return '3:00 PM';
  if (hourStr.includes('12:00 PM') || hourStr.includes('12 PM')) return '2:00 PM';
  return '3:00 PM';
}
