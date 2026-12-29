# Project Structure

~~~text
.
├── prisma/                   # Schema, migrations and seed (unchanged)
├── public/                   # Static brand assets
├── src/
│   ├── app/                  # Next.js routes, layouts and metadata
│   │   ├── (public)/
│   │   ├── admin/
│   │   └── api/              # Thin draft/health route handlers
│   ├── features/
│   │   ├── admin-navigation/
│   │   ├── articles/
│   │   ├── auth/
│   │   ├── contact/
│   │   ├── inbox/
│   │   ├── landing/
│   │   ├── ordering/
│   │   ├── projects/
│   │   ├── services/
│   │   └── settings/         # Owned UI, api, stores (as applicable), index.ts
│   ├── components/           # Reusable presentation, layout and UI primitives
│   ├── config/               # Validated server and public environment
│   ├── data/                 # Static public defaults/content types
│   ├── lib/                  # Shared helpers, infrastructure client wrappers
│   ├── styles/               # Global Tailwind theme and tokens
│   ├── shared/               # Cross-boundary content/contact schemas and DTO helpers
│   ├── server/
│   │   ├── db/               # Singleton Prisma client
│   │   ├── integrations/     # Notification provider
│   │   └── modules/          # Owned controllers, services, repositories, schemas
│   └── proxy.ts              # Supabase session refresh and admin guard
├── tests/integration/        # Actual architecture boundary checks
├── .env.example
├── next.config.mjs
├── package.json
├── prisma.config.ts
└── tsconfig.json
~~~


## Boundaries

- Public pages call feature query entry points backed by the catalog module; published reads and draft visibility preserve their original cache keys and filters.
- Admin mutations enter through feature server actions, then authenticated controllers and services.
- Only `src/server/db/index.ts` creates `PrismaClient`; only repositories import the runtime database client.
- Domain input is validated before business/storage operations. Direct and wizard contact schemas remain separate, then converge on the same persistence workflow.
- Shared primitives stay presentation-focused. App routes import feature public index files; cross-feature consumers do not import internal files. Server-side transport is isolated in controllers and feature API adapters.

## Naming

- React components and exported types: PascalCase.
- Functions, variables, hooks: camelCase.
- Route folders and regular source filenames: kebab-case unless existing Next.js convention requires another name.
- Database models/enums: Prisma PascalCase.
- Domain identifiers remain English; user-facing copy remains Indonesian.

## Generated and local-only paths

- `.next/`, `node_modules/`, `.vercel/`, `.worktrees/`, and environment files are ignored.
- `docs/internal/`, specific validation reports, `AGENT.md`, and `anti-slop/` are local/internal.
- Project documentation under `docs/` is tracked unless explicitly excluded.
