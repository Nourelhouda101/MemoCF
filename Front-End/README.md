# MemoCF — Frontend Preview

A responsive React + Vite frontend for a Codeforces problem revision workspace.

## Included

- Dark and light themes (saved in localStorage)
- Dashboard with Attempted / Revised tabs
- Search across problem name, rating, ID, and tags
- Time filters: all time, last 7 days, last month, last year
- Sorting by attempts, recency, or rating
- Revision checkbox to move problems between tabs
- Problem details dialog with submission history
- Notes editor (saved locally in this browser)
- Profile statistics and top topics
- Responsive sidebar and layout
- Realistic mock Codeforces-shaped data

## Requirements

- Node.js 18 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

## Important: current limitations

This is a frontend-only prototype. It does **not** call the Codeforces API yet.
The Connect Account page stores a handle locally for demonstration; it does not authenticate the user.
Problem data, revision status, and notes are stored in the browser's localStorage.
The data in `src/data/mockProblems.js` is sample data, not a real Codeforces account.

## Where to make changes

- `src/App.jsx` — pages, interactions, filtering, sorting, modal, and state
- `src/styles.css` — visual design, themes, responsive breakpoints
- `src/data/mockProblems.js` — mock problems and submission history

## Next integration step

Create an Express backend that fetches `user.info` and `user.status` from Codeforces, normalizes submissions into one record per problem, and exposes stable JSON endpoints. Then replace the mock data source with API requests. Keep revision state and notes in a persistent database; use Mini Redis as the cache layer once your C++ engine is ready.
