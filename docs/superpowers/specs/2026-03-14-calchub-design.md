# CalcHub — Design Specification

**Date:** 2026-03-14
**Status:** Draft
**Author:** Human + Claude

---

## 1. Product Overview

### Identity
- **Name:** CalcHub
- **Tagline:** "Every calculator you'll ever need"
- **Positioning:** Fast, beautiful, portfolio-quality calculator hub. Dark-themed, modern design with premium UX.

### Goals (ordered by priority)
1. **Portfolio piece** — Demonstrates full-stack engineering quality (architecture, design, SEO, performance)
2. **User experience** — Best-in-class calculator UX. Users find what they need in under 5 seconds, get their result instantly.
3. **Organic traffic** — SEO-optimized pages that rank for calculator-related search queries
4. **Monetization** — Non-intrusive ad revenue via Google AdSense (single ad slot after content)

### Target Audience
No specific demographic. The target is a *moment*: "I need to calculate something right now." Users arrive from Google, get their answer, and may explore related tools. The site serves students, professionals, and general public equally — the calculator niche dictates the tone, not the audience.

### Design North Star
"Feels instant, looks premium, teaches you something — and you barely notice the ads."

---

## 2. Tech Stack

| Layer | Choice | Rationale |
|---|---|---|
| Framework | Next.js 16 (App Router) | SSG for all pages, React Server Components, excellent SEO |
| Language | TypeScript | Type-safe calculator configs, better DX |
| Styling | Tailwind CSS 4 | Dark theme, utility-first, fast iteration |
| Content | MDX | Markdown content with embedded React components |
| Charts | Recharts (complex tier only) | Lightweight, React-native charting for complex calculators |
| Hosting | Vercel (free tier) | Zero-config Next.js deployment, edge CDN |
| Analytics | Google Analytics 4 | Traffic data for monetization decisions |

### Performance Targets
| Metric | Target | Strategy |
|---|---|---|
| LCP | < 1.2s | Static generation, no server round-trips |
| CLS | 0 | Reserved ad slot dimensions, no layout shift |
| INP | < 100ms | Minimal JS, calculator logic is lightweight |

---

## 3. Project Architecture

### Directory Structure

```
calc-hub/
├── app/
│   ├── layout.tsx                    # Root layout — dark theme, nav, footer
│   ├── page.tsx                      # Homepage — hero + search + categories + directory
│   ├── tools/
│   │   └── page.tsx                  # /tools — full searchable calculator index
│   ├── [category]/
│   │   └── page.tsx                  # Category page (e.g. /finance)
│   ├── [category]/[slug]/
│   │   └── page.tsx                  # Calculator page (e.g. /finance/mortgage-calculator)
│   └── embed/[category]/[slug]/
│       └── page.tsx                  # Embeddable widget (no chrome)
├── calculators/                      # One folder per calculator
│   ├── finance/
│   │   ├── mortgage-calculator/
│   │   │   ├── config.ts             # Typed config: inputs, formula, metadata
│   │   │   └── content.mdx           # 300-500 word article
│   │   ├── compound-interest-calculator/
│   │   │   ├── config.ts
│   │   │   └── content.mdx
│   │   └── ...
│   ├── health/
│   │   └── ...
│   ├── math/
│   │   └── ...
│   ├── date/
│   │   └── ...
│   └── lifestyle/
│       └── ...
├── components/
│   ├── calculator/
│   │   ├── CalculatorShell.tsx        # Shared wrapper — renders inputs + result
│   │   ├── InputField.tsx             # Reusable input (number, select, slider, radio)
│   │   ├── ResultCard.tsx             # Primary result display
│   │   ├── ResultTable.tsx            # Medium tier — breakdown table
│   │   └── ResultChart.tsx            # Complex tier — Recharts visualization
│   ├── content/
│   │   ├── FormulaDisplay.tsx         # Renders formula in styled monospace block
│   │   ├── FAQSection.tsx             # FAQ with JSON-LD structured data
│   │   └── RelatedCalculators.tsx     # Pill links to related calculators
│   ├── layout/
│   │   ├── Navbar.tsx                 # Top nav with category links + search
│   │   ├── Footer.tsx                 # Minimal footer
│   │   ├── SearchBar.tsx              # Client-side search with autocomplete
│   │   └── CategoryCard.tsx           # Card for homepage category grid
│   └── ads/
│       └── AdSlot.tsx                 # Single lazy-loaded ad component
├── lib/
│   ├── registry.ts                    # Auto-scans all configs, builds calculator index
│   └── seo.ts                         # JSON-LD generators, meta tag helpers
├── types/
│   └── calculator.ts                  # Shared TypeScript types
└── public/
    ├── robots.txt
    └── icons/
```

