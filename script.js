/**
 * STRATUS WEATHER APP — script.js
 * OpenWeatherMap API integration
 * Features: geolocation, search, recent history, dark/light toggle, localStorage
 */

/* ─────────────────────────────────────────────
   CONSTANTS & STATE
───────────────────────────────────────────── */
const API_BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';
const API_KEY_STORAGE = 'stratus_api_key';
const RECENT_STORAGE  = 'stratus_recent_cities';
const THEME_STORAGE   = 'stratus_theme';
const MAX_RECENT      = 5;

let currentApiKey = localStorage.getItem(API_KEY_STORAGE) || '';

/* ─────────────────────────────────────────────
   DOM REFERENCES
───────────────────────────────────────────── */
const $  = id => document.getElementById(id);

const cityInput       = $('cityInput');
const searchBtn       = $('searchBtn');
const locationBtn     = $('locationBtn');
const weatherCard     = $('weatherCard');
const loader          = $('loader');
const messageBox      = $('messageBox');
const themeToggle     = $('themeToggle');
const recentChips     = $('recentChips');
const recentSearches  = $('recentSearches');
const apiModal        = $('apiModal');
const apiKeyInput     = $('apiKeyInput');
const saveApiKeyBtn   = $('saveApiKey');

/* ─────────────────────────────────────────────
   INIT
───────────────────────────────────────────── */
function init() {
  // Apply saved theme
  const savedTheme = localStorage.getItem(THEME_STORAGE) || 'dark';
  applyTheme(savedTheme);

  // Render recent searches
  renderRecentSearches();

  // Show API key modal if no key saved
  if (!currentApiKey) {
    showApiModal();
  }

  // Event listeners
  searchBtn.addEventListener('click', handleSearchClick);
  cityInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') handleSearchClick();
  });
  locationBtn.addEventListener('click', fetchWeatherByLocation);
  themeToggle.addEventListener('click', toggleTheme);
  saveApiKeyBtn.addEventListener('click', handleSaveApiKey);
}

/* ─────────────────────────────────────────────
   API KEY MODAL
───────────────────────────────────────────── */
function showApiModal() {
  apiModal.classList.add('visible');
}

function hideApiModal() {
  apiModal.classList.remove('visible');
}

function handleSaveApiKey() {
  const key = apiKeyInput.value.trim();
  if (!key) {
    apiKeyInput.style.borderColor = 'rgba(239,68,68,0.5)';
    apiKeyInput.placeholder = 'Key cannot be empty!';
    return;
  }
  currentApiKey = key;
  localStorage.setItem(API_KEY_STORAGE, key);
  hideApiModal();
  showMessage('API key saved! You can now search for weather.', 'info');
}

/* ─────────────────────────────────────────────
   SEARCH HANDLER
───────────────────────────────────────────── */
function handleSearchClick() {
  const city = cityInput.value.trim();
  if (!city) {
    handleErrors('empty');
    return;
  }
  fetchWeatherByCity(city);
}

/* ─────────────────────────────────────────────
   FETCH WEATHER BY CITY NAME
───────────────────────────────────────────── */
async function fetchWeatherByCity(city) {
  if (!currentApiKey) { showApiModal(); return; }

  showLoader();
  clearMessage();
  hideWeatherCard();

  try {
    const url = `${API_BASE_URL}?q=${encodeURIComponent(city)}&appid=${currentApiKey}&units=metric`;
    const response = await fetch(url);

    if (!response.ok) {
      if (response.status === 404) handleErrors('notfound');
      else if (response.status === 401) handleErrors('unauthorized');
      else handleErrors('apifail');
      return;
    }

    const data = await response.json();
    displayWeather(data);
    saveRecentCity(city);
  } catch (err) {
    handleErrors('network');
  } finally {
    hideLoader();
  }
}

