# Comprehensive Test Suite Design — CalcHub

**Date:** 2026-03-14
**Status:** Approved (revised after spec review)
**Scope:** Unit + Integration tests for all calculators, utilities, components, and pages

---

## 1. Overview

Add a complete testing infrastructure to CalcHub covering 4 layers: calculator logic (unit), utilities (unit), components (integration), and pages (integration). The suite prioritizes exhaustive coverage with a maintainable, growth-friendly architecture.

**Target: ~50 test files, ~425+ test cases.**

## 2. Tech Stack

| Tool | Purpose |
|------|---------|
| Vitest | Test runner (fast, native ESM/TS) |
| `@vitejs/plugin-react` | JSX transform for component tests |
| `@testing-library/react` | Component rendering and queries |
| `@testing-library/user-event` | Realistic user interaction simulation |
| `@testing-library/jest-dom` | DOM assertion matchers |
| `@vitest/coverage-v8` | Code coverage with thresholds |
| `@vitest/ui` | Browser-based test UI |
| `jsdom` | Browser environment for component tests |

## 3. File Structure

Each calculator lives in its own directory (`{slug}-calculator/config.ts`). Test files are co-located beside the source they test.

```
calc-hub/
├── vitest.config.ts                          # Shared config (aliases, globals, coverage)
├── tests/
│   └── helpers/
│       ├── calculatorTestFactory.ts           # Standard suite generator for any CalculatorConfig
│       ├── fixtures.ts                        # Reusable input fixtures organized by category
│       ├── matchers.ts                        # Custom matcher implementations
│       ├── setup.ts                           # Vitest setupFile: registers matchers via expect.extend()
│       └── renderCalculator.ts               # RTL render wrapper with useSearchParams mock
├── calculators/
│   ├── finance/
│   │   ├── mortgage-calculator/
│   │   │   ├── config.ts
│   │   │   └── config.test.ts                # Co-located test
│   │   ├── ...                               # (all 8 finance calculator directories)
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
│   │   ├── CalculatorLoader.test.tsx
│   │   ├── InputField.test.tsx
│   │   ├── ResultCard.test.tsx
│   │   ├── ResultTable.test.tsx
│   │   ├── ResultChart.test.tsx
│   │   └── ErrorBoundary.test.tsx
│   ├── layout/
│   │   ├── Navbar.test.tsx
│   │   └── Footer.test.tsx
│   ├── legal/
│   │   └── CookieConsent.test.tsx
│   ├── ads/
│   │   └── AdSlot.test.tsx
│   └── content/
│       ├── RelatedCalculators.test.tsx
│       ├── FormulaDisplay.test.tsx
│       └── FAQSection.test.tsx
│       # SearchBar.test.tsx — deferred, component does not exist yet
└── app/
    ├── (main)/
    │   ├── page.test.tsx
    │   ├── [category]/
    │   │   ├── page.test.tsx
    │   │   └── [slug]/
    │   │       └── page.test.tsx
    │   ├── tools/
    │   │   └── page.test.tsx
    │   ├── privacy/
    │   │   └── page.test.tsx
    │   └── terms/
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
4. **Result shape** — returns `{ values: Record<string, number | string> }` with at least one entry; keys are non-empty strings; values are numbers or strings
5. **Breakdown table** — medium/complex tiers produce `breakdown` array (of `BreakdownRow[]`) with consistent row shape
6. **Chart data** — complex tier produces `chartData` array (of `ChartDataPoint[]`) with valid Recharts structure
7. **Related calculators** — all slugs in `relatedCalculators` exist in the registry

Usage in each calculator test file:

```ts
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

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

### 4.3 `matchers.ts` and `setup.ts`

**`matchers.ts`** — defines custom matcher functions:

- `toBeValidResult()` — checks the return value is `{ values: Record<string, number | string> }` with at least one key, optional `breakdown` is `BreakdownRow[]`, optional `chartData` is `ChartDataPoint[]`
- `toBeValidBreakdown()` — checks array of rows with consistent column shape (each row has the same keys)

When `CalculateResult` type changes, update one matcher instead of 25 files.

**`setup.ts`** — the actual setupFiles entry point. This file imports the matchers and registers them at module level:

```ts
import { expect } from 'vitest'
import { toBeValidResult, toBeValidBreakdown } from './matchers'

expect.extend({ toBeValidResult, toBeValidBreakdown })
```

This ensures matchers are available globally in every test file via `expect(result).toBeValidResult()`. The `matchers.ts` file only exports the matcher implementations; `setup.ts` is what wires them into Vitest.

### 4.4 `renderCalculator.ts`

Wrapper around RTL `render()` that:

- Mocks `next/navigation`'s `useSearchParams` to return configurable `URLSearchParams`
- Mocks `useRouter` when navigation assertions are needed
- Returns RTL queries plus helper methods (e.g., `clickCalculate()`, `getResultValue()`)

