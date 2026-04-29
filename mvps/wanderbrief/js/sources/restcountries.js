const BASE = 'https://restcountries.com/v3.1';

/**
 * Fetch country data by name query.
 * Returns the best-matching country object, or throws on failure.
 */
export async function fetchCountry(query) {
  const url = `${BASE}/name/${encodeURIComponent(query)}?fields=name,flags,capital,population,region,subregion,languages,currencies,cca2,timezones,capitalInfo`;
  const res = await fetch(url);
  if (res.status === 404) throw new Error(`No country found for "${query}"`);
  if (!res.ok) throw new Error(`REST Countries error: ${res.status}`);
  const list = await res.json();
  // Prefer an exact common-name match; otherwise take first result
  const exact = list.find(c => c.name.common.toLowerCase() === query.toLowerCase());
  return exact ?? list[0];
}

/** Format large numbers with commas */
function fmt(n) {
  return n.toLocaleString();
}

/**
 * Build and return the Country Card DOM element.
 * Also exposes country metadata on the element for other modules to read.
 */
export function renderCountryCard(country) {
  const {
    name,
    flags,
    capital = ['—'],
    population = 0,
    region = '—',
    subregion,
    languages = {},
    currencies = {},
    cca2 = '',
  } = country;

  const langList = Object.values(languages).join(', ') || '—';

  const currencyList = Object.entries(currencies)
    .map(([code, c]) => `${c.name} (${c.symbol ?? code})`)
    .join(', ') || '—';

  const currencyCodes = Object.keys(currencies);

  const card = document.createElement('article');
  card.className = 'country-card bg-white dark:bg-gray-800 rounded-2xl shadow p-5 flex flex-col sm:flex-row gap-5';
  card.setAttribute('aria-label', `Country information for ${name.common}`);

  // Attach metadata for other modules
  card.dataset.cca2 = cca2;
  card.dataset.capital = capital[0] ?? '';
  card.dataset.currencyCodes = JSON.stringify(currencyCodes);
  card.dataset.timezones = JSON.stringify(country.timezones ?? []);
  card.dataset.capitalLat = country.capitalInfo?.latlng?.[0] ?? '';
  card.dataset.capitalLng = country.capitalInfo?.latlng?.[1] ?? '';

  card.innerHTML = `
    <div class="flex-shrink-0 flex items-start justify-center sm:justify-start">
      <img
        src="${flags.svg || flags.png}"
        alt="Flag of ${name.common}"
        class="w-28 h-auto rounded-lg border border-gray-200 dark:border-gray-700 object-cover"
        loading="lazy"
      />
    </div>
    <div class="flex-1 min-w-0">
      <h2 class="text-xl font-bold mb-1">${name.common}</h2>
      ${name.official !== name.common ? `<p class="text-sm text-gray-500 dark:text-gray-400 mb-2 italic">${name.official}</p>` : ''}
      <dl class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-sm">
        <div class="flex gap-1"><dt class="font-medium text-gray-600 dark:text-gray-400">Capital</dt><dd>${capital.join(', ')}</dd></div>
        <div class="flex gap-1"><dt class="font-medium text-gray-600 dark:text-gray-400">Population</dt><dd>${fmt(population)}</dd></div>
        <div class="flex gap-1"><dt class="font-medium text-gray-600 dark:text-gray-400">Region</dt><dd>${region}${subregion ? ` / ${subregion}` : ''}</dd></div>
        <div class="flex gap-1"><dt class="font-medium text-gray-600 dark:text-gray-400">Languages</dt><dd class="truncate" title="${langList}">${langList}</dd></div>
        <div class="flex gap-1 col-span-full"><dt class="font-medium text-gray-600 dark:text-gray-400">Currency</dt><dd>${currencyList}</dd></div>
      </dl>
    </div>
  `;

  return card;
}
