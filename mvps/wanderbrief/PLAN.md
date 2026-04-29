# WanderBrief — Build Plan

A travel-planning dashboard. User types a country or city, app shows weather, currency, holidays, headlines, and more — all powered by free APIs from the parent `public-apis` repo.

## How a scheduled run works

You are the scheduled agent. Each run:

1. Read this file. Find the **next unchecked task** in "Tasks" below — go in order.
2. Read `PROGRESS.md` to see what previous runs did.
3. Implement that one task. Commit per task.
4. Append one line to `PROGRESS.md`: `<UTC timestamp> — Run N: <what you did + outcome>`.
5. Tick the task here if fully complete; otherwise leave unchecked and note the partial state in `PROGRESS.md`.
6. Push to `master` (this fork's default branch).
7. Exit.

## Hard rules

- **One task per run.** Don't start a second task even if the first finishes early.
- **No build step.** Plain HTML/CSS/JS + Tailwind CDN. No `npm install`, no bundler, no transpiler. The app must run by opening `mvps/wanderbrief/index.html` directly in a browser.
- **No-auth APIs only.** Every API picked must be marked `Auth: No` in the parent repo's `README.md`. If the only viable API for a task requires a key, document this in `PROGRESS.md`, fall back to a sensible mock with a `// TODO: requires key` comment, and move on.
- **Accessibility:** semantic HTML, alt text on images, sufficient color contrast.
- **Cache responses** to `.cache/<source>.json` while developing so re-runs don't burn rate limits.
- **Never modify the parent repo's `README.md`** — that's the curated public-apis directory and has its own validators.
- **Never force-push, never rewrite history, never touch other branches.**
- **If blocked** (broken endpoint, ambiguous spec, anything else), commit your investigation notes to `PROGRESS.md` and exit cleanly. Do not fake completion.

## Tasks

### Run 1 — Project scaffold + Country lookup
- [x] Create `index.html` with: search input ("type a country or city"), results panel, basic Tailwind layout, dark/light auto.
- [x] Create `js/app.js` (entry point, dispatches to source modules).
- [x] Create `js/sources/restcountries.js`: fetch from `https://restcountries.com/v3.1/name/{query}` and render a "Country Card": flag, capital, population, region, languages, currencies.
- [x] Handle errors (no match, network failure) gracefully with a friendly message.
- [x] Commit: `feat: scaffold app with REST Countries lookup`.

### Run 2 — Currency exchange rates
- [ ] Create `js/sources/frankfurter.js`: fetch from `https://api.frankfurter.app/latest?from=USD&to={LOCAL}` for the country's currency.
- [ ] Render a "Currency Card" with rates from USD, EUR, GBP, JPY → local currency.
- [ ] Handle countries with multiple/no currencies (e.g., Eurozone — show EUR; uncovered → graceful fallback).
- [ ] Commit: `feat: add Frankfurter live exchange rates`.

### Run 3 — Weather + 3-day forecast
- [ ] Create `js/sources/openmeteo.js`: use `https://geocoding-api.open-meteo.com/v1/search?name={capital}` to get coords, then `https://api.open-meteo.com/v1/forecast?latitude=…&longitude=…&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto` for forecast.
- [ ] Render a "Weather Card": current temp + condition icon, then 3-day mini-forecast.
- [ ] Map `weathercode` → emoji/condition string (use Open-Meteo's WMO code table).
- [ ] Commit: `feat: add Open-Meteo current weather and forecast`.

### Run 4 — Public holidays
- [ ] Create `js/sources/nager.js`: fetch `https://date.nager.at/api/v3/NextPublicHolidays/{countryCode}` (use ISO 3166-1 alpha-2 code from Run 1).
- [ ] Render an "Upcoming Holidays" card with the next 3 holidays (date + name + local name if different).
- [ ] Handle countries Nager doesn't support — show "No holiday data available" rather than failing.
- [ ] Commit: `feat: add Nager.Date public holidays`.

### Run 5 — Local time + timezone
- [ ] Create `js/sources/worldtime.js`: fetch `https://worldtimeapi.org/api/timezone/{Area}/{Location}` (use country capital's timezone, lookup via Country API or WorldTimeAPI's region endpoint).
- [ ] Render a "Local Time" card with current time, timezone abbreviation, UTC offset.
- [ ] Update every minute via `setInterval` (clear interval on new search).
- [ ] Commit: `feat: add WorldTimeAPI local time card`.

### Run 6 — Headlines
- [ ] Search the parent `README.md` "News" category for a no-auth news API. Candidates to try in order: Spaceflight News API, Hacker News (filtered), or a Wikipedia "current events" feed via the Wikipedia REST API.
- [ ] Create `js/sources/news.js`: fetch top 3-5 headlines, ideally country-relevant.
- [ ] Render a "Headlines" card with title + source + link.
- [ ] If no country-specific filter is available, show "global" headlines and label the card accordingly.
- [ ] Commit: `feat: add headlines feed`.

### Run 7 — Hero image
- [ ] Use `https://source.unsplash.com/featured/?{country}` (no-auth, returns redirected image URL) — or fall back to Wikipedia's REST API summary image.
- [ ] Render a hero banner at the top of the results panel with the country name overlay.
- [ ] Lazy-load with a placeholder; handle failure (broken redirect, etc.) gracefully.
- [ ] Commit: `feat: add hero image banner`.

### Run 8 — Polish, gallery index, deploy
- [ ] Add a quote of the day from `https://api.quotable.io/random` ("travel" tag if available).
- [ ] Add a "Copy share link" button that builds `?q={country}` and shows a toast.
- [ ] On page load, if `?q=` is present, auto-search.
- [ ] Update `mvps/wanderbrief/README.md` with screenshot, feature list, "how to run", and a credits section listing every API used.
- [ ] Add a basic GitHub Pages workflow (`.github/workflows/pages.yml`) — only if the parent repo doesn't already have a Pages config that would conflict (check first).
- [ ] Commit: `chore: polish, share links, README, deploy config`.
- [ ] Append `DONE` to `PROGRESS.md` so future runs (if any are still scheduled) know to no-op.

## Stop condition

If the last line of `PROGRESS.md` is `DONE`, exit immediately without doing anything. Do not pick up "extra" work — the goal is met.
