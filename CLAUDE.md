# FreeAudiogram

A browser-based audiogram tool for home hearing tests. Built with React + Vite, deployed to GitHub Pages.

## Commands
- `npm run dev` — start dev server
- `npm run build` — build for production
- `npm run preview` — preview production build locally
- `npm run deploy` — deploy to GitHub Pages

## Stack
- React + Vite
- Chart.js (audiogram charts)
- Web Audio API (tone generation)

## Project Structure
```
src/
├── components/       # Reusable UI components
├── hooks/            # Custom React hooks (audio logic)
├── utils/            # Constants and helpers
├── App.jsx
└── main.jsx
```

## Conventions
- Functional components only, no class components
- Audio logic lives in hooks, not components
- No inline styles — use CSS modules or Bootstrap classes
- Frequencies tested: 250, 500, 1000, 2000, 4000, 8000 Hz
