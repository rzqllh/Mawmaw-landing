# Architecture normalization — Mawmaw Interior

Baseline: main `7156dd396019f2281f7d75e153ab9330c45d4ef0`. This is the production-oriented Next.js application, not the earlier interior prototype or standalone invoice tool.

## Implemented boundaries

- App Router uses feature public `index.ts` entry points; domain UI lives under `src/features/<domain>/components`, direct and wizard state under contact stores; server actions and read adapters live in feature `api/`. Shared components remain generic presentation.
- Admin/contact/action and HTTP draft/health entry points delegate to server modules. Controllers validate transport, identity and cache/redirect effects; services own domain decisions; repositories own database operations. Catalog visibility and DTO/fallback rules are in its service, with Next cache/context in its controller. Authentication uses the existing Supabase integration rather than adding a fake database repository.
- Database/schema/migrations, route URLs, deployment files, package manager, cache tags, domain model and all public data are unchanged. Missing database during CI builds retains original fallback; actual production connectivity is not proven by CI.
- Zod validates contact, content, form/id/status/order/runtime settings JSON, preview params, and database, optional notification/rate-limit, Supabase public, preview and Node environment configuration. Existing editor gallery metadata and legacy slug reads are preserved.
- Unit tests are colocated with schema/service/config ownership; root integration AST test checks feature/public imports, controller/service/repository direction, DB usage, raw env reads and frontend Prisma runtime imports. No new dependencies.

## Intentional adaptations and remaining verification

- One Next.js deployment remains a single application; moving to a separately hosted API or pnpm monorepo would change infrastructure and is not required merely to normalize boundaries. Next special filenames and route groups are retained.
- Prisma migration/seed CLI is outside runtime HTTP layers and directly imports the shared database entry. Its existing paths and data remain unchanged except client import and environment parsing.
- Shared Prisma-generated DTO types used as types only in frontend remain because changing the public model/serialization is unnecessary in a structure-only migration.
- Shared legacy fixture/data and general UI primitives keep existing owner folders where their role is actually global. PascalCase existing React wizard remains consistent; new regular modules use kebab-case.
- Existing unit/architecture tests and CI build do not prove production database connectivity, auth sessions, Resend or real user-facing interactions. Verify those in approved non-production or owner-confirmed production flows before release. No mock/live data write was performed during refactor checks.

## Follow-up correctness/security audit

- Project edits now omit the unedited scope column; invalid or absent gallery payloads are rejected before replacement. The existing explicit empty list still permits removing all gallery images.
- Article publication datetime-local is converted in the editor to an absolute ISO instant before server parsing, avoiding deployment timezone shifts.
- Image write URLs are constrained to the current Next image remote policy and local static image paths; social links accept only ordinary web URLs and invalid legacy social links are not rendered. This does not claim existing stored image assets have been checked.
- Redis limiter outage is handled as a typed fail-closed contact response; no persistence/notification is attempted if the limiter throws.
- Authentication currently checks authenticated Supabase users, not a separate application admin role. The production signup settings and actual owner identity/role membership were not verified. Before expanding account access, explicitly choose and configure a server-managed app-metadata role or server-side owner allowlist; do not infer it from editable user metadata.
- Dependency follow-up uses supported same-major Next 16.5.3 and Prisma 7.10.1 family upgrades plus compatible transitive updates. Matched npm production audit: 13 affected packages (2 critical) reduced to 4 high / 0 critical, all remaining in the Prisma 7 pinned `effect` and `mysql2` chain. npm recommends Prisma 8.0.1, a major upgrade requiring separate migration approval. The old deepmerge-ts exception is removed; CI rejects all high/critical findings and runs build first so functional verification is retained even when security blocks release.
