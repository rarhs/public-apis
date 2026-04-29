const API = 'https://restcountries.com/v3.1/name';

/**
 * Fetch the best-matching country for a given query string.
 * Returns the first result (exact-match preferred), or null if not found.
 */
export async function fetchCountry(query) {
  const url = `${API}/${encodeURIComponent(query)}?fields=name,capital,population,region,subregion,languages,currencies,flags,cca2,cca3,timezones,latlng`;
  const res = await fetch(url);

  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`REST Countries: HTTP ${res.status}`);

  const data = await res.json();
  if (!Array.isArray(data) || data.length === 0) return null;

  // Prefer an exact common-name match, otherwise take the first result
  const exact = data.find(
    (c) => c.name.common.toLowerCase() === query.toLowerCase()
  );
  return exact || data[0];
}

/** Format a large number with locale-aware commas */
function fmt(n) {
  return n ? n.toLocaleString() : '—';
}

/** Extract currency info as an array of { code, name, symbol } */
function parseCurrencies(currencies = {}) {
  return Object.entries(currencies).map(([code, info]) => ({
    code,
    name: info.name || code,
    symbol: info.symbol || '',
  }));
}

/** Extract language list as a sorted string */
function parseLanguages(languages = {}) {
  return Object.values(languages).sort().join(', ') || '—';
}

/**
 * Render a Country Card HTML string.
 * The card stores data attributes so later source modules can read country info
 * without re-fetching.
 */
export function renderCountryCard(country) {
  const { name, capital, population, region, subregion, languages, currencies, flags, cca2, timezones } = country;

  const capitalStr = (capital && capital.length) ? capital[0] : '—';
  const currencyList = parseCurrencies(currencies);
  const currencyStr = currencyList.length
    ? currencyList.map((c) => `${c.symbol} ${c.code}`).join(', ')
    : '—';
  const langStr = parseLanguages(languages);
  const tz = (timezones && timezones.length) ? timezones[0] : '—';

  // Store key fields as data attributes on the card for later modules to read
  const dataAttrs = `
    data-country-code="${cca2 || ''}"
    data-capital="${capitalStr}"
    data-currency-codes="${currencyList.map(c => c.code).join(',')}"
    data-timezone="${tz}"
  `.trim();

  return `
  <article
    class="col-span-1 sm:col-span-2 lg:col-span-3 bg-white dark:bg-gray-800 rounded-2xl shadow p-6 flex flex-col sm:flex-row gap-6 items-start"
    id="country-card"
    ${dataAttrs}
    aria-label="Country information for ${name.common}"
  >
    <img
      src="${flags.svg || flags.png}"
      alt="Flag of ${name.common}"
      class="w-32 h-20 object-cover rounded-lg shadow flex-shrink-0"
      width="128"
      height="80"
    />
    <div class="flex-1 min-w-0">
      <h3 class="text-2xl font-bold mb-1">${name.common}</h3>
      <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">${name.official}</p>
      <dl class="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2 text-sm">
        <div>
          <dt class="text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide text-xs">Capital</dt>
          <dd class="font-semibold">${capitalStr}</dd>
        </div>
        <div>
          <dt class="text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide text-xs">Population</dt>
          <dd class="font-semibold">${fmt(population)}</dd>
        </div>
        <div>
          <dt class="text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide text-xs">Region</dt>
          <dd class="font-semibold">${region}${subregion ? ` / ${subregion}` : ''}</dd>
        </div>
        <div>
          <dt class="text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide text-xs">Languages</dt>
          <dd class="font-semibold">${langStr}</dd>
        </div>
        <div>
          <dt class="text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide text-xs">Currency</dt>
          <dd class="font-semibold">${currencyStr}</dd>
        </div>
        <div>
          <dt class="text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide text-xs">Timezone</dt>
          <dd class="font-semibold">${tz}</dd>
        </div>
      </dl>
    </div>
  </article>
  `;
}
