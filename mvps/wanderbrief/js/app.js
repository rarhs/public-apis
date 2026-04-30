import { fetchCountry, renderCountryCard } from './sources/restcountries.js';

const form = document.getElementById('search-form');
const input = document.getElementById('search-input');
const loading = document.getElementById('loading');
const errorBanner = document.getElementById('error-banner');
const errorMessage = document.getElementById('error-message');
const results = document.getElementById('results');
const emptyState = document.getElementById('empty-state');

function showLoading() {
  loading.classList.remove('hidden');
  loading.classList.add('flex');
  errorBanner.classList.add('hidden');
  results.classList.add('hidden');
  emptyState.setAttribute('aria-hidden', 'true');
}

function hideLoading() {
  loading.classList.add('hidden');
  loading.classList.remove('flex');
}

function showError(msg) {
  errorMessage.textContent = msg;
  errorBanner.classList.remove('hidden');
  results.classList.add('hidden');
}

function showResults() {
  results.classList.remove('hidden');
  emptyState.setAttribute('aria-hidden', 'true');
  emptyState.classList.add('hidden');
}

async function handleSearch(query) {
  if (!query.trim()) return;
  showLoading();

  try {
    const countryData = await fetchCountry(query.trim());
    hideLoading();
    renderCountryCard(countryData, document.getElementById('country-card-container'));
    showResults();
  } catch (err) {
    hideLoading();
    if (err.name === 'NotFoundError') {
      showError(`No results for "${query}". Try a different country or city name.`);
    } else {
      showError('Could not load data — check your connection and try again.');
    }
  }
}

form.addEventListener('submit', () => {
  handleSearch(input.value);
});

document.getElementById('search-btn').addEventListener('click', () => {
  handleSearch(input.value);
});

input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleSearch(input.value);
});

// Auto-search from URL ?q= param (added in Run 8, wired early for flexibility)
const params = new URLSearchParams(location.search);
if (params.has('q')) {
  input.value = params.get('q');
  handleSearch(params.get('q'));
}
