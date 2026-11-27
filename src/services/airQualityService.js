// ============================================
// AirCare — Open-Meteo Air Quality & Geocoding Service
//
// OFFICIAL API ENDPOINTS USED:
// 1. Geocoding API:
//    https://geocoding-api.open-meteo.com/v1/search
//    Documentation: https://open-meteo.com/en/docs/geocoding-api
//
// 2. Air Quality API:
//    https://air-quality-api.open-meteo.com/v1/air-quality
//    Documentation: https://open-meteo.com/en/docs/air-quality-api
//
// AQI SCALE IDENTIFICATION:
// - Default: US AQI (United States EPA 0–500 Standard)
// - Optional Secondary: European AQI (EAQI 0–100+ Standard)
// ============================================

export const GEOCODING_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';
export const AIR_QUALITY_API_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';

/**
 * Default city: Bengaluru, Karnataka, India
 */
export const DEFAULT_CITY = {
  id: 'bengaluru-1277333',
  name: 'Bengaluru',
  state: 'Karnataka',
  country: 'India',
  country_code: 'IN',
  latitude: 12.97194,
  longitude: 77.59369,
  timezone: 'Asia/Kolkata',
};

/**
 * Pre-configured major Indian cities for fast one-click switching
 */
export const POPULAR_CITIES = [
  DEFAULT_CITY,
  {
    id: 'delhi-1273294',
    name: 'Delhi',
    state: 'Delhi (NCR)',
    country: 'India',
    country_code: 'IN',
    latitude: 28.65195,
    longitude: 77.23149,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'mumbai-1275339',
    name: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    country_code: 'IN',
    latitude: 19.07283,
    longitude: 72.88261,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'kolkata-1275004',
    name: 'Kolkata',
    state: 'West Bengal',
    country: 'India',
    country_code: 'IN',
    latitude: 22.56263,
    longitude: 88.36304,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'chennai-1264527',
    name: 'Chennai',
    state: 'Tamil Nadu',
    country: 'India',
    country_code: 'IN',
    latitude: 13.08784,
    longitude: 80.27847,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'hyderabad-1269843',
    name: 'Hyderabad',
    state: 'Telangana',
    country: 'India',
    country_code: 'IN',
    latitude: 17.38405,
    longitude: 78.45636,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'pune-1259229',
    name: 'Pune',
    state: 'Maharashtra',
    country: 'India',
    country_code: 'IN',
    latitude: 18.51957,
    longitude: 73.85535,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'lucknow-1264733',
    name: 'Lucknow',
    state: 'Uttar Pradesh',
    country: 'India',
    country_code: 'IN',
    latitude: 26.83928,
    longitude: 80.92313,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'patna-1260086',
    name: 'Patna',
    state: 'Bihar',
    country: 'India',
    country_code: 'IN',
    latitude: 25.60222,
    longitude: 85.11936,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'chandigarh-1274746',
    name: 'Chandigarh',
    state: 'Punjab/Haryana',
    country: 'India',
    country_code: 'IN',
    latitude: 30.73629,
    longitude: 76.7884,
    timezone: 'Asia/Kolkata',
  },
];

/**
 * Searches cities via Open-Meteo Geocoding API
 * Endpoint: https://geocoding-api.open-meteo.com/v1/search?name={query}&count=10&language=en&format=json
 */