## 5. Unit Tests — Calculator Logic (25 files, ~200+ tests)

Each of the 25 calculators gets a co-located `config.test.ts` file with:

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
- **Duration:** months-only, mixed years/months (e.g., 18 months → "1 year 6 months"), zero months, very large month values
- **Date:** valid dates via `Intl.DateTimeFormat`, leap year dates, year boundaries
- **Number:** plain integers, floats, `NaN` handling, `Infinity`
- **Unknown/missing format:** fallback to `.toString()`

### 6.2 `lib/registry.test.ts` (~20 tests)

- `getAllCalculators()` returns all 25 with correct shape
- `getCalculatorBySlug(slug)` finds each calculator, returns `undefined` for unknown slugs
- `getCalculatorsByCategory(category)` returns correct count per category (finance: 8, health: 5, math: 5, date: 4, lifestyle: 3)
- `getCategories()` returns all 5 categories
- **Slug uniqueness** — no duplicate slugs across all calculators
- **Category consistency** — each calculator's `category` field matches its directory
- **`relatedCalculators` integrity** — every slug referenced in any calculator's `relatedCalculators` exists in the registry

### 6.3 `lib/registryIndex.test.ts` (~10 tests)

- `registryIndex` has exactly 25 entries
- Every slug in `registryIndex` exists in the server-side registry (`getAllCalculators()`)
- Every calculator in the server-side registry has a corresponding entry in `registryIndex`
- No orphaned or duplicate entries

### 6.4 `lib/seo.test.ts` (~10 tests)

- `generateWebApplicationSchema()` produces valid JSON-LD with required fields
- `generateBreadcrumbSchema()` produces correct hierarchy (Home > Category > Calculator)
- Output is valid JSON when stringified
- Handles edge cases: long names, special characters in descriptions

## 7. Integration Tests — Components (13 files, ~105+ tests)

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

### 7.2 `CalculatorLoader.test.tsx` (~5 tests)

`CalculatorLoader` is the client-side bridge component (`components/calculator/CalculatorLoader.tsx`) that maps a slug to a calculator config and renders `CalculatorShell`. It is the entry point for all client-side calculator rendering.

- Valid slug renders `CalculatorShell` with correct config
- Unknown slug renders nothing (returns null)
- All 25 slugs resolve to a valid config
- Passes calculator config props through to `CalculatorShell`

### 7.3 `InputField.test.tsx` (~20 tests)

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

### 7.4 `ResultCard.test.tsx` (~8 tests)

- Renders result values with labels
- Renders formatted values using the config's result format definitions
- Handles missing/empty `values` record gracefully
- Multiple result entries all render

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

### 7.9 `Footer.test.tsx` (~3 tests)

- Renders footer links (privacy, terms)
- Links point to correct routes
- Copyright text present

### 7.10 `CookieConsent.test.tsx` (~5 tests)

- Shows banner on first visit (no localStorage entry)
- Hides after acceptance, persists `cookie-consent` to localStorage
- Doesn't show when already accepted
- Each test explicitly manages localStorage setup/teardown to prevent bleed

### 7.11 `AdSlot.test.tsx` (~5 tests)

- Renders ad markup when localStorage has `cookie-consent: 'true'`
- Renders nothing when consent is not given
- Handles ad load failures gracefully (no crash)
- Each test explicitly manages localStorage setup/teardown
- Accepts slot configuration props (size, position)

### 7.12 `RelatedCalculators.test.tsx` (~5 tests)

- Renders links to related calculators
- Handles empty `relatedCalculators` array
- Links point to correct `/{category}/{slug}` paths

### 7.13 `FormulaDisplay.test.tsx` (~3 tests)

- Renders formula content from MDX
- Handles missing/empty formula content gracefully
- Renders mathematical notation correctly

### 7.14 `FAQSection.test.tsx` (~3 tests)

- Renders FAQ questions and answers
- Handles empty FAQ list
- Expand/collapse interaction works (if applicable)

## 8. Integration Tests — Pages (8 files, ~45+ tests)

### Testing Strategy for Server Components

Next.js page components are async Server Components that may use `cookies()`, `headers()`, or other server-only APIs. Rendering them directly in jsdom (even via `await Page(...)`) is fragile — these APIs throw outside the Next.js server, leading to brittle mocking exercises rather than useful coverage.

**Approach: Separate data-fetching concerns from rendering concerns.**

1. **`generateMetadata()` tests** — call directly and assert on the returned object (pure function, no rendering needed)
2. **`generateStaticParams()` tests** — call directly and assert on the returned array (pure function)
3. **Rendered UI** — test through the child Client Components (`CalculatorShell`, `CalculatorLoader`, etc.) which already have thorough integration tests. Page-level rendering tests focus on structural assertions: which components are present/absent, correct props passed, correct links rendered.
4. **Avoid deep Server Component rendering** — do NOT attempt to `render()` the full async page component. Instead, assert on the page's exported functions and test the UI through its client boundaries.

