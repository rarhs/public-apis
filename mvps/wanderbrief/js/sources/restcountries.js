const API_BASE = 'https://restcountries.com/v3.1/name';

function formatNumber(n) {
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + 'B';
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(0) + 'K';
  return String(n);
}

function getLanguages(country) {
  const langs = country.languages;
  if (!langs) return '—';
  return Object.values(langs).join(', ');
}

function getCurrencies(country) {
  const cur = country.currencies;
  if (!cur) return { display: '—', codes: [] };
  const codes = Object.keys(cur);
  const display = codes.map(code => {
    const c = cur[code];
    return `${c.name} (${c.symbol ?? code})`;
  }).join(', ');
  return { display, codes };
}

function buildCard(country) {
  const flagUrl = country.flags?.svg ?? country.flags?.png ?? '';
  const flagAlt = country.flags?.alt ?? `Flag of ${country.name.common}`;
  const capital = country.capital?.[0] ?? '—';
  const population = country.population != null ? formatNumber(country.population) : '—';
  const region = [country.region, country.subregion].filter(Boolean).join(' / ');
  const languages = getLanguages(country);
  const { display: currencyDisplay } = getCurrencies(country);
  const cca2 = country.cca2 ?? '';
  const timezone = country.timezones?.[0] ?? null;

  const card = document.createElement('article');
  card.className = 'card col-span-full flex flex-col sm:flex-row gap-5 items-start';
  card.dataset.cca2 = cca2;
  card.dataset.capital = capital;
  card.dataset.timezone = timezone ?? '';
  card.dataset.currencies = JSON.stringify(country.currencies ?? {});
  card.setAttribute('aria-label', `Country information for ${country.name.common}`);

  card.innerHTML = `
    <div class="flex-shrink-0">
      ${flagUrl
        ? `<img src="${flagUrl}" alt="${flagAlt}" class="w-28 h-20 object-cover rounded-lg shadow border border-gray-200 dark:border-gray-700" />`
        : `<div class="w-28 h-20 rounded-lg bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-3xl" aria-hidden="true">🌍</div>`
      }
    </div>
    <div class="flex-1 min-w-0">
      <p class="card-title">Country</p>
      <h2 class="text-2xl font-bold leading-tight">${country.name.common}</h2>
      ${country.name.official !== country.name.common
        ? `<p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">${country.name.official}</p>`
        : ''}
      <dl class="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2 text-sm">
        <div>
          <dt class="font-medium text-gray-500 dark:text-gray-400">Capital</dt>
          <dd>${capital}</dd>
        </div>
        <div>
          <dt class="font-medium text-gray-500 dark:text-gray-400">Region</dt>
          <dd>${region || '—'}</dd>
        </div>
        <div>
          <dt class="font-medium text-gray-500 dark:text-gray-400">Population</dt>
          <dd>${population}</dd>
        </div>
        <div>
          <dt class="font-medium text-gray-500 dark:text-gray-400">Languages</dt>
          <dd>${languages}</dd>
        </div>
        <div class="col-span-2">
          <dt class="font-medium text-gray-500 dark:text-gray-400">Currency</dt>
          <dd>${currencyDisplay}</dd>
        </div>
      </dl>
    </div>
  `;
  return card;
}

export async function fetchCountry(query) {
  const url = `${API_BASE}/${encodeURIComponent(query)}?fullText=false`;
  const res = await fetch(url);
  if (res.status === 404) {
    throw new Error('No country found matching "' + query + '". Try a different spelling.');
  }
  if (!res.ok) {
    throw new Error(`REST Countries API error (HTTP ${res.status}). Please try again later.`);
  }
  const data = await res.json();
  // Prefer exact or well-known match — pick first result
  return data[0];
}

export function renderCountry(country, container) {
  const card = buildCard(country);
  container.appendChild(card);
  return card;
}