### Calculator Config Schema

```typescript
// types/calculator.ts

type InputType = 'number' | 'select' | 'slider' | 'radio';
type Tier = 'simple' | 'medium' | 'complex';
type ResultFormat = 'currency' | 'percentage' | 'number' | 'duration' | 'date' | 'text';
// 'currency' → $1,234.56 | 'percentage' → 45.2% | 'number' → 1,234 | 'duration' → "3 years 2 months"
// 'date' → locale-formatted date (e.g. "Mar 2056") via Intl.DateTimeFormat | 'text' → raw string

interface InputOption {
  label: string;
  value: string | number;
}

interface CalculatorInput {
  name: string;
  label: string;
  type: InputType;
  default: number | string;      // required — sliders need an initial value. For select/radio, must match one of the option values.
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: InputOption[];       // for select/radio
  placeholder?: string;
}

interface CalculatorResult {
  name: string;
  label: string;
  format: ResultFormat;
  primary?: boolean;             // the big hero number
  color?: string;                // accent color for this result
}

// Medium/Complex tier data structures
interface BreakdownColumn {
  key: string;
  label: string;
  format: ResultFormat;
}

interface BreakdownRow {
  [key: string]: number | string;
}

interface ChartDataPoint {
  x: number | string;            // x-axis value (e.g. year, month)
  y: number;                     // y-axis value (e.g. balance, amount)
  label?: string;                // optional tooltip label
}

// Return type for calculate function — supports all three tiers
interface CalculateResult {
  values: Record<string, number | string>;   // simple tier: primary + secondary results
  breakdown?: BreakdownRow[];                // medium tier: table rows
  chartData?: ChartDataPoint[];              // complex tier: chart data points
}

interface CalculatorConfig {
  name: string;
  slug: string;                              // must be globally unique across all categories
  category: string;
  tier: Tier;
  description: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  inputs: CalculatorInput[];
  results: CalculatorResult[];
  breakdownColumns?: BreakdownColumn[];      // medium/complex: defines table columns
  chartConfig?: {                            // complex: chart display settings
    type: 'line' | 'area' | 'bar';          // chart type — line for trends, area for cumulative, bar for comparisons
    xLabel: string;
    yLabel: string;
    yFormat: ResultFormat;
  };
  calculate: (inputs: Record<string, number | string>) => CalculateResult;
  validate?: (inputs: Record<string, number | string>) => Record<string, string> | null;  // returns field → error message map, or null if valid
  relatedCalculators: string[];              // slugs (globally unique). Empty array is valid (e.g. for the first calculator built).
}
```

**Input validation:** The `validate` property on `CalculatorConfig` is an optional function. It receives the current inputs and returns either `null` (all valid) or a `Record<string, string>` mapping field names to error messages. `CalculatorShell` calls `validate` before `calculate` and renders inline errors next to the relevant inputs. This prevents division-by-zero, negative values, and other edge cases on a per-calculator basis.

