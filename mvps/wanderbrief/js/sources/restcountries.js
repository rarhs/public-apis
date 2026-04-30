const BASE = 'https://restcountries.com/v3.1';

class NotFoundError extends Error {
  constructor(msg) {
    super(msg);
    this.name = 'NotFoundError';
  }
}

export async function fetchCountry(query) {
  const url = `${BASE}/name/${encodeURIComponent(query)}?fullText=false`;
  let res;
  try {
    res = await fetch(url);
  } catch {
    throw new Error('Network error fetching country data');
  }

  if (res.status === 404) throw new NotFoundError(`No country found for "${query}"`);
  if (!res.ok) throw new Error(`REST Countries returned ${res.status}`);

  const data = await res.json();
  if (!Array.isArray(data) || data.length === 0) throw new NotFoundError(`No country found for "${query}"`);

  // Pick the best match: prefer exact common-name match, else first result
  const exactMatch = data.find(
    (c) => c.name?.common?.toLowerCase() === query.toLowerCase()
  );
  return exactMatch ?? data[0];
}

function formatPopulation(n) {
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + 'B';
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return n.toString();
}

function getLanguages(country) {
  const langs = country.languages ? Object.values(country.languages) : [];
  return langs.slice(0, 4).join(', ') || '—';
}

function getCurrencies(country) {
  if (!country.currencies) return '—';
  return Object.entries(country.currencies)
    .map(([code, info]) => `${info.name} (${code}${info.symbol ? ' ' + info.symbol : ''})`)
    .slice(0, 3)
    .join(', ');
}

function getCapital(country) {
  return country.capital?.[0] ?? '—';
}

export function renderCountryCard(country, container) {
  const flagUrl = country.flags?.svg ?? country.flags?.png ?? '';
  const flagAlt = country.flags?.alt ?? `Flag of ${country.name?.common}`;
  const name = country.name?.common ?? 'Unknown';
  const official = country.name?.official ?? name;
  const capital = getCapital(country);
  const region = country.region ?? '—';
  const subregion = country.subregion ? ` · ${country.subregion}` : '';
  const population = formatPopulation(country.population ?? 0);
  const languages = getLanguages(country);
  const currencies = getCurrencies(country);
  const alpha2 = country.cca2 ?? '';
  const alpha3 = country.cca3 ?? '';

  // Store parsed data on the container for other modules to read
  container.dataset.countryCode = alpha2;
  container.dataset.countryCode3 = alpha3;
  container.dataset.capital = capital;
  container.dataset.currencyCodes = country.currencies ? Object.keys(country.currencies).join(',') : '';
  container.dataset.timezone = country.timezones?.[0] ?? '';
  container.dataset.countryName = name;

  container.innerHTML = `
    <article class="card-enter bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden" aria-label="Country card for ${name}">
      <!-- Flag banner -->
      ${flagUrl ? `
      <div class="h-36 w-full overflow-hidden bg-gray-100 dark:bg-gray-700">
        <img src="${flagUrl}" alt="${flagAlt}" class="w-full h-full object-cover" loading="lazy" />
      </div>` : ''}

      <div class="p-5">
        <div class="flex items-start justify-between gap-2 mb-4">
          <div>
            <h2 class="text-xl font-bold text-gray-900 dark:text-white">${name}</h2>
            ${official !== name ? `<p class="text-xs text-gray-400 mt-0.5">${official}</p>` : ''}
          </div>
          ${alpha2 ? `<span class="shrink-0 text-xs font-mono bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300 px-2 py-1 rounded-lg">${alpha2}</span>` : ''}
        </div>

        <dl class="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <dt class="text-xs font-semibold text-gray-400 uppercase tracking-wide">Capital</dt>
            <dd class="mt-0.5 font-medium">${capital}</dd>
          </div>
          <div>
            <dt class="text-xs font-semibold text-gray-400 uppercase tracking-wide">Region</dt>
            <dd class="mt-0.5 font-medium">${region}${subregion}</dd>
          </div>
          <div>
            <dt class="text-xs font-semibold text-gray-400 uppercase tracking-wide">Population</dt>
            <dd class="mt-0.5 font-medium">${population}</dd>
          </div>
          <div>
            <dt class="text-xs font-semibold text-gray-400 uppercase tracking-wide">Languages</dt>
            <dd class="mt-0.5 font-medium">${languages}</dd>
          </div>
          <div class="col-span-2">
            <dt class="text-xs font-semibold text-gray-400 uppercase tracking-wide">Currency</dt>
            <dd class="mt-0.5 font-medium">${currencies}</dd>
          </div>
        </dl>
      </div>
    </article>
  `;
}