export async function searchCities(query) {
  if (!query || query.trim().length < 2) {
    return [];
  }

  const url = `${GEOCODING_API_URL}?name=${encodeURIComponent(query.trim())}&count=10&language=en&format=json`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Geocoding API HTTP ${res.status}`);
    }
    const data = await res.json();
    if (!data.results || !Array.isArray(data.results)) {
      return [];
    }

    // Sort to prioritize Indian cities when query is general, then by population
    const sorted = [...data.results].sort((a, b) => {
      if (a.country_code === 'IN' && b.country_code !== 'IN') return -1;
      if (a.country_code !== 'IN' && b.country_code === 'IN') return 1;
      return (b.population || 0) - (a.population || 0);
    });

    return sorted.map((item) => ({
      id: `${item.name}-${item.id || item.latitude}`,
      name: item.name,
      state: item.admin1 || item.admin2 || '',
      country: item.country || '',
      country_code: item.country_code || '',
      latitude: item.latitude,
      longitude: item.longitude,
      timezone: item.timezone || 'Asia/Kolkata',
    }));
  } catch (error) {
    console.error('[AirCare Geocoding Error]:', error);
    throw error;
  }
}

/**
 * Fetches real-time and hourly air quality from Open-Meteo Air Quality API
 * Endpoint: https://air-quality-api.open-meteo.com/v1/air-quality?latitude={lat}&longitude={lon}&current=...&hourly=...
 */
export async function fetchAirQuality(latitude, longitude, timezone = 'auto') {
  const currentParams = [
    'us_aqi',
    'european_aqi',
    'pm10',
    'pm2_5',
    'carbon_monoxide',
    'nitrogen_dioxide',
    'sulphur_dioxide',
    'ozone',
  ].join(',');

  const hourlyParams = [
    'us_aqi',
    'european_aqi',
    'pm10',
    'pm2_5',
    'carbon_monoxide',
    'nitrogen_dioxide',
    'sulphur_dioxide',
    'ozone',
  ].join(',');

  const url = `${AIR_QUALITY_API_URL}?latitude=${latitude}&longitude=${longitude}&current=${currentParams}&hourly=${hourlyParams}&timezone=${encodeURIComponent(timezone)}&forecast_hours=24`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Air Quality API error (HTTP ${res.status}): ${res.statusText}`);
    }

    const data = await res.json();

    if (!data.current) {
      throw new Error('Air Quality API returned incomplete data');
    }

    const current = data.current;
    const hourly = data.hourly || { time: [], us_aqi: [], pm2_5: [], pm10: [] };

    // Format hourly data into a clean structure for charts
    const hourlyData = [];
    const times = hourly.time || [];
    const aqiList = hourly.us_aqi || [];
    const pm25List = hourly.pm2_5 || [];
    const pm10List = hourly.pm10 || [];

    for (let i = 0; i < Math.min(times.length, 24); i++) {
      const rawIso = times[i];
      let hourLabel = rawIso;
      try {
        const d = new Date(rawIso);
        hourLabel = d.toLocaleTimeString([], { hour: 'numeric', hour12: true });
      } catch (e) {
        hourLabel = rawIso.split('T')[1] || rawIso;
      }

      hourlyData.push({
        rawTime: rawIso,
        hour: hourLabel,
        aqi: Math.round(aqiList[i] ?? current.us_aqi ?? 0),
        pm25: Math.round((pm25List[i] ?? current.pm2_5 ?? 0) * 10) / 10,
        pm10: Math.round((pm10List[i] ?? current.pm10 ?? 0) * 10) / 10,
      });
    }

    // Determine primary pollutant based on PM2.5 vs PM10 vs Ozone
    let primaryPollutant = 'PM2.5';
    if ((current.pm10 || 0) > (current.pm2_5 || 0) * 2) {
      primaryPollutant = 'PM10 (Coarse Dust)';
    } else if ((current.ozone || 0) > 150) {
      primaryPollutant = 'Ozone (O₃)';
    }

    return {
      isLive: true,
      scaleName: 'US AQI (EPA 0–500 Standard)',
      scaleType: 'us_aqi',
      observedAt: current.time,
      fetchedAt: new Date().toISOString(),
      aqi: Math.round(current.us_aqi ?? 0),
      europeanAqi: Math.round(current.european_aqi ?? 0),
      pm25: Math.round((current.pm2_5 ?? 0) * 10) / 10,
      pm10: Math.round((current.pm10 ?? 0) * 10) / 10,
      co: Math.round(current.carbon_monoxide ?? 0),
      no2: Math.round((current.nitrogen_dioxide ?? 0) * 10) / 10,
      so2: Math.round((current.sulphur_dioxide ?? 0) * 10) / 10,
      o3: Math.round((current.ozone ?? 0) * 10) / 10,
      primaryPollutant,
      hourlyData,
      source: 'Open-Meteo Air Quality Model (Copernicus CAMS & NOAA GFS)',
    };
  } catch (error) {
    console.error('[AirCare fetchAirQuality Error]:', error);
    throw error;
  }
}

/**
 * Calculates severity, color palette, gradients, and specific health advisories
 * based on the US EPA AQI standard (0 to 500)
 */
