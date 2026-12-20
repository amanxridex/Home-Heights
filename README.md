# Home Heights

Frontend-only real estate web application built with **React 19 + TypeScript + Vite**, featuring a **light sky-blue gradient theme** with **no pill shapes** and **no glow shades**, plus kinetic animations adapted from [`amanxridex/features-ui`](https://github.com/amanxridex/features-ui).

## Documentation
- [Quick Start Guide](./QUICK_START.md)
- [5-Minute Client Demo Walkthrough](./DEMO_WALKTHROUGH.md)

## Implemented Features
- **Sky-blue architectural design system**: Directional linear gradients, crisp `0–6px` corners (zero pills), neutral shadows only (zero glows), high-contrast typography (`Outfit` + `Inter`).
- **Signature animations adapted from `features-ui`** (`src/components/animations/`):
  - `SkyColourWash` — elliptical clip-path gradient wash, kinetic letter-by-letter masked city word, 3D pointer-leaning architectural frame, hairline progress timer.
  - `ResidenceOrbitCarousel` — GSAP-powered morphing gradient arc, orbital slide swing, opposite clip-path title wipes, Overview/Highlights tab card.
  - `NeighborhoodWordDrum` — 3D cylindrical rotating title drum between hairlines with scale-in photography.
  - Framer Motion drawer, lightbox, toast, and scroll-reveal transitions respecting `prefers-reduced-motion`.
- **Listings & Filters (`/listings`)**: Search keyword, city location, property type, price band, min/max price, sorting, active filter tags, URL query synchronization, and empty-state recovery.
- **Detail Pages (`/listings/:slug`)**: Multi-photo gallery with thumbnails and fullscreen keyboard lightbox, architectural specs, highlights, illustrative advisor card, shortlist save toggle.
- **Simulated Inquiry & Viewing Booking Flows**: Validated forms clearly labeled as local simulations persisted in `localStorage`, confirmation receipts with demo IDs, review/cancel screen at `/activity`, and 1-click **Reset Demo Data**.
- **Accessibility & Responsiveness**: Skip link, semantic landmarks, focus-visible outlines, keyboard navigation, `aria-live` status updates, mobile drawer menu, responsive grids.
- **Automated Tests**: Vitest + React Testing Library suite in `src/test/flows.test.tsx`.

## Demo Data & Simulated Content Disclosure
- All **9 property listings**, addresses, prices, and advisor names/phone numbers are **illustrative seeded demo content**.
- All **9 architectural photographs** in `public/images/` were locally generated for reliable offline demo playback.
- No backend, email service, SMS gateway, or admin interface is connected.

## Unfinished Integrations
1. Live MLS/IDX property feed & CMS
2. Backend REST/GraphQL API + database persistence
3. Email / SMS confirmations & calendar invites
4. Real-time viewing slot availability locking
5. Authentication, CRM webhook sync & admin portal
6. Interactive map search (Mapbox / Google Maps)