**Search implementation:** `SearchBar` performs client-side fuzzy search using [Fuse.js](https://fusejs.io/) against the registry index (an in-memory array of `{name, slug, category, keywords, description}` objects generated at build time by `lib/registry.ts`). No server round-trips needed.

**Registry auto-discovery:** `lib/registry.ts` uses Node.js `fs.readdirSync` at build time to scan the `calculators/` directory tree. It dynamically imports each `config.ts` and collects metadata into a typed array. This runs in Next.js server context (during `generateStaticParams` and `generateMetadata`), so filesystem access is available. A separate lightweight `registryIndex.ts` exports only the searchable fields (name, slug, category, keywords) for client-side use in `SearchBar`.

**Shareable URL sync behavior:** Input values sync to URL query params on every `calculate` action (not on keystroke). Uses `window.history.replaceState` to avoid polluting browser history. When loading a shared URL with query params: valid params pre-fill inputs and auto-calculate; missing or invalid params fall back to the input's `default` value silently (no error state).

### Three-Tier Component System

**Simple tier** — `CalculatorShell` + `InputField[]` + `ResultCard`
- `calculate()` returns `{ values: { result: 25.5 } }` — just the primary + secondary values
- `ResultCard` renders the `primary` result as the hero number, others in a grid
- Example: BMI, Percentage, Salary to Hourly

**Medium tier** — Simple + `ResultTable`
- `calculate()` returns `{ values: {...}, breakdown: [{month: 1, payment: 1896, principal: 271, interest: 1625}, ...] }`
- `ResultTable` renders `breakdown` rows using `breakdownColumns` from config for headers and formatting
- Example: Mortgage (amortization schedule), Tip (split per person), Age (years/months/days)

**Complex tier** — Medium + `ResultChart` (Recharts)
- `calculate()` returns `{ values: {...}, breakdown: [...], chartData: [{x: 2026, y: 10000}, {x: 2027, y: 10650}, ...] }`
- `ResultChart` renders `chartData` as a line/area chart using `chartConfig` from config for axis labels and formatting
- Example: Compound Interest (growth curve), Credit Card Payoff (balance over time)

### Adding a New Calculator (under 10 minutes)

1. Create folder: `calculators/[category]/[slug]/`
2. Write `config.ts` — copy from a same-tier example, change inputs/formula/metadata
3. Write `content.mdx` — 300-500 words: how-to, formula explanation, example, 2-3 FAQs
4. Done. The registry auto-discovers it, the dynamic route renders it, sitemap includes it.

---

## 4. Page Types & Routes

### Homepage (`/`)
**Layout:** Hybrid — search-first hero + category grid + full directory

Sections (top to bottom):
1. **Nav** — CalcHub logo, category links, search button
2. **Hero** — Tagline "Every calculator you'll ever need", subtitle, prominent search bar
3. **Popular tags** — Pill links to highest-traffic calculators
4. **Category grid** — 2-column cards with emoji icons, category name, calculator count
5. **Full directory** — Each category expanded with all calculator links in a 2-column grid, "See all →" links to category pages
6. **Footer** — Minimal

### Category Page (`/[category]`)
- H1 with category name and description
- Grid of all calculators in this category (card format: name, one-line description, tier badge)
- Breadcrumb: Home > Category

### Calculator Page (`/[category]/[slug]`)
**Layout:** Single column, centered, max-width ~640px

Sections (top to bottom):
1. **Nav** (shared)
2. **Breadcrumb** — Home > Category > Calculator Name
3. **H1 title** + short description
4. **Calculator card** — Dark card with inputs (sliders, number fields, radio buttons), calculate button, result section with hero number + breakdown grid + share/copy buttons
5. **Content sections:**
   - "How to Use This Calculator" (H2)
   - "The Formula" (H2) with `FormulaDisplay` component
   - "Example" (H2) with a worked example
   - "Frequently Asked Questions" (H2) with `FAQSection` component
6. **Related calculators** — Pill links
7. **Embed this calculator** — Collapsible section with iframe code
8. **Ad slot** — Single responsive ad, after all content
9. **Footer** (shared)

### Tools Index (`/tools`)
- Full searchable/filterable list of all calculators
- Filter by category, search by name/keyword
- SEO target: "free online calculators"

### Embed Route (`/embed/[category]/[slug]`)
- Renders only the calculator card (no nav, footer, ads, content)
- "Powered by CalcHub" badge linking back to the full page
- For iframe embedding on third-party sites

---

## 5. Visual Design

### Theme
- **Dark mode only** — Background: near-black (#0d0d14), surfaces: dark gray (#12121e, #1a1a2a)
- **Accent:** Blue (#3a7bd5) for interactive elements and primary results
- **Text:** White (#f0f0f0) for headings, light gray (#aaa) for body, dim gray (#666) for secondary
- **Category colors:** Subtle per-category accent — green for finance, red for health, purple for math, yellow for date, blue for lifestyle
- **Typography:** System font stack (fast loading, consistent cross-platform)
- **Border radius:** 8px for cards, 6px for inputs, 16px for pills

### Calculator Card Design
- Dark card with subtle border (#2a2a3a)
- Slider inputs with gradient track (blue) and white handle
- Radio/select inputs as pill-style toggle buttons
- Results in a darker section at the bottom of the card
- Primary result: large (28px), blue, centered
- Secondary results: 3-column breakdown grid with colored accents
- Share/copy buttons below results

### Responsive
- Max content width: 640px on desktop (centered)
- Mobile-first: single column, full-width cards
- Nav collapses to hamburger on mobile
- Search bar full-width on mobile

---

## 6. SEO Architecture

### URL Structure
```
/                                    # Homepage
/finance                             # Category
/finance/mortgage-calculator         # Calculator
/tools                               # Full index
/embed/finance/mortgage-calculator   # Embed (noindex)
```

Phase 2 will add: `/compare/bmi-vs-body-fat` (comparison pages).

No `/calculator/` prefix. Short URLs, category as namespace.

### Meta Tags (per calculator page)
- `<title>`: `{metaTitle}` (from config, under 60 chars)
- Default template: `"{name} - Free Online Calculator | CalcHub"`
- `<meta name="description">`: `{metaDescription}` (from config, under 155 chars)
- Default template: `"Calculate {description} instantly. Free, fast, no sign-up required."`
- `<meta name="keywords">`: From config `keywords` array
- Canonical URL: `https://calchub.io/{category}/{slug}`

### Structured Data (JSON-LD)
Every calculator page includes:

1. **WebApplication** — Tells Google this is an interactive tool
2. **FAQPage** — Generated from FAQ content, enables rich snippets
3. **BreadcrumbList** — Shows breadcrumb trail in search results

### Shareable URLs
Calculator inputs sync to URL query parameters:
```
/finance/mortgage-calculator?principal=300000&rate=6.5&term=30
```
When someone opens a shared link, the calculator pre-fills with those values and auto-calculates. Every share is a potential new visitor.

### Open Graph Images
Auto-generated per calculator using `next/og`:
- Branded card with CalcHub logo, calculator name, category, and short description
- Consistent template for all calculators
- Displays in social media link previews (Twitter, Discord, WhatsApp, Slack)

### Sitemap
- Auto-generated via Next.js metadata API at build time
- Includes all calculator pages, category pages, homepage, and /tools
- Embed routes are `noindex`

### Internal Linking
- Every calculator links to 3-5 related calculators via pills
- Category pages link to all calculators in that category
- Homepage links to all categories and all calculators (directory section)
- /tools page links to everything
- Creates a dense link mesh for SEO authority distribution

---

## 7. Monetization

### Ad Strategy (UX-first)
- **Single ad slot per calculator page** — positioned after all content, before footer
- **No ads above the calculator, between inputs, or interrupting content**
- **Lazy-loaded** — ad script loads after page content, doesn't block rendering
- **Reserved dimensions** — prevents CLS (Cumulative Layout Shift)
- **Homepage:** No ads (keep it clean for portfolio impression)

### AdSense Requirements
- 300+ words of original content per calculator page (we target 300-500)
- 15-20 pages with substantial content before applying
- Apply after launching with 25 calculators

### Phase 2: Mediavine Upgrade
- Requires 50,000 sessions/month
- Higher RPMs, better ad optimization
- Plan to apply once traffic milestone is reached

### Affiliate Links (Phase 2)
- Finance calculators → Credit card, brokerage, savings account affiliate programs
- Health calculators → Supplement, fitness app affiliate programs
- Embedded naturally in content where relevant, clearly disclosed

---

## 8. Calculator Catalog (Launch — 25 calculators)

### Finance & Money (8 calculators)
| Calculator | Tier | Search Volume | Notes |
|---|---|---|---|
| Mortgage Calculator | Medium | High | Amortization table breakdown |
| Compound Interest Calculator | Complex | High | Growth curve chart |
| Loan Calculator | Medium | High | Payment breakdown table |
| Salary to Hourly Converter | Simple | High | |
| Tip Calculator | Medium | High | Split-the-bill table |
| ROI Calculator | Simple | Medium | |
| Savings Goal Calculator | Medium | Medium | Monthly contribution breakdown |
| Credit Card Payoff Calculator | Complex | Medium | Balance-over-time chart, high RPM potential |

### Health & Fitness (5 calculators)
| Calculator | Tier | Search Volume | Notes |
|---|---|---|---|
| BMI Calculator | Simple | Very High | |
| Calorie Calculator (TDEE) | Medium | High | Activity level breakdown |
| Body Fat Percentage | Medium | Medium | Multiple methods |
| Ideal Weight Calculator | Simple | Medium | |
| Macro Calculator | Medium | Medium | Protein/carb/fat split |

### Math & Education (5 calculators)
| Calculator | Tier | Search Volume | Notes |
|---|---|---|---|
| Percentage Calculator | Simple | Very High | |
| GPA Calculator | Medium | High | Semester + cumulative |
| Fraction Calculator | Simple | High | |
| Scientific Notation Converter | Simple | Medium | |
| Standard Deviation Calculator | Medium | Medium | Step-by-step breakdown |

### Date & Time (4 calculators)
| Calculator | Tier | Search Volume | Notes |
|---|---|---|---|
| Age Calculator | Medium | Very High | Years/months/days/hours breakdown |
| Date Difference Calculator | Simple | High | |
| Time Zone Converter | Simple | Medium | |
| Countdown Calculator | Simple | Medium | |

### Everyday / Lifestyle (3 calculators)
| Calculator | Tier | Search Volume | Notes |
|---|---|---|---|
| Kg to Lbs Converter | Simple | High | |
| Celsius to Fahrenheit Converter | Simple | High | |
| Discount / Sale Price Calculator | Medium | High | Multi-discount comparison table |

### Build Priority (first 10)
1. Percentage Calculator — very high volume, simple, fast win
2. BMI Calculator — very high volume, simple
3. Age Calculator — very high volume, medium (shows tier system)
4. Mortgage Calculator — high volume, high RPM, portfolio showcase
5. Tip Calculator — high volume, relatable
6. Compound Interest Calculator — high volume, complex tier showcase
7. Salary to Hourly Converter — high volume, simple
8. Calorie Calculator — high volume, medium
9. GPA Calculator — high volume, medium
10. Loan Calculator — high volume, high RPM

### Tier Distribution
- Simple: 12 calculators (Salary to Hourly, ROI, BMI, Ideal Weight, Percentage, Fraction, Scientific Notation, Date Difference, Time Zone, Countdown, Kg to Lbs, Celsius to Fahrenheit)
- Medium: 11 calculators (Mortgage, Loan, Tip, Savings Goal, Calorie, Body Fat, Macro, GPA, Standard Deviation, Age, Discount)
- Complex: 2 calculators (Compound Interest, Credit Card Payoff)

---

## 9. Discoverability Features

### Phase 1 (Launch)
- **Shareable result URLs** — Inputs encoded in query params, auto-calculate on load
- **OG images** — Auto-generated branded cards for social sharing
- **Search bar** — Client-side fuzzy search across all calculator names and keywords

### Phase 2 (Post-Launch)
- **PWA support** — manifest.json, service worker with stale-while-revalidate caching strategy, offline fallback page
- **Comparison pages** (`/compare/[slug-vs-slug]`) — Two calculators side by side with explainer content. SEO target: "X vs Y" queries (e.g. "fixed vs variable mortgage", "BMI vs body fat")
- **Embed widgets** — Iframe snippet with "Powered by CalcHub" backlink. Embed routes use permissive CSP `frame-ancestors *` header; main routes use `frame-ancestors 'none'` to prevent unauthorized framing.
- **Blog/guides** — Top-of-funnel content ("How to calculate your mortgage payment")

---

## 10. Decisions & Constraints

### Resolved Decisions
1. **Dark mode only** — No light mode, reduces complexity, strong visual identity
2. **MDX for content** — Separate from calculator config, Markdown + React components
3. **Colocated configs** — Formula function lives in the same file as the calculator config
4. **Single ad slot** — UX-first, one ad after all content per calculator page
5. **No CMS** — Content lives in the repo, version controlled
6. **Unit converters as individual pages** — Each conversion type gets its own page for SEO

### Risks
1. **Content quality** — 300-500 words per calculator × 25 = 7,500-12,500 words of content to write. Can be AI-assisted but needs human review.
2. **AdSense rejection** — If content is too thin or formulaic, Google may reject. Mitigation: ensure each calculator's content is unique and genuinely helpful.
3. **MDX build times** — 50+ MDX files may slow builds. Mitigation: Next.js incremental builds, only rebuild changed pages.
