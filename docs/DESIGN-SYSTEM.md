# Design system

## Public revamp — Japandi / soft bento / restrained glass

The approved gallery-first hierarchy remains the design owner: proposition and
real project visual, selected work, furniture references, services, designer,
journal, then consultation. This is an evolution of the studio identity, not a
rebrand. Use matte, natural surfaces and the existing mark. No faux wood texture,
stock designer portrait, invented testimonials or product prices.

### Architecture and primitives

- SSOT for the public palette remains `src/styles/studio.css`: ivory #f7f5ef,
  paper #fffefa, linen #efece3, forest #193b31, ink #18261f, pine #435950,
  clay #884729, peach #f2c6a6. Public material component aliases live in
  `src/styles/studio-material.css` after the established public stylesheet.
  Admin/theme tokens in globals remain unchanged.
- Typography: existing Plus Jakarta Sans. 3-level headline / section / body
  scale; warm, direct Indonesian and corresponding English copy.
  Avoid editorial excess, uppercase micro-labels and overlong headings.
- Shape scale: 12px inner media, 16px media/cards, 24px grouped panels,
  full radius only on controls (buttons, filter chips, navigation utilities).
  Near-flat matte surfaces with subtle line separation.
- Elevation: light, high-opacity glass only on the sticky navigation functional
  layer; a solid paper fallback, reduced-transparency support, 14px blur and
  one small shadow. Image viewer controls have separate dark solid fallbacks.
  No translucent reading cards, blanket blur or background animation.
- Bento: hero photo and text are separate purposeful surfaces; artwork is
  largest. Selected works: dominant render, companion detail panel, two real
  supporting works. Furniture uses equal cards for comparison rather than
  random mosaic. Service list has a single forest panel with a tonal group.
  Articles distinguish lead vs supporting entries. About and consultation
  are quieter matte surfaces. Whitespace groups information, not empty space.
- Responsive: same semantic DOM and routes, media first on mobile, one column
  from 899px for hero/feature/contact, two furniture columns at narrow widths,
  16px minimum margins. Do not position fixed dialogs inside a filtered
  ancestor. Respect focus, contrast, 44px targets (48px primary), 320px reflow,
  native keyboard, reduced motion and reduced transparency.
- Motion: existing CSS/React Motion only; 140ms press, 180ms hover, meaningful
  existing disclosure and cover transitions. Never animate blur or layout per
  frame. No scroll-jacking, autoplay or new animation library.
- CMS content: published, draft and unavailable remain separate. Explicitly
  configured hero image/owner custom text stays; otherwise prefer real
  published concept render, then credited stock fallback. Concept renders
  are labelled. Stock images are illustrative, not project work/inventory.
- Consultation: existing guided/direct forms, validation, focus, drafts and
  context links remain. No new data handling, order behavior or external
  message. Owner verification of production contact and publication stays gated.

### Research translated into product decisions

- Material Design 3 [design tokens](https://m3.material.io/foundations/design-tokens/overview),
  [elevation](https://m3.material.io/styles/elevation/applying-elevation),
  [motion](https://m3.material.io/styles/motion) and
  [shape/type/color roles](https://developer.android.com/develop/ui/compose/designsystems/material3):
  semantic roles, a restrained shape scale, tonal elevation, coherent state motion.
  No Material component dependency or native Android theme is installed.
- Apple HIG [Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
  and [Layout](https://developer.apple.com/design/human-interface-guidelines/layout):
  keep glass in the functional/navigation layer; content remains legible.
  This is a web interpretation, not native Apple Liquid Glass.
- NN/g [visual hierarchy](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/),
  [proximity](https://www.nngroup.com/articles/gestalt-proximity/) and
  [layer-cake scanning](https://www.nngroup.com/articles/layer-cake-pattern-scanning/):
  one focal anchor, grouped captions, descriptive headings, quiet chrome.
- Tuch et al. (2012), [visual complexity and prototypicality](https://research.google/pubs/the-role-of-visual-complexity-and-prototypicality-regarding-first-impression-of-websites-working-towards-understanding-aesthetic-judgments/):
  restrained complexity and familiar navigation before visual effects.
- W3C [WCAG 2.2](https://www.w3.org/TR/WCAG22/):
  contrast, target size, reflow, focus visibility and non-color state cues.

These are research-informed decisions, not claims of measured human eye tracking.
The local candidate still requires production build/release verification.

## Admin boundary
Admin login retains its current auth contract and uses a local credited studio illustration. Protected routes and database behavior are unchanged. Owner approval of admin authorization remains a separate release gate.
