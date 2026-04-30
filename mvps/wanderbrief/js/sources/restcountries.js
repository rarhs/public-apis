const API_BASE = 'https://restcountries.com/v3.1';

function formatPopulation(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(0) + 'K';
  return n.toString();
}

function buildCard(country) {
  const name = country.name?.common ?? 'Unknown';
  const officialName = country.name?.official ?? name;
  const flagUrl = country.flags?.svg ?? country.flags?.png ?? '';
  const flagAlt = country.flags?.alt ?? `Flag of ${name}`;
  const capital = country.capital?.[0] ?? 'N/A';
  const population = country.population != null ? formatPopulation(country.population) : 'N/A';
  const region = country.region ?? 'N/A';
  const subregion = country.subregion ? ` — ${country.subregion}` : '';
  const languages = country.languages ? Object.values(country.languages).join(', ') : 'N/A';

  const currencies = country.currencies
    ? Object.entries(country.currencies)
        .map(([code, info]) => `${info.name} (${info.symbol ?? ''} ${code})`.trim())
        .join(', ')
    : 'N/A';

  const callingCode = country.idd?.root
    ? country.idd.root + (country.idd.suffixes?.[0] ?? '')
    : 'N/A';

  const tld = country.tld?.join(', ') ?? 'N/A';

  const card = document.createElement('article');
  card.className = 'bg-white dark:bg-gray-800 rounded-2xl shadow-md overflow-hidden';
  card.setAttribute('aria-label', `Country card for ${name}`);

  card.innerHTML = `
    <div class="flex items-start gap-5 p-5">
      <div class="flex-shrink-0">
        ${flagUrl
          ? `<img src="${flagUrl}" alt="${flagAlt}" class="w-24 h-16 object-cover rounded-lg shadow border border-gray-200 dark:border-gray-700" loading="lazy" />`
          : `<div class="w-24 h-16 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center text-3xl" aria-hidden="true">🏳</div>`
        }
      </div>
      <div class="flex-1 min-w-0">
        <h2 class="text-xl font-bold truncate">${name}</h2>
        <p class="text-sm text-gray-500 dark:text-gray-400 truncate" title="${officialName}">${officialName}</p>
      </div>
    </div>
    <dl class="grid grid-cols-2 gap-x-5 gap-y-3 px-5 pb-5 text-sm">
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400 dark:text-gray-500 font-semibold">Capital</dt>
        <dd class="font-medium mt-0.5">${capital}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400 dark:text-gray-500 font-semibold">Population</dt>
        <dd class="font-medium mt-0.5">${population}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400 dark:text-gray-500 font-semibold">Region</dt>
        <dd class="font-medium mt-0.5">${region}${subregion}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400 dark:text-gray-500 font-semibold">Calling Code</dt>
        <dd class="font-medium mt-0.5">${callingCode}</dd>
      </div>
      <div class="col-span-2">
        <dt class="text-xs uppercase tracking-wide text-gray-400 dark:text-gray-500 font-semibold">Languages</dt>
        <dd class="font-medium mt-0.5">${languages}</dd>
      </div>
      <div class="col-span-2">
        <dt class="text-xs uppercase tracking-wide text-gray-400 dark:text-gray-500 font-semibold">Currencies</dt>
        <dd class="font-medium mt-0.5">${currencies}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400 dark:text-gray-500 font-semibold">TLD</dt>
        <dd class="font-medium mt-0.5">${tld}</dd>
      </div>
    </dl>
  `;

  return { card, country };
}

export async function fetchCountry(query) {
  const url = `${API_BASE}/name/${encodeURIComponent(query)}`;
  const res = await fetch(url);

  if (res.status === 404) {
    throw new Error(`No country or territory found for "${query}". Try a different spelling.`);
  }
  if (!res.ok) {
    throw new Error(`REST Countries returned HTTP ${res.status}. Please try again later.`);
  }

  const data = await res.json();
  // Sort: exact matches first
  data.sort((a, b) => {
    const aExact = a.name.common.toLowerCase() === query.toLowerCase() ? 0 : 1;
    const bExact = b.name.common.toLowerCase() === query.toLowerCase() ? 0 : 1;
    return aExact - bExact;
  });

  // Take the best match (first result)
  const primary = data[0];
  return { card: buildCard(primary).card, countryData: primary };
}
