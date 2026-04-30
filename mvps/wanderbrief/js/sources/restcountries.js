const API = 'https://restcountries.com/v3.1/name';

function formatNumber(n) {
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + 'B';
  if (n >= 1_000_000)     return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000)         return (n / 1_000).toFixed(1) + 'K';
  return String(n);
}

function extractLanguages(langs) {
  if (!langs) return 'Unknown';
  return Object.values(langs).slice(0, 4).join(', ');
}

function extractCurrencies(curs) {
  if (!curs) return { display: 'Unknown', codes: [] };
  const entries = Object.entries(curs);
  const codes = entries.map(([code]) => code);
  const display = entries
    .map(([code, c]) => `${c.name} (${code}${c.symbol ? ' ' + c.symbol : ''})`)
    .slice(0, 3)
    .join(', ');
  return { display, codes };
}

function buildCard(country) {
  const name     = country.name?.common ?? 'Unknown';
  const official = country.name?.official ?? name;
  const flag     = country.flags?.svg ?? country.flags?.png ?? '';
  const flagAlt  = country.flags?.alt ?? `Flag of ${name}`;
  const capital  = (country.capital ?? ['—'])[0];
  const pop      = formatNumber(country.population ?? 0);
  const region   = [country.region, country.subregion].filter(Boolean).join(' › ');
  const langs    = extractLanguages(country.languages);
  const { display: curDisplay } = extractCurrencies(country.currencies);
  const alpha2   = country.cca2 ?? '';
  const timezone = (country.timezones ?? [])[0] ?? '';

  const card = document.createElement('div');
  card.className = 'card-enter col-span-full bg-white dark:bg-gray-900 rounded-2xl shadow-md p-5 flex gap-5 items-start';
  card.dataset.alpha2   = alpha2;
  card.dataset.capital  = capital;
  card.dataset.timezone = timezone;
  card.dataset.currencies = JSON.stringify(Object.keys(country.currencies ?? {}));
  card.id = 'country-card';

  card.innerHTML = `
    <img src="${flag}" alt="${flagAlt}"
         class="w-28 h-auto rounded-lg shadow object-cover flex-shrink-0"
         loading="lazy" />
    <div class="flex-1 min-w-0">
      <h2 class="text-xl font-bold leading-tight">${name}</h2>
      <p class="text-sm text-gray-500 dark:text-gray-400 mb-3 italic truncate" title="${official}">${official}</p>
      <dl class="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
        <div><dt class="font-semibold text-gray-500 dark:text-gray-400">Capital</dt><dd>${capital}</dd></div>
        <div><dt class="font-semibold text-gray-500 dark:text-gray-400">Region</dt><dd>${region}</dd></div>
        <div><dt class="font-semibold text-gray-500 dark:text-gray-400">Population</dt><dd>${pop}</dd></div>
        <div><dt class="font-semibold text-gray-500 dark:text-gray-400">Timezone</dt><dd>${timezone}</dd></div>
        <div class="col-span-2"><dt class="font-semibold text-gray-500 dark:text-gray-400">Languages</dt><dd class="truncate">${langs}</dd></div>
        <div class="col-span-2"><dt class="font-semibold text-gray-500 dark:text-gray-400">Currency</dt><dd class="truncate">${curDisplay}</dd></div>
      </dl>
    </div>
  `;

  return card;
}

export async function fetchCountry(query) {
  const url = `${API}/${encodeURIComponent(query.trim())}?fields=name,flags,capital,population,region,subregion,languages,currencies,cca2,timezones`;
  const res = await fetch(url);
  if (res.status === 404) throw new Error('No country found for that query.');
  if (!res.ok) throw new Error(`REST Countries API error: ${res.status}`);
  const data = await res.json();
  // Return the best match (first item)
  return { country: data[0], card: buildCard(data[0]) };
}
