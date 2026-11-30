# 50 Bigha Real Estate

Find • Build • Rent • Invest — a real estate website for Raipur where owners, sellers and
builders add real listings with photos, an admin approves them, and buyers browse, save and
enquire.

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
| **Builder** | Company profile (experience, city, logo), add projects with photos, read enquiries |
| **Admin** | Approve / reject listings and projects, verify builders, remove fake listings, read contact messages and newsletter sign-ups |

Anyone can sign up as Buyer, Owner, Seller or Builder at `/signup`.
The **admin** account can't be created by signing up: it comes from `ADMIN_EMAIL` and
`ADMIN_PASSWORD` in `.env.local` and is created the first time you sign in with them at `/login`.

New and edited listings/projects stay hidden ("Waiting for review") until the admin approves them.

## Where data is stored

Everything is saved on the server's disk in `.data/` (git-ignored):

- `.data/db.json` — accounts, listings, builder profiles, projects, enquiries, saved properties
- `.data/uploads/` — uploaded photos (JPG, PNG, WebP; max 5 MB each)

This keeps the site simple to run on one server or VPS (`npm run build && npm start`).
Back up the `.data/` folder. Serverless hosts such as Vercel don't keep files on disk between
requests, so to deploy there, move `lib/db.ts` and `lib/uploads.ts` to a hosted database and
file storage first.

## Project layout

- `app/` — pages and API routes (`app/api/*`)
- `app/dashboard/` — dashboards for each account type
- `components/` — UI pieces; `components/dashboard/` — dashboard forms and lists
- `lib/` — database, auth, uploads, validation, shared constants
- `plan/` — brand guide and business plan
