# Comprehensive Test Suite Design — CalcHub

**Date:** 2026-03-14
**Status:** Approved
**Scope:** Unit + Integration tests for all calculators, utilities, components, and pages

---

## 1. Overview

Add a complete testing infrastructure to CalcHub covering 4 layers: calculator logic (unit), utilities (unit), components (integration), and pages (integration). The suite prioritizes exhaustive coverage with a maintainable, growth-friendly architecture.

**Target: ~46 test files, ~425+ test cases.**

## 2. Tech Stack

| Tool | Purpose |
|------|---------|
| Vitest | Test runner (fast, native ESM/TS) |
| `@vitejs/plugin-react` | JSX transform for component tests |
| `@testing-library/react` | Component rendering and queries |
| `@testing-library/user-event` | Realistic user interaction simulation |
| `@testing-library/jest-dom` | DOM assertion matchers |
| `@vitest/coverage-v8` | Code coverage with thresholds |
| `jsdom` | Browser environment for component tests |

## 3. File Structure

```
calc-hub/
├── vitest.config.ts                          # Shared config (aliases, globals, coverage)
├── tests/
│   └── helpers/
│       ├── calculatorTestFactory.ts           # Standard suite generator for any CalculatorConfig
│       ├── fixtures.ts                        # Reusable input fixtures organized by category
│       ├── matchers.ts                        # Custom matchers: toBeValidResult(), toBeValidBreakdown()
│       └── renderCalculator.ts               # RTL render wrapper with router/provider setup
├── calculators/
│   ├── finance/
│   │   ├── mortgage.ts
│   │   ├── mortgage.test.ts                  # Co-located test
│   │   ├── ...                               # (all 8 finance calculators)
│   ├── health/                               # (all 5 health calculators)
│   ├── math/                                 # (all 5 math calculators)
│   ├── date/                                 # (all 4 date calculators)
│   └── lifestyle/                            # (all 3 lifestyle calculators)
├── lib/
│   ├── format.ts
│   ├── format.test.ts
│   ├── registry.ts
│   ├── registry.test.ts
│   ├── registryIndex.ts
│   ├── registryIndex.test.ts
│   ├── seo.ts
│   └── seo.test.ts
├── components/
│   ├── calculator/
│   │   ├── CalculatorShell.test.tsx
│   │   ├── InputField.test.tsx
│   │   ├── ResultCard.test.tsx
│   │   ├── ResultTable.test.tsx
│   │   ├── ResultChart.test.tsx
│   │   └── ErrorBoundary.test.tsx
│   ├── layout/
│   │   └── Navbar.test.tsx
│   ├── legal/
│   │   └── CookieConsent.test.tsx
│   ├── content/
│   │   ├── RelatedCalculators.test.tsx
│   │   └── SearchBar.test.tsx
│   └── ...
└── app/
    ├── (main)/
    │   ├── page.test.tsx
    │   ├── [category]/
    │   │   └── page.test.tsx
    │   │   └── [slug]/
    │   │       └── page.test.tsx
    │   └── tools/
    │       └── page.test.tsx
    ├── embed/
    │   └── [category]/[slug]/
    │       └── page.test.tsx
    └── not-found.test.tsx
```

## 4. Shared Test Helpers (`tests/helpers/`)

### 4.1 `calculatorTestFactory.ts`

A factory function `runStandardSuite(config: CalculatorConfig)` that generates 8-10 automatic tests for any calculator config:

1. **Config shape** — has `name`, `description`, `category`, `slug`, `inputs`, `calculate`
2. **Input definitions** — each input has `label`, `type`, valid `defaultValue` matching its type; selects/radios have `options`
3. **Default values produce a result** — `calculate()` with all defaults returns valid `CalculateResult`, doesn't throw
4. **Result format consistency** — primary result has `label`, `value`, `format`; secondaries follow same shape
5. **Breakdown table** — medium/complex tiers produce `breakdown` array with consistent row shape
6. **Chart data** — complex tier produces `chartData` with valid Recharts structure
7. **Related calculators** — all slugs in `relatedCalculators` exist in the registry

