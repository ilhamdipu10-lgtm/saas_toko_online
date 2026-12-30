---
name: Tokoku
description: "Platform toko online multi-tenant untuk UMKM Indonesia dengan papan jualan mandiri, 0% komisi transaksi, dan checkout terhubung WhatsApp."
colors:
  alabaster-ground: "#fbf8f3"
  counter-tray: "#f4ede2"
  ticket-paper: "#ffffff"
  espresso-ink: "#181411"
  roast-muted: "#5c5248"
  hairline-sand: "#e5ddd0"
  border-stone: "#d8cfc0"
  terracotta-copper: "#9a3412"
  terracotta-bright: "#c2410c"
  ceramic-teal: "#0f766e"
  cobalt-apparel: "#1e3a8a"
  espresso-dark-ground: "#120f0d"
  espresso-dark-tray: "#1a1613"
  espresso-dark-card: "#211c18"
typography:
  display:
    fontFamily: "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 800
    lineHeight: 1.03
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "'Golos Text', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "'Golos Text', ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.05em"
rounded:
  md: "8px"
  lg: "12px"
  xl: "16px"
  pill: "9999px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "40px"
  xl: "64px"
components:
  button-primary:
    backgroundColor: "{colors.terracotta-copper}"
    textColor: "{colors.alabaster-ground}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
  button-primary-hover:
    backgroundColor: "#7c2d12"
  button-ink:
    backgroundColor: "{colors.espresso-ink}"
    textColor: "{colors.alabaster-ground}"
    rounded: "{rounded.md}"
    padding: "10px 18px"
  button-teal:
    backgroundColor: "{colors.ceramic-teal}"
    textColor: "{colors.ticket-paper}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  order-ticket:
    backgroundColor: "{colors.ticket-paper}"
    textColor: "{colors.espresso-ink}"
    rounded: "{rounded.xl}"
    padding: "20px"
---

# Design System: Tokoku

## Overview

**Creative North Star: "Papan Menu Kedai"**

Tokoku treats an independent merchant's online storefront like a tactile Indonesian neighborhood shop counter and order ticket board rather than a generic software template. Warm alabaster surfaces carry crisp typographic hierarchy in light mode, while roasted espresso grounds maintain the exact same legibility and warmth in dark mode. Every element on the marketing surface behaves like real counter material: ruled comparison ledgers, perforated dashed ticket dividers, and high-contrast ink buttons that invert cleanly on selection.

The system rejects generic blue-to-emerald SaaS gradients, zero-offset colored blur halos, decorative eyebrow pills above headings, and repetitive icon-in-box card grids. Authority comes from generous structural spacing, real interactive storefront simulation, and transparent pricing laid out with tabular clarity.

**Key Characteristics:**
- Warm alabaster light ground (`#fbf8f3`) paired with roasted espresso dark ground (`#120f0d`)
- Dual merchant accents: Terracotta Copper (`#9a3412`) for primary claims and Ceramic Teal (`#0f766e`) for active store & WhatsApp checkout flows
- Expressive *Bricolage Grotesque* display headings paired with high-legibility *Golos Text* body copy
- Dashed ticket perforations and 1px hairline sand dividers creating clear counter-board structure

## Colors

The palette pairs warm paper and espresso grounds with terracotta copper and ceramic teal accents derived from Indonesian retail counters and shop signage.

### Primary
- **Terracotta Copper** (`#9a3412`, bright `#c2410c`): Hero key emphasis, primary store-claim button, and capability index tags.

### Secondary
- **Ceramic Teal** (`#0f766e`): Active storefront header fascia, WhatsApp order receipt trigger, and featured Pro plan border/action.

### Neutral
- **Alabaster Ground** (`#fbf8f3`): Primary light canvas.
- **Counter Tray** (`#f4ede2`): Secondary light tray behind the interactive order ticket, workflow band, and footer.
- **Ticket Paper** (`#ffffff`): Elevated order ticket and pricing board surface in light mode.
- **Espresso Ink** (`#181411`): Primary light-mode typography, high-contrast nav action, and dark closing CTA ground.
- **Roast Muted** (`#5c5248`): Secondary body copy and navigation links in light mode.
- **Hairline Sand / Border Stone** (`#e5ddd0` / `#d8cfc0`): 1px structural borders and dashed ticket dividers.
- **Espresso Dark Ground / Tray / Card** (`#120f0d` / `#1a1613` / `#211c18`): Dark-mode equivalents preserving warm contrast without cold blue-gray cast.

