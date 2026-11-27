import {
  Wind, AlertTriangle, ArrowDown, ShieldAlert,
  Clock, RefreshCw, AlertCircle, Sparkles, Activity
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatObservationTime } from '../../services/airQualityService';
import './Hero.css';

export default function Hero() {
  const {
    currentCity,
    airQualityData,
    currentSeverity,
    isLoadingAirQuality,
    airQualityError,
    refreshAirData,
  } = useApp();

  const aqiValue = airQualityData?.aqi ?? 0;
  const pm25Value = airQualityData?.pm25 ?? 0;
  const pm10Value = airQualityData?.pm10 ?? 0;
  const primaryPollutant = airQualityData?.primaryPollutant || 'PM2.5';
  const observedTime = formatObservationTime(airQualityData?.observedAt);

  const circumference = 2 * Math.PI * 68;
  const progress = Math.min(Math.max(aqiValue, 0) / 500, 1);
  const dashOffset = circumference * (1 - progress);

  return (
    <section className="hero">
      <div className="container hero-content">
        {/* Left Column: Title, Subtitle, Stats */}
        <div className="hero-text">
          {/* Live Data Badge */}
          <div className="hero-badge-row">
            {airQualityData?.isLive ? (
              <span className="live-source-badge">
                <span className="pulse-indicator" />
                Live Open-Meteo Satellite & Sensor Feed
              </span>
            ) : airQualityError ? (
              <span className="error-source-badge">
                <AlertCircle size={12} />
                Sensor Feed Offline
              </span>
            ) : (
              <span className="loading-source-badge">
                <RefreshCw size={12} className="spin" />
                Connecting to Open-Meteo API...
              </span>
            )}
            <span className="scale-id-badge">
              {airQualityData?.scaleName || 'US AQI (EPA 0–500)'}
            </span>
          </div>

          <h1 className="hero-title">
            Breathe smarter in <span className="city-highlight">{currentCity.name}</span>.<br />
            <span className="hero-title-accent">Live better every day.</span>
          </h1>

          <p className="hero-subtitle">
            AirCare monitors real-time particulate smog in {currentCity.name} ({currentCity.state || currentCity.country})
            to help families make safer daily decisions — from outdoor school transit to bedroom air sealing.
          </p>

          {/* Quick Metrics Chips */}
          <div className="hero-stats">
            <div className="hero-stat">
              <Wind size={15} />
              <span>
                PM2.5: <strong>{isLoadingAirQuality ? '...' : `${pm25Value} μg/m³`}</strong>
              </span>
            </div>
            <div className="hero-stat">
              <Activity size={15} />
              <span>
                PM10: <strong>{isLoadingAirQuality ? '...' : `${pm10Value} μg/m³`}</strong>
              </span>
            </div>
            <div className="hero-stat">
              <Clock size={15} />
              <span>
                Observed: <strong>{isLoadingAirQuality ? 'Updating...' : observedTime}</strong>
              </span>
            </div>
          </div>

          {/* Error Banner if API fails */}
          {airQualityError && (
            <div className="hero-error-banner animate-in">
              <AlertCircle size={16} className="error-icon" />
              <div className="error-text">
                <strong>Data Fetch Error:</strong> {airQualityError}
              </div>
              <button className="error-retry-btn" onClick={refreshAirData}>
                <RefreshCw size={13} />
                <span>Retry</span>
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Dynamic AQI Severity Card */}
        <div className="hero-aqi-card">
          <div
            className="aqi-card-inner"
            style={{ background: currentSeverity.gradient }}
          >
            {/* Top Bar inside Card */}
            <div className="aqi-card-top">
              <ShieldAlert size={16} />
              <span className="aqi-card-label">US EPA Air Quality Index</span>
              <button
                className="aqi-card-refresh"
                onClick={refreshAirData}
                disabled={isLoadingAirQuality}
                title="Refresh Air Quality"
              >
                <RefreshCw size={12} className={isLoadingAirQuality ? 'spin' : ''} />
              </button>
            </div>

            {/* Gauge Circle */}
            <div className="aqi-gauge">
              <svg viewBox="0 0 152 152" className="aqi-circle-svg">
                <circle
                  cx="76"
                  cy="76"
                  r="68"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.2)"
                  strokeWidth="8"
                />
                <circle
                  cx="76"
                  cy="76"
                  r="68"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.95)"
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                  transform="rotate(-90 76 76)"
                  className="aqi-progress-ring"
                />
              </svg>
              <div className="aqi-gauge-value">
                <span className="aqi-number">
                  {isLoadingAirQuality ? '—' : aqiValue}
                </span>
                <span className="aqi-unit">AQI</span>
              </div>
            </div>

            {/* Severity Label Badge */}
            <div className="aqi-level-badge">
              {isLoadingAirQuality ? 'Measuring...' : currentSeverity.label}
            </div>

            {/* Dynamic Severity Recommendation */}
            <div className="aqi-recommendation">
              <ArrowDown size={14} />
              <span>{currentSeverity.recommendation}</span>
            </div>

            {/* Mask requirement tag */}
            {currentSeverity.maskRequired && (
              <div className="aqi-mask-tag">
                <span>😷 N95 Respirator Advised Outdoors</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Decorative background glow */}
      <div className="hero-bg-decoration" />
    </section>
  );
}
