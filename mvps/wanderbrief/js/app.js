import { fetchCountry, renderCountryCard } from './sources/restcountries.js';

const form = document.getElementById('search-form');
const input = document.getElementById('search-input');
const results = document.getElementById('results');
const statusMsg = document.getElementById('status-msg');
const loading = document.getElementById('loading');

function showStatus(msg) {
  statusMsg.textContent = msg;
  statusMsg.classList.remove('hidden');
}

function hideStatus() {
  statusMsg.classList.add('hidden');
  statusMsg.textContent = '';
}

function showLoading(visible) {
  loading.classList.toggle('hidden', !visible);
}

function clearResults() {
  results.innerHTML = '';
}

async function runSearch(query) {
  if (!query.trim()) return;

  clearResults();
  hideStatus();
  showLoading(true);

  try {
    const country = await fetchCountry(query.trim());
    showLoading(false);

    const card = renderCountryCard(country);
    results.appendChild(card);
  } catch (err) {
    showLoading(false);
    if (err.message.startsWith('No country found')) {
      showStatus(`🔍 ${err.message}. Try a different spelling or country name.`);
    } else {
      showStatus('⚠️ Something went wrong fetching country data. Please try again.');
      console.error(err);
    }
  }
}

form.addEventListener('submit', e => {
  e.preventDefault();
  runSearch(input.value);
});
