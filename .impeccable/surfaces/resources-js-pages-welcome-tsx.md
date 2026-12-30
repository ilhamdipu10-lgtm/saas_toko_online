---
version: 1
slug: "resources-js-pages-welcome-tsx"
primary_target: "resources/js/pages/welcome.tsx"
related_targets: []
---

# Surface Brief: Landing Page (welcome)

- **Scope:** `resources/js/pages/welcome.tsx`, `resources/js/components/landing/*`, `resources/css/app.css`
- **Mode:** Persuade
- **Audience:** Indonesian UMKM owners (culinary, retail, fashion, daily goods) considering moving from marketplaces or manual WhatsApp chats to an owned storefront.
- **Job:** Understand Tokoku's zero-commission multi-tenant mechanism within seconds, experience a live interactive counter storefront/order ticket, test a store subdomain live, and start creating a store or visit a live demo store.
- **Proof:** Live `stats.stores`, live `featuredStores` and `demoStoreUrl` from `LandingController`, interactive storefront + owner ticket simulator with store branding presets, and transparent Starter (`Rp0`) / Pro (`Rp49.000`) / Business (`Rp149.000`) plans matching `stores/create.tsx`.
- **Constraints:** Preserve Bahasa Indonesia copy, Light Mode and Dark Mode toggle (`useAppearance`), Wayfinder routes (`dashboard`, `login`, `register`, `stores.create`), and all real product truths from `PRODUCT.md`. Never expose direction-contract labels or synthetic claims as verified customer quotes.

## Direction contract

- **THESIS:** Tokoku is the merchant's own shop counter and order board — 0% commission, instant subdomain, isolated store database, and Web-to-WhatsApp checkout — refusing the generic blue-gradient SaaS template and retro tech costumes.
- **OWN-WORLD:** Warm alabaster counter board (`#FBF8F3`) and roasted espresso dark board (`#120F0D`) paired with roasted terracotta-copper (`#9A3412` / `#EA580C` dark) and ceramic teal (`#0F766E` / `#14B8A6` dark), set in Bricolage Grotesque display and Golos Text body with 1px warm hairline dividers, dashed ticket perforations, and crisp 1px contrast-inverting controls.
- **STORY:** A merchant lands on a live two-pane counter board, types their store name to see their real subdomain plaque update, clicks products in the interactive order ticket to see Web + WhatsApp checkout at Rp0 commission, explores live stores and transparent pricing, and clicks to claim their store.
- **FIRST VIEWPORT:** Asymmetric two-column counter board (`1.08fr / 0.92fr`) under a 68px hairline top rail with Light/Dark pill switch and single primary CTA; left pane holds the Bricolage Grotesque display thesis, live subdomain claim bar, and 3-column dashed ledger strip (`0%`, `Rp0`, `Web + WA`); right pane holds the live interactive order-ticket & storefront/owner board on a `#F4EDE2` (`#1A1613` dark) tray.
- **FORM:** Papan Menu Kedai (candidate 5 of 7 grounded directions, matching `.impeccable/mocks/decision/assigned.html`), seed:f5625a38ccfc4bd5.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
