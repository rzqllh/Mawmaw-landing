# Deployment

## Target topology

```text
GitHub repository
  → Vercel build/runtime
      → PostgreSQL
      → Supabase Auth
      → Resend (optional)
      → Upstash Redis (optional)
```

## Pre-deploy requirements

1. PostgreSQL database exists and accepts both application and direct connections.
2. Supabase project exists with at least one admin user.
3. All required variables from `.env.example` are configured in Vercel.
4. Prisma 8 contract matches the database. Existing databases must pass the owner-approved signing gate in [PRISMA8-UPGRADE.md](PRISMA8-UPGRADE.md).
5. Global settings row is seeded.

The active Prisma 8 migration graph is under `migrations/`; historical Prisma 7 SQL remains under `prisma/migrations/`. Inspect only, using the intended authorized database:

```bash
npm run db:contract
npx prisma db verify
# Do not apply a baseline to an existing unsigned database.
```

## Vercel configuration

Set these for Production and relevant Preview environments:

- `DATABASE_URL`
- `DIRECT_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `PREVIEW_SECRET`

Add Resend and Upstash variables only when those integrations are enabled.

Generated Prisma 8 contract artifacts are committed. CI checks they match the source. Vercel runs `npm run build`.

## Build dependency

Public layouts, `generateStaticParams()`, and sitemap generation request database-backed content. Some reads have explicit safe fallbacks so CI may build with mock credentials; **a passing CI build does not verify production database connectivity, live content, or admin authentication**. Validate these separately after deployment.

## Release checklist

```bash
npm test
npm run lint
npm run typecheck
npm run audit:ci
npm run db:contract
npx prisma db verify
npm run build
git diff --check
```

After deployment:

- Load `/`, `/projects`, `/articles`, `/articles/ruang-tamu-hangat`, `/sitemap.xml`, and `/robots.txt`.
- Confirm `GET /api/health` returns HTTP 200 with `{status: "ok", timestamp}`.
- Confirm `/admin` redirects unauthenticated users to `/admin/login`.
- Log in and test a draft preview without exposing `PREVIEW_SECRET`.
- Submit direct contact and wizard flows.
- Confirm a failed email notification does not remove the stored inbox entry.
- Verify only real, owner-approved projects are published.

## Rollback

Use Vercel deployment rollback for application code. Database changes are separate and require their own backup/restore process. Do not assume reverting Git restores database rows.

## Current status

Production URL: `https://mawmaw-interior.vercel.app`. Verify the deployed commit and database signing gate separately before release.

