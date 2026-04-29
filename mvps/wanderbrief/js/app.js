import { fetchCountry, renderCountryCard } from './sources/restcountries.js';

const form = document.getElementById('search-form');
const input = document.getElementById('search-input');
const results = document.getElementById('results');
const errorState = document.getElementById('error-state');
const errorMsg = document.getElementById('error-msg');
const loading = document.getElementById('loading');

// Theme toggle
const themeBtn = document.getElementById('theme-toggle');
themeBtn.addEventListener('click', () => {
  const isDark = document.documentElement.classList.toggle('dark');
  themeBtn.textContent = isDark ? '🌙' : '☀️';
});

function showLoading() {
  loading.classList.remove('hidden');
  results.innerHTML = '';
  errorState.classList.add('hidden');
}

function hideLoading() {
  loading.classList.add('hidden');
}

function showError(msg) {
  errorState.classList.remove('hidden');
  errorMsg.textContent = msg;
}

// Exported so later source modules can append cards
export function appendCard(html) {
  results.insertAdjacentHTML('beforeend', html);
}

export function getSearchQuery() {
  return input.value.trim();
}

async function runSearch(query) {
  if (!query) return;
  showLoading();

  try {
    const country = await fetchCountry(query);
    hideLoading();

    if (!country) {
      showError(`No results found for "${query}". Try a different spelling or country name.`);
      return;
    }

    // Render the Country Card
    appendCard(renderCountryCard(country));

    // Future runs will add more cards here (weather, currency, etc.)
  } catch (err) {
    hideLoading();
    console.error(err);
    showError('Something went wrong. Please check your connection and try again.');
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const query = input.value.trim();
  await runSearch(query);
});

// Auto-search from ?q= query param (added in Run 8)
const params = new URLSearchParams(location.search);
const preload = params.get('q');
if (preload) {
  input.value = preload;
  runSearch(preload);
}
