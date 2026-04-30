import { fetchCountry, renderCountryCard } from './sources/restcountries.js';

// ── DOM refs ──────────────────────────────────────────────────────────────────
const form        = document.getElementById('search-form');
const input       = document.getElementById('search-input');
const intro       = document.getElementById('intro');
const errorBanner = document.getElementById('error-banner');
const loading     = document.getElementById('loading');
const results     = document.getElementById('results');
const themeToggle = document.getElementById('theme-toggle');

// ── Theme ─────────────────────────────────────────────────────────────────────
function initTheme() {
  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (saved === 'light' || (!saved && !prefersDark)) {
    document.documentElement.classList.remove('dark');
  } else {
    document.documentElement.classList.add('dark');
  }
}

themeToggle.addEventListener('click', () => {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

// ── Helpers ───────────────────────────────────────────────────────────────────
export function showError(msg) {
  errorBanner.textContent = msg;
  errorBanner.classList.remove('hidden');
}

function clearError() {
  errorBanner.textContent = '';
  errorBanner.classList.add('hidden');
}

function setLoading(on) {
  loading.classList.toggle('hidden', !on);
}

function showResults(on) {
  results.classList.toggle('hidden', !on);
}

export function showToast(msg, ms = 2500) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('opacity-0');
  toast.classList.add('opacity-100');
  setTimeout(() => {
    toast.classList.remove('opacity-100');
    toast.classList.add('opacity-0');
  }, ms);
}

// ── Search ────────────────────────────────────────────────────────────────────
async function runSearch(query) {
  if (!query.trim()) return;

  // Reset UI
  clearError();
  intro.classList.add('hidden');
  showResults(false);
  setLoading(true);

  // Clear previous card content
  [
    'country-card-container',
    'currency-card-container',
    'weather-card-container',
    'time-card-container',
    'holidays-card-container',
    'news-card-container',
    'hero-banner',
  ].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      if (id === 'hero-banner') {
        el.classList.add('hidden');
      } else {
        el.innerHTML = '';
      }
    }
  });

  try {
    const country = await fetchCountry(query);
    renderCountryCard(country, document.getElementById('country-card-container'));

    showResults(true);
  } catch (err) {
    showError(err.message || 'Something went wrong. Please try again.');
    intro.classList.remove('hidden');
  } finally {
    setLoading(false);
  }
}

form.addEventListener('submit', e => {
  e.preventDefault();
  runSearch(input.value.trim());
});

// ── Auto-search from URL query string ─────────────────────────────────────────
function checkUrlQuery() {
  const params = new URLSearchParams(window.location.search);
  const q = params.get('q');
  if (q) {
    input.value = q;
    runSearch(q);
  }
}

// ── Init ──────────────────────────────────────────────────────────────────────
initTheme();
checkUrlQuery();