export function getAqiSeverity(aqi) {
  const safeAqi = Math.max(0, Math.round(aqi || 0));

  if (safeAqi <= 50) {
    return {
      aqi: safeAqi,
      label: 'Good',
      color: '#34A853',
      bgColor: '#E8F5E9',
      textColor: '#1B5E20',
      gradient: 'linear-gradient(135deg, #43A047, #2E7D32)',
      recommendation: 'Air quality is satisfactory. Ideal conditions for outdoor walks, exercise, and natural ventilation.',
      maskRequired: false,
      maskAdvice: 'No mask necessary for healthy individuals.',
      windowAdvice: 'Safe to open windows and ventilate home.',
      exerciseAdvice: 'All outdoor workouts, jogging, and sports are encouraged.',
      urgency: 'low',
    };
  }

  if (safeAqi <= 100) {
    return {
      aqi: safeAqi,
      label: 'Moderate',
      color: '#F9A825',
      bgColor: '#FFF9C4',
      textColor: '#F57F17',
      gradient: 'linear-gradient(135deg, #FBC02D, #F57F17)',
      recommendation: 'Air quality is acceptable. Exceptionally sensitive individuals should watch for mild respiratory irritation.',
      maskRequired: false,
      maskAdvice: 'Mask optional; recommended only for highly sensitive individuals.',
      windowAdvice: 'Ventilation is generally fine; prefer midday hours.',
      exerciseAdvice: 'Outdoor exercise is fine for most people; take breaks if fatigue occurs.',
      urgency: 'medium',
    };
  }

  if (safeAqi <= 150) {
    return {
      aqi: safeAqi,
      label: 'Unhealthy for Sensitive Groups',
      color: '#FB8C00',
      bgColor: '#FFE0B2',
      textColor: '#E65100',
      gradient: 'linear-gradient(135deg, #FB8C00, #EF6C00)',
      recommendation: 'Children, seniors (65+), and people with asthma or lung conditions should reduce prolonged outdoor exertion.',
      maskRequired: true,
      maskAdvice: 'N95 respirator recommended for sensitive groups and children outdoors.',
      windowAdvice: 'Limit window opening to brief afternoon periods (1 PM – 3 PM).',
      exerciseAdvice: 'Sensitive individuals move exercise indoors; healthy adults reduce outdoor cardio intensity.',
      urgency: 'high',
    };
  }

  if (safeAqi <= 200) {
    return {
      aqi: safeAqi,
      label: 'Unhealthy',
      color: '#E53935',
      bgColor: '#FFCDD2',
      textColor: '#B71C1C',
      gradient: 'linear-gradient(135deg, #E53935, #C62828)',
      recommendation: 'Everyone may begin to experience health effects. Limit prolonged outdoor exertion. Sensitive groups should stay indoors.',
      maskRequired: true,
      maskAdvice: 'N95/KN95 respirator strongly advised for any outdoor exposure.',
      windowAdvice: 'Keep windows and doors sealed. Run indoor air purifiers.',
      exerciseAdvice: 'Cancel outdoor running/cycling. Switch entirely to indoor workouts.',
      urgency: 'high',
    };
  }

  if (safeAqi <= 300) {
    return {
      aqi: safeAqi,
      label: 'Very Unhealthy',
      color: '#8E24AA',
      bgColor: '#E1BEE7',
      textColor: '#4A148C',
      gradient: 'linear-gradient(135deg, #8E24AA, #6A1B9A)',
      recommendation: 'Health alert: risk of serious respiratory distress for everyone. Avoid all outdoor physical activity. Keep windows sealed.',
      maskRequired: true,
      maskAdvice: 'Certified N95/N99 respirator mandatory for any outdoor transit.',
      windowAdvice: 'Keep all exterior doors and windows strictly sealed. Use draft stoppers.',
      exerciseAdvice: 'Strictly avoid outdoor exercise. Light indoor mobility only.',
      urgency: 'critical',
    };
  }

  // 301+
  return {
    aqi: safeAqi,
    label: 'Hazardous',
    color: '#880E4F',
    bgColor: '#F8BBD0',
    textColor: '#4A0028',
    gradient: 'linear-gradient(135deg, #AD1457, #880E4F)',
    recommendation: 'Emergency conditions: entire population is seriously affected. Remain strictly indoors in an airtight room with continuous air filtration.',
    maskRequired: true,
    maskAdvice: 'Emergency grade N99/P100 or sealed N95 required for any outdoor step.',
    windowAdvice: 'Strict lockdown of windows and balcony doors. Seal seams with tape or damp towels.',
    exerciseAdvice: 'No physical exertion. Rest in a clean air sanctuary room.',
    urgency: 'critical',
  };
}

/**
 * Format an ISO timestamp string into a friendly local Indian/time string
 */
export function formatObservationTime(isoString) {
  if (!isoString) return 'Just now';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true });
  } catch (e) {
    return isoString;
  }
}
