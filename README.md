# 50 Bigha Real Estate

Find • Build • Rent • Invest — a real estate website for Raipur where owners, sellers,
builders and service providers add real listings with photos, an admin approves them, and
buyers browse, save and enquire.

Four main sections:

| Section | Page | What's there |
| --- | --- | --- |
| Land & Plots | `/land` | Plots, farm, agriculture and industrial land |
| Houses & Properties | `/buy` | Houses, flats and villas for sale |
| Rental Properties | `/rent` | Family homes, rooms, PG and co-living |
| Builders & Services | `/builders` | Builders, contractors, architects, interior designers and more (filter with `?service=`) |

## Run it locally

```bash
npm install
cp .env.example .env.local   # then set your own admin email + password
npm run dev
```

Open http://localhost:3000.

The site starts empty — there is no dummy data. Listings, builder profiles and projects appear
as real accounts add them and the admin approves them.

## Accounts

| Account | What it can do |
| --- | --- |
| **Buyer** | Save properties, send enquiries, see saved properties and sent enquiries in the dashboard |
| **Owner** / **Seller** | Add properties for sale or rent with up to 10 photos, edit, mark sold/rented, delete, read enquiries |
| **Builder / services** | Company profile (services offered, experience, city, logo), add projects with photos, read enquiries |
| **Admin** | Approve / reject listings and projects, verify builders, remove fake listings, read contact messages and newsletter sign-ups |

Anyone can sign up as Buyer, Owner, Seller or Builder at `/signup`.
The **admin** account can't be created by signing up: it comes from `ADMIN_EMAIL` and
`ADMIN_PASSWORD` in `.env.local` and is created the first time you sign in with them at `/login`.

To change the admin email or password, edit those two lines in `.env.local`, restart the site
(`npm run dev`) and sign in with the new values. The old admin login stops working and anyone signed in
with it is signed out.

New and edited listings/projects stay hidden ("Waiting for review") until the admin approves them.

## Where data is stored

| | Your computer (`npm run dev`) | Vercel |
|---|---|---|
| Accounts, listings, profiles, projects, enquiries, saved properties | `.data/db.json` | Supabase Postgres (`app_state` table) |
| Uploaded photos (JPG, PNG, WebP) | `.data/uploads/` | Vercel Blob (private store) |
| Rate-limit counters | memory | Postgres (`rate_hits` table) |

`.data/` is git-ignored. The site picks the storage automatically from which keys are set
(`lib/db.ts`, `lib/uploads.ts`, `lib/rate-limit.ts`).

## Deploy to Vercel

The site runs on Vercel with two storage add-ons. Locally it needs neither: without their keys it
keeps everything in `.data/`.

| Needed on Vercel | Why | Set up |
|---|---|---|
| **Supabase Postgres** | Vercel's disk is read-only and temporary, so accounts, listings and enquiries live in Postgres (`DATABASE_URL`). | Supabase → **Connect** → **Transaction pooler** (port 6543) → copy the URI, put in your database password → Vercel env var `DATABASE_URL` |
| **Vercel Blob** (private) | Photo storage (`BLOB_STORE_ID` / `BLOB_READ_WRITE_TOKEN`). Photos are served through `/api/uploads/…`. | Project → **Storage** → Create → **Blob**, access **Private**, connect |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin login (12+ character password) | Project → Settings → **Environment Variables** |

Then redeploy. `vercel.json` runs the server in Singapore (`sin1`).

Supabase details:
- **Tables** are created automatically on first use, or by running
  `supabase/migrations/20261209000000_app_tables.sql` in Supabase → **SQL Editor**.
- **Locked to the server:** Row Level Security is on with no policies and the `anon` /
  `authenticated` roles have no access, so Supabase's public API (and its anon key) can't read
  any of it. The site doesn't use the anon key or service-role key at all.
- **Encrypted and verified:** the connection checks Supabase's certificate against its root CA
  (`lib/certs/supabase-ca.ts`), so no one can impersonate the database. Use the
  **transaction pooler** URL (port 6543); it suits Vercel's many short-lived servers.
- Any other Postgres (e.g. Neon) also works with just `DATABASE_URL`.