/* ─────────────────────────────────────────────
   FETCH WEATHER BY GEOLOCATION
───────────────────────────────────────────── */
function fetchWeatherByLocation() {
  if (!currentApiKey) { showApiModal(); return; }

  if (!navigator.geolocation) {
    handleErrors('nogeo');
    return;
  }

  showLoader();
  clearMessage();
  hideWeatherCard();

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords;
      try {
        const url = `${API_BASE_URL}?lat=${latitude}&lon=${longitude}&appid=${currentApiKey}&units=metric`;
        const response = await fetch(url);

        if (!response.ok) {
          if (response.status === 401) handleErrors('unauthorized');
          else handleErrors('apifail');
          return;
        }

        const data = await response.json();
        displayWeather(data);
      } catch (err) {
        handleErrors('network');
      } finally {
        hideLoader();
      }
    },
    (error) => {
      hideLoader();
      if (error.code === error.PERMISSION_DENIED) {
        handleErrors('geodenied');
      } else {
        handleErrors('geoerror');
      }
    },
    { timeout: 10000 }
  );
}

/* ─────────────────────────────────────────────
   DISPLAY WEATHER DATA
───────────────────────────────────────────── */
function displayWeather(data) {
  // Extract data
  const city       = data.name;
  const country    = data.sys?.country || '';
  const temp       = Math.round(data.main.temp);
  const feelsLike  = Math.round(data.main.feels_like);
  const humidity   = data.main.humidity;
  const windSpeed  = (data.wind?.speed * 3.6).toFixed(1); // m/s → km/h
  const pressure   = data.main.pressure;
  const visibility = data.visibility ? (data.visibility / 1000).toFixed(1) + ' km' : 'N/A';
  const condition  = data.weather[0]?.main?.toLowerCase() || 'clear';
  const condDesc   = data.weather[0]?.description || '';
  const sunriseTs  = data.sys?.sunrise;
  const sunsetTs   = data.sys?.sunset;
  const timezone   = data.timezone; // offset in seconds

  // Format condition
  const condFormatted = toTitleCase(condDesc);
  const condEmoji     = getWeatherEmoji(condition);

  // Sunrise/Sunset using local timezone offset
  const sunriseStr = formatUnixTime(sunriseTs, timezone);
  const sunsetStr  = formatUnixTime(sunsetTs, timezone);

  // Populate DOM
  $('cityName').textContent    = city;
  $('countryName').textContent = country;
  $('tempValue').textContent   = temp;
  $('feelsLike').textContent   = feelsLike;
  $('conditionIcon').textContent = condEmoji;
  $('conditionText').textContent = condFormatted;
  $('humidity').textContent    = humidity + '%';
  $('windSpeed').textContent   = windSpeed + ' km/h';
  $('visibility').textContent  = visibility;
  $('pressure').textContent    = pressure + ' hPa';
  $('sunrise').textContent     = sunriseStr;
  $('sunset').textContent      = sunsetStr;
  $('updatedTime').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Condition-based theming
  const condCategory = getConditionCategory(condition);
  weatherCard.setAttribute('data-condition', condCategory);

  // Show card
  showWeatherCard();

  // Update search input with found city name
  cityInput.value = city;
}

/* ─────────────────────────────────────────────
   ERROR HANDLING
───────────────────────────────────────────── */
function handleErrors(type) {
  hideLoader();
  hideWeatherCard();

  const messages = {
    empty:        '⚠ Please enter a city name to search.',
    notfound:     '🔍 City not found. Please check the spelling and try again.',
    unauthorized: '🔑 Invalid API key. Please check your key in the settings.',
    apifail:      '⚡ Unable to fetch weather data. Please try again later.',
    network:      '🌐 Network error. Please check your internet connection.',
    nogeo:        '📍 Geolocation is not supported by your browser.',
    geodenied:    '📍 Location access denied. Please search manually.',
    geoerror:     '📍 Unable to detect your location. Please search manually.',
  };

  showMessage(messages[type] || messages.apifail, 'error');
}

