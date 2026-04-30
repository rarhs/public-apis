const API = 'https://restcountries.com/v3.1/name';

/**
 * Fetch the best-matching country for `query`.
 * Returns the first result that is an independent country, or the first result overall.
 * Throws a user-friendly Error if nothing is found.
 */
export async function fetchCountry(query) {
  const url = `${API}/${encodeURIComponent(query)}?fields=name,flags,capital,population,region,subregion,languages,currencies,cca2,timezones,capitalInfo`;
  let res;
  try {
    res = await fetch(url);
  } catch {
    throw new Error('Network error — please check your connection and try again.');
  }

  if (res.status === 404) {
    throw new Error(`No country or territory found for "${query}". Try a different spelling.`);
  }
  if (!res.ok) {
    throw new Error(`API error (HTTP ${res.status}). Please try again later.`);
  }

  const data = await res.json();
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error(`No results found for "${query}".`);
  }

  // Prefer exact common-name match, then any result
  const exact = data.find(c => c.name?.common?.toLowerCase() === query.toLowerCase());
  return exact ?? data[0];
}

/**
 * Render a Country Card into `container`.
 * Exports the country object via a custom event so other modules can use it.
 */
export function renderCountryCard(country, container) {
  const name       = country.name?.common ?? 'Unknown';
  const official   = country.name?.official ?? '';
  const flagUrl    = country.flags?.svg ?? country.flags?.png ?? '';
  const flagAlt    = country.flags?.alt ?? `Flag of ${name}`;
  const capital    = country.capital?.[0] ?? '—';
  const pop        = country.population != null
    ? country.population.toLocaleString()
    : '—';
  const region     = [country.region, country.subregion].filter(Boolean).join(' › ');
  const langs      = country.languages
    ? Object.values(country.languages).join(', ')
    : '—';
  const currencies = country.currencies
    ? Object.entries(country.currencies)
        .map(([code, { name: n, symbol }]) => `${n} (${symbol ?? code})`)
        .join(', ')
    : '—';

  container.innerHTML = `
    <div class="card h-full">
      <p class="card-title">Country</p>
      <div class="flex items-start gap-4">
        ${flagUrl
          ? `<img src="${flagUrl}" alt="${flagAlt}" class="w-20 rounded shadow-sm shrink-0" />`
          : ''}
        <div class="min-w-0">
          <h3 class="text-lg font-bold leading-tight">${escHtml(name)}</h3>
          ${official && official !== name
            ? `<p class="text-xs text-gray-400 dark:text-gray-500 mb-2">${escHtml(official)}</p>`
            : '<div class="mb-2"></div>'}
          <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
            ${row('Capital',     capital)}
            ${row('Population',  pop)}
            ${row('Region',      region)}
            ${row('Languages',   langs)}
            ${row('Currencies',  currencies)}
          </dl>
        </div>
      </div>
    </div>
  `;

  // Broadcast the country data for other source modules to consume
  document.dispatchEvent(new CustomEvent('wanderbrief:country', { detail: country }));
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function row(label, value) {
  return `
    <dt class="text-gray-500 dark:text-gray-400 font-medium whitespace-nowrap">${escHtml(label)}</dt>
    <dd class="text-gray-800 dark:text-gray-200 truncate">${escHtml(String(value))}</dd>
  `;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
