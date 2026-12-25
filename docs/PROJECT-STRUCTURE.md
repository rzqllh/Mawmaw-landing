# Project Structure

```text
.
├── prisma/
│   ├── schema.prisma          # PostgreSQL data contract
│   └── seed.ts                # Initial content and exact mock cleanup
├── public/                    # Static brand assets
├── src/
│   ├── app/
│   │   ├── (public)/          # Public pages and layout
│   │   ├── admin/             # Login and protected custom admin
│   │   ├── actions/           # Server actions
│   │   ├── api/               # Draft mode routes
│   │   ├── globals.css        # Tailwind theme and global tokens
│   │   ├── robots.ts          # Crawler policy
│   │   └── sitemap.ts         # Public URL inventory
│   ├── components/
│   │   ├── admin/             # Admin shell and controls
│   │   ├── cards/             # Project/article/service cards
│   │   ├── editor/            # Markdown editor
│   │   ├── layout/            # Public header/footer/page helpers
│   │   ├── motion/            # Reveal primitive
│   │   ├── sections/          # Landing-page sections
│   │   └── ui/                # Shared UI primitives
│   ├── data/                  # Static defaults and content types
│   ├── features/
│   │   └── contact/           # Client-facing consultation domain
│   │       ├── api/           # Next server-action transport
│   │       ├── components/    # Direct form and seven-step wizard
│   │       ├── stores/        # Wizard state
│   │       └── index.ts       # Feature public entry
│   ├── shared/contact/        # Zod schemas, DTO and pure contact helper contracts
│   ├── server/
│   │   ├── modules/contact/   # Controller, service, repository, unit tests
│   │   └── integrations/      # Resend notification
│   ├── config/                # Contact integration environment schema
│   ├── lib/
│   │   ├── supabase/          # Browser/server/middleware clients
│   │   ├── validations/       # Remaining admin schemas
│   │   ├── db.ts              # Singleton Prisma client
│   │   ├── queries.ts         # Cached public reads and DTO mapping
│   │   └── *.test.ts          # Node runner regression tests
│   └── proxy.ts               # Supabase session refresh and admin guard
├── tests/integration/         # Cross-module boundary tests
├── .env.example
├── next.config.mjs
├── package.json
├── prisma.config.ts
└── tsconfig.json
```

## Boundaries

- Public pages read data through `src/lib/queries.ts`; they do not import seed arrays as runtime content.
- Admin mutations live in `src/app/actions/` and verify Supabase user identity.
- Only `src/lib/db.ts` creates `PrismaClient`.
- Direct and wizard schemas remain separate, then converge on the contact server module. Only the contact repository accesses Prisma; its service receives data and dependencies, never HTTP transport or Prisma. Other legacy admin actions are not yet migrated.
- Shared UI primitives stay presentation-focused; database access remains server-side.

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
