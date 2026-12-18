<p align="center"><img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1400&auto=format&fit=crop" width="100%" alt="teamsphere hero" /></p>

<p align="center"><a href="https://teamsphere-kappa.vercel.app"><img src="https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel" alt="Live demo" /></a> <img src="https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs" alt="Next.js" /> <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" /></p>

# TeamSphere — Multi-tenant workspace & HR

**Live demo:** https://teamsphere-kappa.vercel.app  
**Demo login:** `demo@teamsphere.app` / `demo1234` (prefilled on the login page; demo data only)

A full-stack portfolio product by **Muhammad Ammar Amjad**: run people operations for
more than one company from a single login. Each organization is its own tenant with
its own employees, roles, permissions and leave queue.

**Stack:** TypeScript · React · Next.js (App Router) · Node.js API routes ·
PostgreSQL schema (Neon/Supabase free tier) · plain-CSS design system (no UI kit,
no paid services, no API keys required for the demo).

## Demo account

- Email: `demo@teamsphere.app`
- Password: `demo1234`

The demo is seeded with two fictional organizations — **Verda Health** (Lahore,
12 people, 18 leave days/yr) and **Fernway Studio** (Berlin + remote EU, 8 people,
24 leave days/yr) — twenty people with birthdays, presence notes and irregular,
real-feeling attendance/balance numbers. Use the organization
switcher in the sidebar; every screen, permission matrix and leave queue changes
with the tenant.

## Features

- **Landing page** — a "Thursday morning at Verda" scene with a live presence
  board, a birthday/anniversary ribbon computed from the seed, alternating company
  story sections, an interactive leave-policy playground (working-day maths),
  a masonry people wall, and a pricing calculator slider (no bento/steps/pricing-table)
- **Motion everywhere** — scroll reveals, hover lift/zoom/arrow-slide, sliding
  org/language/nav indicators, animated donut & bars, leave heatmap, row-exit
  approvals, drawer slide, undo toasts; `prefers-reduced-motion` respected
- **⌘K command search** across people, companies and pages (keyboard navigable)
- **Notifications panel** — leave decisions, birthdays and policy changes land
  there per company, with unread badge and mark-all-read
- **Dashboard** — presence board with per-person notes, check-in button that
  nudges the attendance donut, department bars (hover = attendance, click =
  filtered directory), inline approvals with undo, birthdays/anniversaries
- **Employees directory** — search, department + status filters, sorting,
  varied photo/plain cards, add + **edit** + **archive/restore** (undoable),
  detail drawer, CSV export of the filtered view
- **Leave requests** — month-navigable heatmap, working-day calculation
  (weekends never charged), balance validation, overlap warnings with explicit
  override, approve/reject with a decision comment, undo, status filters, CSV export
- **Roles & permissions** — 5×8 matrix per organization (Owner locked),
  **clone role**, **reset to defaults**, persistent **change log**, CSV export
- **Settings** — rename company, edit leave policy (every balance moves by the
  delta, undoable), CSV exports, full demo reset with confirmation
- **EN / اردو toggle** across workspace labels, including the new screens
- **Mobile-first UI** — bottom navigation on phones, nothing hidden or clipped
- **API routes** — `GET /api/health`, `/api/organizations`,
  `/api/employees?orgId=verda&department=Engineering`, `/api/leave?orgId=fernway&status=Pending`

## Demo mode vs production database mode

| | Demo mode (default, live link) | Production mode |
|---|---|---|
| Data | Seeded fictional data in `src/lib/seed.ts` | PostgreSQL via `DATABASE_URL` |
| Changes | Saved in the visitor's `localStorage` | Saved in the database, shared by the team |
| Auth | Seeded demo account | Real accounts (`users` + `memberships` tables) |
| Cost | $0 — no keys, no services | $0 on Vercel/Netlify + Neon/Supabase free tiers |

The production schema lives in [`db/schema.sql`](db/schema.sql) with starter rows in
[`db/seed.sql`](db/seed.sql). Every tenant-owned table carries `organization_id`;
in production every query and permission check is scoped by it on the server.
To switch modes: create a free Neon or Supabase Postgres database, run the two SQL
files, set `DATABASE_URL` (see `.env.example`), and replace the seed reads in
`src/app/api/*` and the client store with database queries.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build check
npm start          # serve the production build
```

Requires Node.js 20+.

## Deploy free (Vercel)

1. Push this folder to a GitHub repository.
2. On [vercel.com](https://vercel.com) (free Hobby plan): **Add New → Project**,
   import the repo, keep the default Next.js settings, click **Deploy**.
3. The demo works immediately — no environment variables needed.
4. Optional production DB: create a free database at
   [neon.tech](https://neon.tech) or [supabase.com](https://supabase.com), run
   `db/schema.sql` + `db/seed.sql`, and add `DATABASE_URL` in
   Vercel → Project → Settings → Environment Variables.

**Netlify alternative:** import the repo on [netlify.com](https://netlify.com)
(free plan), build command `npm run build`; Netlify auto-detects Next.js.

## Inspiration & attribution

TeamSphere is original code written for this portfolio. Its multi-tenancy,
roles/permissions and i18n patterns were informed by studying
[ixartz/SaaS-Boilerplate](https://github.com/ixartz/SaaS-Boilerplate) (MIT License,
~7.5k GitHub stars). No code was copied from that project, and its Clerk auth
dependency was deliberately not used — TeamSphere ships its own seeded demo auth
so the live demo needs zero third-party keys. All people, companies and numbers in
the demo are fictional.

## Architecture

- Next.js 15 (App Router) + TypeScript + React 19, hand-written CSS design system (no UI kit).
- Seeded demo state in the browser (`localStorage`) so the live demo runs with zero keys and zero cost; numbers on screen are computed from that data.
- Node.js API routes under the app's `api/` folder mirror the domain for health/stats/data checks.
- `db/schema.sql` (+ seed where present) is the PostgreSQL schema for a production deployment on a free tier such as Neon or Supabase.

## Attribution

Pattern inspiration: ixartz/SaaS-Boilerplate multi-tenancy patterns (MIT). Original code; no source copied.

## License

MIT © 2026 Muhammad Ammar Amjad. See [LICENSE](LICENSE).

Pattern inspiration: ixartz/SaaS-Boilerplate multi-tenancy patterns (MIT). Original code; no source copied.
