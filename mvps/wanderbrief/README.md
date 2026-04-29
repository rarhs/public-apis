# WanderBrief

A travel-planning dashboard built incrementally by a Claude Code scheduled agent. Type a country, get a one-page brief: country facts, exchange rates, weather, holidays, local time, headlines, and a hero image — all from free APIs in this repo's `README.md`.

## How to run

No build step. Just open the file:

```
# from the repo root
start mvps/wanderbrief/index.html      # Windows
open  mvps/wanderbrief/index.html      # macOS
xdg-open mvps/wanderbrief/index.html   # Linux
```

If your browser blocks local `fetch()` calls due to CORS, serve over HTTP:

```
npx serve mvps/wanderbrief
```

## How it gets built

The agent works through `PLAN.md` one task per scheduled run, committing per task. Each run is independent — state lives in git, plus `PROGRESS.md` for a human-readable activity log.

To kick off the build, see `SCHEDULE_PROMPT.md` — that's the prompt to feed to `/schedule` on claude.ai/code.

## Files

| File | Purpose |
|---|---|
| `PLAN.md` | The 8-task roadmap. The agent's "memory" between runs. |
| `PROGRESS.md` | Per-run activity log. The agent appends; humans read. |
| `SCHEDULE_PROMPT.md` | The prompt to paste into `/schedule create`. |
| `index.html` | Entry point (created in Run 1). |
| `js/app.js` | Dispatcher (created in Run 1). |
| `js/sources/*.js` | One module per data source, added one per run. |

## APIs used

To be filled in by Run 8. All sourced from the parent `public-apis` `README.md` and chosen for `Auth: No` to keep the scheduled agent unblocked by missing keys.

## License

MIT — same as the parent repo.
