/**
 * REST Countries v3.1 — no auth required
 * https://restcountries.com/v3.1/name/{query}
 */

const BASE = 'https://restcountries.com/v3.1';

/**
 * Fetch country data for the given query string.
 * Returns the first match (best match by fullText fallback).
 * @param {string} query
 * @returns {Promise<Object>} country object from REST Countries API
 */
export async function fetchCountry(query) {
  const encoded = encodeURIComponent(query.trim());

  // Try full-text match first for precision, then fall back to partial
  let res = await fetch(`${BASE}/name/${encoded}?fullText=true`);
  if (!res.ok) {
    res = await fetch(`${BASE}/name/${encoded}`);
  }
  if (!res.ok) {
    if (res.status === 404) throw new Error(`No country found for "${query}".`);
    throw new Error(`REST Countries API error ${res.status}.`);
  }

  const data = await res.json();
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error(`No country found for "${query}".`);
  }
  return data[0];
}

/**
 * Render the Country Card into the results panel.
 * @param {Object} country  REST Countries v3.1 country object
 * @param {HTMLElement} container  results panel element
 */
export function renderCountryCard(country, container) {
  const existing = document.getElementById('card-country');
  if (existing) existing.remove();

  const name = country.name?.common ?? 'Unknown';
  const official = country.name?.official ?? name;
  const capital = (country.capital ?? ['—'])[0];
  const region = country.region ?? '—';
  const subregion = country.subregion ? ` / ${country.subregion}` : '';
  const population = country.population != null
    ? country.population.toLocaleString()
    : '—';
  const flagUrl = country.flags?.svg ?? country.flags?.png ?? '';
  const flagAlt = country.flags?.alt ?? `Flag of ${name}`;

  // Languages
  const langs = country.languages
    ? Object.values(country.languages).join(', ')
    : '—';

  // Currencies
  const currencies = country.currencies
    ? Object.entries(country.currencies)
        .map(([code, info]) => `${info.name} (${info.symbol ?? code})`)
        .join(', ')
    : '—';

  // Currency codes array (used by other modules)
  const currencyCodes = country.currencies ? Object.keys(country.currencies) : [];

  const card = document.createElement('article');
  card.id = 'card-country';
  card.className = 'col-span-full bg-white dark:bg-slate-800 rounded-2xl shadow p-5 flex flex-col sm:flex-row gap-5';
  card.setAttribute('aria-label', `Country card for ${name}`);

  card.innerHTML = `
    ${flagUrl
      ? `<img src="${flagUrl}" alt="${flagAlt}" class="w-full sm:w-40 h-28 object-cover rounded-xl flex-shrink-0 border border-slate-200 dark:border-slate-700" loading="lazy" />`
      : `<div class="w-full sm:w-40 h-28 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-400 text-xs flex-shrink-0">No flag</div>`
    }
    <div class="flex-1 min-w-0">
      <h2 class="text-xl font-bold truncate">${escHtml(name)}</h2>
      <p class="text-sm text-slate-500 dark:text-slate-400 mb-3 truncate" title="${escHtml(official)}">${escHtml(official)}</p>
      <dl class="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
        <div><dt class="font-semibold inline">Capital: </dt><dd class="inline text-slate-600 dark:text-slate-300">${escHtml(capital)}</dd></div>
        <div><dt class="font-semibold inline">Region: </dt><dd class="inline text-slate-600 dark:text-slate-300">${escHtml(region)}${escHtml(subregion)}</dd></div>
        <div><dt class="font-semibold inline">Population: </dt><dd class="inline text-slate-600 dark:text-slate-300">${escHtml(population)}</dd></div>
        <div><dt class="font-semibold inline">Languages: </dt><dd class="inline text-slate-600 dark:text-slate-300">${escHtml(langs)}</dd></div>
        <div class="col-span-2"><dt class="font-semibold inline">Currency: </dt><dd class="inline text-slate-600 dark:text-slate-300">${escHtml(currencies)}</dd></div>
      </dl>
    </div>
  `;

  // Store metadata for other modules to read
  card.dataset.capital = capital;
  card.dataset.currencyCodes = JSON.stringify(currencyCodes);
  card.dataset.countryCode = country.cca2 ?? '';
  card.dataset.timezones = JSON.stringify(country.timezones ?? []);
  card.dataset.latlng = JSON.stringify(country.latlng ?? []);

  container.prepend(card);
  return card;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
