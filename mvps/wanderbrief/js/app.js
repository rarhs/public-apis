/**
 * app.js — WanderBrief entry point
 * Dispatches searches to individual source modules.
 */
import { fetchCountry } from './sources/restcountries.js';

// ── Shared state accessible by all source modules ──────────────────────────
export const state = {
  country: null,     // full REST Countries object for current search
  query: '',
};

// ── DOM refs ───────────────────────────────────────────────────────────────
const searchInput     = document.getElementById('search-input');
const searchBtn       = document.getElementById('search-btn');
const resultsPanel    = document.getElementById('results-panel');
const loadingIndicator = document.getElementById('loading-indicator');
const errorBanner     = document.getElementById('error-banner');
const errorMessage    = document.getElementById('error-message');

// ── Helpers ────────────────────────────────────────────────────────────────
function showLoading() {
  loadingIndicator.classList.remove('hidden');
  resultsPanel.classList.add('hidden');
  errorBanner.classList.add('hidden');
}

function hideLoading() {
  loadingIndicator.classList.add('hidden');
}

function showError(msg) {
  hideLoading();
  errorBanner.classList.remove('hidden');
  errorMessage.textContent = msg;
  resultsPanel.classList.add('hidden');
}

function clearError() {
  errorBanner.classList.add('hidden');
  errorMessage.textContent = '';
}

function showResults() {
  resultsPanel.classList.remove('hidden');
}

// ── Search handler ─────────────────────────────────────────────────────────
async function handleSearch() {
  const query = searchInput.value.trim();
  if (!query) return;

  state.query = query;
  clearError();
  showLoading();

  // Clear previous results in each card slot
  const slots = [
    'country-card-section',
    'currency-card-section',
    'weather-card-section',
    'holidays-card-section',
    'localtime-card-section',
    'news-card-section',
    'quote-card-section',
    'hero-section',
  ];
  slots.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = '';
  });
  document.getElementById('hero-section')?.classList.add('hidden');

  try {
    // Run 1: country lookup (always first — other modules depend on state.country)
    await fetchCountry(query);

    hideLoading();

    if (!state.country) {
      showError(`No results found for "${query}". Try a different spelling or country name.`);
      return;
    }

    showResults();

    // Future runs add calls here, e.g.:
    // await fetchCurrency();
    // await fetchWeather();
    // await fetchHolidays();
    // await fetchLocalTime();
    // await fetchNews();
    // await fetchHero();
    // await fetchQuote();

  } catch (err) {
    showError(`Network error — please check your connection and try again. (${err.message})`);
  }
}

// ── Event listeners ────────────────────────────────────────────────────────
searchBtn.addEventListener('click', handleSearch);
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleSearch();
});

// ── URL param: auto-search on load if ?q= is present ─────────────────────
// (wired up fully in Run 8; declare stub here so app.js is self-contained)
const params = new URLSearchParams(window.location.search);
const initialQuery = params.get('q');
if (initialQuery) {
  searchInput.value = initialQuery;
  handleSearch();
}
