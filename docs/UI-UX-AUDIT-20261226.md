# Mawmaw UI, UX and code audit

Baseline: PR #2, `95761e9b017c2b701914da66328cc08b36b0bc34`.
Design direction: existing [Design System](./DESIGN-SYSTEM.md), warm editorial interiors, forest and cream with restrained gold, Cormorant Garamond and Plus Jakarta Sans. Preserve information architecture, published content and the contact/admin workflows.

## Confirmed findings and repairs

| Priority | Finding | Repair / evidence |
| --- | --- | --- |
| P1 | Catalog read exceptions were converted to empty lists, missing results or default settings and cached for one hour. A DB interruption could look like no published content or a false 404. | Distinguish unavailable responses from real empty/missing content, sanitized logs, retry at home sections and route error boundaries. Versioned cache keys prevent previous false-empty cache reuse; defaults on transport failure do not enter the cache. |
| P1 | The wizard opened WhatsApp before persistence, lost the user's context on save failure and reset on save even if the popup was blocked. | Save before displaying a durable success state; retry stays in the wizard. WhatsApp is an explicit optional link, not an automatic new tab or sent message. |
| P1 | Existing reorder component performed writes inside a React updater, lacked rollback/locking and was never mounted in the actual projects/services admin lists. | One transaction per move, pending lock and optimism reset on failure, actual route integration, keyboard/pointer or up/down controls, validated positions, and tag invalidation. |
| P2 | Gold 700 against cream measured 2.93:1; muted text 3.54:1; bright gold focus 1.73:1. Five referenced palette tokens did not exist. | Complete the used scale, darken text/focus roles on light surfaces, retain light warm accents on dark surfaces. |
| P2 | Service tabs pointed to hidden or absent panels; desktop used an absolutely positioned description that could overlap controls with long content. | One disclosure list at all breakpoints with stable panels and expanded state, content-driven descriptions and contextual images. |
| P2 | Contact mode buttons measured 36px in the public browser, hero/content initially depended on opacity-to-visible animation, header foreground/background transitioned independently. | 44px mode controls; content visible in server markup, quiet motion, reduced motion config, coherent header contrast and tablet navigation, usable anchors. |
| P2 | Settings labels/errors were not programmatically associated. Native browser confirmations and generic dark error screens were inconsistent; article progress used the whole page including footer. | Associated IDs/error alerts, shared confirmation modal, brand-consistent errors/loading, article-relative progress. |
| P2 | A static slide progress indicator and number suggested interaction without functionality. Login copy and decorative glass were generic, not specific to the studio. | Keep real interior photography and clear CTA, remove fake slide chrome and generic admin copy, preserve the form and existing brand. |

## Validation scope

- Public live desktop baseline was inspected at 1363×936. The portfolio/article/service sections displayed fallback copy amid a separately handled data availability incident. The desktop contact mode control measured 36 CSS px. Service choice and direct form switch were checked without submitting a request. No production admin authentication or customer records were used.
- The automated CI browser fixture uses only synthetic content on the disposable PostgreSQL database, including a consultation saved locally without opening WhatsApp; the header/title/controls, responsive layout, navigation, catalog detail, genuine not-found and protected-login guard are exercised. The current PR-specific baseline captures the same fixture at 390, 768 and 1440 CSS pixels. Screenshots are synthetic test evidence, not claims of owner content or production.
- Actual protected admin accounts, mobile physical hardware and production contact delivery require owner verification. The automated ordering transaction tests and existing database repository fixture cover order behavior without touching production.

## Applied guidance

UI/UX Pro Max, Superior UI Audit, Superior UI/UX/Responsive/Accessibility, Anti-Slop, Ponytail Audit, Systematic Debugging, TDD, Superior Testing/Code Review/Performance, Verification Before Completion. Unslop by [Damir Sokolovsky / heydamir](https://github.com/heydamir/unslop), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), reviewed at commit `7b01aa91a3f0074dadc00d6d4b3d098ab12dcbfd`; its polish approach informed the audit without replacing the studio's own visual identity.
