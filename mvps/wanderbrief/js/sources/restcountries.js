const BASE_URL = 'https://restcountries.com/v3.1';

export async function fetchCountry(query) {
  const res = await fetch(`${BASE_URL}/name/${encodeURIComponent(query)}?fullText=false`);
  if (res.status === 404) throw new Error('No country found matching that search.');
  if (!res.ok) throw new Error(`REST Countries error: ${res.status}`);
  const data = await res.json();
  return data[0];
}

export function renderCountryCard(country) {
  const name = country.name?.common ?? 'Unknown';
  const official = country.name?.official ?? '';
  const flag = country.flags?.svg ?? country.flags?.png ?? '';
  const flagAlt = country.flags?.alt ?? `Flag of ${name}`;
  const capital = (country.capital ?? []).join(', ') || 'N/A';
  const population = (country.population ?? 0).toLocaleString();
  const region = country.region ?? 'N/A';
  const subregion = country.subregion ? ` — ${country.subregion}` : '';

  const languages = Object.values(country.languages ?? {}).join(', ') || 'N/A';

  const currencyEntries = Object.entries(country.currencies ?? {});
  const currencies = currencyEntries.length
    ? currencyEntries.map(([code, c]) => `${c.name} (${code}${c.symbol ? ' ' + c.symbol : ''})`).join(', ')
    : 'N/A';

  const card = document.createElement('div');
  card.className = 'card fade-in';
  card.setAttribute('data-country-code', country.cca2 ?? '');
  card.setAttribute('data-currency-codes', currencyEntries.map(([k]) => k).join(','));
  card.setAttribute('data-capital', capital);
  card.setAttribute('data-timezone', (country.timezones ?? [])[0] ?? '');

  card.innerHTML = `
    <div class="flex items-start gap-4">
      ${flag ? `<img src="${flag}" alt="${flagAlt}" class="w-20 h-14 object-cover rounded shadow-sm flex-shrink-0" loading="lazy">` : ''}
      <div class="flex-1 min-w-0">
        <h2 class="text-xl font-bold text-gray-900 dark:text-white truncate">${name}</h2>
        ${official && official !== name ? `<p class="text-xs text-gray-500 dark:text-gray-400 truncate">${official}</p>` : ''}
        <div class="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
          <span class="text-gray-500 dark:text-gray-400">Capital</span>
          <span class="font-medium text-gray-800 dark:text-gray-200">${capital}</span>
          <span class="text-gray-500 dark:text-gray-400">Population</span>
          <span class="font-medium text-gray-800 dark:text-gray-200">${population}</span>
          <span class="text-gray-500 dark:text-gray-400">Region</span>
          <span class="font-medium text-gray-800 dark:text-gray-200">${region}${subregion}</span>
          <span class="text-gray-500 dark:text-gray-400">Languages</span>
          <span class="font-medium text-gray-800 dark:text-gray-200">${languages}</span>
          <span class="text-gray-500 dark:text-gray-400">Currency</span>
          <span class="font-medium text-gray-800 dark:text-gray-200">${currencies}</span>
        </div>
      </div>
    </div>
  `;

  return card;
}
