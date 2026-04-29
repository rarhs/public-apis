/**
 * WanderBrief — entry point
 * Orchestrates search and dispatches to source modules.
 */

import { fetchCountry, renderCountryCard } from './sources/restcountries.js';

const form = document.getElementById('search-form');
const input = document.getElementById('search-input');
const banner = document.getElementById('status-banner');
const panel = document.getElementById('results-panel');

// ─── Status helpers ──────────────────────────────────────────────────────────

function showError(msg) {
  banner.textContent = msg;
  banner.className = 'mb-6 rounded-xl border border-red-300 bg-red-50 dark:border-red-700 dark:bg-red-900/30 px-4 py-3 text-sm text-red-700 dark:text-red-300';
  banner.removeAttribute('hidden');
  banner.classList.remove('hidden');
}

function showInfo(msg) {
  banner.textContent = msg;
  banner.className = 'mb-6 rounded-xl border border-sky-300 bg-sky-50 dark:border-sky-700 dark:bg-sky-900/30 px-4 py-3 text-sm text-sky-700 dark:text-sky-300';
  banner.removeAttribute('hidden');
  banner.classList.remove('hidden');
}

function hideBanner() {
  banner.classList.add('hidden');
}

// ─── Search ──────────────────────────────────────────────────────────────────

async function runSearch(query) {
  hideBanner();

  // Clear previous results
  panel.innerHTML = '';

  if (!query.trim()) {
    showError('Please enter a country or city name.');
    return;
  }

  showInfo('Searching…');

  try {
    const country = await fetchCountry(query);
    hideBanner();
    const countryCard = renderCountryCard(country, panel);

    // Dispatch event so future modules can hook in without modifying app.js
    document.dispatchEvent(new CustomEvent('wb:countryLoaded', {
      detail: { country, countryCard }
    }));
  } catch (err) {
    showError(err.message ?? 'Something went wrong. Please try again.');
  }
}

// ─── Events ──────────────────────────────────────────────────────────────────

form.addEventListener('submit', (e) => {
  e.preventDefault();
  runSearch(input.value);
});

// Auto-search from ?q= query param
const params = new URLSearchParams(location.search);
const qParam = params.get('q');
if (qParam) {
  input.value = qParam;
  runSearch(qParam);
}
