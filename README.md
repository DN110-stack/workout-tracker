# Iron Log — Workout Tracker

A personal workout tracker: onboard with your training style, weekly frequency
goal, and available equipment, then log workouts and watch your progress —
streaks, weekly volume, and session history.

## Stack

- **Client:** React + TypeScript + Vite + Tailwind CSS v4 + Recharts
- **Server:** Node.js + Express + SQLite (`better-sqlite3`)
- Two packages (`client/`, `server/`) in one repo, same pattern as `finance-dashboard`.

## First-time setup

```bash
npm run install:all
```

This installs dependencies for both `client/` and `server/`.

## Running locally

```bash
npm run dev
```

This starts the API on `http://localhost:4000` and the frontend on
`http://localhost:5173` (Vite proxies `/api` requests to the server
automatically — no CORS config needed). Open `http://localhost:5173`.

To run them separately instead:

```bash
npm run dev --prefix server   # API on :4000
npm run dev --prefix client   # frontend on :5173
```

## Data

SQLite database lives at `server/data/workout.db` and is created
automatically on first run, seeded with a starter exercise library. It's
git-ignored — it's local data, not code.

## Project layout

```
workout-tracker/
├── client/           React + Vite frontend
│   └── src/
│       ├── components/   Onboarding, Dashboard, LogWorkout, History, Settings
│       ├── api.ts        fetch wrapper for the backend
│       └── types.ts      shared TypeScript types
├── server/           Express API + SQLite
│   └── src/
│       ├── db.js         schema + seed exercise library
│       └── index.js      routes: profile, exercises, workouts, stats
└── package.json      root convenience scripts (dev, build, install:all)
```

## API overview

| Method | Route | Purpose |
|---|---|---|
| GET/PUT | `/api/profile` | training preferences (types, frequency, equipment) |
| GET | `/api/exercises?equipmentOnly=true` | exercise library, filtered to owned equipment |
| GET/POST | `/api/workouts` | list / log a workout with sets |
| DELETE | `/api/workouts/:id` | remove a workout |
| GET | `/api/stats/summary` | streak, weekly sessions, total volume |
| GET | `/api/stats/volume-by-week` | volume chart data |
| GET | `/api/stats/exercise/:id` | history for a single exercise (for future PR charts) |

## Setting up on GitHub (same pattern as finance-dashboard / starter-template)

1. Move this folder outside any OneDrive-synced path, e.g. `C:\Users\Gaming PC\workout-tracker`.
2. `git init`, `git add -A`, `git commit -m "Initial commit: workout tracker"`.
3. Create a new repo under `DN110-stack` on GitHub, then `git remote add origin <url>` and `git push -u origin main`.
