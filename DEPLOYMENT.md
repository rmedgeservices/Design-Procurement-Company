# Design Procurement Ltd. — Deployment & Administration Guide

## 1. Architecture Overview
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, React Router DOM
- **Backend**: Express (`server.ts`) serving `/api/*`, `/sitemap.xml`, `/robots.txt`, and SPA fallback
- **Database**: Managed PostgreSQL (Cloud SQL via Drizzle ORM `src/db/schema.ts`)
- **Authentication**:
  - Firebase Authentication (Google Sign-In verified server-side against `admin_users`)
  - Server-side `scrypt` password authentication (`POST /api/admin/login`) with `HttpOnly` HMAC-SHA256 session cookies and Bearer token support
- **Media Storage**: Uploaded images validated (MIME type & 5MB limit) and persisted in PostgreSQL `uploaded_assets`, served via `/api/assets/:id`

## 2. Environment Variables
Configure the following variables (see `.env.example`):
- `SQL_HOST`, `SQL_DB_NAME`, `SQL_USER`, `SQL_PASSWORD`, `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD` (provided automatically by Cloud SQL runtime)
- `ADMIN_ALLOWED_EMAILS`: Comma-separated list of authorized administrator emails (default includes `info@dpc.ng` and `rmedgeservices@gmail.com`)
- `ADMIN_INITIAL_PASSWORD`: Optional initial password seeded on first startup for email/password login
- `SESSION_SECRET`: 64-character random hex string for signing administrator session tokens
- `APP_URL`: Public canonical deployment URL used in `sitemap.xml` and `robots.txt`

## 3. Database Setup & Migrations
- Schema definition: `src/db/schema.ts`
- Portable SQL migration: `drizzle/0001_initial_schema.sql`
- Push schema with Drizzle Kit: `npx drizzle-kit push --config=src/db/drizzle.config.ts`

## 4. Production Deployment (Cloud Run / Node / Vercel)
1. Build frontend assets:
   ```bash
   npm install
   npm run build
   ```
2. Start the production Express server:
   ```bash
   NODE_ENV=production npm start
   ```
3. For static frontend hosting with Vercel/Netlify paired with an external API host, `vercel.json` and `netlify.toml` include SPA fallback rewrites so direct route refreshes (`/projects/*`, `/services/*`, `/admin`) do not 404.

## 5. First-Time Admin Access (`/admin`)
1. Navigate to `/admin`.
2. Sign in using your authorized Google account (or using `ADMIN_INITIAL_PASSWORD` if configured in environment variables).
3. Go to **Website Settings -> Administrator Password Security** to set or rotate your email/password login secret.
4. Upload project photography, additional management team members, and partner logos directly from your computer or mobile device.