Usage in each calculator test file:

```ts
import { mortgageCalculator } from './mortgage'
import { runStandardSuite } from '../../tests/helpers/calculatorTestFactory'

runStandardSuite(mortgageCalculator)

describe('mortgage calculator - specific cases', () => {
  // Domain-specific edge cases, boundary values, error states, known-answer tests
})
```

### 4.2 `fixtures.ts`

Reusable input fixtures organized by category. Single source of truth for test data:

```ts
export const finance = {
  validMortgageInputs: { principal: 300000, rate: 6.5, term: 30, downPayment: 60000 },
  edgeCaseZeroInterest: { principal: 100000, rate: 0, term: 15, downPayment: 0 },
  // ...
}
```

### 4.3 `matchers.ts`

Custom Vitest matchers for asserting complex shapes in one call:

- `toBeValidResult()` — checks `label`, `value`, `format` present and correctly typed
- `toBeValidBreakdown()` — checks array of rows with consistent column shape

When `CalculateResult` type changes, update one matcher instead of 25 files.

### 4.4 `renderCalculator.ts`

Wrapper around RTL `render()` that:

- Sets up Next.js router mock with configurable query params
- Provides any required context providers
- Returns RTL queries plus helper methods (e.g., `clickCalculate()`, `getResultValue()`)

## 5. Unit Tests — Calculator Logic (25 files, ~200+ tests)

Each of the 25 calculators gets a co-located `.test.ts` file with:

1. **`runStandardSuite()`** — 8-10 automatic tests from the factory
2. **Valid calculations** — known-answer tests verified against manual/external calculations
3. **Edge cases** — zero values, negative inputs, extremely large/small numbers
4. **Boundary values** — min/max of expected ranges
5. **Error states** — invalid input combinations that should produce errors or specific handling

### Calculators by category:

**Finance (8):** salary-to-hourly, roi, mortgage, tip, loan, savings-goal, compound-interest, credit-card-payoff

**Health (5):** bmi, ideal-weight, calorie, body-fat, macro

**Math (5):** percentage, fraction, scientific-notation, gpa, standard-deviation

**Date (4):** date-difference, time-zone, countdown, age

**Lifestyle (3):** kg-to-lbs, celsius-to-fahrenheit, discount

## 6. Unit Tests — Utilities (4 files, ~75+ tests)

### 6.1 `lib/format.test.ts` (~15 tests)

- **Currency:** `0`, negatives, large numbers (`1_000_000+`), decimal precision (2 places)
- **Percentage:** `0%`, `100%`, `>100%`, small decimals (`0.01%`), negatives
- **Duration:** seconds-only, mixed hours/minutes/seconds, zero, very large values
- **Date:** valid dates via `Intl.DateTimeFormat`, leap year dates, year boundaries
- **Number:** plain integers, floats, `NaN` handling, `Infinity`
- **Unknown/missing format:** fallback to `.toString()`

### 6.2 `lib/registry.test.ts` (~20 tests)

- `getAllCalculators()` returns all 25 with correct shape
- `getCalculatorBySlug(slug)` finds each calculator, returns `null` for unknown
- `getCalculatorsByCategory(category)` returns correct count per category (finance: 8, health: 5, math: 5, date: 4, lifestyle: 3)
- `getCategories()` returns all 5 categories
- **Slug uniqueness** — no duplicate slugs across all calculators
- **Category consistency** — each calculator's `category` field matches its directory
- **`relatedCalculators` integrity** — every slug referenced in any calculator's `relatedCalculators` exists in the registry

### 6.3 `lib/registryIndex.test.ts` (~10 tests)

- Client-side registry maps match server-side registry 1:1
- Every slug resolves to a valid import
- No orphaned entries (no extras, no missing)

### 6.4 `lib/seo.test.ts` (~10 tests)

- `generateWebApplicationSchema()` produces valid JSON-LD with required fields
- `generateBreadcrumbSchema()` produces correct hierarchy (Home > Category > Calculator)
- Output is valid JSON when stringified
- Handles edge cases: long names, special characters in descriptions