/* ─────────────────────────────────────────────
   RECENT SEARCHES (localStorage)
───────────────────────────────────────────── */
function saveRecentCity(city) {
  const normalised = toTitleCase(city.trim());
  let recents = getRecentCities().filter(c => c.toLowerCase() !== normalised.toLowerCase());
  recents.unshift(normalised);
  if (recents.length > MAX_RECENT) recents = recents.slice(0, MAX_RECENT);
  localStorage.setItem(RECENT_STORAGE, JSON.stringify(recents));
  renderRecentSearches();
}

function getRecentCities() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_STORAGE)) || [];
  } catch { return []; }
}

function renderRecentSearches() {
  const cities = getRecentCities();
  recentChips.innerHTML = '';

  if (cities.length === 0) {
    recentSearches.style.display = 'none';
    return;
  }

  recentSearches.style.display = 'flex';
  cities.forEach(city => {
    const chip = document.createElement('button');
    chip.className = 'recent-chip';
    chip.textContent = city;
    chip.addEventListener('click', () => {
      cityInput.value = city;
      fetchWeatherByCity(city);
    });
    recentChips.appendChild(chip);
  });
}

/* ─────────────────────────────────────────────
   DARK / LIGHT THEME TOGGLE
───────────────────────────────────────────── */
function toggleTheme() {
  const current = document.body.classList.contains('theme-dark') ? 'dark' : 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  localStorage.setItem(THEME_STORAGE, next);
}

function applyTheme(theme) {
  document.body.classList.remove('theme-dark', 'theme-light');
  document.body.classList.add(`theme-${theme}`);
  const icon = themeToggle.querySelector('.theme-icon');
  icon.textContent = theme === 'dark' ? '☽' : '☀';
}

/* ─────────────────────────────────────────────
   UI HELPERS
───────────────────────────────────────────── */
function showLoader() {
  loader.classList.add('visible');
}

function hideLoader() {
  loader.classList.remove('visible');
}

function showWeatherCard() {
  weatherCard.classList.add('visible');
}

function hideWeatherCard() {
  weatherCard.classList.remove('visible');
}

function showMessage(text, type) {
  messageBox.textContent = text;
  messageBox.className   = `message-box ${type}`;
}

function clearMessage() {
  messageBox.className = 'message-box';
  messageBox.textContent = '';
}

/* ─────────────────────────────────────────────
   UTILITY FUNCTIONS
───────────────────────────────────────────── */

/**
 * Convert Unix timestamp + timezone offset to readable time string
 */
function formatUnixTime(unixTs, timezoneOffsetSec) {
  if (!unixTs) return 'N/A';
  // Create UTC date, then apply city's UTC offset
  const utcMs   = unixTs * 1000;
  const localMs = utcMs + timezoneOffsetSec * 1000;
  const d = new Date(localMs);
  const h = d.getUTCHours().toString().padStart(2, '0');
  const m = d.getUTCMinutes().toString().padStart(2, '0');
  return `${h}:${m}`;
}

/**
 * Convert string to Title Case
 */
function toTitleCase(str) {
  return str.replace(/\b\w/g, c => c.toUpperCase());
}

/**
 * Map OWM condition string to emoji
 */
function getWeatherEmoji(condition) {
  const map = {
    thunderstorm: '⛈',
    drizzle:      '🌦',
    rain:         '🌧',
    snow:         '❄',
    mist:         '🌫',
    smoke:        '🌫',
    haze:         '🌫',
    dust:         '💨',
    fog:          '🌫',
    sand:         '💨',
    ash:          '🌋',
    squall:       '💨',
    tornado:      '🌪',
    clear:        '☀',
    clouds:       '☁',
  };
  return map[condition] || '🌡';
}

/**
 * Get broad condition category for CSS theming
 */
function getConditionCategory(condition) {
  if (['thunderstorm'].includes(condition)) return 'thunderstorm';
  if (['drizzle', 'rain'].includes(condition)) return 'rain';
  if (['snow'].includes(condition)) return 'snow';
  if (['clear'].includes(condition)) return 'clear';
  return 'default';
}

/* ─────────────────────────────────────────────
   BOOT
───────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', init);
