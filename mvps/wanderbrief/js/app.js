import { fetchCountry, renderCountryCard } from './sources/restcountries.js';

const form = document.getElementById('search-form');
const input = document.getElementById('search-input');
const results = document.getElementById('results');
const statusMsg = document.getElementById('status-msg');
const loading = document.getElementById('loading');

// Current country data shared across source modules
export let currentCountry = null;

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const query = input.value.trim();
  if (!query) return;
  await runSearch(query);
});

// Auto-search from URL ?q= on page load
const params = new URLSearchParams(location.search);
const initialQuery = params.get('q');
if (initialQuery) {
  input.value = initialQuery;
  runSearch(initialQuery);
}

async function runSearch(query) {
  clearResults();
  showLoading(true);
  setStatus('');

  try {
    const country = await fetchCountry(query);
    currentCountry = country;
    showLoading(false);

    const card = renderCountryCard(country);
    results.appendChild(card);
  } catch (err) {
    showLoading(false);
    setStatus(err.message || 'Something went wrong. Please try again.');
  }
}

function clearResults() {
  results.innerHTML = '';
  currentCountry = null;
}

function showLoading(show) {
  loading.classList.toggle('hidden', !show);
}

function setStatus(msg) {
  statusMsg.textContent = msg;
  statusMsg.classList.toggle('hidden', !msg);
}
