# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are Indonesian UMKM owners and retail or culinary merchants (such as grocery shops, coffee roasteries, bakeries, and local apparel sellers) who currently sell through marketplace listings or manual WhatsApp chats and want their own independent online storefront without paying marketplace transaction commissions. Secondary users are the shoppers who browse those tenant storefronts, add items to cart, and complete COD or bank-transfer orders with WhatsApp confirmation.

## Product Purpose

Tokoku enables a merchant to launch and operate an independent multi-tenant online store in minutes: each store gets its own subdomain (`{subdomain}.{domain_suffix}`), an isolated database provisioned and migrated automatically via `stancl/tenancy`, a starter catalog so the storefront is never empty, product/category/order management, store branding settings (store name, tagline, description, primary color, WhatsApp number, address), and a storefront with cart and COD/transfer checkout linked to WhatsApp. Success means a prospective client understands the zero-commission ownership model immediately and creates or trials a store.

## Positioning

Unlike marketplaces that charge rising per-transaction commissions and place competing sellers side by side, or manual chat selling where orders and stock get lost, Tokoku gives every merchant an isolated database, their own subdomain storefront, and a structured web cart + checkout connected to their own WhatsApp with 0% platform transaction commission.

## Operating Context

Merchants manage their stores from the central host (`saas-toko-online.test` / `localhost` / `127.0.0.1`) via `/dashboard` and `/stores/{tenant}/*`, while customers shop on tenant subdomains (`{subdomain}.{domain_suffix}`). Merchants frequently operate from mobile phones as well as desktops, rely heavily on WhatsApp for order confirmation, and share store links in Instagram, TikTok, and Google Maps bios.

## Capabilities and Constraints

- Existing central stack: Laravel 13, PHP 8.5, Inertia.js v3 with React 19, Tailwind CSS v4, Wayfinder routes, and Fortify + Google Socialite authentication.
- Confirmed plans and pricing (must remain consistent with `stores/create.tsx`):
  - `Starter`: `Rp0` (`/ gratis selamanya`) — 1 store with subdomain, storefront + cart + checkout, product & order management, store color theme.
  - `Pro`: `Rp49.000` (`/ per bulan`) — Starter features plus promo badges, compare-at strike-through pricing, and priority support.
  - `Business`: `Rp149.000` (`/ per bulan`) — Pro features plus multi-store readiness, priority setup assistance, and advanced integration readiness.
- Landing page (`LandingController`) supplies live `stats.stores` count, up to 3 `featuredStores` (`name`, `description`, `plan`, `url`), and `demoStoreUrl` when a `demo.` tenant exists.
- Must preserve Indonesian-language product copy, Light/Dark appearance toggle (`useAppearance` hook persisting `appearance` in `localStorage` and cookie), and existing auth/store creation routes.
- Undecided / not claimed: no external third-party payment gateway integration, no custom apex-domain DNS automation claims, and no unverified customer testimonials or fabricated revenue benchmarks.

## Brand Commitments

- Brand name: **Tokoku**.
- Language: Bahasa Indonesia for all customer-facing copy.
- Visual mode commitment: must support user-selectable Light Mode and Dark Mode on the landing page via the existing `useAppearance` system.

## Evidence on Hand

- Live database-backed props from `App\Http\Controllers\LandingController`: `stats.stores`, `featuredStores`, and `demoStoreUrl`.
- Working multi-tenant storefront (`resources/js/pages/storefront/home.tsx`) and store admin panel (`resources/js/pages/store-admin/*`) in this repository.
- No verified external merchant testimonials, press logos, or real client revenue case studies exist in the repo; any illustrative showcase examples must be clearly treated/labeled as illustrative previews rather than real merchant claims.

## Product Principles

- Zero-commission merchant ownership: every store belongs to the seller (own subdomain, own database, 0% transaction cut).
- Instant readiness: a new store starts with a working database and starter products so merchants are never stuck on an empty screen.
- Indonesian commerce familiarity: combine structured web cart/checkout with WhatsApp confirmation and COD/transfer support.
- Clarity over jargon: translate multi-tenant infrastructure into tangible merchant outcomes (data safety, speed, independence).

## Accessibility & Inclusion

Support clear contrast and readability across both Light Mode and Dark Mode, keyboard navigation, accessible controls, and mobile-first responsiveness for UMKM merchants browsing on smartphones.
