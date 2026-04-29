import { fetchCountry, renderCountry } from './sources/restcountries.js';

const form = document.getElementById('search-form');
const input = document.getElementById('search-input');
const results = document.getElementById('results');
const loading = document.getElementById('loading');
const statusMsg = document.getElementById('status-message');

function showLoading(on) {
  loading.classList.toggle('hidden', !on);
}

function showStatus(msg, isError = false) {
  statusMsg.textContent = msg;
  statusMsg.className = [
    'mt-4 px-4 py-3 rounded-xl text-sm',
    isError
      ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-700'
      : 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
  ].join(' ');
  statusMsg.classList.remove('hidden');
}

function hideStatus() {
  statusMsg.classList.add('hidden');
  statusMsg.textContent = '';
}

function clearResults() {
  results.innerHTML = '';
  results.classList.add('hidden');
}

async function runSearch(query) {
  query = query.trim();
  if (!query) return;

  clearResults();
  hideStatus();
  showLoading(true);

  try {
    const country = await fetchCountry(query);
    results.classList.remove('hidden');
    renderCountry(country, results);
  } catch (err) {
    showStatus(err.message, true);
  } finally {
    showLoading(false);
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  runSearch(input.value);
});
