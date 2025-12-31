# PulseTrade Frontend

React + Vite client for the PulseTrade crypto paper-trading app.

## Requirements
- Node 18+
- Backend running at `http://localhost:4000` (or set `VITE_API_BASE_URL`)

## Setup
1) Install deps
```bash
npm install
```
2) Create `.env` (see `.env.example`)
```
VITE_API_BASE_URL=http://localhost:4000
```
3) Start dev server
```bash
npm run dev
```
App runs at `http://localhost:5173`.

## Project Structure
- `src/services/api.js` – Axios instance with base URL + auth header
- `src/context/AuthContext.jsx` – JWT auth state, login/register/logout
- `src/routes/ProtectedRoute.jsx` – guards private pages
- `src/components/` – layout, navbar, helpers
- `src/pages/` – Login, Register, Dashboard, Watchlist, Portfolio, Coin detail, Activity

## How the app works (frontend behaviors)
- Auth flow: `AuthContext` calls `/api/auth/login` or `/api/auth/register`, stores JWT in `localStorage`, fetches `/api/auth/me` on load, and injects `Authorization` via `api.js` interceptor. `ProtectedRoute` gates private pages.
- Dashboard: calls `/api/portfolio` for cash/holdings/totals, `/api/coins/:id` for featured prices, `/api/news` for the practice feed, and `/api/portfolio/deposit` to add practice cash. Trade buttons link to coin pages.
- Watchlist: loads `/api/watchlist`, then fetches each coin via `/api/coins/:coinId` for live price/24h change. Add uses `POST /api/watchlist`, remove uses `DELETE /api/watchlist/:id`.
- Portfolio page: calls `/api/portfolio` to render holdings with current prices/values.
- Coin page: calls `/api/coins/:coinId` and `/api/coins/:coinId/chart?days=n` for details + chart, plus `/api/portfolio` to show available cash and max buy hint. Trades post to `/api/trades` and update cash locally from the response.
- Activity: calls `/api/trades` to list buy/sell history.

## Notes
- JWT stored in `localStorage`
- Bootstrap for layout + quick styling
- Chart.js for coin price chart with multiple ranges