## 7. Integration Tests — Components (11 files, ~110+ tests)

### 7.1 `CalculatorShell.test.tsx` (~24 tests)

**Rendering:**
- Renders all inputs from config
- Shows empty result section before calculation

**Calculate button flow:**
- Inputs change → result section stays empty
- Calculate button clicked → results appear in `ResultCard`
- Shows breakdown table for medium/complex tiers
- Shows chart for complex tier

**Validation integration:**
- `validate()` returns errors → error messages render inline next to correct input fields
- `validate()` returns errors → `calculate()` is NOT called (spy confirms)
- Fix one field, resubmit → that field's error clears, remaining errors persist
- All errors cleared → calculate fires and results appear

**URL query param sync:**
- Inputs populate from URL query params on mount
- Input changes push updated params to URL
- Non-numeric params fall back to defaults
- Out-of-range values get clamped
- Missing params use defaults

**Error handling:**
- `calculate()` throws → friendly error message shown inside the shell, page doesn't crash
- Error clears when inputs change and recalculation succeeds

### 7.2 `InputField.test.tsx` (~20 tests)

**Number input:**
- Renders with label and default value
- Accepts numeric values, respects `min`/`max`/`step`
- Rejects non-numeric input

**Select input:**
- Renders all options
- Selects default value
- Fires onChange with new value

