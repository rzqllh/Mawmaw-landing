# Design system

## Editorial direction
Ruang & Material is an internal design direction, not a rebrand. The studio's public pages use an architectural editorial layout: warm paper, deep forest, restrained brass and genuine photographs. Use thin rules and content-led composition instead of generic glass cards. Keep the existing studio mark.

- Paper and surfaces: #f7f6f2, #fffefa. Forest ink and dark studio bands: #112019. Brass #80622c on paper, #e0c28a on forest. Use the shared Tailwind tokens in `src/styles/globals.css` and semantic public aliases in `src/styles/studio.css`.
- Display: Cormorant Garamond; body and interface: Plus Jakarta Sans. Natural Indonesian copy. Mobile gutters 16–20px; desktop section canvas max-width 1376px. Use 12-column 5/7 split where content allows. Hero photo is 4:3 mobile and 3:2 desktop, with a clear internal consultation action.
- Section order: proposition, services, designer credentials, published portfolio if available, editorial articles, consultation. Portfolio and articles can be visited independently. Do not show claims, counts, customer testimonials or completed-project narratives without evidence.
- Published, draft and unavailable catalogs are distinct. Preserve CMS owner custom text; exact generic legacy strings use the curated editorial defaults. Concepts-only headings and photo labels stay truthful. Hide unavailable contact fields and avoid displaying unverified legacy contact or stat-card copy.
- Credits: label all known stock photos as illustrations. Keep photographer/source link when known, and never use a stock image as a designer portrait. The six PDF-derived reference projects start as private drafts. Only review and publish after approval.
- Consultation: one internal entry, guided or direct form, explicit success/error, preserve input on failed storage. Optional WhatsApp link only after successful wizard persistence; external message is never sent automatically. Owner must verify configured studio contact number before release.
- Motion: existing CSS and Motion. 100–180ms press/hover, 180–240ms meaningful disclosure, selection, dialog and cover transitions. No scrolljacking or hidden entrance content; honor reduced motion. No new GSAP dependency.
- Keyboard: 44px minimum controls, strong focus indicator on both paper and forest, Escape for modal close and focus restoration. Selected filters and disclosures have non-color cues.

## Admin boundary
Admin login retains its current auth contract and uses a local credited studio illustration. Protected routes and database behavior are unchanged. Owner approval of admin authorization remains a separate release gate.