How it fits Vercel's limits:
- **Photos upload one at a time**, shrunk in the browser to at most 2000 px, so each request stays
  under Vercel's 4.5 MB body limit. The server still checks each file's real image type.
  A form attaches only photos uploaded by the same account, and unused uploads are deleted after 24 hours.
- **Data** is one JSON document in a Postgres row, locked during each write, so several server
  copies never overwrite each other's changes. It suits a site with thousands of listings; beyond
  that, move to separate tables.
- **Rate limits** are counted in Postgres (`rate_hits`), so they apply across all server copies.

`/robots.txt` and `/sitemap.xml` use the production domain automatically (override with `SITE_URL`).

## Security

| Area | What the site does |
|---|---|
| Secrets | Only `ADMIN_EMAIL` / `ADMIN_PASSWORD`, in git-ignored `.env.local`, read on the server only. No `NEXT_PUBLIC_` variables, no secrets in git history. |
| Passwords | scrypt (N=2¹⁵, r=8, p=1) with a random salt per password; 8–128 characters; older hashes upgrade on next sign-in. Admin password must be 12+ characters. |
| Sessions | 256-bit random token in an `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookie; only its SHA-256 is stored. Logout and password changes end sessions on the server. |
| Access control | Every API route and dashboard page checks the session and role on the server (`guard` / `requireUser`); `proxy.ts` also sends signed-out visitors away from `/dashboard`. Admins can't be created by sign-up. |
| XSS | React escapes all output; a per-request nonce CSP (`proxy.ts`) blocks any injected script or inline handler. User text is cleaned of control/invisible characters. Website links must be `http(s)://`. |
| CSRF / CORS | API writes must come from this site (`Origin` and `Sec-Fetch-Site` checked). No `Access-Control-Allow-Origin` is ever sent. |
| Rate limits | Sign-in: 8 failures per account and 20 per IP per 15 min; sign-up 10/hour/IP; enquiries 10 and newsletter 5 per 10 min/IP; uploads 60/hour/account; account changes 10/15 min. |
| Uploads | One photo per request (4 MB max after in-browser resizing), real image type checked from the file bytes (JPG/PNG/WebP), 10 per listing; random file names; only your own uploads can be attached; served with `nosniff` and a sandbox CSP. |
| Headers | CSP, HSTS (production), `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP/CORP; `X-Powered-By` removed; API responses `no-store`. |
| Data | `.data/` (database + photos) is outside `public/`, git-ignored, and created with owner-only permissions (700 / 600). |
| Debug | No source maps in production; errors return short messages without stack traces. |

**When you deploy:** run behind HTTPS, and behind a host or proxy that sets `X-Forwarded-For`
(Vercel, Nginx, Cloudflare), so per-IP limits see the real visitor. With Postgres connected, rate-limit
counters are shared by every server; locally they live in memory.

## Design system

Inspired by the Framer "Ambience" template: large photo heroes, thin display headings,
small uppercase labels, image-led cards and lots of white space.

- **Colours** (`app/globals.css`, `@theme`): forest green `#2F4A3A`, moss `#4F6A51`,
  off-white `#F7F5F0`, sand `#EFECE5`, charcoal `#1C1F1D`. All text colours meet WCAG AA contrast.
- **Fonts**: Playfair Display for headings, Manrope for body text, navigation, buttons and property details (including prices and
  numbers).
- **Shared pieces**: `.btn` (`-primary`, `-outline`, `-light`, `-ghost-light`), `.card`, `.input`,
  `.eyebrow`, `.section`, `PageHeader` (photo header), `SectionHeading`, `PropertyCard`, `SearchBar`.
- **Animation**: add `data-reveal` to any element to fade it up on scroll. The animation is
  turned off for people who prefer reduced motion, and content is always visible without JavaScript.

### Site photos

Section and header photos live in `public/images/` and are listed in `lib/images.ts`. They are
from Unsplash (free for commercial use under the Unsplash License). To use your own photo,
replace a file with one of the same name, for example `public/images/hero-villa.jpg`.
Listing and project photos always come from the accounts that upload them.

## Project layout

- `app/` — pages and API routes (`app/api/*`)
- `app/dashboard/` — dashboards for each account type
- `components/` — UI pieces; `components/dashboard/` — dashboard forms and lists
- `lib/` — database, auth, uploads, validation, shared constants, site photos (`images.ts`)
- `plan/` — brand guide and business plan
