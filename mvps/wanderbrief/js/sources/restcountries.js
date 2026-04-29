const BASE = 'https://restcountries.com/v3.1';

/**
 * Fetch country data by name query.
 * Returns the best-matching country object from REST Countries v3.1.
 */
export async function fetchCountry(query) {
  const url = `${BASE}/name/${encodeURIComponent(query)}?fullText=false`;
  const res = await fetch(url);
  if (!res.ok) {
    if (res.status === 404) throw new Error(`No country found matching "${query}".`);
    throw new Error(`REST Countries returned ${res.status}. Try again shortly.`);
  }
  const data = await res.json();
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error(`No country found matching "${query}".`);
  }
  // Prefer exact common-name match, otherwise take first result
  const exact = data.find(c => c.name?.common?.toLowerCase() === query.toLowerCase());
  return exact ?? data[0];
}

/** Format a number with locale-aware commas. */
function fmt(n) {
  return n != null ? Number(n).toLocaleString() : '—';
}

/** Build the Country Card HTML and return it as a string. */
export function renderCountryCard(country) {
  const name     = country.name?.common ?? '—';
  const official = country.name?.official ?? '';
  const flagUrl  = country.flags?.svg ?? country.flags?.png ?? '';
  const flagAlt  = country.flags?.alt ?? `Flag of ${name}`;
  const capital  = (country.capital ?? []).join(', ') || '—';
  const region   = country.region ?? '—';
  const subregion = country.subregion ?? '';
  const pop      = fmt(country.population);
  const area     = country.area != null ? `${fmt(country.area)} km²` : '—';
  const lngs     = country.languages ? Object.values(country.languages).join(', ') : '—';
  const curs     = country.currencies
    ? Object.entries(country.currencies)
        .map(([code, info]) => `${info.name} (${info.symbol ?? code})`)
        .join(', ')
    : '—';
  const tlds = (country.tld ?? []).join(', ') || '—';
  const timezones = (country.timezones ?? []).slice(0, 3).join(', ');
  const alpha2 = country.cca2 ?? '';
  const callingCodes = country.idd?.root
    ? [country.idd.root, ...(country.idd.suffixes ?? []).slice(0, 3)].join('')
    : '—';

  return `
    <div class="card" id="card-country" data-cca2="${alpha2}">
      <p class="card-title">Country Overview</p>
      <div class="flex flex-col sm:flex-row gap-5 items-start">
        ${flagUrl ? `<img
            src="${flagUrl}"
            alt="${flagAlt}"
            class="w-32 sm:w-40 rounded-lg shadow border border-gray-200 dark:border-gray-600 object-cover"
            loading="lazy"
          />` : ''}
        <div class="flex-1 min-w-0">
          <h2 class="text-2xl font-bold leading-tight">${name}</h2>
          ${official && official !== name ? `<p class="text-sm text-gray-500 dark:text-gray-400 mb-2">${official}</p>` : ''}
          <dl class="grid grid-cols-2 gap-x-6 gap-y-1 mt-3 text-sm">
            <div><dt class="font-medium text-gray-500 dark:text-gray-400">Capital</dt><dd>${capital}</dd></div>
            <div><dt class="font-medium text-gray-500 dark:text-gray-400">Region</dt><dd>${region}${subregion ? ` / ${subregion}` : ''}</dd></div>
            <div><dt class="font-medium text-gray-500 dark:text-gray-400">Population</dt><dd>${pop}</dd></div>
            <div><dt class="font-medium text-gray-500 dark:text-gray-400">Area</dt><dd>${area}</dd></div>
            <div><dt class="font-medium text-gray-500 dark:text-gray-400">Languages</dt><dd>${lngs}</dd></div>
            <div><dt class="font-medium text-gray-500 dark:text-gray-400">Currencies</dt><dd>${curs}</dd></div>
            <div><dt class="font-medium text-gray-500 dark:text-gray-400">TLD</dt><dd>${tlds}</dd></div>
            <div><dt class="font-medium text-gray-500 dark:text-gray-400">Calling code</dt><dd>${callingCodes}</dd></div>
            ${timezones ? `<div class="col-span-2"><dt class="font-medium text-gray-500 dark:text-gray-400">Timezones</dt><dd>${timezones}</dd></div>` : ''}
          </dl>
        </div>
      </div>
    </div>`;
}
