// Mashup idea generation: specific pair templates + category actions + generic sentences

const PAIR_TEMPLATES = {
  "Animals|Weather": [
    "Show which animals are most active based on current weather conditions",
    "A pet care app that suggests outdoor activities with your pet based on the forecast"
  ],
  "Animals|Music": [
    "Generate animal-themed playlists — heavy metal for sharks, jazz for cats",
    "An app that plays calming music matched to your pet's species and mood"
  ],
  "Animals|Games & Comics": [
    "A Pokemon-like game that uses real animal species as characters",
    "A comic strip generator starring real animals with fun facts"
  ],
  "Anime|Music": [
    "Discover anime soundtracks and match them to your music taste",
    "A quiz that guesses your favorite anime based on your listening habits"
  ],
  "Anime|Games & Comics": [
    "A recommendation engine: find games based on your favorite anime genres",
    "Build a character battle simulator using anime and comic book stats"
  ],
  "Books|Music": [
    "Generate a reading playlist — ambient music matched to your book's genre",
    "Find songs that reference the book you're currently reading"
  ],
  "Books|Entertainment": [
    "A 'what to do next' engine: finished a book? Get a movie, show, or podcast recommendation",
    "Match books to entertainment media that share the same themes"
  ],
  "Cryptocurrency|Sports & Fitness": [
    "Fantasy sports league where player values are modeled like crypto tokens",
    "Track your fitness goals with crypto-style charts and volatility metrics"
  ],
  "Cryptocurrency|Weather": [
    "Visualize crypto market volatility alongside weather patterns for fun correlations",
    "A novelty predictor: does Bitcoin go up when it's sunny?"
  ],
  "Currency Exchange|Shopping": [
    "A global price comparison tool showing product costs in any currency",
    "Alert me when exchange rates make my favorite international products cheaper"
  ],
  "Currency Exchange|Transportation": [
    "A travel budget calculator that estimates transport costs in local currency",
    "Real-time fare converter for international ride-sharing and transit"
  ],
  "Finance|News": [
    "A dashboard that correlates stock movements with breaking news stories",
    "Get personalized financial news based on your investment portfolio"
  ],
  "Finance|Sports & Fitness": [
    "Fantasy stock trading league with sports-style seasons and leaderboards",
    "Visualize your portfolio performance like a sports team's season stats"
  ],
  "Food & Drink|Geocoding": [
    "Find recipes using ingredients popular in your current geographic region",
    "A food tour planner that maps the best local dishes along your route"
  ],
  "Food & Drink|Health": [
    "A meal planner that adapts recipes to your dietary health requirements",
    "Track nutrition from your favorite recipes and get health insights"
  ],
  "Food & Drink|Weather": [
    "Suggest recipes based on today's weather — soup for cold days, salads for hot ones",
    "A seasonal cooking guide that uses weather and local produce data"
  ],
  "Games & Comics|Music": [
    "A game soundtrack discovery tool — find music that matches your favorite game's vibe",
    "Generate a boss battle playlist based on your music library"
  ],
  "Geocoding|Photography": [
    "A photo map that plots your images on a world map by location",
    "Discover the most photographed spots near any coordinates"
  ],
  "Geocoding|Weather": [
    "A travel weather dashboard — see forecasts for every stop on your trip",
    "Visualize global weather patterns on an interactive map"
  ],
  "Government|Open Data": [
    "A civic transparency dashboard combining government and open data sources",
    "Compare public services across cities using government and open datasets"
  ],
  "Health|Sports & Fitness": [
    "A holistic fitness tracker that combines workout data with health metrics",
    "Injury prevention app that suggests exercises based on health conditions"
  ],
  "Jobs|Machine Learning": [
    "A smart resume analyzer that predicts job match likelihood",
    "Discover trending skills in your field using ML on job listing data"
  ],
  "Machine Learning|Photography": [
    "Auto-tag and organize your photo library using image recognition",
    "A style transfer app that turns photos into paintings using ML"
  ],
  "Music|Weather": [
    "Generate a playlist that matches today's weather mood — upbeat for sunshine, mellow for rain",
    "A weather radio that plays ambient sounds mixed with music based on conditions"
  ],
  "Music|Sports & Fitness": [
    "Auto-generate workout playlists that match your exercise intensity",
    "A running app that syncs your pace with song BPM"
  ],
  "News|Social": [
    "A social media sentiment tracker for trending news topics",
    "See how news stories spread and evolve across social platforms"
  ],
  "Science & Math|Space": [
    "A space math visualizer — see planetary distances and orbital mechanics in real time",
    "Calculate how much you'd weigh on other planets with live space data"
  ],
  "Sports & Fitness|Weather": [
    "A sports scheduler that recommends outdoor activities based on weather",
    "Track how weather conditions affect athletic performance stats"
  ],
  "Transportation|Weather": [
    "A commute planner that factors in weather delays and disruptions",
    "Visualize how weather impacts public transit reliability in your city"
  ],
  "Video|Music": [
    "Find music videos that match your current playlist vibe",
    "A karaoke app that pulls lyrics, music, and video together"
  ]
};

