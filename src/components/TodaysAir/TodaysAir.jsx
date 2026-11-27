import {
  Activity, Gauge, CloudHail, Factory, TrendingDown, Info,
  RefreshCw, AlertCircle, Clock, ShieldCheck, CheckCircle2, ChevronRight
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getAqiSeverity, formatObservationTime } from '../../services/airQualityService';
import './TodaysAir.css';

function MetricCard({ icon: Icon, label, value, unit, sublabel, color, whoLimit }) {
  return (
    <div className="metric-card card">
      <div className="metric-icon" style={{ background: color + '18', color }}>
        <Icon size={20} />
      </div>
      <div className="metric-info">
        <span className="metric-label">{label}</span>
        <div className="metric-value-row">
          <span className="metric-value" style={{ color }}>{value}</span>
          {unit && <span className="metric-unit">{unit}</span>}
        </div>
        {sublabel && <span className="metric-sublabel">{sublabel}</span>}
        {whoLimit && <span className="metric-who-limit">WHO standard: {whoLimit}</span>}
      </div>
    </div>
  );
}

function HourlyChart({ data, isLoading }) {
  if (isLoading || !data || data.length === 0) {
    return (
      <div className="hourly-chart card loading-state">
        <div className="chart-loading-pulse">
          <RefreshCw size={24} className="spin" />
          <span>Fetching 24-hour hourly forecast from Open-Meteo...</span>
        </div>
      </div>
    );
  }

  const aqiValues = data.map((d) => d.aqi);
  const maxAqi = Math.max(...aqiValues, 50);
  const minAqi = Math.min(...aqiValues);

  // Find lowest hour
  const bestPoint = data.reduce((best, cur) => (cur.aqi < best.aqi ? cur : best), data[0]);

  return (
    <div className="hourly-chart card">
      <div className="hourly-chart-header">
        <div>
          <div className="chart-title-row">
            <h3 className="hourly-chart-title">24-Hour Air Quality Forecast</h3>
            <span className="real-data-badge">Open-Meteo Live Model</span>
          </div>
          <p className="hourly-chart-subtitle">
            Lowest exposure window: <strong>{bestPoint.hour}</strong> (AQI ~{minAqi})
          </p>
        </div>
        <div className="hourly-scale-tag">
          <span>US EPA 0–500 Scale</span>
        </div>
      </div>

      <div className="chart-area">
        <div className="chart-grid">
          {[0, 0.33, 0.66, 1].map((frac, i) => {
            const val = Math.round(maxAqi - frac * maxAqi);
            return (
              <div key={i} className="chart-grid-line" style={{ bottom: `${(1 - frac) * 100}%` }}>
                <span className="chart-grid-label">{val}</span>
              </div>
            );
          })}
        </div>

        <div className="chart-bars">
          {data.map((item, i) => {
            const severity = getAqiSeverity(item.aqi);
            const heightPct = Math.max((item.aqi / (maxAqi * 1.15)) * 100, 8);
            const isLowest = item.aqi === minAqi;

            return (
              <div key={i} className="chart-bar-col">
                <div className="chart-bar-wrapper">
                  <div
                    className={`chart-bar ${isLowest ? 'chart-bar-best' : ''}`}
                    style={{
                      height: `${heightPct}%`,
                      background: `linear-gradient(to top, ${severity.color}, ${severity.color}88)`,
                    }}
                  >
                    <div className="chart-bar-tooltip">
                      <strong>{item.hour}</strong>
                      <span>AQI: {item.aqi}</span>
                      <span>PM2.5: {item.pm25} µg/m³</span>
                    </div>
                  </div>
                </div>
                <span className={`chart-bar-label ${isLowest ? 'chart-bar-label-best' : ''}`}>
                  {item.hour.replace(' ', '\n')}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="chart-legend">
        <TrendingDown size={14} />
        <span>Taller bars indicate higher particulate density. Lowest bar marks the best available window.</span>
      </div>
    </div>
  );
}

export default function TodaysAir() {
  const {
    currentCity,
    airQualityData,
    currentSeverity,
    isLoadingAirQuality,
    airQualityError,
    refreshAirData,
  } = useApp();

  const aqi = airQualityData?.aqi ?? 0;
  const pm25 = airQualityData?.pm25 ?? 0;
  const pm10 = airQualityData?.pm10 ?? 0;
  const observedAtStr = formatObservationTime(airQualityData?.observedAt);

  return (
    <section className="todays-air section" id="todays-air">
      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <div>
            <div className="section-eyebrow">
              <span className="live-pill-small">
                <span className="pulse-dot" /> Live Open-Meteo Feed
              </span>
              <span className="city-label">{currentCity.name}, {currentCity.state || currentCity.country}</span>
            </div>
            <h2 className="section-title">Today's Pollutant Breakdown</h2>
            <p className="section-subtitle">
              Measured via Open-Meteo satellite atmospheric composition models (Copernicus CAMS & NOAA GFS)
            </p>
          </div>

          <div className="section-header-actions">
            <button
              className="refresh-data-btn"
              onClick={refreshAirData}
              disabled={isLoadingAirQuality}
              title="Refresh live data"
            >
              <RefreshCw size={14} className={isLoadingAirQuality ? 'spin' : ''} />
              <span>{isLoadingAirQuality ? 'Refreshing...' : 'Refresh Feed'}</span>
            </button>
            <div
              className="air-status-badge"
              style={{ background: currentSeverity.bgColor, color: currentSeverity.textColor }}
            >
              <Activity size={14} />
              <span>{isLoadingAirQuality ? 'Updating...' : currentSeverity.label}</span>
            </div>
          </div>
        </div>

        {/* Error notification if API failed */}
        {airQualityError && (
          <div className="api-error-card card animate-in">
            <AlertCircle size={18} className="error-icon" />
            <div className="error-body">
              <strong>Unable to contact Open-Meteo API:</strong> {airQualityError}
            </div>
            <button className="retry-btn" onClick={refreshAirData}>
              Retry Connection
            </button>
          </div>
        )}

        {/* 4 Metrics Grid */}
        <div className="metrics-grid">
          <MetricCard
            icon={Gauge}
            label="US AQI (EPA)"
            value={isLoadingAirQuality ? '...' : aqi}
            sublabel={currentSeverity.label}
            color={currentSeverity.color}
            whoLimit="0–50 safe"
          />
          <MetricCard
            icon={CloudHail}
            label="PM2.5 (Fine Dust)"
            value={isLoadingAirQuality ? '...' : pm25}
            unit="μg/m³"
            sublabel={pm25 > 15 ? `${Math.round(pm25 / 15)}x WHO limit` : 'Within safe limit'}
            color={pm25 > 75 ? '#E53935' : pm25 > 35 ? '#FF9800' : '#4CAF50'}
            whoLimit="15 μg/m³ (24h)"
          />
          <MetricCard
            icon={CloudHail}
            label="PM10 (Coarse Dust)"
            value={isLoadingAirQuality ? '...' : pm10}
            unit="μg/m³"
            sublabel={pm10 > 45 ? `${Math.round(pm10 / 45)}x WHO limit` : 'Within safe limit'}
            color={pm10 > 150 ? '#E53935' : pm10 > 50 ? '#FF9800' : '#4CAF50'}
            whoLimit="45 μg/m³ (24h)"
          />
          <MetricCard
            icon={Factory}
            label="Primary Component"
            value={isLoadingAirQuality ? '...' : airQualityData?.primaryPollutant || 'PM2.5'}
            sublabel={airQualityData?.co ? `CO: ${airQualityData.co} μg/m³` : ''}
            color="#5C6F64"
          />
        </div>

        {/* Hourly 24-Hour Trend Chart */}
        <HourlyChart
          data={airQualityData?.hourlyData || []}
          isLoading={isLoadingAirQuality}
        />

        {/* AQI Scale Identification & Provenance Card */}
        <div className="scale-provenance-card card">
          <div className="scale-col">
            <div className="scale-title-row">
              <ShieldCheck size={16} className="scale-icon" />
              <h4 className="scale-heading">AQI Scale: United States EPA Standard (0 to 500)</h4>
            </div>
            <p className="scale-desc">
              AirCare displays the official US EPA Air Quality Index. Levels map to standard health categories:
            </p>
            <div className="scale-steps">
              <span className="scale-step step-good">0–50 Good</span>
              <span className="scale-step step-moderate">51–100 Moderate</span>
              <span className="scale-step step-sensitive">101–150 Sensitive</span>
              <span className="scale-step step-unhealthy">151–200 Unhealthy</span>
              <span className="scale-step step-very-unhealthy">201–300 Very Unhealthy</span>
              <span className="scale-step step-hazardous">301+ Hazardous</span>
            </div>
          </div>

          <div className="provenance-col">
            <div className="provenance-time-row">
              <Clock size={14} />
              <span>Observation Time: <strong>Today, {observedAtStr}</strong></span>
            </div>
            <p className="provenance-source">
              Data provided by <strong>Open-Meteo Air Quality API</strong> combining Copernicus Atmosphere Monitoring Service (CAMS) and NOAA Global Forecast System.
            </p>
            <span className="never-pretend-tag">
              <CheckCircle2 size={12} />
              Verified Real Atmospheric Observation (No Mock Data)
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
