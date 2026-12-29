# Prisma 8 upgrade: deployment and data safety

The native Prisma 8 contract (`prisma/contract.prisma`) was printed from the legacy Prisma 7 schema with identical generated output before adding `@@rls` to the five application tables. It retains the PostgreSQL 15 capability set, all model semantics, and the historical Prisma 7 schema and migration SQL as reference. The RLS migration only enables RLS; it creates no policies. The former Prisma client, adapter and generation lifecycle are removed. The existing production database has **not** been changed or restored by this repository work.

Reference: [Prisma's PostgreSQL upgrade guide](https://www.prisma.io/docs/guides/upgrade-prisma-orm/postgresql), [Prisma 8 query migration reference](https://www.prisma.io/docs/orm/coming-from-prisma-orm-7).

## Local and CI verification

- `npm ci`, `npm run db:contract`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm audit --omit=dev --audit-level=info`, and `npm run audit:ci`.
- CI uses a fresh, isolated PostgreSQL 15 service to apply all historical SQL, reproduce production-equivalent enabled RLS without policies, verify schema parity before signing the fixture, verify the full signature afterwards, prove the migration has no operations, and exercise the actual repository API and non-owner RLS denial. The test script refuses a non-loopback or unacknowledged database URL. It uses synthetic records only.
- The local disposable PGlite PostgreSQL 19 engine verified the same migration chain and repository operations, including uniqueness, transaction rollback, JSON, dates, arrays, status and dashboard counts. A second fresh in-memory engine applied the new 20-operation baseline successfully, re-ran the repository suite and seeded twice without duplicate-key failure. The real PostgreSQL 15 CI check remains the independent runtime gate.
- The Prisma 8 CLI is a build/dev tool. Its `@mapbox/node-pre-gyp` dependency still requests an older `tar` major; the narrow dependency override to 8.2.1 preserves the actual create/extract API used by that package and was verified with a benign local archive. The application does not import `tar`. The full high/critical gate remains mandatory; production audit requires zero advisories.
- The generated contract (`src/shared/db-contract`) and baseline (`migrations/`) are versioned; regenerate after a schema change. Do not hand-edit generated contract or migration hashes.

## Existing database release gate

1. Identify the intended database and confirm access to its schema and backup/rollback procedure. This release needs PostgreSQL 15 or later.
2. Confirm the historical migration history and compare the existing schema against the generated contract. Do not run a destructive reset or recreate existing tables.
3. Only with explicit owner approval of the verified database, use its `DIRECT_URL` to run `prisma db verify --schema-only`, and only after it passes, `prisma db sign --no-advance-ref`. Signing checks schema parity and adds Prisma 8 signature metadata (`prisma.signatures`); it does not rewrite existing application tables. If the schema differs, stop and audit, do not force it.
4. Verify `prisma db verify` and `prisma db migrate --dry-run --no-advance-ref` report a matching signature/schema and no application operations on the already matching schema. Do not apply the baseline's table creation statements to an existing unsigned database.
5. Deploy only after real DB verification and a clean CI result. Keep previous code and historical migration files available for rollback. New empty DBs may apply the baseline directly after a separate owner-approved provisioning decision.

No secrets belong in source, generated contracts, or tests. The user's actual database URL, data and provider remain untouched.