This means page test files are thinner (focused on metadata, static params, and structural checks) while the actual UI behavior is covered by the component tests in section 7.

### 8.1 `app/(main)/page.test.tsx` — Home page (~5 tests)

- `generateMetadata()` returns correct title and description
- Page exports render without crashing (smoke test via shallow render or function call)
- Category links reference valid categories from the registry
- Calculator links reference valid slugs from the registry
- (SearchBar presence deferred — component does not exist yet)

### 8.2 `app/(main)/[category]/page.test.tsx` — Category page (~8 tests)

- Renders all calculators for a given category (e.g., finance shows 8)
- Each calculator card links to `/{category}/{slug}`
- Invalid category returns 404
- `generateStaticParams()` returns all 5 categories
- Metadata is category-specific (title, description)

### 8.3 `app/(main)/[category]/[slug]/page.test.tsx` — Calculator page (~8 tests)

Each test below specifies its approach — either testing an exported function directly or relying on client component tests from section 7.

**Direct function tests (no rendering):**
- `generateStaticParams()` returns all 25 category/slug pairs
- `generateMetadata({ params })` returns correct title, description, keywords, canonical URL for a given slug
- `generateMetadata({ params })` with invalid slug — verify behavior (404 or error)

**Registry/data integrity tests (no rendering):**
- Every slug from `generateStaticParams()` resolves via `getCalculatorBySlug()`
- Calculators with `relatedCalculators` reference valid slugs (covered by registry tests, but a cross-check here catches page-level wiring issues)

**Client component rendering (tested in section 7, not duplicated here):**
- CalculatorShell rendering, validation, URL sync → section 7.1
- Breadcrumbs, ResultCard, ResultTable, ResultChart → sections 7.4–7.6
- AdSlot consent gating → section 7.11
- MDX content (FormulaDisplay, FAQSection) → sections 7.13–7.14

**OpenGraph image:**
- OG image route function returns a valid `ImageResponse` when called with valid params

### 8.4 `app/(main)/tools/page.test.tsx` — All calculators page (~4 tests)

- Lists all 25 calculators
- Each entry links to correct route
- All categories represented
- Page renders without errors

### 8.5 `app/embed/[category]/[slug]/page.test.tsx` — Embed page (~5 tests)

- Renders calculator card only — no `Navbar`, no `Footer`
- "Powered by CalcHub" badge present, links to full page (`/{category}/{slug}`)
- No `AdSlot` rendered regardless of localStorage consent state
- Invalid slug returns 404
- Embed layout does not include navigation or footer components

### 8.6 `app/not-found.test.tsx` — 404 page (~4 tests)

- Renders friendly error message
- Has a link back to home
- Popular calculator links render and point to valid routes
- Popular links reference calculators that exist in the registry (not stale)

### 8.7 `app/(main)/privacy/page.test.tsx` — Privacy page (~3 tests)

- Renders without crashing
- Contains required privacy policy content
- Navigation links work (back to home)

### 8.8 `app/(main)/terms/page.test.tsx` — Terms page (~3 tests)

- Renders without crashing
- Contains required terms of service content
- Navigation links work (back to home)

## 9. Maintainability & Growth Patterns

### Adding a new calculator

1. Create `calculators/{category}/{slug}-calculator/config.ts`
2. Copy any existing `config.test.ts`, change the import, add domain-specific cases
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
    setupFiles: ['./tests/helpers/setup.ts'],
    include: ['**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['calculators/**', 'lib/**', 'components/**', 'app/**'],
      exclude: ['**/*.test.*', 'tests/**'],
      thresholds: {
        lines: 80,
        branches: 75,
        functions: 80,
        statements: 80,
      },
    },
  },
})
```

> **Note:** An alternative to the manual `@` alias is `vitest-tsconfig-paths`, which reads aliases directly from `tsconfig.json`. This avoids maintaining aliases in two places. Either approach works.

## 11. Dependencies to Install

```bash
pnpm add -D vitest @vitejs/plugin-react @vitest/coverage-v8 @vitest/ui \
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
| Integration — Components | 13 | ~105+ |
| Integration — Pages | 8 | ~45+ |
| **Total** | **~50** | **~425+** |

## 14. Deferred (not in scope)

- **SearchBar component** — does not exist yet. When built, add `SearchBar.test.tsx` (~12 tests) covering fuzzy search, keyboard navigation, combobox ARIA pattern, and zero-results state. Also add SearchBar assertions to home page and tools page tests.
- **E2E browser tests (Playwright)** — planned for follow-up phase after unit + integration foundation is solid.
- **CSP header testing** — embed route CSP headers are configured in `next.config.ts`, not testable via jsdom. Defer to E2E phase where headers can be asserted against actual HTTP responses.
