# GangOfMusafirs — Website

Next.js 16 full-stack travel booking platform.

## Quick Start

```bash
npm ci
cp .env.example .env.local         # then fill in your keys
npm run dev                        # http://localhost:3000
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (Turbopack) |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm test` | Run unit tests |

## Key Directories

```
app/           → Pages & API routes (App Router)
components/    → Reusable UI components (12 components)
lib/           → Database, auth, payments, rate limiting
lib/models/    → Mongoose schemas (Package, Booking, Inquiry, BlogPost)
public/        → Static assets
```

## Routes (31 total)

**Static pages:** `/`, `/packages`, `/book`, `/contact`, `/my-bookings`, `/login`, `/admin/*`
**Dynamic pages:** `/packages/[slug]`, `/blog`, `/blog/[slug]`
**API endpoints:** `/api/packages`, `/api/inquiry`, `/api/bookings/*`, `/api/blog/*`, `/api/auth/*`

## Production deployment

The app can run as a Next.js deployment on Vercel. The admin image upload endpoint stores files in Vercel Blob in production and uses `public/uploads` locally. Create a Blob store for the Vercel project and configure its `BLOB_READ_WRITE_TOKEN` before using admin uploads. Uploads are limited to 4 MB per request to fit the server upload limit. Build with `npm run build` and run with `npm start` for a Node.js host.

Public package listings and published blog posts use Upstash Redis when `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are configured. Cached content lives for five minutes and is invalidated after admin content changes. Booking, inquiry, authentication, and payment data remain uncached. Redis also provides shared rate limits across Vercel instances; if Redis is unavailable or not configured, reads fall back to MongoDB and rate limits fall back to per-instance memory. Install Upstash Redis from the Vercel Marketplace to provide the two Redis environment variables.

Before exposing the site publicly:

1. Copy `.env.example` to `.env.local` for local setup, then add the same values as encrypted environment variables in the hosting provider.
2. Use a long random `AUTH_SECRET`, set the canonical `AUTH_URL`, add the production callback URL (`https://your-domain.example/api/auth/callback/google`) to Google OAuth, and restrict `ADMIN_EMAILS` to trusted administrators.
3. Use a MongoDB Atlas database with network access limited to the application host where possible. Keep the live Razorpay keys and email app password private; never prefix secrets with `NEXT_PUBLIC_`.
4. Configure the domain and HTTPS at the host. The app enables HSTS in production.
5. Create a Vercel Blob store and set `BLOB_READ_WRITE_TOKEN` in the project environment so uploaded images persist after deployment.

`AUTH_SECRET`, `AUTH_URL`, `MONGODB_URI`, Google OAuth credentials, `ADMIN_EMAILS`, `ADMIN_PASSWORD`, and both Razorpay keys are required for the full production feature set. Email and analytics settings are optional. The site can render some static catalog content without MongoDB, but booking, admin, and login features require the production services above.
