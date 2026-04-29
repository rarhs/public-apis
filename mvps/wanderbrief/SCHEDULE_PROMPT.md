# /schedule prompt for WanderBrief

Paste this into `/schedule create` on claude.ai/code. Adjust the repo URL and cadence to your situation.

## Setup before scheduling

1. Push this `mvps/wanderbrief/` folder to your fork on GitHub.
2. On claude.ai/code, grant the GitHub integration write access to that fork (or create a fine-grained PAT scoped to *only* that repo and provide it to the integration). Without write access, every run will work and then evaporate.
3. Verify the agent can clone + push by doing a tiny manual test commit first if you can.
4. Schedule the agent — every 1 hour for 8 hours is the target cadence.

## The prompt

```
Repo: github.com/rarhs/public-apis
Working subdirectory: mvps/wanderbrief/

Procedure:
1. Clone (or pull) the fork. cd into mvps/wanderbrief/.
2. Read PLAN.md and PROGRESS.md. If the last line of PROGRESS.md is "DONE", exit immediately — the goal is already met.
3. Pick the FIRST unchecked task in PLAN.md "Tasks" — go in order, no skipping.
4. Implement that one task. Test by opening index.html in a browser if practical, or by reasoning carefully through the code paths.
5. Append a one-line entry to PROGRESS.md:
     <UTC ISO timestamp> — Run N: <what you did> — <outcome>
6. Tick the task in PLAN.md if fully complete. If you only made partial progress, leave it unchecked and explain in PROGRESS.md what's left.
7. Commit per task with conventional-commit message ("feat:", "fix:", "chore:", "docs:"). Push to master (this fork's default branch).
8. Exit cleanly.

Hard rules (also documented in PLAN.md):
- ONE task per run. Do not start a second task.
- No build step — pure HTML/CSS/JS + Tailwind CDN. The app must run by opening index.html directly.
- Only use APIs marked Auth: No in the parent repo's README.md.
- Never modify the parent repo's README.md (it has its own validators in scripts/validate/).
- Never force-push, never rewrite history, never touch other branches.
- If blocked (broken endpoint, ambiguous spec, anything else), commit your investigation notes to PROGRESS.md and exit. Do not fake completion.
```

## After it runs

- Open `mvps/wanderbrief/index.html` locally between runs to spot-check.
- Watch `PROGRESS.md` to see what each run did.
- If a run's commit looks wrong, revert it manually before the next run fires — the agent reads from latest `main`.
- Stop the schedule (`/schedule list`, then delete by id) once `PROGRESS.md` ends with `DONE`, or just let the remaining slots no-op via the stop condition.

## Calibration

- **Cadence:** 1 hour minimum on `/schedule`. Tighter cadence if you have access to local Desktop scheduled tasks (1 minute minimum).
- **Cost:** ~8 remote-agent invocations. Check your plan's billing page first.
- **Scope:** ~6-8 hours of work for ~8 small features. Don't expect a polished product — expect a working demo with rough edges, suitable for "look what an agent built overnight."
