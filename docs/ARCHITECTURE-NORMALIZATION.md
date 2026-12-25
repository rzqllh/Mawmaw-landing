# Architecture normalization — Mawmaw Interior
Baseline: main `7156dd396019f2281f7d75e153ab9330c45d4ef0`. This is the production-oriented Next.js application, not the earlier `mawmaw_interior` prototype or standalone invoice tool.

## Current migration
The consultation feature uses a domain-owned public barrel, components, wizard store and Next server-action interface. Shared direct/wizard schemas and pure DTO helpers have no server dependencies. The server controller validates requests and resolves transport concerns, the business service owns ordering/rate-limit outcomes, the repository owns Prisma, and the integration owns optional notification. Env parsing is limited to the two contact integrations. Routes, root package manager, database schema, migrations and deployment remain unchanged. Existing PascalCase React wizard files are retained; new regular source files use kebab-case.

## Remaining audit
| Priority | Current path / gap | Proposed reversible next migration |
|---|---|---|
| P1 | `src/app/actions/{auth,articles,projects,services,settings,inbox,reorder}.ts`: HTTP/framework, authentication, parsing and DB writes coupled; IDs, ordering and login not consistently schema-checked. | Move one action domain at a time into existing-style controllers/services/repositories; retain Next server actions as entry; add boundary tests and preserve authorization/revalidation. |
| P1 | `src/app/api/{draft,disable-draft,health}/route.ts`: ad-hoc query parsing; health directly queries DB. | Schema-check draft query while retaining constant-time verification, safe internal redirects and original response contract; move probe to health service/repository. |
| P1 | `src/lib/db.ts`, `src/lib/supabase/{client,server,middleware}.ts`, `src/app/api/draft/route.ts`, `prisma.config.ts`: raw database/public auth/preview configuration. | Use a server-side config parser, a separately exposed browser public parser using static NEXT_PUBLIC reads, and CLI parser preserving .env.local/Next build behavior. Never bundle server secrets. |
| P2 | `src/lib/queries.ts`: all domain SQL/DTO/cache ownership combined. | Extract per-domain repositories/query services, preserve Next cache keys/tags, draft visibility and nullable fallback behavior. |
| P2 | `src/components/cards/{article,project,service}-card.tsx`, `src/components/sections/{featured-articles-section,featured-projects-section,services-section,interactive-services,hero-section,about-section}.tsx`, `src/components/ui/{article-share,reading-progress-bar}.tsx`: feature-specific files under shared UI. | Move files into article/project/services/landing domains, leaving true primitives in shared UI; app pages import domain public barrels. |
| P2 | `src/app/admin/(protected)/*/components/`: route-colocated domain forms; `src/app/globals.css`: framework-loaded global CSS. | Move domain forms into corresponding features; keep App Router special filenames and framework stylesheet entry unchanged. |
| P2 | `src/lib/validations/admin.ts`, `src/lib/*.test.ts`: admin schemas and some cross-module tests grouped by library. | Migrate schemas and unit tests with owners; keep integration/E2E in root `tests/`, add existing-route smoke tests with fixture data. |

No dummy controller/service/repository files should be introduced for UI-only features. This migration is not a claim that the whole repository has been normalized.
