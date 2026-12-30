---
version: 1
slug: "resources-js-pages-storefront-home-tsx"
primary_target: "resources/js/pages/storefront/home.tsx"
related_targets: ["resources/js/components/storefront/storefront-layout.tsx","resources/js/components/storefront/product-card.tsx"]
---

# Surface Brief: Storefront Landing Page (storefront/home)

- **Scope:** `resources/js/pages/storefront/home.tsx`, `resources/js/components/storefront/storefront-layout.tsx`, `resources/js/components/storefront/product-card.tsx`
- **Mode:** Persuade
- **Audience:** Indonesian retail and culinary shoppers visiting a merchant's independent subdomain storefront (`{subdomain}.{domain_suffix}`) on mobile or desktop.
- **Job:** Immediately recognize the store's identity and trust signals (name, tagline, address, WhatsApp, COD/transfer), inspect a featured/promo product in the opening viewport, filter by category or search, and add products directly to the cart.
- **Proof:** Live tenant branding (`tenantStore.name`, `tagline`, `description`, `whatsapp`, `address`, `primary_color`), live active products (`products`), categories (`categories`), and cart count (`cartCount`) from `HomeController` and `HandleInertiaRequests`.
- **Constraints:** Preserve `tenantStore.primary_color` as the store's accent, keep search, category filtering, `/product/{slug}` links, `/cart/add` POST action, WhatsApp floating/footer links, Light/Dark mode compatibility, and Bahasa Indonesia copy.

## Direction contract

- **THESIS:** Each merchant's storefront opens like a welcoming neighborhood counter with a real featured item ready to add to cart above the fold — refusing an empty text-only banner or generic marketplace clutter.
- **OWN-WORLD:** Inherits `Papan Menu Kedai` (`DESIGN.md`): warm alabaster `#FBF8F3` / `#F4EDE2` light surfaces and `#120F0D` / `#1A1613` dark surfaces, Bricolage Grotesque display + Golos Text body, dashed ledger rules, 1px stone borders, and contrast-inverting filter pills, accented by the merchant's own `tenantStore.primary_color`.
- **STORY:** A shopper lands on the store's subdomain, sees the store's fascia info alongside a live featured product card with immediate Tambah ke Keranjang action, filters by category or search term, and builds a cart for COD/transfer or WhatsApp checkout.
- **FIRST VIEWPORT:** Sticky 68px counter header (store mark in `primary_color`, search input, Light/Dark switch, cart count button) above an asymmetric two-column opening (`1.05fr / 0.95fr`): left pane shows store H1, `primary_color` tagline, description, and dashed store meta strip (address, WhatsApp, COD/Transfer); right `#F4EDE2` tray showcases the spotlight product card with image, badge, price, and working Tambah ke Keranjang button.
- **FORM:** Lookbook Unggulan (candidate 5 of 5 surface structures, matching `.impeccable/mocks/decision/storefront-assigned.html`), seed:ee4235c4cfc1ef8d.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
