# CalcHub

Fast, free online calculators for finance, health, math, dates, and everyday life. Dark theme, mobile-first, SEO-optimized, and ad-monetization ready.

**Live site:** [calchub.io](https://calchub.io)

---

## Quick Start

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). That's it.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19, Tailwind CSS 4 |
| Language | TypeScript (strict mode) |
| Content | MDX via `@next/mdx` |
| Charts | Recharts 3 |
| Search | Fuse.js (installed, search page not yet built) |
| Package Manager | pnpm |

---

## Calculators

25 calculators across 5 categories:

### Finance (8)

| Calculator | Tier |
|-----------|------|
| Salary-to-Hourly Converter | simple |
| ROI Calculator | simple |
| Mortgage Calculator | medium |
| Tip Calculator | medium |
| Loan Calculator | medium |
| Savings Goal Calculator | medium |
| Compound Interest Calculator | complex |
| Credit Card Payoff Calculator | complex |

### Health (5)

| Calculator | Tier |
|-----------|------|
| BMI Calculator | simple |
| Ideal Weight Calculator | simple |
| Calorie Calculator | medium |
| Body Fat Percentage | medium |
| Macro Calculator | medium |

### Math (5)

| Calculator | Tier |
|-----------|------|
| Percentage Calculator | simple |
| Fraction Calculator | simple |
| Scientific Notation Converter | simple |
| GPA Calculator | medium |
| Standard Deviation Calculator | medium |

### Date (4)

| Calculator | Tier |
|-----------|------|
| Date Difference Calculator | simple |
| Time Zone Converter | simple |
| Countdown Calculator | simple |
| Age Calculator | medium |

### Lifestyle (3)

| Calculator | Tier |
|-----------|------|
| Kg-to-Lbs Converter | simple |
| Celsius-to-Fahrenheit Converter | simple |
| Discount Calculator | medium |

**Tier definitions:**
- **simple** -- results only (ResultCard)
- **medium** -- results + breakdown table (ResultTable)
- **complex** -- results + breakdown table + interactive chart (ResultChart via Recharts)

---

## Project Structure

```
calc-hub/
├── app/
│   ├── layout.tsx              # Root layout (dark theme, metadata)
│   ├── globals.css             # CSS custom properties and design tokens
│   ├── sitemap.ts              # Auto-generated sitemap from registry
│   ├── (main)/                 # Route group with Navbar + Footer
│   │   ├── layout.tsx
│   │   ├── page.tsx            # Homepage
│   │   ├── [category]/
│   │   │   ├── page.tsx        # Category listing page
│   │   │   └── [slug]/
│   │   │       ├── page.tsx    # Calculator page (SSG)
│   │   │       └── opengraph-image.tsx  # Auto-generated OG image
│   │   ├── privacy/            # Privacy policy
│   │   ├── terms/              # Terms of use
│   │   └── tools/              # All tools listing
│   └── embed/                  # Route group without chrome (for iframes)
├── calculators/
│   ├── finance/                # 8 calculators
│   ├── health/                 # 5 calculators
│   ├── math/                   # 5 calculators
│   ├── date/                   # 4 calculators
│   └── lifestyle/              # 3 calculators
│       └── [slug]/
│           ├── config.ts       # CalculatorConfig (inputs, results, calculate fn)
│           └── content.mdx     # FormulaDisplay + FAQSection content
├── components/
│   ├── calculator/
│   │   ├── CalculatorShell.tsx  # State, validation, URL sync, error boundary
│   │   ├── CalculatorLoader.tsx # Server/client bridge (functions aren't serializable)
│   │   ├── ErrorBoundary.tsx
│   │   ├── InputField.tsx       # All input types with ARIA support
│   │   ├── ResultCard.tsx
│   │   ├── ResultTable.tsx
│   │   └── ResultChart.tsx
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   └── Footer.tsx
│   ├── content/
│   │   ├── FormulaDisplay.tsx
│   │   ├── FAQSection.tsx
│   │   └── RelatedCalculators.tsx
│   ├── ads/
│   │   └── AdSlot.tsx           # AdSense-ready ad slot component
│   └── legal/
│       └── CookieConsent.tsx    # Cookie consent with localStorage
├── lib/
│   ├── registry.ts             # Server-side registry (all configs, static imports)
│   ├── registryIndex.ts        # Client-side registry (metadata only, no functions)
│   ├── format.ts               # formatResult utility for all result formats
│   └── seo.ts                  # JSON-LD structured data helpers
├── types/
│   └── calculator.ts           # CalculatorConfig, Tier, InputType, ResultFormat
├── mdx-components.tsx          # MDX component registry
├── next.config.ts              # MDX setup, CSP headers, security headers
├── tsconfig.json               # Path alias: @/* -> ./*
└── public/
    └── robots.txt              # Sitemap reference, embed disallow
```

---

## Architecture

### The CalculatorConfig Type System