**Slider input:**
- Renders with current value display
- ArrowUp/ArrowDown increment/decrement by step
- Home key jumps to `min`, End key jumps to `max`
- Respects bounds (doesn't go below min or above max)

**Radio input:**
- Renders all options
- Default option selected
- Keyboard navigable (Enter/Space selects, Tab moves focus)

**Accessibility:**
- Labels linked to inputs via `htmlFor`/`id`
- ARIA attributes present on all input types

### 7.3 `SearchBar.test.tsx` (~12 tests)

- Renders input with combobox ARIA pattern (`role="combobox"`, `aria-expanded`, `aria-activedescendant`)
- Typing a query triggers Fuse.js fuzzy search, renders matching results
- Results list shows calculator names with category badges
- ArrowDown/ArrowUp moves highlight through results, wraps around
- Enter on highlighted result navigates to that calculator
- Escape clears results and closes dropdown
- Empty query shows no results panel
- Zero-results state shows "No calculators found" message
- Focus management — input retains focus during keyboard navigation
- Debounce/performance — rapid typing doesn't fire excessive searches

### 7.4 `ResultCard.test.tsx` (~8 tests)

- Renders primary result with label and formatted value
- Renders secondary results when provided
- Handles missing/empty results gracefully
- Formats values according to `format` field (currency, %, etc.)

### 7.5 `ResultTable.test.tsx` (~8 tests)

- Renders breakdown rows with correct columns
- Handles empty breakdown array
- Large datasets render without issues

### 7.6 `ResultChart.test.tsx` (~8 tests)

- Renders line/area/bar chart types based on config
- Handles empty `chartData`
- Renders axis labels and legend

### 7.7 `ErrorBoundary.test.tsx` (~4 tests)

- Catches child component errors, shows fallback UI
- Doesn't catch errors outside its tree
- Recovery — re-renders after error is cleared
- (Calculator-specific error handling tested in CalculatorShell)

### 7.8 `Navbar.test.tsx` (~5 tests)

- Renders all category links
- Mobile menu toggles open/close
- Active link highlighted for current route

### 7.9 `CookieConsent.test.tsx` (~5 tests)

- Shows banner on first visit (no localStorage entry)
- Hides after acceptance, persists `cookie-consent` to localStorage
- Doesn't show when already accepted
- Each test explicitly manages localStorage setup/teardown to prevent bleed

### 7.10 `RelatedCalculators.test.tsx` (~5 tests)

- Renders links to related calculators
- Handles empty `relatedCalculators` array
- Links point to correct `/{category}/{slug}` paths

### 7.11 `Footer.test.tsx` (implicit, ~3 tests)

- Renders footer links (privacy, terms)
- Links point to correct routes

## 8. Integration Tests — Pages (6 files, ~40+ tests)

### 8.1 `app/(main)/page.test.tsx` — Home page (~6 tests)

- Renders featured/popular calculators
- Category cards link to correct `/[category]` routes
- SearchBar is present and functional
- SearchBar **navigates** to a calculator page on result selection (assert `router.push`)
- Page has correct metadata (title, description)

### 8.2 `app/(main)/[category]/page.test.tsx` — Category page (~8 tests)

- Renders all calculators for a given category (e.g., finance shows 8)
- Each calculator card links to `/{category}/{slug}`
- Invalid category returns 404
- `generateStaticParams()` returns all 5 categories
- Metadata is category-specific (title, description)

### 8.3 `app/(main)/[category]/[slug]/page.test.tsx` — Calculator page (~10 tests)

- Renders the correct calculator by slug
- Breadcrumbs show Home > Category > Calculator
- Related calculators section renders when config has `relatedCalculators`
- MDX content (formulas, FAQs) renders when present
- AdSlot renders when cookie consent is given
  - Test explicitly sets `localStorage.setItem('cookie-consent', 'true')` before render
  - `afterEach` clears localStorage
  - Separate test: AdSlot does NOT render without consent
- Invalid slug returns 404
- `generateStaticParams()` returns all 25 category/slug pairs
- Metadata is calculator-specific (title, description, keywords, canonical URL)
- OpenGraph image route exists and returns valid image response

### 8.4 `app/(main)/tools/page.test.tsx` — All calculators page (~4 tests)

- Lists all 25 calculators
- SearchBar **filters the visible list in place** (assert DOM elements removed/shown, no navigation)
- Each entry links to correct route

### 8.5 `app/embed/[category]/[slug]/page.test.tsx` — Embed page (~5 tests)

- Renders calculator card only — no `Navbar`, no `Footer`
- "Powered by CalcHub" badge present, links to full page (`/{category}/{slug}`)
- No `AdSlot` rendered regardless of localStorage consent state
- Invalid slug returns 404
- CSP headers are permissive (allows iframe embedding)

### 8.6 `app/not-found.test.tsx` — 404 page (~5 tests)

- Renders friendly error message
- Has a link back to home
- SearchBar is present and functional
- Popular calculator links render and point to valid routes
- Popular links reference calculators that exist in the registry (not stale)

## 9. Maintainability & Growth Patterns

### Adding a new calculator

1. Create `calculators/{category}/{slug}.ts`
2. Copy any existing `.test.ts`, change the import, add domain-specific cases
3. `runStandardSuite()` provides 8-10 automatic tests
4. Coverage thresholds catch missing tests

### Updating `CalculateResult` type

1. Update `toBeValidResult()` matcher in `tests/helpers/matchers.ts`
2. All 25 calculator tests automatically use the updated assertion

### Test isolation

- Each test file is independent — no shared mutable state
- localStorage explicitly set up and torn down per test
- Router mocks reset between tests
- No test execution order dependencies

## 10. Vitest Configuration

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, '.'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/helpers/matchers.ts'],
    include: ['**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['calculators/**', 'lib/**', 'components/**', 'app/**'],
      exclude: ['**/*.test.*', 'tests/**'],
    },
  },
})
```

## 11. Dependencies to Install

```bash
pnpm add -D vitest @vitejs/plugin-react @vitest/coverage-v8 \
  @testing-library/react @testing-library/user-event @testing-library/jest-dom \
  jsdom
```

## 12. npm Scripts

```json
{
  "test": "vitest",
  "test:run": "vitest run",
  "test:coverage": "vitest run --coverage",
  "test:ui": "vitest --ui"
}
```

## 13. Summary

| Layer | Files | Test cases |
|-------|-------|------------|
| Unit — Calculator logic | 25 | ~200+ |
| Unit — Utilities | 4 | ~75+ |
| Integration — Components | 11 | ~110+ |
| Integration — Pages | 6 | ~40+ |
| **Total** | **~46** | **~425+** |
