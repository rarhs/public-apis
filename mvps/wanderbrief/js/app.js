import { fetchCountry } from './sources/restcountries.js';

const form = document.getElementById('search-form');
const input = document.getElementById('search-input');
const results = document.getElementById('results');
const spinner = document.getElementById('spinner');
const errorBanner = document.getElementById('error-banner');
const errorMsg = document.getElementById('error-message');

// Shared state: the primary country data from last successful search.
// Other source modules (currency, weather, etc.) read from this when added.
export let currentCountry = null;

function showError(msg) {
  errorBanner.classList.remove('hidden');
  errorMsg.textContent = msg;
}

function clearError() {
  errorBanner.classList.add('hidden');
  errorMsg.textContent = '';
}

function showSpinner() {
  spinner.classList.add('active');
}

function hideSpinner() {
  spinner.classList.remove('active');
}

async function search(query) {
  if (!query.trim()) return;

  clearError();
  results.innerHTML = '';
  showSpinner();

  try {
    const { card, countryData } = await fetchCountry(query.trim());
    currentCountry = countryData;
    results.appendChild(card);
  } catch (err) {
    showError(err.message ?? 'An unexpected error occurred. Please try again.');
  } finally {
    hideSpinner();
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  search(input.value);
});

// Auto-search from URL query param ?q=
const params = new URLSearchParams(location.search);
const qParam = params.get('q');
if (qParam) {
  input.value = qParam;
  search(qParam);
}