Every calculator is defined by a single `CalculatorConfig` object in its `config.ts` file. This config declares everything about the calculator: metadata, inputs, results, an optional breakdown table schema, an optional chart config, the `calculate` function, and an optional `validate` function.

```
CalculatorConfig
├── name, slug, category, tier
├── metaTitle, metaDescription, keywords
├── inputs: CalculatorInput[]          # name, label, type, default, min/max, options
├── results: CalculatorResult[]        # name, label, format, primary flag
├── breakdownColumns?: BreakdownColumn[]  # medium/complex tiers
├── chartConfig?: ChartConfig             # complex tier only
├── calculate: (inputs) => CalculateResult
├── validate?: (inputs) => errors | null
└── relatedCalculators: string[]
```

### Server/Client Split

- **`lib/registry.ts`** (server-only) -- imports all full `CalculatorConfig` objects. Used by `generateStaticParams`, `generateMetadata`, and `sitemap.ts`. Contains the `calculate` functions.
- **`lib/registryIndex.ts`** (client-safe) -- imports only `RegistryEntry` metadata (name, slug, category, tier, description, keywords). No functions, safe to ship to the browser.
- **`CalculatorLoader.tsx`** -- bridges the gap. Since functions can't be serialized from server to client components, the Loader dynamically imports the right config on the client side and passes it to `CalculatorShell`.

### CalculatorShell

The `CalculatorShell` is the core client component. It handles:
- Input state management with controlled components
- Input validation (both built-in range checks and custom `validate` functions)
- URL search param sync (calculator state is encoded in query params for shareable links)
- Rendering the appropriate result components based on the calculator's tier
- Wrapping everything in an error boundary

### Route Groups

- **`(main)/`** -- standard pages with `Navbar` and `Footer`
- **`embed/`** -- chrome-free layout for embedding calculators in iframes. Has a relaxed `frame-ancestors` CSP.

### Static Generation

All calculator pages are statically generated at build time via `generateStaticParams`. The sitemap, OG images, and JSON-LD structured data are also generated from the registry.

---

## Adding a New Calculator

1. Create `calculators/[category]/[slug]/config.ts` exporting a `CalculatorConfig`:

```ts
import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "My Calculator",
  slug: "my-calculator",
  category: "math",
  tier: "simple",
  description: "Does something useful.",
  metaTitle: "My Calculator - Free Online Tool",
  metaDescription: "Calculate something quickly and for free.",
  keywords: ["calculator", "math"],
  inputs: [
    { name: "value", label: "Value", type: "number", default: 0, min: 0 },
  ],
  results: [
    { name: "result", label: "Result", format: "number", primary: true },
  ],
  calculate: (inputs) => ({
    values: { result: Number(inputs.value) * 2 },
  }),
  relatedCalculators: ["percentage-calculator"],
};
```

2. Create `calculators/[category]/[slug]/content.mdx` with formula and FAQ content.

3. Add imports to three files:
   - `lib/registry.ts` -- full config import
   - `lib/registryIndex.ts` -- metadata entry
   - `components/calculator/CalculatorLoader.tsx` -- dynamic import case

4. Done. The dynamic route `/(main)/[category]/[slug]` picks it up automatically. Sitemap, OG image, and JSON-LD are generated from the registry -- no extra wiring needed.

---

## Features

### Dark Theme
CSS custom properties defined in `globals.css`. The root `<html>` element has `class="dark"` set in the root layout.

### Accessibility
- Skip-to-content links
- `aria-live` regions for calculator results
- Radio group inputs with full keyboard navigation
- `focus-visible` styling throughout
- Semantic HTML and proper heading hierarchy

### SEO
- Static generation for all pages
- Auto-generated `sitemap.xml` from the calculator registry
- Dynamic `opengraph-image.tsx` for every calculator page
- JSON-LD structured data (breadcrumbs, FAQ schema)
- Semantic `metaTitle` and `metaDescription` per calculator

### URL State Sync
Calculator inputs are synced to URL query parameters. Users can share a link like `/finance/tip-calculator?bill=85&tipPercent=20` and the recipient sees the same calculation.

### Security
Configured in `next.config.ts`:
- Content Security Policy (separate policies for main site and embed routes)
- `X-Frame-Options: DENY` on main pages (embeds allow framing)
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` restricting camera, microphone, geolocation, payment, USB

### Ad Monetization
- `AdSlot` component ready for Google AdSense integration
- `CookieConsent` banner with localStorage persistence
- CSP allows Google ad-related domains

### Embed Support
The `/embed/` route group serves calculator pages without navigation chrome, with a relaxed CSP that allows `frame-ancestors *`. The `robots.txt` disallows crawling of embed routes.

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` | No | Google AdSense publisher ID. When set, ad slots render on calculator pages. |

---

## Scripts

```bash
pnpm dev       # Start dev server (Turbopack)
pnpm build     # Production build
pnpm start     # Serve production build
pnpm lint      # Run ESLint
```

---

## License

This is a personal project. All rights reserved.
