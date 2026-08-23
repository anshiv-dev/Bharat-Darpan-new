# Bharat Darpan — Frontend

A Next.js 14 (App Router) frontend that replaces the static HTML/CSS in `../frontend` and
talks to the Express + MongoDB backend in `../backend`.

## Features

- Hero + city picker on `/`, with real-time search against `/api/places`.
- `/places` — filter by city, category, minimum rating.
- `/places/[slug]` — detail view, reviews (one per user per place), and the booking form.
- `/guides` — list of DigiLocker-verified guides; `/register-guide` to verify yourself.
- `/login`, `/signup` — JWT auth (token stored in `localStorage`).
- `/bookings` — your bookings with cancel.
- `/profile` — edit name, phone, languages, bio, etc.

## Stack

- Next.js 14 (App Router) — React Server Components for the static shell, Client Components
  for everything that touches auth or state.
- No CSS framework: the original `landing.css` palette and components have been ported into
  `src/app/globals.css`.
- `lib/api.js` is a thin `fetch` wrapper around the backend with a `Bearer` token.

## Run

```bash
cd Bharat-Darpan/frontend
npm install
npm run dev   # http://localhost:3000
```

The dev server proxies nothing — it talks directly to the backend. Configure the backend
URL via `NEXT_PUBLIC_API_BASE` (defaults to `http://localhost:10000`, matching the
backend's `.env`).

```bash
NEXT_PUBLIC_API_BASE=http://localhost:10000 npm run dev
```

## Backend connection

Set `NEXT_PUBLIC_API_BASE` to wherever the Express server is reachable. Examples:

- `http://localhost:10000` (local dev, matches the backend `.env` `PORT=10000`)
- `https://your-render-app.onrender.com` (deployed)

The frontend persists the JWT in `localStorage` (`bd_token`) and the cached user in
`bd_user`. `RequireAuth` redirects unauthenticated visitors from protected pages back to
`/login`.

## API surface used

| Page | Calls |
| --- | --- |
| `/` | `GET /api/places?q=…`, `GET /api/digilocker/guides` (modal) |
| `/places` | `GET /api/places?q&category&city&minRating` |
| `/places/[slug]` | `GET /api/places/:slug`, `GET /api/reviews/places/:id`, `POST /api/reviews/places/:id`, `POST /api/bookings` |
| `/guides` | `GET /api/digilocker/guides` |
| `/register-guide` | `POST /api/digilocker/verify` |
| `/bookings` | `GET /api/bookings/mine`, `PATCH /api/bookings/:id/cancel` |
| `/profile` | `GET /api/auth/me`, `PATCH /api/auth/me` |
| `/login` · `/signup` | `POST /api/auth/login`, `POST /api/auth/register` |

## Project Layout

```
frontend/
├── src/
│   ├── app/                  # Next.js App Router
│   │   ├── layout.js         # AuthProvider + Navbar + Footer
│   │   ├── page.js           # Landing page
│   │   ├── login/page.js
│   │   ├── signup/page.js
│   │   ├── places/
│   │   │   ├── page.js       # Browse all
│   │   │   └── [slug]/page.js
│   │   ├── guides/page.js
│   │   ├── register-guide/page.js
│   │   ├── bookings/page.js
│   │   └── profile/page.js
│   ├── components/           # Navbar, Footer, Modal
│   ├── lib/                  # api.js, AuthContext, RequireAuth, cities, format
│   └── app/globals.css       # Ported from landing.css + auth styles
├── public/image.png          # Login illustration
├── next.config.js
└── package.json
```
