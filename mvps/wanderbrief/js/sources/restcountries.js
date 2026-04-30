const BASE = 'https://restcountries.com/v3.1';

export async function fetchCountry(query) {
  const res = await fetch(`${BASE}/name/${encodeURIComponent(query)}?fullText=false`);
  if (res.status === 404) throw new Error(`No country found for "${query}".`);
  if (!res.ok) throw new Error(`REST Countries error ${res.status}.`);
  const data = await res.json();
  // Prefer the best match: exact common name first, otherwise first result
  const country =
    data.find(c => c.name.common.toLowerCase() === query.toLowerCase()) ?? data[0];
  return country;
}

export function renderCountryCard(country) {
  const name = country.name.common;
  const official = country.name.official;
  const flagUrl = country.flags?.svg ?? country.flags?.png ?? '';
  const flagAlt = country.flags?.alt ?? `Flag of ${name}`;
  const capital = country.capital?.[0] ?? 'N/A';
  const region = country.region ?? '';
  const subregion = country.subregion ? ` · ${country.subregion}` : '';
  const population = country.population?.toLocaleString() ?? 'N/A';
  const langs = country.languages
    ? Object.values(country.languages).join(', ')
    : 'N/A';
  const currencies = country.currencies
    ? Object.entries(country.currencies)
        .map(([code, info]) => `${info.name} (${code}${info.symbol ? ' ' + info.symbol : ''})`)
        .join(', ')
    : 'N/A';
  const tlds = country.tld ? country.tld.join(', ') : 'N/A';
  const area = country.area ? country.area.toLocaleString() + ' km²' : 'N/A';
  const timezones = country.timezones ? country.timezones.join(', ') : 'N/A';

  const card = document.createElement('article');
  card.className = 'card-enter col-span-full bg-white dark:bg-gray-900 rounded-2xl shadow-md overflow-hidden';
  card.setAttribute('aria-label', `Country information for ${name}`);

  card.innerHTML = `
    <div class="flex flex-col sm:flex-row gap-6 p-6">
      ${flagUrl
        ? `<img src="${flagUrl}" alt="${flagAlt}" class="w-full sm:w-36 h-24 sm:h-auto object-cover rounded-lg shadow flex-shrink-0" loading="lazy" />`
        : `<div class="w-full sm:w-36 h-24 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center text-gray-400" aria-hidden="true">No flag</div>`
      }
      <div class="flex-1 min-w-0">
        <h2 class="text-2xl font-bold mb-0.5">${name}</h2>
        <p class="text-sm text-gray-500 dark:text-gray-400 mb-4 italic">${official}</p>
        <dl class="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
          ${row('🏙️ Capital', capital)}
          ${row('🌐 Region', region + subregion)}
          ${row('👥 Population', population)}
          ${row('📐 Area', area)}
          ${row('🗣️ Languages', langs)}
          ${row('💱 Currency', currencies)}
          ${row('🌐 TLD', tlds)}
          ${row('🕐 Timezones', timezones)}
        </dl>
      </div>
    </div>
  `;
  return card;
}

function row(label, value) {
  return `
    <div>
      <dt class="text-gray-500 dark:text-gray-400">${label}</dt>
      <dd class="font-medium truncate" title="${value}">${value}</dd>
    </div>
  `;
}
