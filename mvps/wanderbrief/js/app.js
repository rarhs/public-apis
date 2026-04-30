import { fetchCountry } from './sources/restcountries.js';

const form       = document.getElementById('search-form');
const input      = document.getElementById('search-input');
const statusArea = document.getElementById('status-area');
const grid       = document.getElementById('results-grid');

function showSpinner() {
  statusArea.innerHTML = `
    <div class="flex items-center gap-3 text-indigo-600 dark:text-indigo-400">
      <div class="spinner" role="status" aria-label="Loading"></div>
      <span class="text-sm font-medium">Looking up destination…</span>
    </div>`;
}

function showError(msg) {
  statusArea.innerHTML = `
    <div role="alert" class="flex items-start gap-2 rounded-xl bg-red-50 dark:bg-red-900/30
         border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300 px-4 py-3 text-sm">
      <span aria-hidden="true" class="text-lg leading-none">⚠️</span>
      <span>${msg}</span>
    </div>`;
}

function clearStatus() {
  statusArea.innerHTML = '';
}

function clearResults() {
  grid.innerHTML = '';
}

async function handleSearch(query) {
  if (!query.trim()) return;

  clearResults();
  showSpinner();

  try {
    const { card } = await fetchCountry(query);
    clearStatus();
    grid.appendChild(card);
  } catch (err) {
    const msg = err.message.includes('fetch')
      ? 'Network error — please check your connection and try again.'
      : err.message;
    showError(msg);
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  handleSearch(input.value);
});

// Auto-search from ?q= query param on load
const params = new URLSearchParams(location.search);
const initialQuery = params.get('q');
if (initialQuery) {
  input.value = initialQuery;
  handleSearch(initialQuery);
}
