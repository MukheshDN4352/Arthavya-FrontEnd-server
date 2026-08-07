# Arthavya — Frontend

The frontend web app for **Arthavya**, a personal expense tracker. Built with React 19, Vite, and Tailwind CSS v4, it covers income/expense tracking, recurring bills, monthly and custom budgets, PDF/Excel reporting, and dashboard analytics.

This is a standalone single-page app, deployed independently from the Arthavya backend API, which lives in its own repository. They communicate over CORS.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Features](#features)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Deployment](#deployment)

---

## Tech Stack

| Concern | Library |
|---|---|
| Framework / Build | React 19, Vite 7 |
| Routing | React Router 7 |
| State management | Zustand |
| Styling | Tailwind CSS v4, `tailwind-merge`, `tailwindcss-animate` |
| HTTP client | Axios (cookie-based auth, `withCredentials: true`) |
| Forms & dates | `react-day-picker`, `date-fns`, `moment` |
| Animation | Framer Motion |
| PDF generation | `@react-pdf/renderer` (client-side; see [Reports & Exports](#features)) |
| Icons | `lucide-react`, `react-icons` |
| Notifications | `react-hot-toast` |
| Fonts | `@fontsource-variable/inter` |

## Features

- **Auth** — OTP-based email verification on registration, JWT httpOnly-cookie session, account lockout on repeated failed logins.
- **Dashboard** — balance/income/expense overview, cash flow forecast (current month's bills against current balance), spending charts.
- **Income & Expense tracking** — categorized transactions, attachments (receipts), budget-tag assignment, search/filter/sort, CSV-free Excel export.
- **Bills & Dues** — recurring (monthly/yearly) or one-time bill templates; each due date generates its own instance, settled into an Expense on payment; the active list defaults to the current calendar month.
- **Budgets** — one Monthly Budget per calendar month, with up to 4 Custom Budgets (vacation, festival, etc.) carved out of its pool; allocation math accounts for reserved bills, sibling Custom Budgets, and money already spent; an Emergency Override flow lets a budget be knowingly exceeded with a required reason and proof attachment, fully audited.
- **Financial Timeline** — day-by-day and month calendar views of all transaction activity.
- **Reports & Exports** — Financial and Budget Cycle PDF reports (charts, category breakdowns, financial health score, insights) plus Income/Expense Statement exports, all rendered client-side with `@react-pdf/renderer` and a self-hosted Noto Sans font (for full ₹ glyph support across weights/styles).

## Architecture

```
src/
├── components/    # UI, grouped by feature (BudgetCycle, Bills, Expense, Income,
│                  #   Reports, Charts, Filters, Settings, Timeline, dashboard, ui, ...)
├── pages/Dashboard/  # Route-level pages (Home, Income, Expense, BudgetCycle,
│                     #   BillsAndDues, Reports, FinancialTimeline, Profile, ...)
├── store/         # Zustand stores, one per domain (auth, dashboard, income,
│                  #   expense, bill, budgetCycle, category, report, timeline, theme)
├── context/       # React context providers
├── hooks/         # Shared custom hooks
├── lib/           # axios instance (API base URL resolution)
├── utils/         # Formatting, date, and domain-specific helpers
├── styles/        # Global/Tailwind styles
├── polyfills.js   # Buffer polyfill (required by @react-pdf/renderer's font
│                  #   parsing in-browser) — imported first in main.jsx
├── App.jsx        # Route tree
└── main.jsx       # Entry point
```

Data fetching is centralized per domain in its Zustand store (e.g. `useBudgetCycleStore`, `useBillStore`) — page components read state and call store actions rather than calling the API directly.

## Getting Started

### Prerequisites

- Node.js 18+
- The [Arthavya backend](../expense-tracker-backend) running locally (or a deployed instance to point at)

### Installation

```bash
npm install
```

Copy the example environment file:

```bash
cp .env.example .env
```

### Run

```bash
npm run dev       # Vite dev server with HMR, defaults to http://localhost:5173
npm run build      # Production build to dist/
npm run preview    # Serve the production build locally
```

## Environment Variables

See [`.env.example`](.env.example) for the full reference.

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Optional. The backend API's base URL (e.g. `https://arthavya-backend-server.onrender.com/api`). If unset: falls back to `http://localhost:5000/api` in dev, or the relative path `/api` in production — the latter only works if the frontend and backend are served from the same origin, which is not the case for this split-repo deployment, so it must be set for any real deployment. |

`.env.production` is where the deployed value normally lives, but it's gitignored like every other `.env*` file (see [`lib/axios.js`](src/lib/axios.js)) — set `VITE_API_URL` directly in your hosting platform's environment variable settings instead.

## Available Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check-free production build (`vite build`) to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the project |

## Deployment

This repo deploys as a static site (e.g. Vercel, Netlify, or a Render static site) built from `dist/`:

- **Build command:** `npm install && npm run build`
- **Publish directory:** `dist`
- Set `VITE_API_URL` to the backend's deployed origin (plus `/api`) in your platform's environment variable settings — Vite bakes `VITE_*` variables into the build at build time, so this must be set *before* building, not just at runtime.
- The backend's `CORS_ORIGIN` must in turn include this frontend's deployed origin, or every API request will be rejected — see the [backend README](../expense-tracker-backend/README.md#deployment).
- Cookie-based auth requires the backend to see this exact origin (no wildcard `CORS_ORIGIN`), and the backend's cookie settings must allow a cross-site cookie if the two are on different domains.
