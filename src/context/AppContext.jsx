import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  DEFAULT_CITY,
  POPULAR_CITIES,
  fetchAirQuality,
  getAqiSeverity,
} from '../services/airQualityService';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // 1. City & Location State (Default: Bengaluru)
  const [currentCity, setCurrentCity] = useState(DEFAULT_CITY);

  // 2. Navigation Tab
  const [activeTab, setActiveTab] = useState('dashboard');

  // 3. Real Air Quality Data State
  const [airQualityData, setAirQualityData] = useState(null);
  const [isLoadingAirQuality, setIsLoadingAirQuality] = useState(true);
  const [airQualityError, setAirQualityError] = useState(null);

  // 4. Family profile state
  const [familyProfile, setFamilyProfile] = useState({
    adults: 2,
    children: 1,
    elderly: 1,
    hasSensitivity: false,
    hasAsthma: false,
    hasOutdoorWorker: false,
    preferredExercise: 'walking',
  });

  // 5. Additional personalization inputs
  const [plannedActivities, setPlannedActivities] = useState([
    'School Commute',
    'Office Transit',
  ]);
  const [budget, setBudget] = useState('low'); // 'zero' | 'low' | 'moderate' | 'high'
  const [locationSetting, setLocationSetting] = useState('indoors'); // 'indoors' | 'outdoors' | 'mixed'

  // 6. AI Personalized Advice state
  const [aiAdvice, setAiAdvice] = useState(null);
  const [isGeneratingAdvice, setIsGeneratingAdvice] = useState(false);
  const [aiError, setAiError] = useState(null);
  const [backendHealth, setBackendHealth] = useState({
    geminiConfigured: false,
    model: 'gemini-2.5-flash',
    checked: false,
  });

  // 7. Completed task ids
  const [completedTasks, setCompletedTasks] = useState([]);

  // Check backend health on mount
  useEffect(() => {
    async function checkHealth() {
      try {
        const res = await fetch('/api/health');
        if (res.ok) {
          const data = await res.json();
          setBackendHealth({
            geminiConfigured: data.geminiConfigured,
            model: data.model || 'gemini-2.5-flash',
            checked: true,
          });
        }
      } catch (e) {
        setBackendHealth({
          geminiConfigured: false,
          model: 'offline-rules',
          checked: true,
        });
      }
    }
    checkHealth();
  }, []);

  // Fetch real air quality data from Open-Meteo
  const loadAirData = useCallback(async (city) => {
    setIsLoadingAirQuality(true);
    setAirQualityError(null);

    try {
      const data = await fetchAirQuality(
        city.latitude,
        city.longitude,
        city.timezone || 'Asia/Kolkata'
      );
      setAirQualityData(data);
      return data;
    } catch (err) {
      console.error('[AirCare] Failed to fetch real air quality from Open-Meteo:', err);
      setAirQualityError(
        'Unable to fetch real-time air quality from Open-Meteo API. Please verify your internet connection.'
      );
      return null;
    } finally {
      setIsLoadingAirQuality(false);
    }
  }, []);

  // Switch City
  const selectCity = useCallback(
    (city) => {
      setCurrentCity(city);
      loadAirData(city);
    },
    [loadAirData]
  );

  // Refresh current city's air quality
  const refreshAirData = useCallback(() => {
    return loadAirData(currentCity);
  }, [loadAirData, currentCity]);

  // Initial fetch for default city (Bengaluru)
  useEffect(() => {
    loadAirData(DEFAULT_CITY);
  }, [loadAirData]);

  // Generate Personalized Advice via Backend Gemini API
  const generateAdvice = useCallback(
    async (overrideAirData) => {
      const liveData = overrideAirData || airQualityData;
      if (!liveData) return;

      setIsGeneratingAdvice(true);
      setAiError(null);

      const payload = {
        city: currentCity.name,
        currentAqi: liveData.aqi,
        pm25: liveData.pm25,
        pm10: liveData.pm10,
        hourlyForecast: liveData.hourlyData,
        familyProfile,
        plannedActivities,
        budget,
        locationSetting,
      };

      try {
        const response = await fetch('/api/personalized-advice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(`API returned ${response.status}`);
        }

        const data = await response.json();
        setAiAdvice(data);

        if (data._source === 'gemini-live') {
          setBackendHealth((prev) => ({ ...prev, geminiConfigured: true }));
        }
      } catch (err) {
        console.warn('[AirCare] Advice API error, using local fallback:', err.message);
        setAiError(err.message);
      } finally {
        setIsGeneratingAdvice(false);
      }
    },
    [currentCity, airQualityData, familyProfile, plannedActivities, budget, locationSetting]
  );

  // Trigger advice generation whenever airQualityData is loaded or city changes
  useEffect(() => {
    if (airQualityData) {
      generateAdvice(airQualityData);
    }
  }, [airQualityData?.observedAt, currentCity.id]);

  const toggleTask = useCallback((taskId) => {
    setCompletedTasks((prev) =>
      prev.includes(taskId)
        ? prev.filter((id) => id !== taskId)
        : [...prev, taskId]
    );
  }, []);

  const updateProfile = useCallback((key, value) => {
    setFamilyProfile((prev) => ({ ...prev, [key]: value }));
  }, []);

  const togglePlannedActivity = useCallback((activity) => {
    setPlannedActivities((prev) =>
      prev.includes(activity)
        ? prev.filter((a) => a !== activity)
        : [...prev, activity]
    );
  }, []);

  // Compute severity of current air quality
  const currentSeverity = airQualityData
    ? getAqiSeverity(airQualityData.aqi)
    : getAqiSeverity(50);

  const value = {
    // City & Real Data
    currentCity,
    selectCity,
    airQualityData,
    isLoadingAirQuality,
    airQualityError,
    refreshAirData,
    currentSeverity,
    popularCities: POPULAR_CITIES,

    // Navigation
    activeTab,
    setActiveTab,

    // Family Profile
    familyProfile,
    updateProfile,
    plannedActivities,
    togglePlannedActivity,
    budget,
    setBudget,
    locationSetting,
    setLocationSetting,

    // AI
    aiAdvice,
    isGeneratingAdvice,
    aiError,
    backendHealth,
    generateAdvice,

    // Checklist
    completedTasks,
    toggleTask,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
