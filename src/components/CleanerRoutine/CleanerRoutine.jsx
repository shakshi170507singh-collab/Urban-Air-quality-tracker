import { Footprints, Bike, Car, TreePine, Clock, MapPin, Shield, Home, ArrowRight } from 'lucide-react';
import { cleanerRoutines } from '../../data/demoData';
import { useApp } from '../../context/AppContext';
import './CleanerRoutine.css';

const iconMap = {
  Footprints, Bike, Car, TreePine,
};

const detailIcons = {
  'Best time': Clock,
  Duration: Clock,
  Route: MapPin,
  Protection: Shield,
  Vehicle: Car,
  Timing: Clock,
  'Inside car': Car,
  Intensity: Clock,
  Location: MapPin,
};

export default function CleanerRoutine() {
  const { currentCity, airQualityData, currentSeverity } = useApp();
  const aqi = airQualityData?.aqi ?? 50;
  const level = currentSeverity;

  return (
    <section className="cleaner-routine section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Cleaner Routine</h2>
            <p className="section-subtitle">
              Safer alternatives for your daily outdoor activities in {currentCity.name}
            </p>
          </div>
          <div className="air-status-badge" style={{ background: level.bgColor, color: level.textColor }}>
            AQI {aqi} — {level.label}
          </div>
        </div>

        <div className="routine-grid">
          {cleanerRoutines.map((routine, index) => {
            const Icon = iconMap[routine.icon] || Footprints;

            return (
              <div
                key={routine.id}
                className="routine-card card"
                style={{ animationDelay: `${index * 0.08}s` }}
              >
                <div className="routine-header">
                  <div className="routine-icon">
                    <Icon size={24} />
                  </div>
                  <h3 className="routine-activity">{routine.activity}</h3>
                </div>

                <div className="routine-recommendations">
                  {routine.recommendations.map((rec, i) => {
                    const DetailIcon = detailIcons[rec.label] || Clock;
                    return (
                      <div key={i} className="routine-rec">
                        <div className="rec-icon">
                          <DetailIcon size={14} />
                        </div>
                        <div className="rec-content">
                          <span className="rec-label">{rec.label}</span>
                          <span className="rec-value">{rec.value}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="routine-alternative">
                  <div className="alternative-label">
                    <Home size={14} />
                    <span>Indoor Alternative</span>
                  </div>
                  <p className="alternative-text">{routine.alternativeIndoor}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
