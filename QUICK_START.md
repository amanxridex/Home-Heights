# Home Heights — Quick Start Guide

This is a **frontend-only React.js client demo** for **Home Heights**. It has no backend server, no database, and no admin panel.

## 1. Prerequisites
- **Node.js 18+** (tested on Node v26.1.0)
- **npm 9+**

## 2. Install & Run Locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (typically `http://localhost:5173`).

## 3. Useful Commands
| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local Vite dev server for live demo |
| `npm run build` | Type-check (`tsc -b`) and produce production build in `dist/` |
| `npm run preview` | Serve the production `dist/` bundle locally |
| `npm test` | Run automated Vitest + React Testing Library flow tests |

## 4. Resetting Demo Data
Before or between client demos, reset simulated data using any of:
1. **Top demo banner** → `Reset Demo Data`
2. **Header bar** → `Reset Demo`
3. **Demo Walkthrough drawer** → `Reset Demo Data`
4. **My Requests page (`/activity`)** → `Reset Demo Data`

This clears simulated inquiries, viewing bookings, and shortlisted homes from browser `localStorage` and restores the 9 seeded listings.

## 5. Reference Animation Repository
- Requested URL: `github.com/amanxridex/features` (returned HTTP 404).
- Matching public repository cloned locally in `./features-ui/` (`github.com/amanxridex/features-ui`).
- All three signature animation mechanics (`ColourWash`, `DishOrbitCarousel`, and `WordDrum`) were adapted into `src/components/animations/` using Home Heights' sky-blue gradient palette with **no pills** and **no glow shades**.