### Named Rules
**The Counter Contrast Rule.** Active mode tabs and industry preset pills invert strictly between ink (`#181411`) and alabaster (`#fbf8f3`) across a 1px border so state changes read immediately without decorative glows.
**The No-Halo Rule.** Never apply blurred colored halos behind cards or gradient fills inside headline text; use solid ink contrast and surface elevation instead.

## Typography

**Display / Body Fonts:** Self-hosted `Bricolage Grotesque` (weights 600–800) for display headings and price figures, paired with `Golos Text` (weights 400–600) for crisp Indonesian body copy and interface labels.

### Hierarchy
- **Display** (`Bricolage Grotesque`, weight 800, 48px–60px, line-height 1.03, tracking -0.035em): Hero thesis statement.
- **Headline** (`Bricolage Grotesque`, weight 700, 30px–36px, line-height 1.15, tracking -0.02em): Section headings.
- **Title** (`Bricolage Grotesque`, weight 700, 18px–20px, line-height 1.3): Card, step, and ticket store titles.
- **Body** (`Golos Text`, weight 400–500, 14px–18px, line-height 1.6, 54ch–65ch measure): Descriptive copy, comparison rows, and FAQ answers.
- **Label** (`Golos Text`, weight 600, 12px, uppercase tracking 0.05em): Ledger column headers, capability tags, and footer group titles.

## Layout

Full-width horizontal section bands constrained to `max-w-7xl` (`1280px`) with `16px`–`40px` horizontal gutters. The hero uses an asymmetric `1.06fr / 0.94fr` split divided by a `1px` vertical hairline on desktop (`lg` breakpoint) and stacks cleanly on mobile viewports (`390px+`). Below the fold alternates between white/dark comparison tables, sticky-left ruled capability lists, 3-column horizontal workflow rails, and 3-column pricing boards.

## Elevation & Depth

Surfaces rely primarily on tonal ground stepping (`#fbf8f3` -> `#f4ede2` -> `#ffffff`) and `1px` structural borders, reserving directional offset shadows strictly for the focal interactive ticket (`0 24px 48px -20px rgba(24, 20, 17, 0.16)`), the subdomain claim input (`0 12px 28px -18px rgba(24, 20, 17, 0.22)`), and the featured Pro pricing board.

## Shapes

Restrained rounded geometry (`8px` on buttons and inner inputs, `12px` on structural cards and claim bars, `16px` on the focal order ticket) paired with crisp square-edged (`0px`) mode/preset tabs inside the ticket bar and pill (`9999px`) status badges and Light/Dark toggles. Dashed `1px` borders mark perforated ticket rows and ledger boundaries.

## Components

- **Subdomain Claim Bar**: Full-border `1.5px` espresso frame (`12px` radius) housing a borderless domain input with fixed `.saas-toko-online.test` suffix and Terracotta Copper primary button.
- **Order Ticket Board**: Elevated `16px`-radius ticket with solid store-colored fascia header, dashed menu item rows with tabular Rupiah prices, inline `-`/`+` quantity steppers, and Ceramic Teal WhatsApp preview action.
- **Light/Dark Pill Toggle**: Rounded pill switcher backed by `useAppearance` (`localStorage` + cookie) displaying Sun (`Light`) and Moon (`Dark`) states clearly on desktop and mobile headers.
- **Ruled Comparison & Specification Lists**: Full-width hairline-bordered tables and dashed-divider capability lists replacing generic card grids.

## Do's and Don'ts

### Do:
- **Do** use `tabular-nums` on all Rupiah prices, order codes, item counts, and store counts.
- **Do** maintain full `dark:` surface and text pairs (`#120f0d` / `#1a1613` / `#211c18` and `#f5efe6` / `#b5aaa0`) across every new section added to the landing page.
- **Do** keep navigation, copy, and interactive demos grounded in Indonesian UMKM workflows (COD, bank transfer, WhatsApp confirmation).

### Don't:
- **Don't** add pill eyebrows/kickers above section headings or decorative `01 / 02 / 03` numbers.
- **Don't** use gradient text fills, glowing colored drop shadows, or one-sided accent border bars.
- **Don't** replace ruled comparison or specification lists with repetitive 3x2 icon-in-box card grids.
