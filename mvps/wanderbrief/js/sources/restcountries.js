/**
 * restcountries.js — REST Countries v3 source module
 * API: https://restcountries.com/v3.1/name/{query}  (Auth: No)
 */
import { state } from '../app.js';

const ENDPOINT = 'https://restcountries.com/v3.1/name';

// Fields we actually need — reduces response payload
const FIELDS = 'name,flags,capital,population,region,subregion,languages,currencies,cca2,timezones,latlng';

export async function fetchCountry(query) {
  const section = document.getElementById('country-card-section');
  section.innerHTML = renderSkeleton();

  const url = `${ENDPOINT}/${encodeURIComponent(query)}?fields=${FIELDS}`;

  let data;
  try {
    const res = await fetch(url);

    if (res.status === 404) {
      state.country = null;
      section.innerHTML = '';
      return;
    }

    if (!res.ok) {
      throw new Error(`REST Countries returned ${res.status}`);
    }

    data = await res.json();
  } catch (err) {
    state.country = null;
    section.innerHTML = renderFetchError(err.message);
    throw err; // re-throw so app.js shows the global error banner
  }

  // Prefer exact common-name match; fall back to first result
  const exact = data.find(
    c => c.name.common.toLowerCase() === query.toLowerCase()
  );
  const country = exact ?? data[0];

  // Persist to shared state for other modules
  state.country = country;

  section.innerHTML = renderCountryCard(country);
}

// ── Renderers ──────────────────────────────────────────────────────────────

function renderCountryCard(c) {
  const name       = c.name.common;
  const official   = c.name.official !== name ? c.name.official : null;
  const flagSrc    = c.flags?.svg ?? c.flags?.png ?? '';
  const flagAlt    = c.flags?.alt ?? `Flag of ${name}`;
  const capital    = c.capital?.[0] ?? '—';
  const population = c.population != null
    ? c.population.toLocaleString()
    : '—';
  const region     = [c.region, c.subregion].filter(Boolean).join(' › ');
  const languages  = Object.values(c.languages ?? {}).sort().join(', ') || '—';
  const currencies = Object.values(c.currencies ?? {})
    .map(cur => `${cur.name}${cur.symbol ? ` (${cur.symbol})` : ''}`)
    .join(', ') || '—';
  const cca2       = c.cca2 ?? '';

  return `
    <div class="card flex flex-col sm:flex-row gap-6 items-start">
      <!-- Flag -->
      <div class="flex-shrink-0 w-full sm:w-40">
        ${flagSrc
          ? `<img
               src="${escHtml(flagSrc)}"
               alt="${escHtml(flagAlt)}"
               class="w-full sm:w-40 rounded-lg shadow border border-gray-200 dark:border-gray-700 object-cover aspect-video"
             />`
          : `<div class="w-full sm:w-40 aspect-video rounded-lg bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-4xl" aria-label="${escHtml(flagAlt)}">🏳️</div>`
        }
      </div>

      <!-- Details -->
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2 flex-wrap mb-1">
          <h2 class="text-2xl font-bold tracking-tight">${escHtml(name)}</h2>
          ${cca2 ? `<span class="text-xs font-mono bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded text-gray-500 dark:text-gray-400">${escHtml(cca2)}</span>` : ''}
        </div>
        ${official ? `<p class="text-sm text-gray-500 dark:text-gray-400 mb-3">${escHtml(official)}</p>` : '<div class="mb-3"></div>'}

        <dl class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
          ${detail('🏛️ Capital',     capital)}
          ${detail('👥 Population',  population)}
          ${detail('🌍 Region',      region)}
          ${detail('🗣️ Languages',   languages)}
          ${detail('💰 Currencies',  currencies)}
        </dl>
      </div>
    </div>
  `;
}

function detail(label, value) {
  return `
    <div>
      <dt class="label">${label}</dt>
      <dd class="value">${escHtml(String(value))}</dd>
    </div>
  `;
}

function renderSkeleton() {
  return `
    <div class="card flex flex-col sm:flex-row gap-6 animate-pulse" aria-label="Loading country data…">
      <div class="w-full sm:w-40 aspect-video rounded-lg bg-gray-200 dark:bg-gray-700"></div>
      <div class="flex-1 space-y-3 py-1">
        <div class="h-6 bg-gray-200 dark:bg-gray-700 rounded w-2/5"></div>
        <div class="h-4 bg-gray-100 dark:bg-gray-600 rounded w-1/3"></div>
        <div class="space-y-2 mt-4">
          <div class="h-3 bg-gray-100 dark:bg-gray-600 rounded w-full"></div>
          <div class="h-3 bg-gray-100 dark:bg-gray-600 rounded w-4/5"></div>
          <div class="h-3 bg-gray-100 dark:bg-gray-600 rounded w-3/4"></div>
        </div>
      </div>
    </div>
  `;
}

function renderFetchError(msg) {
  return `
    <div class="card border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-sm" role="alert">
      <strong>Could not load country data.</strong> ${escHtml(msg)}
    </div>
  `;
}

// Minimal HTML escape to prevent XSS from API-returned strings
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
