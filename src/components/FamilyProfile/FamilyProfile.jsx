import { useState } from 'react';
import {
  Users, Baby, Heart, Stethoscope, HardHat, Dumbbell, Plus, Minus,
  Sparkles, Loader2, KeyRound, Check, ShieldAlert, Compass, Wallet, MapPin,
  ChevronDown, ChevronUp, Copy, ExternalLink
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import './FamilyProfile.css';

const exerciseOptions = [
  { value: 'walking', label: 'Walking' },
  { value: 'cycling', label: 'Cycling' },
  { value: 'running', label: 'Running' },
  { value: 'yoga', label: 'Yoga' },
  { value: 'gym', label: 'Gym' },
  { value: 'none', label: 'None' },
];

const availableActivities = [
  { id: 'School Commute', label: 'School Commute', icon: '🎒' },
  { id: 'Office Transit', label: 'Office Transit', icon: '💼' },
  { id: 'Morning Walk', label: 'Morning Walk / Jog', icon: '🏃' },
  { id: 'Outdoor Errands', label: 'Outdoor Market / Errands', icon: '🛒' },
  { id: 'Playground', label: 'Playground with Kids', icon: '🛝' },
  { id: 'Staying Home', label: 'Staying Home Indoors', icon: '🏡' },
];

const budgetTiers = [
  { value: 'zero', label: 'Zero Cost / DIY', desc: 'Towels, steam, window seals' },
  { value: 'low', label: 'Budget (< ₹1,000)', desc: 'N95 masks, door draft stoppers' },
  { value: 'moderate', label: 'Moderate (₹1k–₹5k)', desc: 'DIY box fan or room seals' },
  { value: 'high', label: 'Purifier Ready', desc: 'HEPA filtration & N99 masks' },
];

const locationSettings = [
  { value: 'indoors', label: 'Indoors at Home', icon: '🏠' },
  { value: 'office', label: 'In Office / Work', icon: '🏢' },
  { value: 'outdoors', label: 'Currently Outdoors', icon: '🚶' },
];

function Counter({ label, icon: Icon, value, onChange, min = 0, max = 10 }) {
  return (
    <div className="profile-counter">
      <div className="counter-label-row">
        <Icon size={18} />
        <span className="counter-label">{label}</span>
      </div>
      <div className="counter-controls">
        <button
          className="counter-btn"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
        >
          <Minus size={14} />
        </button>
        <span className="counter-value">{value}</span>
        <button
          className="counter-btn"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}

function Toggle({ label, icon: Icon, checked, onChange, description }) {
  return (
    <label className="profile-toggle">
      <div className="toggle-left">
        <Icon size={18} />
        <div>
          <span className="toggle-label">{label}</span>
          {description && <span className="toggle-desc">{description}</span>}
        </div>
      </div>
      <div className={`toggle-switch ${checked ? 'active' : ''}`} onClick={() => onChange(!checked)}>
        <div className="toggle-knob" />
      </div>
    </label>
  );
}

export default function FamilyProfile() {
  const {
    familyProfile,
    updateProfile,
    plannedActivities,
    togglePlannedActivity,
    budget,
    setBudget,
    locationSetting,
    setLocationSetting,
    generateAdvice,
    isGeneratingAdvice,
    backendHealth,
  } = useApp();

  const [showSetupGuide, setShowSetupGuide] = useState(false);
  const [copiedKeyText, setCopiedKeyText] = useState(false);

  const handleCopyEnvSample = () => {
    navigator.clipboard?.writeText('GEMINI_API_KEY=your_key_here');
    setCopiedKeyText(true);
    setTimeout(() => setCopiedKeyText(false), 2000);
  };

  return (
    <section className="family-profile section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Personalized Family Profile & Inputs</h2>
            <p className="section-subtitle">
              Configure your household composition, vulnerability, and today's schedule for tailored Gemini AI recommendations
            </p>
          </div>
          <div className="profile-header-actions">
            <button
              className={`api-status-pill ${backendHealth.geminiConfigured ? 'live' : 'offline'}`}
              onClick={() => setShowSetupGuide(!showSetupGuide)}
              title="Click to view Gemini API setup instructions"
            >
              <span className="status-indicator-dot" />
              <span>
                {backendHealth.geminiConfigured
                  ? 'Gemini 2.5 Flash Live'
                  : 'AI Rule Engine (Set Key)'}
              </span>
              <KeyRound size={12} />
            </button>
          </div>
        </div>

        {/* Collapsible API Setup Helper */}
        {showSetupGuide && (
          <div className="api-setup-card card animate-in">
            <div className="setup-header">
              <div className="setup-title-row">
                <KeyRound size={18} className="setup-icon" />
                <h4 className="setup-title">How to activate live Gemini AI generation</h4>
              </div>
              <button
                className="close-setup-btn"
                onClick={() => setShowSetupGuide(false)}
              >
                ✕
              </button>
            </div>
            <p className="setup-intro">
              AirCare uses a secure server-side endpoint so your API key is <strong>never exposed to client browsers or committed to GitHub</strong>.
            </p>
            <div className="setup-steps">
              <div className="setup-step">
                <span className="step-num">1</span>
                <span>Get a free API key from <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer">Google AI Studio <ExternalLink size={11} inline /></a></span>
              </div>
              <div className="setup-step">
                <span className="step-num">2</span>
                <span>Create a <code>.env</code> file in the project root:</span>
                <div className="code-box">
                  <code>GEMINI_API_KEY=AIzaSy...your_actual_key</code>
                  <button className="copy-code-btn" onClick={handleCopyEnvSample}>
                    {copiedKeyText ? <Check size={13} /> : <Copy size={13} />}
                  </button>
                </div>
              </div>
              <div className="setup-step">
                <span className="step-num">3</span>
                <span>Restart your local server (<code>npm run dev</code>). AirCare will automatically pick it up!</span>
              </div>
            </div>
            <div className="setup-footer-note">
              <span>🛡️ <em>Security Notice:</em> <code>.env</code> is already added to <code>.gitignore</code> to prevent accidental repository commits.</span>
            </div>
          </div>
        )}

        <div className="profile-grid">
          {/* 1. Household Members */}
          <div className="profile-card card">
            <h3 className="profile-card-title">1. Household Members</h3>
            <div className="counters-list">
              <Counter
                label="Adults"
                icon={Users}
                value={familyProfile.adults}
                onChange={(v) => updateProfile('adults', v)}
              />
              <Counter
                label="Children"
                icon={Baby}
                value={familyProfile.children}
                onChange={(v) => updateProfile('children', v)}
              />
              <Counter
                label="Elderly (65+)"
                icon={Heart}
                value={familyProfile.elderly}
                onChange={(v) => updateProfile('elderly', v)}
              />
            </div>
          </div>

          {/* 2. Health & Vulnerabilities */}
          <div className="profile-card card">
            <h3 className="profile-card-title">2. Vulnerabilities</h3>
            <div className="toggles-list">
              <Toggle
                label="Pollution sensitivity"
                description="High sensitivity to poor air quality"
                icon={Heart}
                checked={familyProfile.hasSensitivity}
                onChange={(v) => updateProfile('hasSensitivity', v)}
              />
              <Toggle
                label="Asthma / Respiratory condition"
                description="Follow clinician action plan strictly"
                icon={Stethoscope}
                checked={familyProfile.hasAsthma}
                onChange={(v) => updateProfile('hasAsthma', v)}
              />
              <Toggle
                label="Outdoor worker"
                description="Spends 4+ hours outside daily"
                icon={HardHat}
                checked={familyProfile.hasOutdoorWorker}
                onChange={(v) => updateProfile('hasOutdoorWorker', v)}
              />
            </div>
          </div>

          {/* 3. Preferred Exercise */}
          <div className="profile-card card">
            <h3 className="profile-card-title">3. Preferred Exercise</h3>
            <p className="profile-card-desc">
              We'll adapt safe indoor or timed outdoor workout advice.
            </p>
            <div className="exercise-options">
              {exerciseOptions.map((opt) => (
                <button
                  key={opt.value}
                  className={`exercise-pill ${familyProfile.preferredExercise === opt.value ? 'active' : ''}`}
                  onClick={() => updateProfile('preferredExercise', opt.value)}
                >
                  {opt.value === 'walking' && '🚶'}
                  {opt.value === 'cycling' && '🚴'}
                  {opt.value === 'running' && '🏃'}
                  {opt.value === 'yoga' && '🧘'}
                  {opt.value === 'gym' && '🏋️'}
                  {opt.value === 'none' && '—'}
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 4. Planned Activities Today */}
          <div className="profile-card card">
            <h3 className="profile-card-title">4. Planned Activities Today</h3>
            <p className="profile-card-desc">
              Select what your family has scheduled for today:
            </p>
            <div className="activities-options">
              {availableActivities.map((act) => {
                const isSelected = plannedActivities.includes(act.id);
                return (
                  <button
                    key={act.id}
                    className={`activity-pill ${isSelected ? 'active' : ''}`}
                    onClick={() => togglePlannedActivity(act.id)}
                  >
                    <span>{act.icon}</span>
                    <span>{act.label}</span>
                    {isSelected && <Check size={12} className="check-icon" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Budget Level for Air Care */}
          <div className="profile-card card">
            <h3 className="profile-card-title">5. Budget Level</h3>
            <p className="profile-card-desc">
              We focus on affordable, high-impact survival steps:
            </p>
            <div className="budget-options">
              {budgetTiers.map((b) => (
                <button
                  key={b.value}
                  className={`budget-card ${budget === b.value ? 'active' : ''}`}
                  onClick={() => setBudget(b.value)}
                >
                  <div className="budget-card-title">{b.label}</div>
                  <div className="budget-card-desc">{b.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 6. Current Setting */}
          <div className="profile-card card">
            <h3 className="profile-card-title">6. Current Location Setting</h3>
            <p className="profile-card-desc">
              Where are you currently situated right now?
            </p>
            <div className="location-options">
              {locationSettings.map((loc) => (
                <button
                  key={loc.value}
                  className={`location-card ${locationSetting === loc.value ? 'active' : ''}`}
                  onClick={() => setLocationSetting(loc.value)}
                >
                  <span className="location-icon">{loc.icon}</span>
                  <span className="location-label">{loc.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Generate Button Banner */}
        <div className="generate-cta-card card">
          <div className="generate-cta-text">
            <h3 className="generate-cta-heading">
              <Sparkles size={20} className="sparkle-icon" />
              Generate Your AI-Powered Smog Survival Plan
            </h3>
            <p className="generate-cta-subtext">
              Gemini analyzes your city's current AQI, hourly inversion trends, and family vulnerabilities
              to produce an evidence-based daily plan with a shareable family alert.
            </p>
          </div>
          <button
            className="generate-btn"
            onClick={generateAdvice}
            disabled={isGeneratingAdvice}
          >
            {isGeneratingAdvice ? (
              <>
                <Loader2 size={18} className="spinner" />
                <span>Synthesizing Plan...</span>
              </>
            ) : (
              <>
                <Sparkles size={18} />
                <span>Generate Advice</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
