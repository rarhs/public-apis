import { fetchCountry, renderCountryCard } from './sources/restcountries.js';

const form      = document.getElementById('search-form');
const input     = document.getElementById('search-input');
const statusEl  = document.getElementById('status-message');
const resultsEl = document.getElementById('results');

// Restore query from URL param on load
const params = new URLSearchParams(location.search);
const initialQuery = params.get('q');
if (initialQuery) {
  input.value = initialQuery;
  runSearch(initialQuery);
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const q = input.value.trim();
  if (!q) return;
  runSearch(q);
});

async function runSearch(query) {
  showLoading(`Searching for "${query}"…`);
  try {
    const country = await fetchCountry(query);
    showResults(country);
  } catch (err) {
    showError(err.message ?? 'Something went wrong. Please try again.');
  }
}

function showStatus(html, extraClasses = '') {
  statusEl.className = `text-center py-10 ${extraClasses}`.trim();
  statusEl.innerHTML = html;
  statusEl.classList.remove('hidden');
  resultsEl.classList.add('hidden');
  resultsEl.innerHTML = '';
}

function showLoading(msg) {
  showStatus(
    `<span class="animate-pulse text-gray-500 dark:text-gray-400">${msg}</span>`
  );
}

function showError(msg) {
  showStatus(
    `<span class="text-4xl block mb-3" role="img" aria-label="sad face">😕</span>
     <p class="font-medium text-red-500 dark:text-red-400">${msg}</p>
     <p class="text-sm mt-1 text-gray-400 dark:text-gray-500">Try a country name like "Japan" or "Brazil".</p>`
  );
}

function showResults(country) {
  statusEl.classList.add('hidden');
  resultsEl.innerHTML = `<div class="grid gap-5">${renderCountryCard(country)}</div>`;
  resultsEl.classList.remove('hidden');
}
