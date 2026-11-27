import { useState, useEffect, useRef } from 'react';
import {
  Leaf, ChevronDown, Menu, X, LayoutDashboard, ClipboardList,
  Home, MessageCircle, RefreshCw, Search, MapPin, Loader2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { searchCities } from '../../services/airQualityService';
import './Header.css';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'routine', label: 'My Routine', icon: ClipboardList },
  { id: 'indoor', label: 'Indoor Air', icon: Home },
  { id: 'ask', label: 'Ask AI', icon: MessageCircle },
];

export default function Header() {
  const {
    currentCity,
    selectCity,
    popularCities,
    activeTab,
    setActiveTab,
    isLoadingAirQuality,
    refreshAirData,
    airQualityData,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const dropdownRef = useRef(null);

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setCityDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced geocoding search using Open-Meteo Geocoding API
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.trim().length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const results = await searchCities(searchQuery);
        setSearchResults(results);
      } catch (err) {
        console.error('City search failed:', err);
      } finally {
        setIsSearching(false);
      }
    }, 320);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSelectCity = (city) => {
    selectCity(city);
    setCityDropdownOpen(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  return (
    <header className="header">
      <div className="header-inner container">
        {/* Logo */}
        <div className="header-logo" onClick={() => setActiveTab('dashboard')}>
          <div className="logo-icon">
            <Leaf size={22} strokeWidth={2.5} />
          </div>
          <div className="logo-text">
            <span className="logo-name">AirCare</span>
            <span className="logo-tagline">Smog Survival</span>
          </div>
        </div>

        {/* City Selector with Geocoding Search */}
        <div className="city-selector-wrapper" ref={dropdownRef}>
          <button
            className="city-selector"
            onClick={() => setCityDropdownOpen(!cityDropdownOpen)}
            title="Click to change city"
          >
            <MapPin size={15} className="city-pin" />
            <span className="city-name">{currentCity?.name}</span>
            <span className="city-state">{currentCity?.state || currentCity?.country}</span>
            <ChevronDown size={15} className={`chevron ${cityDropdownOpen ? 'open' : ''}`} />
          </button>

          {/* Refresh Button */}
          <button
            className="header-refresh-btn"
            onClick={refreshAirData}
            disabled={isLoadingAirQuality}
            title="Refresh live air quality data from Open-Meteo"
            aria-label="Refresh data"
          >
            <RefreshCw size={14} className={isLoadingAirQuality ? 'spin' : ''} />
          </button>

          {/* City Selection & Search Dropdown */}
          {cityDropdownOpen && (
            <div className="city-dropdown animate-in">
              {/* Search Box */}
              <div className="city-search-box">
                <Search size={14} className="search-icon" />
                <input
                  type="text"
                  className="city-search-input"
                  placeholder="Search city (e.g. Pune, Jaipur, London)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
                {isSearching && <Loader2 size={13} className="spin search-spinner" />}
              </div>

              {/* Search Results (if user is typing) */}
              {searchQuery.trim().length >= 2 ? (
                <div className="dropdown-section">
                  <span className="dropdown-section-title">
                    {searchResults.length > 0
                      ? 'Search Results (Open-Meteo)'
                      : isSearching
                      ? 'Searching coordinates...'
                      : 'No cities found'}
                  </span>
                  <div className="city-options-list">
                    {searchResults.map((city) => (
                      <button
                        key={city.id}
                        className="city-option"
                        onClick={() => handleSelectCity(city)}
                      >
                        <MapPin size={14} className="city-option-icon" />
                        <div className="city-option-details">
                          <span className="city-option-name">{city.name}</span>
                          <span className="city-option-sub">
                            {city.state ? `${city.state}, ` : ''}{city.country}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                /* Popular Quick-Select Cities */
                <div className="dropdown-section">
                  <span className="dropdown-section-title">Major Cities (1-Click)</span>
                  <div className="city-options-list">
                    {popularCities.map((city) => {
                      const isCurrent = city.name.toLowerCase() === currentCity.name.toLowerCase();
                      return (
                        <button
                          key={city.id}
                          className={`city-option ${isCurrent ? 'active' : ''}`}
                          onClick={() => handleSelectCity(city)}
                        >
                          <span className="city-option-name">{city.name}</span>
                          <span className="city-option-state">{city.state}</span>
                          {isCurrent && <span className="current-dot" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="dropdown-footer">
                <span>Coordinates fetched via Open-Meteo Geocoding</span>
              </div>
            </div>
          )}
        </div>

        {/* Date & Live Badge */}
        <div className="header-date-badge">
          {airQualityData?.isLive ? (
            <span className="live-status-indicator" title="Live data active">
              <span className="pulse-dot" /> Live Data
            </span>
          ) : null}
          <span className="header-date">{today}</span>
        </div>

        {/* Desktop Nav */}
        <nav className="header-nav desktop-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          className="mobile-menu-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Nav */}
      {mobileMenuOpen && (
        <nav className="mobile-nav">
          <div className="mobile-nav-date">
            <span>{today}</span>
            {airQualityData?.isLive && (
              <span className="live-status-indicator">
                <span className="pulse-dot" /> Live Open-Meteo Data
              </span>
            )}
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`mobile-nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