const CATEGORY_ACTIONS = {
  "Animals": ["browse animal photos and facts", "discover animal species", "find pet information"],
  "Anime": ["explore anime titles and characters", "discover anime recommendations", "look up anime details"],
  "Anti-Malware": ["scan for security threats", "check URL safety", "detect malware"],
  "Art & Design": ["generate art and design assets", "discover artworks", "find color palettes"],
  "Authentication & Authorization": ["manage user authentication", "handle identity verification", "secure user access"],
  "Blockchain": ["query blockchain data", "verify transactions", "explore on-chain activity"],
  "Books": ["search for books and authors", "get reading recommendations", "access literary data"],
  "Business": ["access business data and filings", "look up company information", "find business insights"],
  "Calendar": ["manage dates and holidays", "check calendar events", "find holiday schedules"],
  "Cloud Storage & File Sharing": ["store and share files", "manage cloud documents", "sync file storage"],
  "Continuous Integration": ["monitor build status", "track CI/CD pipelines", "automate deployments"],
  "Cryptocurrency": ["track crypto prices in real time", "monitor token performance", "analyze crypto markets"],
  "Currency Exchange": ["convert currencies live", "track exchange rates", "compare currency values"],
  "Data Validation": ["validate data formats", "verify user input", "check data integrity"],
  "Development": ["access developer tools and utilities", "generate code snippets", "query dev resources"],
  "Dictionaries": ["look up word definitions", "find synonyms and translations", "explore language data"],
  "Documents & Productivity": ["manage documents and tasks", "automate workflows", "boost productivity"],
  "Email": ["send and manage emails", "verify email addresses", "handle email workflows"],
  "Entertainment": ["discover movies, shows, and media", "find entertainment recommendations", "access pop culture data"],
  "Environment": ["monitor environmental data", "track pollution and air quality", "access climate metrics"],
  "Events": ["discover local and global events", "search for meetups and concerts", "track event schedules"],
  "Finance": ["track stocks and financial data", "analyze market trends", "access banking information"],
  "Food & Drink": ["find recipes and restaurants", "explore cuisines and ingredients", "discover cocktails and meals"],
  "Games & Comics": ["explore game data and comics", "find game stats and reviews", "discover comic book characters"],
  "Geocoding": ["convert addresses to coordinates", "look up locations on a map", "find places nearby"],
  "Government": ["access government records and data", "find civic information", "explore public datasets"],
  "Health": ["access health and medical data", "track wellness metrics", "find health information"],
  "Jobs": ["search for job listings", "explore career data", "find salary information"],
  "Machine Learning": ["run ML predictions and models", "classify and analyze data", "generate AI-powered insights"],
  "Music": ["discover songs and artists", "generate playlists", "access music metadata"],
  "News": ["fetch breaking news stories", "search news archives", "track trending topics"],
  "Open Data": ["explore public datasets", "access open government data", "query community data"],
  "Open Source Projects": ["discover open source repos", "track project activity", "find OSS contributions"],
  "Patent": ["search patent databases", "explore inventions", "find intellectual property data"],
  "Personality": ["take personality quizzes", "generate fun profiles", "access personality insights"],
  "Phone": ["validate phone numbers", "look up caller info", "send SMS messages"],
  "Photography": ["search and discover photos", "access image libraries", "find visual content"],
  "Programming": ["access programming references", "find code examples", "explore developer humor"],
  "Science & Math": ["explore scientific data and formulas", "calculate math problems", "access research data"],
  "Security": ["check security vulnerabilities", "scan for threats", "verify digital safety"],
  "Shopping": ["search products and prices", "compare shopping deals", "find product reviews"],
  "Social": ["access social media data", "track social trends", "connect with social platforms"],
  "Sports & Fitness": ["track sports scores and stats", "find workout routines", "access athlete data"],
  "Test Data": ["generate fake data for testing", "create mock datasets", "produce sample records"],
  "Text Analysis": ["analyze text sentiment and meaning", "extract keywords from text", "process natural language"],
  "Tracking": ["track packages and shipments", "monitor delivery status", "follow logistics data"],
  "Transportation": ["find routes and transit info", "access flight and train data", "plan commutes"],
  "URL Shorteners": ["shorten and manage URLs", "create trackable links", "manage link redirects"],
  "Vehicle": ["look up vehicle data and specs", "check car information", "explore automotive data"],
  "Video": ["search and stream videos", "access video metadata", "discover video content"],
  "Weather": ["check weather forecasts", "monitor real-time conditions", "track severe weather alerts"]
};

const SENTENCE_TEMPLATES = [
  "An app that lets you {actionA} and automatically {actionB} based on the results",
  "A dashboard that combines {categoryA} insights with {categoryB} data for a unique perspective",
  "What if every time you {actionA}, it would also {actionB}?",
  "A service that uses {categoryA} data to intelligently {actionB}",
  "Build a tool that mashes up {categoryA} and {categoryB}: {actionA} while you {actionB}",
  "A smart notification system: {actionA} and get alerts that {actionB}",
  "A daily digest that helps you {actionA} and {actionB} in one place",
  "A visualization tool that maps {categoryA} trends against {categoryB} patterns",
  "An interactive explorer where you {actionA} and discover how it relates to {categoryB}",
  "A comparison engine: {actionA} side by side with data that lets you {actionB}"
];

function getMashupIdea(categoryA, categoryB) {
  // Sort categories for consistent lookup
  const sorted = [categoryA, categoryB].sort();
  const key = sorted.join('|');

  // Tier 1: specific pair template
  if (PAIR_TEMPLATES[key]) {
    const templates = PAIR_TEMPLATES[key];
    return templates[Math.floor(Math.random() * templates.length)];
  }

  // Tier 2: category actions + generic sentence
  const actionsA = CATEGORY_ACTIONS[sorted[0]] || ["use " + sorted[0] + " data"];
  const actionsB = CATEGORY_ACTIONS[sorted[1]] || ["use " + sorted[1] + " data"];

  const actionA = actionsA[Math.floor(Math.random() * actionsA.length)];
  const actionB = actionsB[Math.floor(Math.random() * actionsB.length)];

  const template = SENTENCE_TEMPLATES[Math.floor(Math.random() * SENTENCE_TEMPLATES.length)];

  return template
    .replace('{actionA}', actionA)
    .replace('{actionB}', actionB)
    .replace('{categoryA}', sorted[0])
    .replace('{categoryB}', sorted[1]);
}
