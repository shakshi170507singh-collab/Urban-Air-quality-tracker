import { useState, useRef, useEffect } from 'react';
import {
  Send, MessageCircle, Bot, User, Sparkles, ArrowRight,
  HelpCircle, RefreshCw, AlertCircle, ShieldCheck
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { quickQuestions } from '../../data/demoData';
import './AskAirCare.css';

// Simple markdown formatter for bot responses (handles bolding, headings, and lists)
function renderFormattedText(text) {
  if (!text) return null;

  const lines = text.split('\n');
  return lines.map((line, idx) => {
    // Markdown headings
    if (line.startsWith('### ')) {
      return (
        <h4 key={idx} className="msg-heading">
          {line.replace('### ', '')}
        </h4>
      );
    }
    if (line.startsWith('## ')) {
      return (
        <h3 key={idx} className="msg-heading">
          {line.replace('## ', '')}
        </h3>
      );
    }

    // Bullet points
    if (line.startsWith('- ') || line.startsWith('• ') || line.startsWith('* ')) {
      const cleanLine = line.replace(/^[-•*]\s+/, '');
      return (
        <li key={idx} className="msg-bullet">
          {formatInline(cleanLine)}
        </li>
      );
    }

    // Numbered lists
    if (/^\d+\.\s/.test(line)) {
      const cleanLine = line.replace(/^\d+\.\s+/, '');
      return (
        <li key={idx} className="msg-num-bullet">
          {formatInline(cleanLine)}
        </li>
      );
    }

    // Empty lines
    if (!line.trim()) {
      return <div key={idx} className="msg-spacer" />;
    }

    // Normal paragraph with inline formatting
    return (
      <p key={idx} className="msg-paragraph">
        {formatInline(line)}
      </p>
    );
  });
}

function formatInline(str) {
  const parts = [];
  let remaining = str;
  let keyCounter = 0;

  // Process bold: **text**
  while (remaining.length > 0) {
    const boldMatch = remaining.match(/\*\*(.*?)\*\*/);
    if (boldMatch) {
      const matchIndex = boldMatch.index;
      if (matchIndex > 0) {
        parts.push(remaining.substring(0, matchIndex));
      }
      parts.push(
        <strong key={keyCounter++} className="msg-strong">
          {boldMatch[1]}
        </strong>
      );
      remaining = remaining.substring(matchIndex + boldMatch[0].length);
    } else {
      parts.push(remaining);
      break;
    }
  }

  return parts;
}

export default function AskAirCare() {
  const {
    currentCity,
    airQualityData,
    currentSeverity,
    familyProfile,
    locationSetting,
    backendHealth,
  } = useApp();

  const aqiValue = airQualityData?.aqi ?? 50;
  const level = currentSeverity;

  const [messages, setMessages] = useState([
    {
      id: 'init-1',
      type: 'bot',
      text: `Hello! I'm AirCare's Smog Survival Assistant. Current live AQI in **${currentCity.name}** is **${aqiValue}** (${level.label}).\n\nHow can I help protect your household today? Ask about masks, school commute precautions, bedroom sealing, or safe exercise alternatives.`,
      time: 'Now',
      followUpQuestions: [
        'Is it safe to go for a morning walk today?',
        'What mask should I choose for children?',
        'Can indoor plants substitute for an air purifier?'
      ],
    },
  ]);

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [errorNotice, setErrorNotice] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (textToSend) => {
    const query = (textToSend || input).trim();
    if (!query || isTyping) return;

    setErrorNotice(null);

    // 1. Append user message
    const userMessageId = `user-${Date.now()}`;
    const userMsg = {
      id: userMessageId,
      type: 'user',
      text: query,
      time: 'Just now',
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);

    // 2. Prepare payload for server-side Gemini API route
    const payload = {
      message: query,
      history: newMessages.map((m) => ({ type: m.type, text: m.text })),
      context: {
        city: currentCity.name,
        currentAqi: aqiValue,
        pm25: airQualityData?.pm25 ?? 0,
        pm10: airQualityData?.pm10 ?? 0,
        familyProfile,
        locationSetting,
      },
    };

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`API responded with status ${response.status}`);
      }

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          type: 'bot',
          text: data.answer,
          category: data.category,
          followUpQuestions: data.followUpQuestions || [],
          source: data._source,
          time: 'Just now',
        },
      ]);
    } catch (err) {
      console.warn('[AirCare Chat Client] Network/API error, using local fallback:', err);
      setErrorNotice('Backend communication error. Displaying fallback advice.');

      // Resilient fallback reply
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          type: 'bot',
          text: `Based on an AQI of **${aqiValue}** in ${currentCity.name}, here is crucial smog safety guidance:\n\n- **Outdoor Exposure:** Strictly minimize outdoor transit. If going outdoors, use a tightly sealed N95 respirator.\n- **Windows & Ventilation:** Keep windows closed during morning thermal inversion (6-10 AM). Quick air exchange is best at 1-3 PM.\n- **Sensitive Household:** Children and members with asthma or respiratory conditions must stay in an airtight sanctuary room and strictly adhere to their clinician's prescribed action plan.`,
          category: 'general',
          followUpQuestions: [
            'What mask is best for children during smog?',
            'When is the safest time to open windows?',
            'How can I make a low-cost DIY air purifier?'
          ],
          source: 'local-fallback',
          time: 'Just now',
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: `init-${Date.now()}`,
        type: 'bot',
        text: `Chat reset. Current AQI in **${currentCity.name}** is **${aqiValue}**. What would you like to know?`,
        time: 'Now',
        followUpQuestions: [
          'Is it safe to go for a morning walk today?',
          'What mask should I choose for children?',
          'Can indoor plants substitute for an air purifier?'
        ],
      },
    ]);
  };

  return (
    <section className="ask-aircare section" id="ask-ai">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="chat-badge-row">
              <span className="demo-badge">
                <Bot size={13} />
                Gemini-Powered Smog Assistant
              </span>
              {backendHealth.geminiConfigured ? (
                <span className="live-pill">🟢 Live AI Ready</span>
              ) : (
                <span className="offline-pill">🛡️ Rule-Based Offline Fallback</span>
              )}
            </div>
            <h2 className="section-title">Ask AirCare Assistant</h2>
            <p className="section-subtitle">
              Get immediate, evidence-based answers with suggested follow-up questions tailored to your city's smog
            </p>
          </div>
          <button
            className="reset-chat-btn"
            onClick={handleResetChat}
            title="Reset Conversation"
          >
            <RefreshCw size={14} />
            <span>Reset Chat</span>
          </button>
        </div>

        <div className="chat-container card">
          {/* Chat Top Banner */}
          <div className="chat-header">
            <div className="chat-avatar">
              <Bot size={22} />
            </div>
            <div className="chat-header-info">
              <div className="chat-bot-name-row">
                <span className="chat-bot-name">AirCare Clinical & Smog Advisor</span>
                <span className="secure-badge">
                  <ShieldCheck size={12} /> Server-Side Secured
                </span>
              </div>
              <span className="chat-bot-status">
                <span className="status-dot" /> Live context: {currentCity.name.toUpperCase()} (AQI {aqiValue})
              </span>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="chat-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`chat-message ${msg.type}`}>
                <div className={`message-avatar ${msg.type}`}>
                  {msg.type === 'bot' ? <Bot size={16} /> : <User size={16} />}
                </div>

                <div className="message-content-wrapper">
                  <div className={`message-bubble ${msg.type}`}>
                    {renderFormattedText(msg.text)}

                    {msg.category && msg.type === 'bot' && (
                      <div className="message-meta-row">
                        <span className="message-category">
                          <Sparkles size={11} /> {msg.category}
                        </span>
                        {msg.source === 'gemini-live' && (
                          <span className="source-label">Gemini AI</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Dynamic Follow-Up Question Pills */}
                  {msg.type === 'bot' && msg.followUpQuestions && msg.followUpQuestions.length > 0 && (
                    <div className="followup-pills-container">
                      <span className="followup-header">
                        <HelpCircle size={12} />
                        Suggested follow-ups:
                      </span>
                      <div className="followup-pills-list">
                        {msg.followUpQuestions.map((fq, fIdx) => (
                          <button
                            key={fIdx}
                            className="followup-pill-btn"
                            onClick={() => handleSend(fq)}
                            disabled={isTyping}
                          >
                            <span>{fq}</span>
                            <ArrowRight size={11} className="arrow-icon" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="chat-message bot">
                <div className="message-avatar bot">
                  <Bot size={16} />
                </div>
                <div className="message-bubble bot typing">
                  <div className="typing-pulse">
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                  </div>
                  <span className="typing-label">Gemini is synthesizing safe guidance...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Questions Starter Bar */}
          <div className="quick-questions">
            <span className="quick-label">Explore common winter smog questions:</span>
            <div className="quick-pills">
              {quickQuestions.map((q, i) => (
                <button
                  key={i}
                  className="quick-pill"
                  onClick={() => handleSend(q)}
                  disabled={isTyping}
                >
                  <span>{q}</span>
                  <ArrowRight size={12} />
                </button>
              ))}
            </div>
          </div>

          {/* Input Box */}
          <div className="chat-input-area">
            <input
              ref={inputRef}
              type="text"
              className="chat-input"
              placeholder={`Ask about N95 masks, children safety, school commute, bedroom seals in ${currentCity.name}...`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isTyping}
            />
            <button
              className="chat-send-btn"
              onClick={() => handleSend()}
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
            >
              <Send size={18} />
            </button>
          </div>

          {errorNotice && (
            <div className="chat-error-bar">
              <AlertCircle size={13} />
              <span>{errorNotice}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
