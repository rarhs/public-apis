import { fetchCountry, renderCountryCard } from './sources/restcountries.js';

const form = document.getElementById('search-form');
const input = document.getElementById('search-input');
const results = document.getElementById('results');
const errorBox = document.getElementById('error-msg');
const loader = document.getElementById('loader');

let activeIntervals = [];

function clearIntervals() {
  activeIntervals.forEach(id => clearInterval(id));
  activeIntervals = [];
}

export function registerInterval(id) {
  activeIntervals.push(id);
}

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove('hidden');
}

function clearError() {
  errorBox.textContent = '';
  errorBox.classList.add('hidden');
}

function setLoading(on) {
  loader.classList.toggle('hidden', !on);
}

async function runSearch(query) {
  clearIntervals();
  clearError();
  results.innerHTML = '';
  setLoading(true);

  try {
    const country = await fetchCountry(query);
    const countryCard = renderCountryCard(country);
    results.appendChild(countryCard);

    // Dispatch an event so other modules can attach their cards
    const event = new CustomEvent('country-loaded', { detail: { country } });
    document.dispatchEvent(event);
  } catch (err) {
    showError(err.message ?? 'Something went wrong. Please try again.');
  } finally {
    setLoading(false);
  }
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const q = input.value.trim();
  if (q) runSearch(q);
});

// Auto-search from ?q= param
const params = new URLSearchParams(window.location.search);
const qParam = params.get('q');
if (qParam) {
  input.value = qParam;
  runSearch(qParam);
}
