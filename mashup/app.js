(() => {
  let allApis = [];
  let categories = [];

  const display = document.getElementById('mashup-display');
  const shuffleBtn = document.getElementById('shuffle-btn');
  const statsEl = document.getElementById('stats');
  const filterCategory = document.getElementById('filter-category');
  const filterAuth = document.getElementById('filter-auth');
  const filterCors = document.getElementById('filter-cors');

  // Load data
  fetch('apis.json')
    .then(r => r.json())
    .then(data => {
      allApis = data.apis;
      categories = data.categories;
      populateCategories();
      statsEl.textContent = `${allApis.length} APIs across ${categories.length} categories`;
      generateMashup();
    })
    .catch(() => {
      display.innerHTML = '<div class="message">Failed to load apis.json. Run: python3 build.py</div>';
    });

  function populateCategories() {
    categories.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      filterCategory.appendChild(opt);
    });
  }

  function getFilteredApis() {
    let filtered = allApis;
    const cat = filterCategory.value;
    const auth = filterAuth.value;
    const cors = filterCors.value;

    if (cat) filtered = filtered.filter(a => a.category === cat);
    if (auth) filtered = filtered.filter(a => a.auth === auth);
    if (cors) filtered = filtered.filter(a => a.cors === cors);

    return filtered;
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function generateMashup() {
    const filtered = getFilteredApis();

    // Need at least 2 APIs from different categories
    const categorySet = new Set(filtered.map(a => a.category));
    if (filtered.length < 2 || categorySet.size < 2) {
      display.innerHTML = '<div class="message">Not enough APIs from different categories. Try relaxing your filters.</div>';
      return;
    }

    const apiA = pickRandom(filtered);
    const remaining = filtered.filter(a => a.category !== apiA.category);
    const apiB = pickRandom(remaining);

    const idea = getMashupIdea(apiA.category, apiB.category);

    // Fade transition
    display.classList.add('fading');
    setTimeout(() => {
      render(apiA, apiB, idea);
      display.classList.remove('fading');
    }, 300);
  }

  function render(apiA, apiB, idea) {
    display.innerHTML = `
      <div class="cards">
        ${apiCard(apiA)}
        <div class="connector">+</div>
        ${apiCard(apiB)}
      </div>
      <div class="idea-card">
        <div class="idea-label">Mashup Idea</div>
        <div class="idea-text">${escapeHtml(idea)}</div>
      </div>
    `;
  }

  function apiCard(api) {
    return `
      <div class="api-card">
        <span class="category-badge">${escapeHtml(api.category)}</span>
        <h3><a href="${escapeHtml(api.url)}" target="_blank" rel="noopener">${escapeHtml(api.name)}</a></h3>
        <div class="description">${escapeHtml(api.description)}</div>
        <div class="meta">
          <span><strong>Auth:</strong> ${escapeHtml(api.auth)}</span>
          <span><strong>HTTPS:</strong> ${api.https ? 'Yes' : 'No'}</span>
          <span><strong>CORS:</strong> ${escapeHtml(api.cors)}</span>
        </div>
      </div>
    `;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Event listeners
  shuffleBtn.addEventListener('click', generateMashup);
  filterCategory.addEventListener('change', generateMashup);
  filterAuth.addEventListener('change', generateMashup);
  filterCors.addEventListener('change', generateMashup);

  // Keyboard shortcut: Space to shuffle
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && e.target === document.body) {
      e.preventDefault();
      generateMashup();
    }
  });
})();
