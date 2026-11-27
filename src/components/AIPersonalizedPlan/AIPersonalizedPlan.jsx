import { useState } from 'react';
import {
  Sparkles, ShieldAlert, Clock, AlertTriangle, CheckCircle2, Circle,
  Copy, Check, Share2, Info, ChevronDown, ChevronUp, Wind,
  HeartPulse, Dumbbell, Car, Home, Layers, Zap, ExternalLink
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import './AIPersonalizedPlan.css';

export default function AIPersonalizedPlan() {
  const {
    currentCity,
    airQualityData,
    currentSeverity,
    aiAdvice,
    isGeneratingAdvice,
    aiError,
    generateAdvice,
    completedTasks,
    toggleTask,
  } = useApp();

  const [copiedFamilyMsg, setCopiedFamilyMsg] = useState(false);
  const [expandedExplanation, setExpandedExplanation] = useState(0);

  const aqiValue = airQualityData?.aqi ?? 50;
  const aqiLevel = currentSeverity;

  if (isGeneratingAdvice && !aiAdvice) {
    return (
      <section className="ai-plan-section section">
        <div className="container">
          <div className="ai-loading-card card">
            <div className="ai-loading-pulse">
              <Sparkles size={32} className="pulse-icon" />
            </div>
            <h3 className="loading-title">Gemini AI is analyzing atmospheric & household data...</h3>
            <p className="loading-desc">
              Synthesizing current PM2.5 levels, hourly thermal inversion patterns, family sensitivity,
              and health guardrails for personalized smog survival guidance.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (!aiAdvice) {
    return null;
  }

  const handleCopyMessage = () => {
    if (aiAdvice?.shareableFamilyMessage) {
      navigator.clipboard?.writeText(aiAdvice.shareableFamilyMessage);
      setCopiedFamilyMsg(true);
      setTimeout(() => setCopiedFamilyMsg(false), 2500);
    }
  };

  const whatsappUrl = aiAdvice?.shareableFamilyMessage
    ? `https://api.whatsapp.com/send?text=${encodeURIComponent(aiAdvice.shareableFamilyMessage)}`
    : '#';

  const checklist = aiAdvice.prioritizedChecklist || [];
  const completedCount = checklist.filter((item) => completedTasks.includes(item.id)).length;
  const progressPct = checklist.length > 0 ? Math.round((completedCount / checklist.length) * 100) : 0;

  return (
    <section className="ai-plan-section section" id="personalized-plan">
      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <div>
            <div className="ai-badge-row">
              <span className="ai-tag">
                <Sparkles size={13} />
                AI-Powered Smog Survival Plan
              </span>
              {aiAdvice._source === 'gemini-live' ? (
                <span className="live-source-tag">🟢 Live Gemini Analysis</span>
              ) : (
                <span className="rule-source-tag">🛡️ Evidence-Based Rule Engine</span>
              )}
            </div>
            <h2 className="section-title">Personalized Guidance for Today</h2>
            <p className="section-subtitle">
              Tailored specifically to your household composition, health conditions, and today's schedule
            </p>
          </div>
          <button
            className="regenerate-subtle-btn"
            onClick={generateAdvice}
            disabled={isGeneratingAdvice}
          >
            <Sparkles size={14} />
            <span>{isGeneratingAdvice ? 'Updating...' : 'Regenerate'}</span>
          </button>
        </div>

        {/* 1. Overall Risk Summary Banner */}
        <div className="risk-summary-card card">
          <div className="risk-summary-header">
            <div className="risk-icon" style={{ background: aqiLevel.bgColor, color: aqiLevel.color }}>
              <ShieldAlert size={22} />
            </div>
            <div>
              <span className="risk-label">Atmospheric Risk Assessment</span>
              <h3 className="risk-title">
                {currentCity.name.toUpperCase()} • AQI {aqiValue} ({aqiLevel.label})
              </h3>
            </div>
          </div>
          <p className="risk-summary-text">{aiAdvice.overallRiskSummary}</p>
        </div>

        {/* 2-Column Main Layout */}
        <div className="plan-main-grid">
          {/* LEFT COLUMN: Best Window, Recommendations, Exercise & Commute */}
          <div className="plan-left-col">
            {/* Best Outdoor Activity Window */}
            {aiAdvice.bestOutdoorWindow && (
              <div className="best-window-card card">
                <div className="best-window-header">
                  <div className="window-time-badge">
                    <Clock size={16} />
                    <span>Best Window: <strong>{aiAdvice.bestOutdoorWindow.window}</strong></span>
                  </div>
                  <span className="unsafe-disclaimer-pill">
                    <AlertTriangle size={12} />
                    NOT Safe • Least Polluted Only
                  </span>
                </div>
                <div className="window-body">
                  <p className="window-advisory">{aiAdvice.bestOutdoorWindow.advisory}</p>
                  <div className="window-caution-box">
                    <Info size={14} className="caution-icon" />
                    <span>{aiAdvice.bestOutdoorWindow.explanation}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Personalized Recommendations for Today */}
            {aiAdvice.personalizedRecommendations && (
              <div className="recommendations-container card">
                <h3 className="card-subheading">
                  <HeartPulse size={18} className="subheading-icon" />
                  Personalized Family Precautions
                </h3>
                <div className="recommendations-list">
                  {aiAdvice.personalizedRecommendations.map((rec, i) => (
                    <div key={i} className="rec-item">
                      <div className="rec-top">
                        <span className="rec-category">{rec.category}</span>
                        {rec.urgency && (
                          <span className={`urgency-badge ${rec.urgency}`}>
                            {rec.urgency.toUpperCase()}
                          </span>
                        )}
                      </div>
                      <p className="rec-text">{rec.recommendation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Exercise & Commute Combined Grid */}
            <div className="exercise-commute-grid">
              {/* Exercise Advisory */}
              {aiAdvice.exerciseRecommendations && (
                <div className="routine-subcard card">
                  <div className="subcard-header">
                    <Dumbbell size={18} className="subcard-icon" />
                    <h4 className="subcard-title">Exercise: {aiAdvice.exerciseRecommendations.activity}</h4>
                  </div>
                  <p className="subcard-text">{aiAdvice.exerciseRecommendations.advice}</p>
                  <div className="indoor-alt-pill">
                    <strong>Indoor Alternative:</strong> {aiAdvice.exerciseRecommendations.indoorAlternative}
                  </div>
                </div>
              )}

              {/* Commute Recommendations */}
              {aiAdvice.commuteRecommendations && (
                <div className="routine-subcard card">
                  <div className="subcard-header">
                    <Car size={18} className="subcard-icon" />
                    <h4 className="subcard-title">Commute Safety</h4>
                  </div>
                  <div className="commute-items">
                    {aiAdvice.commuteRecommendations.slice(0, 2).map((c, i) => (
                      <div key={i} className="commute-item">
                        <span className="commute-mode">{c.mode}</span>
                        <p className="commute-desc">{c.recommendation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Scientific Explanations Accordion */}
            {aiAdvice.explanations && aiAdvice.explanations.length > 0 && (
              <div className="explanations-card card">
                <h3 className="card-subheading">
                  <Info size={18} className="subheading-icon" />
                  Evidence & Scientific Explanations
                </h3>
                <p className="explanations-intro">
                  Why certain common habits are risky and what the evidence actually shows:
                </p>
                <div className="accordion-list">
                  {aiAdvice.explanations.map((item, idx) => {
                    const isOpen = expandedExplanation === idx;
                    return (
                      <div key={idx} className="accordion-item">
                        <button
                          className="accordion-header"
                          onClick={() => setExpandedExplanation(isOpen ? -1 : idx)}
                        >
                          <span className="accordion-topic">{item.topic}</span>
                          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                        {isOpen && (
                          <div className="accordion-content animate-in">
                            <p>{item.explanation}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Checklist, Affordable Solutions, Share Message */}
          <div className="plan-right-col">
            {/* Prioritized Action Checklist */}
            <div className="checklist-card card">
              <div className="checklist-card-header">
                <div>
                  <h3 className="checklist-title">Today's Priority Checklist</h3>
                  <span className="checklist-sub">
                    {completedCount} of {checklist.length} actions taken
                  </span>
                </div>
                <div className="checklist-progress-ring">
                  <span>{progressPct}%</span>
                </div>
              </div>

              <div className="checklist-progress-bar">
                <div
                  className="checklist-progress-fill"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="checklist-items">
                {checklist.map((task) => {
                  const isDone = completedTasks.includes(task.id);
                  return (
                    <div
                      key={task.id}
                      className={`checklist-item ${isDone ? 'completed' : ''}`}
                      onClick={() => toggleTask(task.id)}
                    >
                      <button
                        className={`item-checkbox ${isDone ? 'checked' : ''}`}
                        aria-label={`Mark task as ${isDone ? 'incomplete' : 'complete'}`}
                      >
                        {isDone ? <Check size={13} strokeWidth={3} /> : <Circle size={13} />}
                      </button>
                      <div className="item-details">
                        <div className="item-title-row">
                          <span className="item-title">{task.title}</span>
                          <span className={`item-priority-badge ${task.priority}`}>
                            {task.priority}
                          </span>
                        </div>
                        <p className="item-desc">{task.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Affordable Solutions */}
            {aiAdvice.affordableSolutions && (
              <div className="affordable-solutions-card card">
                <h3 className="card-subheading">
                  <Zap size={18} className="subheading-icon" />
                  High-Impact Affordable Steps
                </h3>
                <div className="solutions-list">
                  {aiAdvice.affordableSolutions.map((sol, i) => (
                    <div key={i} className="solution-item">
                      <div className="solution-top">
                        <span className="solution-title">{sol.title}</span>
                        <span className="solution-cost">{sol.estimatedCost}</span>
                      </div>
                      <p className="solution-benefit">{sol.benefit}</p>
                      <div className="solution-tip">
                        <strong>Tip:</strong> {sol.practicalTip}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Shareable Family Message */}
            {aiAdvice.shareableFamilyMessage && (
              <div className="family-share-card card">
                <div className="share-header">
                  <div className="share-title-row">
                    <Share2 size={16} className="share-icon" />
                    <h4 className="share-title">Share with Family Group</h4>
                  </div>
                  <span className="whatsapp-badge">WhatsApp / SMS Ready</span>
                </div>
                <p className="share-desc">
                  Send this short, compassionate summary to parents, spouse, or family groups:
                </p>
                <div className="share-message-box">
                  <pre className="message-pre">{aiAdvice.shareableFamilyMessage}</pre>
                </div>
                <div className="share-actions">
                  <button
                    className="copy-msg-btn"
                    onClick={handleCopyMessage}
                  >
                    {copiedFamilyMsg ? (
                      <>
                        <Check size={15} />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy size={15} />
                        <span>Copy Message</span>
                      </>
                    )}
                  </button>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="whatsapp-btn"
                  >
                    <span>Share on WhatsApp</span>
                    <ExternalLink size={13} />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
