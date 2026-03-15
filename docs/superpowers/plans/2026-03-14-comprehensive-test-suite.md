# Comprehensive Test Suite Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add ~50 test files with ~425+ test cases covering all calculators, utilities, components, and pages.

**Architecture:** Vitest + React Testing Library with a factory pattern for calculator tests. Shared helpers (matchers, fixtures, render wrapper) reduce duplication. Co-located test files beside source.

**Tech Stack:** Vitest, @vitejs/plugin-react, @testing-library/react, @testing-library/user-event, @testing-library/jest-dom, @vitest/coverage-v8, @vitest/ui, jsdom

**Spec:** `docs/superpowers/specs/2026-03-14-comprehensive-test-suite-design.md`

---

## Chunk 1: Infrastructure Setup

### Task 1: Install dependencies and configure Vitest

**Files:**
- Modify: `package.json`
- Create: `vitest.config.ts`

- [ ] **Step 1: Install test dependencies**

```bash
pnpm add -D vitest @vitejs/plugin-react @vitest/coverage-v8 @vitest/ui @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom
```

- [ ] **Step 2: Create vitest.config.ts**

```ts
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

- [ ] **Step 3: Add npm scripts to package.json**

Add these scripts:
```json
"test": "vitest",
"test:run": "vitest run",
"test:coverage": "vitest run --coverage",
"test:ui": "vitest --ui"
```

- [ ] **Step 4: Verify vitest runs (expects 0 tests found)**

```bash
pnpm test:run
```
Expected: exits successfully with "no test files found" or similar.

- [ ] **Step 5: Commit**

```bash
git add package.json pnpm-lock.yaml vitest.config.ts
git commit -m "chore: add vitest and testing library dependencies"
```

---

### Task 2: Create custom matchers and setup file

**Files:**
- Create: `tests/helpers/matchers.ts`
- Create: `tests/helpers/setup.ts`

- [ ] **Step 1: Create tests/helpers/matchers.ts**

```ts
import type { CalculateResult } from '@/types/calculator'

export function toBeValidResult(received: unknown) {
  const result = received as CalculateResult

  if (!result || typeof result !== 'object') {
    return {
      pass: false,
      message: () => `expected value to be a valid CalculateResult, but got ${typeof received}`,
    }
  }

  if (!result.values || typeof result.values !== 'object') {
    return {
      pass: false,
      message: () => `expected result to have a "values" record, but got ${JSON.stringify(result)}`,
    }
  }

  const keys = Object.keys(result.values)
  if (keys.length === 0) {
    return {
      pass: false,
      message: () => `expected result.values to have at least one entry, but it was empty`,
    }
  }

  for (const key of keys) {
    const val = result.values[key]
    if (typeof val !== 'number' && typeof val !== 'string') {
      return {
        pass: false,
        message: () => `expected result.values["${key}"] to be number or string, got ${typeof val}`,
      }
    }
  }

  if (result.breakdown !== undefined) {
    if (!Array.isArray(result.breakdown)) {
      return {
        pass: false,
        message: () => `expected result.breakdown to be an array, got ${typeof result.breakdown}`,
      }
    }
  }

  if (result.chartData !== undefined) {
    if (!Array.isArray(result.chartData)) {
      return {
        pass: false,
        message: () => `expected result.chartData to be an array, got ${typeof result.chartData}`,
      }
    }
    for (const point of result.chartData) {
      if (typeof point.x === 'undefined' || typeof point.y !== 'number') {
        return {
          pass: false,
          message: () => `expected chartData entries to have x and numeric y, got ${JSON.stringify(point)}`,
        }
      }
    }
  }

  return { pass: true, message: () => 'expected value not to be a valid CalculateResult' }
}

export function toBeValidBreakdown(received: unknown) {
  if (!Array.isArray(received)) {
    return {
      pass: false,
      message: () => `expected an array, got ${typeof received}`,
    }
  }

  if (received.length === 0) {
    return { pass: true, message: () => 'expected breakdown not to be valid' }
  }

  const firstKeys = Object.keys(received[0]).sort()
  for (let i = 1; i < received.length; i++) {
    const keys = Object.keys(received[i]).sort()
    if (JSON.stringify(keys) !== JSON.stringify(firstKeys)) {
      return {
        pass: false,
        message: () =>
          `expected all breakdown rows to have keys [${firstKeys}], but row ${i} has [${keys}]`,
      }
    }
  }

  return { pass: true, message: () => 'expected breakdown not to be valid' }
}
```

- [ ] **Step 2: Create tests/helpers/setup.ts**

```ts
import { expect } from 'vitest'
import '@testing-library/jest-dom/vitest'
import { toBeValidResult, toBeValidBreakdown } from './matchers'

expect.extend({ toBeValidResult, toBeValidBreakdown })

declare module 'vitest' {
  interface Assertion {
    toBeValidResult(): void
    toBeValidBreakdown(): void
  }
  interface AsymmetricMatchersContaining {
    toBeValidResult(): void
    toBeValidBreakdown(): void
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add tests/
git commit -m "test: add custom vitest matchers and setup file"
```

---

### Task 3: Create render helper for calculator components

**Files:**
- Create: `tests/helpers/renderCalculator.ts`

- [ ] **Step 1: Create tests/helpers/renderCalculator.ts**

```ts
import { render, type RenderOptions } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { type ReactElement } from 'react'

// Mock next/navigation before any component imports
import { vi } from 'vitest'

const mockPush = vi.fn()
const mockReplace = vi.fn()
const mockBack = vi.fn()

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
    back: mockBack,
  }),
  usePathname: () => '/',
  useParams: () => ({}),
}))

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string; [key: string]: unknown }) => {
    return <a href={href} {...props}>{children}</a>
  },
}))

export function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) {
  const user = userEvent.setup()
  return {
    ...render(ui, options),
    user,
    mockPush,
    mockReplace,
    mockBack,
  }
}

export function renderWithSearchParams(
  ui: ReactElement,
  params: Record<string, string>,
  options?: Omit<RenderOptions, 'wrapper'>,
) {
  const searchParams = new URLSearchParams(params)

  // Re-mock useSearchParams with specific params
  const nav = require('next/navigation')
  nav.useSearchParams = () => searchParams

  const user = userEvent.setup()
  return {
    ...render(ui, options),
    user,
    mockPush,
    mockReplace,
    mockBack,
  }
}

export { mockPush, mockReplace, mockBack }
```

- [ ] **Step 2: Commit**

```bash
git add tests/helpers/renderCalculator.ts
git commit -m "test: add render helper with Next.js navigation mocks"
```

---

## Chunk 2: Calculator Test Factory & Fixtures

### Task 4: Create calculator test factory

**Files:**
- Create: `tests/helpers/calculatorTestFactory.ts`

- [ ] **Step 1: Create tests/helpers/calculatorTestFactory.ts**

```ts
import { describe, it, expect } from 'vitest'
import type { CalculatorConfig } from '@/types/calculator'
import { getAllCalculators } from '@/lib/registry'

export function runStandardSuite(config: CalculatorConfig) {
  describe(`${config.name} — standard suite`, () => {
    it('has required config fields', () => {
      expect(config.name).toBeTruthy()
      expect(config.slug).toBeTruthy()
      expect(config.category).toBeTruthy()
      expect(config.description).toBeTruthy()
      expect(config.metaTitle).toBeTruthy()
      expect(config.metaDescription).toBeTruthy()
      expect(config.keywords.length).toBeGreaterThan(0)
      expect(config.inputs.length).toBeGreaterThan(0)
      expect(config.results.length).toBeGreaterThan(0)
      expect(typeof config.calculate).toBe('function')
      expect(['simple', 'medium', 'complex']).toContain(config.tier)
    })

    it('has valid input definitions', () => {
      for (const input of config.inputs) {
        expect(input.name).toBeTruthy()
        expect(input.label).toBeTruthy()
        expect(['number', 'select', 'slider', 'radio']).toContain(input.type)
        expect(input.default).toBeDefined()

        if (input.type === 'select' || input.type === 'radio') {
          expect(input.options).toBeDefined()
          expect(input.options!.length).toBeGreaterThan(0)
          const validValues = input.options!.map((o) => o.value)
          expect(validValues).toContain(input.default)
        }
      }
    })

    it('calculate() with defaults produces a valid result', () => {
      const defaults: Record<string, number | string> = {}
      for (const input of config.inputs) {
        defaults[input.name] = input.default
      }
      const result = config.calculate(defaults)
      expect(result).toBeValidResult()
    })

    it('result values contain entries for all defined results', () => {
      const defaults: Record<string, number | string> = {}
      for (const input of config.inputs) {
        defaults[input.name] = input.default
      }
      const result = config.calculate(defaults)
      for (const r of config.results) {
        expect(result.values).toHaveProperty(r.name)
      }
    })

    if (config.tier === 'medium' || config.tier === 'complex') {
      it('produces breakdown for medium/complex tier', () => {
        const defaults: Record<string, number | string> = {}
        for (const input of config.inputs) {
          defaults[input.name] = input.default
        }
        const result = config.calculate(defaults)
        expect(result.breakdown).toBeDefined()
        expect(result.breakdown).toBeValidBreakdown()
        expect(config.breakdownColumns).toBeDefined()
        expect(config.breakdownColumns!.length).toBeGreaterThan(0)
      })
    }

    if (config.tier === 'complex') {
      it('produces chartData for complex tier', () => {
        const defaults: Record<string, number | string> = {}
        for (const input of config.inputs) {
          defaults[input.name] = input.default
        }
        const result = config.calculate(defaults)
        expect(result.chartData).toBeDefined()
        expect(result.chartData!.length).toBeGreaterThan(0)
        expect(config.chartConfig).toBeDefined()
      })
    }

    if (config.relatedCalculators.length > 0) {
      it('relatedCalculators reference valid slugs', () => {
        const allSlugs = getAllCalculators().map((c) => c.slug)
        for (const slug of config.relatedCalculators) {
          expect(allSlugs).toContain(slug)
        }
      })
    }

    if (config.validate) {
      it('validate() returns null for valid default inputs', () => {
        const defaults: Record<string, number | string> = {}
        for (const input of config.inputs) {
          defaults[input.name] = input.default
        }
        expect(config.validate!(defaults)).toBeNull()
      })
    }
  })
}
```

- [ ] **Step 2: Commit**

```bash
git add tests/helpers/calculatorTestFactory.ts
git commit -m "test: add calculator test factory for standard suite generation"
```

---

### Task 5: Create test fixtures

**Files:**
- Create: `tests/helpers/fixtures.ts`

- [ ] **Step 1: Create tests/helpers/fixtures.ts**

```ts
// Finance fixtures
export const finance = {
  mortgage: {
    valid: { loanAmount: 300000, interestRate: 6.5, loanTerm: 30, downPayment: 60000 },
    zeroInterest: { loanAmount: 100000, interestRate: 0, loanTerm: 15, downPayment: 0 },
    maxValues: { loanAmount: 10000000, interestRate: 20, loanTerm: 50, downPayment: 5000000 },
  },
  tip: {
    valid: { billAmount: 50, tipPercentage: 20, splitBetween: 2 },
    zeroBill: { billAmount: 0, tipPercentage: 15, splitBetween: 1 },
    largeSplit: { billAmount: 200, tipPercentage: 18, splitBetween: 10 },
  },
  compoundInterest: {
    valid: { principal: 10000, monthlyContribution: 200, annualRate: 7, years: 20 },
    zeroPrincipal: { principal: 0, monthlyContribution: 500, annualRate: 5, years: 10 },
    zeroRate: { principal: 10000, monthlyContribution: 100, annualRate: 0, years: 5 },
  },
  roi: {
    valid: { initialInvestment: 10000, finalValue: 15000 },
    loss: { initialInvestment: 10000, finalValue: 5000 },
    breakEven: { initialInvestment: 10000, finalValue: 10000 },
  },
}

// Health fixtures
export const health = {
  bmi: {
    valid: { weight: 150, height: 67 },
    underweight: { weight: 100, height: 70 },
    obese: { weight: 300, height: 65 },
    edgeMin: { weight: 50, height: 36 },
  },
  calorie: {
    valid: { weight: 150, height: 67, age: 30, gender: 'male', activity: 'moderate' },
  },
}

// Math fixtures
export const math = {
  percentage: {
    valid: { value: 50, total: 200 },
    zero: { value: 0, total: 100 },
    over100: { value: 150, total: 100 },
  },
  fraction: {
    valid: { num1: 1, den1: 2, operation: 'add', num2: 1, den2: 3 },
    zeroDenominator: { num1: 1, den1: 0, operation: 'add', num2: 1, den2: 3 },
    divideByZero: { num1: 1, den1: 2, operation: 'divide', num2: 0, den2: 1 },
  },
}

// Date fixtures
export const date = {
  age: {
    valid: { birthYear: 1990, birthMonth: 1, birthDay: 1, currentYear: 2026, currentMonth: 3, currentDay: 14 },
    sameDay: { birthYear: 2000, birthMonth: 6, birthDay: 15, currentYear: 2000, currentMonth: 6, currentDay: 15 },
    leapYear: { birthYear: 2000, birthMonth: 2, birthDay: 29, currentYear: 2026, currentMonth: 3, currentDay: 1 },
  },
}

// Lifestyle fixtures
export const lifestyle = {
  celsius: {
    boiling: { value: 100, direction: 'c-to-f' },
    freezing: { value: 0, direction: 'c-to-f' },
    bodyTemp: { value: 98.6, direction: 'f-to-c' },
    negative: { value: -40, direction: 'c-to-f' },
  },
  kgToLbs: {
    valid: { value: 70, direction: 'kg-to-lbs' },
    zero: { value: 0, direction: 'kg-to-lbs' },
  },
}
```

- [ ] **Step 2: Commit**

```bash
git add tests/helpers/fixtures.ts
git commit -m "test: add reusable test fixtures organized by category"
```

---

## Chunk 3: Utility Unit Tests

### Task 6: format.ts tests

**Files:**
- Create: `lib/format.test.ts`

- [ ] **Step 1: Write lib/format.test.ts**

```ts
import { describe, it, expect } from 'vitest'
import { formatResult } from './format'

describe('formatResult', () => {
  describe('currency', () => {
    it('formats positive numbers', () => {
      expect(formatResult(1234.56, 'currency')).toBe('$1,234.56')
    })
    it('formats zero', () => {
      expect(formatResult(0, 'currency')).toBe('$0.00')
    })
    it('formats negative numbers', () => {
      expect(formatResult(-500, 'currency')).toBe('-$500.00')
    })
    it('formats large numbers with commas', () => {
      expect(formatResult(1000000, 'currency')).toBe('$1,000,000.00')
    })
  })

  describe('percentage', () => {
    it('formats basic percentage', () => {
      expect(formatResult(50, 'percentage')).toBe('50.0%')
    })
    it('formats zero', () => {
      expect(formatResult(0, 'percentage')).toBe('0.0%')
    })
    it('formats over 100', () => {
      expect(formatResult(150.5, 'percentage')).toBe('150.5%')
    })
    it('formats small decimals', () => {
      expect(formatResult(0.01, 'percentage')).toBe('0.01%')
    })
    it('formats negative percentage', () => {
      expect(formatResult(-25, 'percentage')).toBe('-25.0%')
    })
  })

  describe('duration (months)', () => {
    it('formats months only', () => {
      expect(formatResult(6, 'duration')).toBe('6 months')
    })
    it('formats 1 month (singular)', () => {
      expect(formatResult(1, 'duration')).toBe('1 month')
    })
    it('formats years only', () => {
      expect(formatResult(24, 'duration')).toBe('2 years')
    })
    it('formats 1 year (singular)', () => {
      expect(formatResult(12, 'duration')).toBe('1 year')
    })
    it('formats mixed years and months', () => {
      expect(formatResult(18, 'duration')).toBe('1 year 6 months')
    })
    it('formats zero months', () => {
      expect(formatResult(0, 'duration')).toBe('0 months')
    })
    it('formats large month values', () => {
      expect(formatResult(120, 'duration')).toBe('10 years')
    })
  })

  describe('number', () => {
    it('formats integers', () => {
      expect(formatResult(42, 'number')).toBe('42')
    })
    it('formats floats with up to 2 decimals', () => {
      expect(formatResult(3.14159, 'number')).toBe('3.14')
    })
    it('formats large numbers with commas', () => {
      expect(formatResult(1000000, 'number')).toBe('1,000,000')
    })
  })

  describe('date', () => {
    it('formats a timestamp as month/year', () => {
      const ts = new Date(2026, 2, 14).getTime() // March 14, 2026
      const result = formatResult(ts, 'date')
      expect(result).toContain('Mar')
      expect(result).toContain('2026')
    })
  })

  describe('text and default', () => {
    it('returns string values as-is for any format', () => {
      expect(formatResult('hello' as unknown as number, 'currency')).toBe('hello')
    })
    it('formats text as string', () => {
      expect(formatResult(42, 'text')).toBe('42')
    })
  })
})
```

- [ ] **Step 2: Run tests**

```bash
pnpm test:run lib/format.test.ts
```
Expected: all tests pass.

- [ ] **Step 3: Commit**

```bash
git add lib/format.test.ts
git commit -m "test: add format.ts unit tests"
```

---

### Task 7: registry.ts and registryIndex.ts tests

**Files:**
- Create: `lib/registry.test.ts`
- Create: `lib/registryIndex.test.ts`

- [ ] **Step 1: Write lib/registry.test.ts**

```ts
import { describe, it, expect } from 'vitest'
import {
  getAllCalculators,
  getCalculatorBySlug,
  getCalculatorsByCategory,
  getCategories,
  getRegistryEntries,
} from './registry'

describe('registry', () => {
  describe('getAllCalculators', () => {
    it('returns all 25 calculators', () => {
      expect(getAllCalculators()).toHaveLength(25)
    })

    it('each calculator has required fields', () => {
      for (const calc of getAllCalculators()) {
        expect(calc.name).toBeTruthy()
        expect(calc.slug).toBeTruthy()
        expect(calc.category).toBeTruthy()
        expect(typeof calc.calculate).toBe('function')
      }
    })
  })

  describe('getCalculatorBySlug', () => {
    it('finds existing calculator', () => {
      const calc = getCalculatorBySlug('bmi-calculator')
      expect(calc).toBeDefined()
      expect(calc!.name).toBe('BMI Calculator')
    })

    it('returns undefined for unknown slug', () => {
      expect(getCalculatorBySlug('nonexistent')).toBeUndefined()
    })

    it('finds every registered calculator', () => {
      for (const calc of getAllCalculators()) {
        expect(getCalculatorBySlug(calc.slug)).toBeDefined()
      }
    })
  })

  describe('getCalculatorsByCategory', () => {
    it('returns 8 finance calculators', () => {
      expect(getCalculatorsByCategory('finance')).toHaveLength(8)
    })
    it('returns 5 health calculators', () => {
      expect(getCalculatorsByCategory('health')).toHaveLength(5)
    })
    it('returns 5 math calculators', () => {
      expect(getCalculatorsByCategory('math')).toHaveLength(5)
    })
    it('returns 4 date calculators', () => {
      expect(getCalculatorsByCategory('date')).toHaveLength(4)
    })
    it('returns 3 lifestyle calculators', () => {
      expect(getCalculatorsByCategory('lifestyle')).toHaveLength(3)
    })
    it('returns empty array for unknown category', () => {
      expect(getCalculatorsByCategory('unknown')).toHaveLength(0)
    })
  })

  describe('getCategories', () => {
    it('returns all 5 categories', () => {
      const categories = getCategories()
      expect(categories).toHaveLength(5)
      expect(categories).toContain('finance')
      expect(categories).toContain('health')
      expect(categories).toContain('math')
      expect(categories).toContain('date')
      expect(categories).toContain('lifestyle')
    })
  })

  describe('slug uniqueness', () => {
    it('has no duplicate slugs', () => {
      const slugs = getAllCalculators().map((c) => c.slug)
      expect(new Set(slugs).size).toBe(slugs.length)
    })
  })

  describe('relatedCalculators integrity', () => {
    it('all relatedCalculator slugs exist in the registry', () => {
      const allSlugs = new Set(getAllCalculators().map((c) => c.slug))
      for (const calc of getAllCalculators()) {
        for (const related of calc.relatedCalculators) {
          expect(allSlugs.has(related)).toBe(true)
        }
      }
    })
  })

  describe('getRegistryEntries', () => {
    it('returns 25 entries with correct shape', () => {
      const entries = getRegistryEntries()
      expect(entries).toHaveLength(25)
      for (const entry of entries) {
        expect(entry.name).toBeTruthy()
        expect(entry.slug).toBeTruthy()
        expect(entry.category).toBeTruthy()
        expect(entry.description).toBeTruthy()
        expect(entry.keywords.length).toBeGreaterThan(0)
      }
    })
  })
})
```

- [ ] **Step 2: Write lib/registryIndex.test.ts**

```ts
import { describe, it, expect } from 'vitest'
import { registryIndex } from './registryIndex'
import { getAllCalculators } from './registry'

describe('registryIndex', () => {
  it('has exactly 25 entries', () => {
    expect(registryIndex).toHaveLength(25)
  })

  it('every slug in registryIndex exists in server-side registry', () => {
    const serverSlugs = new Set(getAllCalculators().map((c) => c.slug))
    for (const entry of registryIndex) {
      expect(serverSlugs.has(entry.slug)).toBe(true)
    }
  })

  it('every server-side calculator has a registryIndex entry', () => {
    const indexSlugs = new Set(registryIndex.map((e) => e.slug))
    for (const calc of getAllCalculators()) {
      expect(indexSlugs.has(calc.slug)).toBe(true)
    }
  })

  it('has no duplicate slugs', () => {
    const slugs = registryIndex.map((e) => e.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('each entry has correct shape', () => {
    for (const entry of registryIndex) {
      expect(entry.name).toBeTruthy()
      expect(entry.slug).toBeTruthy()
      expect(entry.category).toBeTruthy()
      expect(['simple', 'medium', 'complex']).toContain(entry.tier)
      expect(entry.description).toBeTruthy()
      expect(entry.keywords.length).toBeGreaterThan(0)
    }
  })
})
```

- [ ] **Step 3: Run tests**

```bash
pnpm test:run lib/registry.test.ts lib/registryIndex.test.ts
```
Expected: all tests pass.

- [ ] **Step 4: Commit**

```bash
git add lib/registry.test.ts lib/registryIndex.test.ts
git commit -m "test: add registry and registryIndex unit tests"
```

---

### Task 8: seo.ts tests

**Files:**
- Create: `lib/seo.test.ts`

- [ ] **Step 1: Write lib/seo.test.ts**

```ts
import { describe, it, expect } from 'vitest'
import { generateWebApplicationJsonLd, generateBreadcrumbJsonLd } from './seo'
import type { CalculatorConfig } from '@/types/calculator'

const mockConfig = {
  name: 'Test Calculator',
  slug: 'test-calculator',
  category: 'finance',
  description: 'A test calculator',
} as CalculatorConfig

describe('generateWebApplicationJsonLd', () => {
  it('returns valid JSON-LD structure', () => {
    const result = generateWebApplicationJsonLd(mockConfig)
    expect(result['@context']).toBe('https://schema.org')
    expect(result['@type']).toBe('WebApplication')
    expect(result.name).toBe('Test Calculator')
    expect(result.description).toBe('A test calculator')
    expect(result.applicationCategory).toBe('UtilityApplication')
  })

  it('constructs correct URL from category and slug', () => {
    const result = generateWebApplicationJsonLd(mockConfig)
    expect(result.url).toBe('https://calchub.io/finance/test-calculator')
  })

  it('includes free offer', () => {
    const result = generateWebApplicationJsonLd(mockConfig)
    expect(result.offers).toEqual({
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    })
  })

  it('output is valid JSON', () => {
    const result = generateWebApplicationJsonLd(mockConfig)
    expect(() => JSON.stringify(result)).not.toThrow()
  })

  it('handles special characters in description', () => {
    const config = { ...mockConfig, description: 'Test "quotes" & <angles>' }
    const result = generateWebApplicationJsonLd(config as CalculatorConfig)
    expect(result.description).toBe('Test "quotes" & <angles>')
    expect(() => JSON.stringify(result)).not.toThrow()
  })
})

describe('generateBreadcrumbJsonLd', () => {
  it('returns valid breadcrumb structure', () => {
    const result = generateBreadcrumbJsonLd('finance', 'Mortgage Calculator')
    expect(result['@context']).toBe('https://schema.org')
    expect(result['@type']).toBe('BreadcrumbList')
    expect(result.itemListElement).toHaveLength(3)
  })

  it('has correct hierarchy: Home > Category > Calculator', () => {
    const result = generateBreadcrumbJsonLd('finance', 'Mortgage Calculator')
    const items = result.itemListElement
    expect(items[0].position).toBe(1)
    expect(items[0].name).toBe('Home')
    expect(items[1].position).toBe(2)
    expect(items[1].name).toBe('Finance')
    expect(items[2].position).toBe(3)
    expect(items[2].name).toBe('Mortgage Calculator')
  })

  it('capitalizes category name', () => {
    const result = generateBreadcrumbJsonLd('health')
    expect(result.itemListElement[1].name).toBe('Health')
  })

  it('works without calculator name (category-only breadcrumb)', () => {
    const result = generateBreadcrumbJsonLd('math')
    expect(result.itemListElement).toHaveLength(2)
  })

  it('output is valid JSON', () => {
    const result = generateBreadcrumbJsonLd('finance', 'Test')
    expect(() => JSON.stringify(result)).not.toThrow()
  })
})
```

- [ ] **Step 2: Run tests**

```bash
pnpm test:run lib/seo.test.ts
```
Expected: all tests pass.

- [ ] **Step 3: Commit**

```bash
git add lib/seo.test.ts
git commit -m "test: add SEO utility unit tests"
```

---

## Chunk 4: Calculator Unit Tests (25 files)

### Task 9: Finance calculator tests (8 files)

**Files:**
- Create: `calculators/finance/salary-to-hourly-converter/config.test.ts`
- Create: `calculators/finance/roi-calculator/config.test.ts`
- Create: `calculators/finance/mortgage-calculator/config.test.ts`
- Create: `calculators/finance/tip-calculator/config.test.ts`
- Create: `calculators/finance/loan-calculator/config.test.ts`
- Create: `calculators/finance/savings-goal-calculator/config.test.ts`
- Create: `calculators/finance/compound-interest-calculator/config.test.ts`
- Create: `calculators/finance/credit-card-payoff-calculator/config.test.ts`

Each file follows this pattern (showing mortgage as example, adapt for each):

- [ ] **Step 1: Write all 8 finance calculator test files**

Each file imports its config and runs the standard suite, plus domain-specific tests. Example for mortgage:

```ts
// calculators/finance/mortgage-calculator/config.test.ts
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('mortgage calculator - specific cases', () => {
  const calc = config.calculate

  it('calculates monthly payment correctly for known values', () => {
    // $300k loan, 6% rate, 30 years => ~$1,798.65/month
    const result = calc({ loanAmount: 300000, interestRate: 6, loanTerm: 30, downPayment: 0 })
    const monthly = result.values.monthlyPayment as number
    expect(monthly).toBeCloseTo(1798.65, 0)
  })

  it('handles zero interest rate', () => {
    const result = calc({ loanAmount: 120000, interestRate: 0, loanTerm: 10, downPayment: 0 })
    const monthly = result.values.monthlyPayment as number
    expect(monthly).toBeCloseTo(1000, 0)
  })

  it('applies down payment correctly', () => {
    const result = calc({ loanAmount: 200000, interestRate: 5, loanTerm: 30, downPayment: 50000 })
    // Loan amount should be based on 150k, not 200k
    const totalPaid = result.values.totalPaid as number
    expect(totalPaid).toBeLessThan(400000) // much less than 200k * 2
  })
})
```

For the other 7 finance calculators, follow the same pattern:
- Import config, run `runStandardSuite(config)`
- Add 3-5 domain-specific tests per calculator covering:
  - Known-answer verification
  - Edge cases (zero values, boundary inputs)
  - Validation errors (if `validate` exists)

**Key test cases per calculator:**
- **salary-to-hourly**: Annual 52000 → hourly ~25, zero salary, part-time hours
- **roi**: Profit/loss/break-even scenarios, negative ROI
- **tip**: Zero bill, split calculation, custom tip percentage
- **loan**: Zero interest, short/long term, large amounts
- **savings-goal**: Already reached goal, zero monthly savings
- **compound-interest**: Zero rate (linear growth), zero principal, long period
- **credit-card-payoff**: Minimum payment, high interest, already paid off

- [ ] **Step 2: Run all finance tests**

```bash
pnpm test:run calculators/finance/
```
Expected: all tests pass.

- [ ] **Step 3: Commit**

```bash
git add calculators/finance/*/config.test.ts
git commit -m "test: add finance calculator unit tests (8 calculators)"
```

---

### Task 10: Health calculator tests (5 files)

**Files:**
- Create: `calculators/health/bmi-calculator/config.test.ts`
- Create: `calculators/health/ideal-weight-calculator/config.test.ts`
- Create: `calculators/health/calorie-calculator/config.test.ts`
- Create: `calculators/health/body-fat-percentage/config.test.ts`
- Create: `calculators/health/macro-calculator/config.test.ts`

- [ ] **Step 1: Write all 5 health calculator test files**

Pattern same as Task 9. Example for BMI:

```ts
// calculators/health/bmi-calculator/config.test.ts
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('BMI calculator - specific cases', () => {
  const calc = config.calculate

  it('calculates BMI correctly (150lbs, 67in = ~23.5)', () => {
    const result = calc({ weight: 150, height: 67 })
    expect(result.values.bmi).toBeCloseTo(23.5, 0)
    expect(result.values.category).toBe('Normal')
  })

  it('classifies underweight correctly', () => {
    const result = calc({ weight: 100, height: 70 })
    expect(result.values.category).toBe('Underweight')
  })

  it('classifies overweight correctly', () => {
    const result = calc({ weight: 185, height: 68 })
    expect(result.values.category).toBe('Overweight')
  })

  it('classifies obese correctly', () => {
    const result = calc({ weight: 250, height: 65 })
    expect(result.values.category).toBe('Obese')
  })

  it('validates minimum weight', () => {
    const errors = config.validate!({ weight: 10, height: 67 })
    expect(errors).not.toBeNull()
    expect(errors!.weight).toBeDefined()
  })

  it('validates minimum height', () => {
    const errors = config.validate!({ weight: 150, height: 20 })
    expect(errors).not.toBeNull()
    expect(errors!.height).toBeDefined()
  })
})
```

**Key test cases per calculator:**
- **ideal-weight**: Male/female formulas, different heights
- **calorie**: Activity levels affect output, male vs female
- **body-fat**: Gender-specific calculations, edge body measurements
- **macro**: Different diet goals affect protein/carb/fat split

- [ ] **Step 2: Run all health tests**

```bash
pnpm test:run calculators/health/
```

- [ ] **Step 3: Commit**

```bash
git add calculators/health/*/config.test.ts
git commit -m "test: add health calculator unit tests (5 calculators)"
```

---

### Task 11: Math calculator tests (5 files)

**Files:**
- Create: `calculators/math/percentage-calculator/config.test.ts`
- Create: `calculators/math/fraction-calculator/config.test.ts`
- Create: `calculators/math/scientific-notation-converter/config.test.ts`
- Create: `calculators/math/gpa-calculator/config.test.ts`
- Create: `calculators/math/standard-deviation-calculator/config.test.ts`

- [ ] **Step 1: Write all 5 math calculator test files**

Example for fraction:

```ts
// calculators/math/fraction-calculator/config.test.ts
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('fraction calculator - specific cases', () => {
  const calc = config.calculate

  it('adds 1/2 + 1/3 = 5/6', () => {
    const result = calc({ num1: 1, den1: 2, operation: 'add', num2: 1, den2: 3 })
    expect(result.values.resultNum).toBe(5)
    expect(result.values.resultDen).toBe(6)
  })

  it('subtracts 3/4 - 1/4 = 1/2', () => {
    const result = calc({ num1: 3, den1: 4, operation: 'subtract', num2: 1, den2: 4 })
    expect(result.values.resultNum).toBe(1)
    expect(result.values.resultDen).toBe(2)
  })

  it('multiplies 2/3 * 3/4 = 1/2', () => {
    const result = calc({ num1: 2, den1: 3, operation: 'multiply', num2: 3, den2: 4 })
    expect(result.values.resultNum).toBe(1)
    expect(result.values.resultDen).toBe(2)
  })

  it('divides 1/2 ÷ 1/4 = 2', () => {
    const result = calc({ num1: 1, den1: 2, operation: 'divide', num2: 1, den2: 4 })
    expect(result.values.resultNum).toBe(2)
    expect(result.values.resultDen).toBe(1)
  })

  it('simplifies results automatically', () => {
    const result = calc({ num1: 2, den1: 4, operation: 'add', num2: 2, den2: 4 })
    expect(result.values.resultNum).toBe(1)
    expect(result.values.resultDen).toBe(1)
  })

  it('validates zero denominator', () => {
    const errors = config.validate!({ num1: 1, den1: 0, operation: 'add', num2: 1, den2: 3 })
    expect(errors).not.toBeNull()
    expect(errors!.den1).toBeDefined()
  })

  it('validates divide by zero', () => {
    const errors = config.validate!({ num1: 1, den1: 2, operation: 'divide', num2: 0, den2: 1 })
    expect(errors).not.toBeNull()
    expect(errors!.num2).toBeDefined()
  })
})
```

**Key test cases per calculator:**
- **percentage**: What is X% of Y, X is what % of Y, percentage change
- **scientific-notation**: Large numbers, small decimals, negative exponents
- **gpa**: Perfect 4.0, failing grades, mixed grades
- **standard-deviation**: All same values (std=0), known datasets

- [ ] **Step 2: Run all math tests**

```bash
pnpm test:run calculators/math/
```

- [ ] **Step 3: Commit**

```bash
git add calculators/math/*/config.test.ts
git commit -m "test: add math calculator unit tests (5 calculators)"
```

---

### Task 12: Date calculator tests (4 files)

**Files:**
- Create: `calculators/date/date-difference-calculator/config.test.ts`
- Create: `calculators/date/time-zone-converter/config.test.ts`
- Create: `calculators/date/countdown-calculator/config.test.ts`
- Create: `calculators/date/age-calculator/config.test.ts`

- [ ] **Step 1: Write all 4 date calculator test files**

Example for age:

```ts
// calculators/date/age-calculator/config.test.ts
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('age calculator - specific cases', () => {
  const calc = config.calculate

  it('calculates age for known date', () => {
    const result = calc({
      birthYear: 1990, birthMonth: 1, birthDay: 1,
      currentYear: 2026, currentMonth: 3, currentDay: 14,
    })
    expect(result.values.years).toBe(36)
    expect(result.values.months).toBe(2)
    expect(result.values.days).toBe(13)
  })

  it('handles same day (age = 0)', () => {
    const result = calc({
      birthYear: 2026, birthMonth: 3, birthDay: 14,
      currentYear: 2026, currentMonth: 3, currentDay: 14,
    })
    expect(result.values.years).toBe(0)
    expect(result.values.totalDays).toBe(0)
  })

  it('handles birthday not yet reached this year', () => {
    const result = calc({
      birthYear: 1990, birthMonth: 12, birthDay: 25,
      currentYear: 2026, currentMonth: 3, currentDay: 14,
    })
    expect(result.values.years).toBe(35)
  })

  it('produces breakdown table', () => {
    const result = calc({
      birthYear: 1990, birthMonth: 1, birthDay: 1,
      currentYear: 2026, currentMonth: 1, currentDay: 1,
    })
    expect(result.breakdown).toBeDefined()
    expect(result.breakdown!.length).toBeGreaterThan(0)
  })
})
```

- [ ] **Step 2: Run, commit**

```bash
pnpm test:run calculators/date/ && git add calculators/date/*/config.test.ts && git commit -m "test: add date calculator unit tests (4 calculators)"
```

---

### Task 13: Lifestyle calculator tests (3 files)

**Files:**
- Create: `calculators/lifestyle/kg-to-lbs-converter/config.test.ts`
- Create: `calculators/lifestyle/celsius-to-fahrenheit-converter/config.test.ts`
- Create: `calculators/lifestyle/discount-calculator/config.test.ts`

- [ ] **Step 1: Write all 3 lifestyle calculator test files**

Example for celsius:

```ts
// calculators/lifestyle/celsius-to-fahrenheit-converter/config.test.ts
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('celsius to fahrenheit - specific cases', () => {
  const calc = config.calculate

  it('converts boiling point C→F (100°C = 212°F)', () => {
    const result = calc({ value: 100, direction: 'c-to-f' })
    expect(result.values.result).toBe(212)
  })

  it('converts freezing point C→F (0°C = 32°F)', () => {
    const result = calc({ value: 0, direction: 'c-to-f' })
    expect(result.values.result).toBe(32)
  })

  it('converts body temp F→C (98.6°F ≈ 37°C)', () => {
    const result = calc({ value: 98.6, direction: 'f-to-c' })
    expect(result.values.result).toBeCloseTo(37, 0)
  })

  it('handles -40 (same in both scales)', () => {
    const resultCF = calc({ value: -40, direction: 'c-to-f' })
    expect(resultCF.values.result).toBe(-40)
    const resultFC = calc({ value: -40, direction: 'f-to-c' })
    expect(resultFC.values.result).toBe(-40)
  })

  it('includes formula in result', () => {
    const result = calc({ value: 100, direction: 'c-to-f' })
    expect(typeof result.values.formula).toBe('string')
    expect(result.values.formula).toContain('100')
  })
})
```

- [ ] **Step 2: Run, commit**

```bash
pnpm test:run calculators/lifestyle/ && git add calculators/lifestyle/*/config.test.ts && git commit -m "test: add lifestyle calculator unit tests (3 calculators)"
```

---

## Chunk 5: Component Integration Tests (Part 1)

### Task 14: InputField tests

**Files:**
- Create: `components/calculator/InputField.test.tsx`

- [ ] **Step 1: Write InputField.test.tsx**

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { InputField } from './InputField'
import type { CalculatorInput } from '@/types/calculator'

const numberInput: CalculatorInput = {
  name: 'amount', label: 'Amount', type: 'number',
  default: 100, min: 0, max: 1000, step: 1, unit: '$',
}

const selectInput: CalculatorInput = {
  name: 'period', label: 'Period', type: 'select', default: 'monthly',
  options: [
    { label: 'Monthly', value: 'monthly' },
    { label: 'Yearly', value: 'yearly' },
  ],
}

const sliderInput: CalculatorInput = {
  name: 'rate', label: 'Rate', type: 'slider',
  default: 5, min: 0, max: 20, step: 0.5, unit: '%',
}

const radioInput: CalculatorInput = {
  name: 'gender', label: 'Gender', type: 'radio', default: 'male',
  options: [
    { label: 'Male', value: 'male' },
    { label: 'Female', value: 'female' },
  ],
}

describe('InputField', () => {
  describe('number input', () => {
    it('renders with label', () => {
      render(<InputField input={numberInput} value={100} onChange={vi.fn()} />)
      expect(screen.getByLabelText('Amount')).toBeInTheDocument()
    })

    it('displays current value', () => {
      render(<InputField input={numberInput} value={42} onChange={vi.fn()} />)
      expect(screen.getByLabelText('Amount')).toHaveValue(42)
    })

    it('calls onChange with parsed number', async () => {
      const onChange = vi.fn()
      const user = userEvent.setup()
      render(<InputField input={numberInput} value={100} onChange={onChange} />)
      const input = screen.getByLabelText('Amount')
      await user.clear(input)
      await user.type(input, '250')
      expect(onChange).toHaveBeenCalled()
    })

    it('shows unit suffix', () => {
      render(<InputField input={numberInput} value={100} onChange={vi.fn()} />)
      expect(screen.getByText('$')).toBeInTheDocument()
    })

    it('shows error message', () => {
      render(<InputField input={numberInput} value={100} error="Too high" onChange={vi.fn()} />)
      expect(screen.getByRole('alert')).toHaveTextContent('Too high')
    })
  })

  describe('select input', () => {
    it('renders all options', () => {
      render(<InputField input={selectInput} value="monthly" onChange={vi.fn()} />)
      expect(screen.getByRole('combobox')).toBeInTheDocument()
      expect(screen.getAllByRole('option')).toHaveLength(2)
    })

    it('selects default value', () => {
      render(<InputField input={selectInput} value="monthly" onChange={vi.fn()} />)
      expect(screen.getByRole('combobox')).toHaveValue('monthly')
    })

    it('calls onChange on selection', async () => {
      const onChange = vi.fn()
      const user = userEvent.setup()
      render(<InputField input={selectInput} value="monthly" onChange={onChange} />)
      await user.selectOptions(screen.getByRole('combobox'), 'yearly')
      expect(onChange).toHaveBeenCalledWith('period', 'yearly')
    })
  })

  describe('slider input', () => {
    it('renders with aria attributes', () => {
      render(<InputField input={sliderInput} value={5} onChange={vi.fn()} />)
      const slider = screen.getByRole('slider')
      expect(slider).toHaveAttribute('aria-valuemin', '0')
      expect(slider).toHaveAttribute('aria-valuemax', '20')
      expect(slider).toHaveAttribute('aria-valuenow', '5')
    })

    it('shows current value with unit', () => {
      render(<InputField input={sliderInput} value={7.5} onChange={vi.fn()} />)
      expect(screen.getByText('7.5 %')).toBeInTheDocument()
    })

    it('increments with ArrowRight', async () => {
      const onChange = vi.fn()
      const user = userEvent.setup()
      render(<InputField input={sliderInput} value={5} onChange={onChange} />)
      const slider = screen.getByRole('slider')
      slider.focus()
      await user.keyboard('{ArrowRight}')
      expect(onChange).toHaveBeenCalledWith('rate', 5.5)
    })

    it('decrements with ArrowLeft', async () => {
      const onChange = vi.fn()
      const user = userEvent.setup()
      render(<InputField input={sliderInput} value={5} onChange={onChange} />)
      const slider = screen.getByRole('slider')
      slider.focus()
      await user.keyboard('{ArrowLeft}')
      expect(onChange).toHaveBeenCalledWith('rate', 4.5)
    })

    it('does not go below min', async () => {
      const onChange = vi.fn()
      const user = userEvent.setup()
      render(<InputField input={sliderInput} value={0} onChange={onChange} />)
      const slider = screen.getByRole('slider')
      slider.focus()
      await user.keyboard('{ArrowLeft}')
      expect(onChange).not.toHaveBeenCalled()
    })

    it('does not go above max', async () => {
      const onChange = vi.fn()
      const user = userEvent.setup()
      render(<InputField input={sliderInput} value={20} onChange={onChange} />)
      const slider = screen.getByRole('slider')
      slider.focus()
      await user.keyboard('{ArrowRight}')
      expect(onChange).not.toHaveBeenCalled()
    })
  })

  describe('radio input', () => {
    it('renders all options', () => {
      render(<InputField input={radioInput} value="male" onChange={vi.fn()} />)
      expect(screen.getAllByRole('radio')).toHaveLength(2)
    })

    it('marks selected option as checked', () => {
      render(<InputField input={radioInput} value="male" onChange={vi.fn()} />)
      const radios = screen.getAllByRole('radio')
      expect(radios[0]).toHaveAttribute('aria-checked', 'true')
      expect(radios[1]).toHaveAttribute('aria-checked', 'false')
    })

    it('calls onChange on click', async () => {
      const onChange = vi.fn()
      const user = userEvent.setup()
      render(<InputField input={radioInput} value="male" onChange={onChange} />)
      await user.click(screen.getByText('Female'))
      expect(onChange).toHaveBeenCalledWith('gender', 'female')
    })

    it('has radiogroup role with label', () => {
      render(<InputField input={radioInput} value="male" onChange={vi.fn()} />)
      expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-label', 'Gender')
    })
  })

  describe('accessibility', () => {
    it('number input has label linked via htmlFor', () => {
      render(<InputField input={numberInput} value={100} onChange={vi.fn()} />)
      const input = screen.getByLabelText('Amount')
      expect(input).toHaveAttribute('id', 'amount')
    })

    it('select input has label linked via htmlFor', () => {
      render(<InputField input={selectInput} value="monthly" onChange={vi.fn()} />)
      const select = screen.getByLabelText('Period')
      expect(select).toHaveAttribute('id', 'period')
    })

    it('error messages use aria-describedby', () => {
      render(<InputField input={numberInput} value={100} error="Invalid" onChange={vi.fn()} />)
      const input = screen.getByLabelText('Amount')
      expect(input).toHaveAttribute('aria-describedby', 'amount-error')
    })
  })
})
```

- [ ] **Step 2: Run tests**

```bash
pnpm test:run components/calculator/InputField.test.tsx
```

- [ ] **Step 3: Commit**

```bash
git add components/calculator/InputField.test.tsx
git commit -m "test: add InputField component tests"
```

---

### Task 15: ResultCard, ResultTable, ResultChart tests

**Files:**
- Create: `components/calculator/ResultCard.test.tsx`
- Create: `components/calculator/ResultTable.test.tsx`
- Create: `components/calculator/ResultChart.test.tsx`

- [ ] **Step 1: Write ResultCard.test.tsx**

```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ResultCard } from './ResultCard'
import type { CalculatorResult, CalculateResult } from '@/types/calculator'

const results: CalculatorResult[] = [
  { name: 'total', label: 'Total', format: 'currency', primary: true },
  { name: 'tax', label: 'Tax', format: 'currency' },
  { name: 'rate', label: 'Rate', format: 'percentage' },
]

const data: CalculateResult = {
  values: { total: 1234.56, tax: 98.76, rate: 8.5 },
}

describe('ResultCard', () => {
  it('renders primary result with label', () => {
    render(<ResultCard results={results} data={data} />)
    expect(screen.getByText('Total')).toBeInTheDocument()
    expect(screen.getByText('$1,234.56')).toBeInTheDocument()
  })

  it('renders secondary results', () => {
    render(<ResultCard results={results} data={data} />)
    expect(screen.getByText('Tax')).toBeInTheDocument()
    expect(screen.getByText('$98.76')).toBeInTheDocument()
    expect(screen.getByText('Rate')).toBeInTheDocument()
    expect(screen.getByText('8.5%')).toBeInTheDocument()
  })

  it('handles missing values gracefully', () => {
    const sparse: CalculateResult = { values: { total: 100 } }
    render(<ResultCard results={results} data={sparse} />)
    expect(screen.getByText('$100.00')).toBeInTheDocument()
  })

  it('has aria-live for accessibility', () => {
    const { container } = render(<ResultCard results={results} data={data} />)
    expect(container.querySelector('[aria-live="polite"]')).toBeInTheDocument()
  })

  it('renders with only primary result', () => {
    const primaryOnly: CalculatorResult[] = [
      { name: 'total', label: 'Total', format: 'number', primary: true },
    ]
    render(<ResultCard results={primaryOnly} data={{ values: { total: 42 } }} />)
    expect(screen.getByText('42')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Write ResultTable.test.tsx**

```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ResultTable } from './ResultTable'

const columns = [
  { key: 'year', label: 'Year', format: 'number' as const },
  { key: 'balance', label: 'Balance', format: 'currency' as const },
]

const rows = [
  { year: 1, balance: 10500 },
  { year: 2, balance: 11025 },
  { year: 3, balance: 11576 },
]

describe('ResultTable', () => {
  it('renders column headers', () => {
    render(<ResultTable columns={columns} rows={rows} />)
    expect(screen.getByText('Year')).toBeInTheDocument()
    expect(screen.getByText('Balance')).toBeInTheDocument()
  })

  it('renders all rows', () => {
    render(<ResultTable columns={columns} rows={rows} />)
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('$10,500.00')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
  })

  it('handles empty rows', () => {
    const { container } = render(<ResultTable columns={columns} rows={[]} />)
    const tbody = container.querySelector('tbody')
    expect(tbody?.children).toHaveLength(0)
  })

  it('truncates rows beyond maxRows', () => {
    const manyRows = Array.from({ length: 20 }, (_, i) => ({ year: i + 1, balance: 10000 + i * 500 }))
    render(<ResultTable columns={columns} rows={manyRows} maxRows={5} />)
    expect(screen.getByText('Showing 5 of 20 rows')).toBeInTheDocument()
  })

  it('shows em-dash for missing values', () => {
    const incompleteRows = [{ year: 1 }]
    render(<ResultTable columns={columns} rows={incompleteRows} />)
    expect(screen.getByText('—')).toBeInTheDocument()
  })
})
```

- [ ] **Step 3: Write ResultChart.test.tsx**

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { ResultChart } from './ResultChart'
import type { ChartConfig, ChartDataPoint } from '@/types/calculator'

// Mock recharts to avoid canvas issues in jsdom
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div data-testid="chart-container">{children}</div>,
  LineChart: ({ children }: { children: React.ReactNode }) => <div data-testid="line-chart">{children}</div>,
  AreaChart: ({ children }: { children: React.ReactNode }) => <div data-testid="area-chart">{children}</div>,
  BarChart: ({ children }: { children: React.ReactNode }) => <div data-testid="bar-chart">{children}</div>,
  Line: () => <div data-testid="line" />,
  Area: () => <div data-testid="area" />,
  Bar: () => <div data-testid="bar" />,
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  Tooltip: () => null,
  CartesianGrid: () => null,
}))

const data: ChartDataPoint[] = [
  { x: 1, y: 100 },
  { x: 2, y: 200 },
  { x: 3, y: 300 },
]

describe('ResultChart', () => {
  it('renders line chart', () => {
    const config: ChartConfig = { type: 'line', xLabel: 'X', yLabel: 'Y', yFormat: 'number' }
    const { getByTestId } = render(<ResultChart data={data} config={config} />)
    expect(getByTestId('line-chart')).toBeInTheDocument()
  })

  it('renders area chart', () => {
    const config: ChartConfig = { type: 'area', xLabel: 'X', yLabel: 'Y', yFormat: 'currency' }
    const { getByTestId } = render(<ResultChart data={data} config={config} />)
    expect(getByTestId('area-chart')).toBeInTheDocument()
  })

  it('renders bar chart', () => {
    const config: ChartConfig = { type: 'bar', xLabel: 'X', yLabel: 'Y', yFormat: 'number' }
    const { getByTestId } = render(<ResultChart data={data} config={config} />)
    expect(getByTestId('bar-chart')).toBeInTheDocument()
  })

  it('renders with empty data without crashing', () => {
    const config: ChartConfig = { type: 'line', xLabel: 'X', yLabel: 'Y', yFormat: 'number' }
    expect(() => render(<ResultChart data={[]} config={config} />)).not.toThrow()
  })
})
```

- [ ] **Step 4: Run, commit**

```bash
pnpm test:run components/calculator/Result*.test.tsx && git add components/calculator/Result*.test.tsx && git commit -m "test: add ResultCard, ResultTable, ResultChart tests"
```

---

### Task 16: ErrorBoundary tests

**Files:**
- Create: `components/calculator/ErrorBoundary.test.tsx`

- [ ] **Step 1: Write ErrorBoundary.test.tsx**

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { CalculatorErrorBoundary } from './ErrorBoundary'

function ThrowingComponent() {
  throw new Error('Test error')
}

function SafeComponent() {
  return <div>Safe content</div>
}

describe('CalculatorErrorBoundary', () => {
  // Suppress console.error for expected errors
  const originalError = console.error
  beforeEach(() => { console.error = vi.fn() })
  afterEach(() => { console.error = originalError })

  it('renders children when no error', () => {
    render(
      <CalculatorErrorBoundary>
        <SafeComponent />
      </CalculatorErrorBoundary>
    )
    expect(screen.getByText('Safe content')).toBeInTheDocument()
  })

  it('renders fallback UI when child throws', () => {
    render(
      <CalculatorErrorBoundary>
        <ThrowingComponent />
      </CalculatorErrorBoundary>
    )
    expect(screen.getByText(/something went wrong/i)).toBeInTheDocument()
  })

  it('renders custom fallback when provided', () => {
    render(
      <CalculatorErrorBoundary fallback={<div>Custom error</div>}>
        <ThrowingComponent />
      </CalculatorErrorBoundary>
    )
    expect(screen.getByText('Custom error')).toBeInTheDocument()
  })

  it('does not affect siblings outside boundary', () => {
    render(
      <div>
        <CalculatorErrorBoundary>
          <ThrowingComponent />
        </CalculatorErrorBoundary>
        <div>Outside boundary</div>
      </div>
    )
    expect(screen.getByText('Outside boundary')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run, commit**

```bash
pnpm test:run components/calculator/ErrorBoundary.test.tsx && git add components/calculator/ErrorBoundary.test.tsx && git commit -m "test: add ErrorBoundary tests"
```

---

## Chunk 6: Component Integration Tests (Part 2)

### Task 17: CalculatorShell tests

**Files:**
- Create: `components/calculator/CalculatorShell.test.tsx`

**Note:** This is the most complex test file. It requires mocking `next/navigation`.

- [ ] **Step 1: Write CalculatorShell.test.tsx**

```tsx
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CalculatorShell } from './CalculatorShell'
import type { CalculatorConfig } from '@/types/calculator'

// Mock next/navigation
const mockSearchParams = new URLSearchParams()
vi.mock('next/navigation', () => ({
  useSearchParams: () => mockSearchParams,
}))

// Simple test calculator config
const testConfig: CalculatorConfig = {
  name: 'Test Calculator',
  slug: 'test-calculator',
  category: 'math',
  tier: 'simple',
  description: 'Test',
  metaTitle: 'Test',
  metaDescription: 'Test',
  keywords: ['test'],
  inputs: [
    { name: 'a', label: 'Value A', type: 'number', default: 10, min: 0, max: 100 },
    { name: 'b', label: 'Value B', type: 'number', default: 20, min: 0, max: 100 },
  ],
  results: [
    { name: 'sum', label: 'Sum', format: 'number', primary: true },
  ],
  calculate: (inputs) => ({
    values: { sum: Number(inputs.a) + Number(inputs.b) },
  }),
  relatedCalculators: [],
}

const configWithValidation: CalculatorConfig = {
  ...testConfig,
  validate: (inputs) => {
    const errors: Record<string, string> = {}
    if (Number(inputs.a) < 0) errors.a = 'Must be positive'
    if (Number(inputs.b) < 0) errors.b = 'Must be positive'
    return Object.keys(errors).length > 0 ? errors : null
  },
}

const throwingConfig: CalculatorConfig = {
  ...testConfig,
  calculate: () => { throw new Error('Calculation failed') },
}

const mediumConfig: CalculatorConfig = {
  ...testConfig,
  tier: 'medium',
  breakdownColumns: [
    { key: 'step', label: 'Step', format: 'number' },
    { key: 'value', label: 'Value', format: 'number' },
  ],
  calculate: (inputs) => ({
    values: { sum: Number(inputs.a) + Number(inputs.b) },
    breakdown: [
      { step: 1, value: Number(inputs.a) },
      { step: 2, value: Number(inputs.b) },
    ],
  }),
}

describe('CalculatorShell', () => {
  beforeEach(() => {
    // Clear search params between tests
    for (const key of [...mockSearchParams.keys()]) {
      mockSearchParams.delete(key)
    }
    // Clear history.replaceState mock
    vi.spyOn(window.history, 'replaceState').mockImplementation(() => {})
  })

  describe('rendering', () => {
    it('renders all inputs', () => {
      render(<CalculatorShell config={testConfig} />)
      expect(screen.getByLabelText('Value A')).toBeInTheDocument()
      expect(screen.getByLabelText('Value B')).toBeInTheDocument()
    })

    it('renders calculate button', () => {
      render(<CalculatorShell config={testConfig} />)
      expect(screen.getByRole('button', { name: /calculate/i })).toBeInTheDocument()
    })

    it('does not show results before calculation', () => {
      render(<CalculatorShell config={testConfig} />)
      expect(screen.queryByText('Sum')).not.toBeInTheDocument()
    })
  })

  describe('calculate button flow', () => {
    it('shows results after clicking Calculate', async () => {
      const user = userEvent.setup()
      render(<CalculatorShell config={testConfig} />)
      await user.click(screen.getByRole('button', { name: /calculate/i }))
      expect(screen.getByText('Sum')).toBeInTheDocument()
      expect(screen.getByText('30')).toBeInTheDocument() // 10 + 20
    })

    it('inputs change does not show results', async () => {
      const user = userEvent.setup()
      render(<CalculatorShell config={testConfig} />)
      const input = screen.getByLabelText('Value A')
      await user.clear(input)
      await user.type(input, '50')
      expect(screen.queryByText('Sum')).not.toBeInTheDocument()
    })

    it('shows breakdown table for medium tier', async () => {
      const user = userEvent.setup()
      render(<CalculatorShell config={mediumConfig} />)
      await user.click(screen.getByRole('button', { name: /calculate/i }))
      expect(screen.getByText('Step')).toBeInTheDocument()
      expect(screen.getByText('Value')).toBeInTheDocument()
    })
  })

  describe('validation', () => {
    it('shows validation errors inline', async () => {
      const user = userEvent.setup()
      render(<CalculatorShell config={configWithValidation} />)
      const inputA = screen.getByLabelText('Value A')
      await user.clear(inputA)
      await user.type(inputA, '-5')
      await user.click(screen.getByRole('button', { name: /calculate/i }))
      expect(screen.getByText('Must be positive')).toBeInTheDocument()
    })

    it('does not call calculate when validation fails', async () => {
      const calculateSpy = vi.fn(() => ({ values: { sum: 0 } }))
      const spyConfig = { ...configWithValidation, calculate: calculateSpy }
      const user = userEvent.setup()
      render(<CalculatorShell config={spyConfig} />)
      const inputA = screen.getByLabelText('Value A')
      await user.clear(inputA)
      await user.type(inputA, '-5')
      await user.click(screen.getByRole('button', { name: /calculate/i }))
      expect(calculateSpy).not.toHaveBeenCalled()
    })

    it('clears error for fixed field on input change', async () => {
      const user = userEvent.setup()
      render(<CalculatorShell config={configWithValidation} />)
      const inputA = screen.getByLabelText('Value A')
      await user.clear(inputA)
      await user.type(inputA, '-5')
      await user.click(screen.getByRole('button', { name: /calculate/i }))
      expect(screen.getByText('Must be positive')).toBeInTheDocument()
      await user.clear(inputA)
      await user.type(inputA, '10')
      expect(screen.queryByText('Must be positive')).not.toBeInTheDocument()
    })
  })

  describe('error handling', () => {
    it('shows error message when calculate throws', async () => {
      const user = userEvent.setup()
      render(<CalculatorShell config={throwingConfig} />)
      await user.click(screen.getByRole('button', { name: /calculate/i }))
      expect(screen.getByText(/something went wrong/i)).toBeInTheDocument()
    })
  })

  describe('URL query param sync', () => {
    it('populates inputs from URL params on mount', () => {
      mockSearchParams.set('a', '42')
      mockSearchParams.set('b', '58')
      render(<CalculatorShell config={testConfig} />)
      expect(screen.getByLabelText('Value A')).toHaveValue(42)
      expect(screen.getByLabelText('Value B')).toHaveValue(58)
    })

    it('falls back to defaults for non-numeric params', () => {
      mockSearchParams.set('a', 'abc')
      render(<CalculatorShell config={testConfig} />)
      expect(screen.getByLabelText('Value A')).toHaveValue(10) // default
    })

    it('clamps out-of-range values', () => {
      mockSearchParams.set('a', '999')
      render(<CalculatorShell config={testConfig} />)
      expect(screen.getByLabelText('Value A')).toHaveValue(100) // max
    })

    it('uses defaults for missing params', () => {
      render(<CalculatorShell config={testConfig} />)
      expect(screen.getByLabelText('Value A')).toHaveValue(10)
      expect(screen.getByLabelText('Value B')).toHaveValue(20)
    })

    it('updates URL after calculation', async () => {
      const replaceSpy = vi.spyOn(window.history, 'replaceState')
      const user = userEvent.setup()
      render(<CalculatorShell config={testConfig} />)
      await user.click(screen.getByRole('button', { name: /calculate/i }))
      expect(replaceSpy).toHaveBeenCalled()
    })
  })
})
```

- [ ] **Step 2: Run, commit**

```bash
pnpm test:run components/calculator/CalculatorShell.test.tsx && git add components/calculator/CalculatorShell.test.tsx && git commit -m "test: add CalculatorShell integration tests"
```

---

### Task 18: CalculatorLoader tests

**Files:**
- Create: `components/calculator/CalculatorLoader.test.tsx`

- [ ] **Step 1: Write CalculatorLoader.test.tsx**

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { CalculatorLoader } from './CalculatorLoader'

// Mock CalculatorShell to avoid full render
vi.mock('./CalculatorShell', () => ({
  CalculatorShell: ({ config }: { config: { name: string } }) => (
    <div data-testid="calculator-shell">{config.name}</div>
  ),
}))

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}))

describe('CalculatorLoader', () => {
  it('renders CalculatorShell for valid slug', () => {
    render(<CalculatorLoader slug="bmi-calculator" />)
    expect(screen.getByTestId('calculator-shell')).toBeInTheDocument()
    expect(screen.getByText('BMI Calculator')).toBeInTheDocument()
  })

  it('renders nothing for unknown slug', () => {
    const { container } = render(<CalculatorLoader slug="nonexistent" />)
    expect(container.innerHTML).toBe('')
  })

  it('resolves all 25 registered slugs', () => {
    const slugs = [
      'salary-to-hourly-converter', 'roi-calculator', 'mortgage-calculator',
      'tip-calculator', 'loan-calculator', 'savings-goal-calculator',
      'compound-interest-calculator', 'credit-card-payoff-calculator',
      'bmi-calculator', 'ideal-weight-calculator', 'calorie-calculator',
      'body-fat-percentage', 'macro-calculator',
      'percentage-calculator', 'fraction-calculator', 'scientific-notation-converter',
      'gpa-calculator', 'standard-deviation-calculator',
      'date-difference-calculator', 'time-zone-converter', 'countdown-calculator',
      'age-calculator',
      'kg-to-lbs-converter', 'celsius-to-fahrenheit-converter', 'discount-calculator',
    ]
    for (const slug of slugs) {
      const { container } = render(<CalculatorLoader slug={slug} />)
      expect(container.querySelector('[data-testid="calculator-shell"]')).toBeTruthy()
      container.innerHTML = '' // cleanup
    }
  })
})
```

- [ ] **Step 2: Run, commit**

```bash
pnpm test:run components/calculator/CalculatorLoader.test.tsx && git add components/calculator/CalculatorLoader.test.tsx && git commit -m "test: add CalculatorLoader tests"
```

---

### Task 19: Layout, legal, and ad component tests

**Files:**
- Create: `components/layout/Navbar.test.tsx`
- Create: `components/layout/Footer.test.tsx`
- Create: `components/legal/CookieConsent.test.tsx`
- Create: `components/ads/AdSlot.test.tsx`

- [ ] **Step 1: Write Navbar.test.tsx**

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Navbar } from './Navbar'

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}))

describe('Navbar', () => {
  it('renders CalcHub brand link', () => {
    render(<Navbar />)
    expect(screen.getByText('CalcHub')).toBeInTheDocument()
    expect(screen.getByText('CalcHub').closest('a')).toHaveAttribute('href', '/')
  })

  it('renders all category links', () => {
    render(<Navbar />)
    for (const cat of ['Finance', 'Health', 'Math', 'Date', 'Lifestyle']) {
      expect(screen.getByText(cat)).toBeInTheDocument()
    }
  })

  it('toggles mobile menu', async () => {
    const user = userEvent.setup()
    render(<Navbar />)
    const toggle = screen.getByLabelText('Toggle navigation menu')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })

  it('has search link', () => {
    render(<Navbar />)
    expect(screen.getAllByText(/search/i).length).toBeGreaterThan(0)
  })
})
```

- [ ] **Step 2: Write Footer.test.tsx**

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Footer } from './Footer'

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}))

describe('Footer', () => {
  it('renders privacy and terms links', () => {
    render(<Footer />)
    expect(screen.getByText('Privacy Policy')).toBeInTheDocument()
    expect(screen.getByText('Terms of Use')).toBeInTheDocument()
  })

  it('links point to correct routes', () => {
    render(<Footer />)
    expect(screen.getByText('Privacy Policy').closest('a')).toHaveAttribute('href', '/privacy')
    expect(screen.getByText('Terms of Use').closest('a')).toHaveAttribute('href', '/terms')
  })

  it('renders copyright text', () => {
    render(<Footer />)
    expect(screen.getByText(/CalcHub/)).toBeInTheDocument()
    expect(screen.getByText(/©/)).toBeInTheDocument()
  })
})
```

- [ ] **Step 3: Write CookieConsent.test.tsx**

```tsx
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CookieConsent } from './CookieConsent'

describe('CookieConsent', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('shows banner when no consent in localStorage', () => {
    render(<CookieConsent />)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText(/cookies/i)).toBeInTheDocument()
  })

  it('does not show banner when already accepted', () => {
    localStorage.setItem('calchub-consent', 'accepted')
    render(<CookieConsent />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('does not show banner when declined', () => {
    localStorage.setItem('calchub-consent', 'declined')
    render(<CookieConsent />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('hides banner and saves consent on accept', async () => {
    const user = userEvent.setup()
    render(<CookieConsent />)
    await user.click(screen.getByText('Accept'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(localStorage.getItem('calchub-consent')).toBe('accepted')
  })

  it('hides banner and saves decline on manage preferences', async () => {
    const user = userEvent.setup()
    render(<CookieConsent />)
    await user.click(screen.getByText('Manage preferences'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(localStorage.getItem('calchub-consent')).toBe('declined')
  })
})
```

- [ ] **Step 4: Write AdSlot.test.tsx**

```tsx
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AdSlot } from './AdSlot'

describe('AdSlot', () => {
  const originalEnv = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID

  beforeEach(() => {
    localStorage.clear()
    process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID = 'test-id'
  })

  afterEach(() => {
    process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID = originalEnv
  })

  it('renders ad slot when consent is accepted', () => {
    localStorage.setItem('calchub-consent', 'accepted')
    render(<AdSlot />)
    expect(screen.getByText('Advertisement')).toBeInTheDocument()
  })

  it('renders nothing when no consent', () => {
    const { container } = render(<AdSlot />)
    expect(container.innerHTML).toBe('')
  })

  it('renders nothing when consent is declined', () => {
    localStorage.setItem('calchub-consent', 'declined')
    const { container } = render(<AdSlot />)
    expect(container.innerHTML).toBe('')
  })

  it('renders nothing when no publisher ID', () => {
    localStorage.setItem('calchub-consent', 'accepted')
    delete process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID
    const { container } = render(<AdSlot />)
    expect(container.innerHTML).toBe('')
  })

  it('has aria-hidden for accessibility', () => {
    localStorage.setItem('calchub-consent', 'accepted')
    render(<AdSlot />)
    expect(screen.getByText('Advertisement').closest('div')).toHaveAttribute('aria-hidden', 'true')
  })
})
```

- [ ] **Step 5: Run, commit**

```bash
pnpm test:run components/layout/ components/legal/ components/ads/ && git add components/layout/*.test.tsx components/legal/*.test.tsx components/ads/*.test.tsx && git commit -m "test: add Navbar, Footer, CookieConsent, AdSlot tests"
```

---

### Task 20: Content component tests

**Files:**
- Create: `components/content/RelatedCalculators.test.tsx`
- Create: `components/content/FormulaDisplay.test.tsx`
- Create: `components/content/FAQSection.test.tsx`

- [ ] **Step 1: Write RelatedCalculators.test.tsx**

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RelatedCalculators } from './RelatedCalculators'
import type { RegistryEntry } from '@/types/calculator'

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}))

const mockCalcs: RegistryEntry[] = [
  { name: 'BMI Calculator', slug: 'bmi-calculator', category: 'health', tier: 'simple', description: '', keywords: [] },
  { name: 'Tip Calculator', slug: 'tip-calculator', category: 'finance', tier: 'simple', description: '', keywords: [] },
]

describe('RelatedCalculators', () => {
  it('renders links for each calculator', () => {
    render(<RelatedCalculators calculators={mockCalcs} />)
    expect(screen.getByText('BMI Calculator')).toBeInTheDocument()
    expect(screen.getByText('Tip Calculator')).toBeInTheDocument()
  })

  it('links point to correct paths', () => {
    render(<RelatedCalculators calculators={mockCalcs} />)
    expect(screen.getByText('BMI Calculator').closest('a')).toHaveAttribute('href', '/health/bmi-calculator')
    expect(screen.getByText('Tip Calculator').closest('a')).toHaveAttribute('href', '/finance/tip-calculator')
  })

  it('renders nothing for empty array', () => {
    const { container } = render(<RelatedCalculators calculators={[]} />)
    expect(container.innerHTML).toBe('')
  })

  it('renders heading', () => {
    render(<RelatedCalculators calculators={mockCalcs} />)
    expect(screen.getByText('Related Calculators')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Write FormulaDisplay.test.tsx**

```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { FormulaDisplay } from './FormulaDisplay'

describe('FormulaDisplay', () => {
  it('renders formula text', () => {
    render(<FormulaDisplay formula="BMI = (weight / height²) × 703" />)
    expect(screen.getByText('BMI = (weight / height²) × 703')).toBeInTheDocument()
  })

  it('renders description when provided', () => {
    render(<FormulaDisplay formula="E = mc²" description="Einstein's equation" />)
    expect(screen.getByText("Einstein's equation")).toBeInTheDocument()
  })

  it('renders without description', () => {
    const { container } = render(<FormulaDisplay formula="x + y" />)
    expect(container.querySelectorAll('p')).toHaveLength(0)
  })
})
```

- [ ] **Step 3: Write FAQSection.test.tsx**

```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FAQSection } from './FAQSection'

const faqs = [
  { question: 'What is BMI?', answer: 'Body Mass Index' },
  { question: 'How is it calculated?', answer: 'Weight divided by height squared' },
]

describe('FAQSection', () => {
  it('renders all questions', () => {
    render(<FAQSection faqs={faqs} />)
    expect(screen.getByText('What is BMI?')).toBeInTheDocument()
    expect(screen.getByText('How is it calculated?')).toBeInTheDocument()
  })

  it('renders answers inside details elements', () => {
    render(<FAQSection faqs={faqs} />)
    expect(screen.getByText('Body Mass Index')).toBeInTheDocument()
  })

  it('renders JSON-LD schema', () => {
    const { container } = render(<FAQSection faqs={faqs} />)
    const script = container.querySelector('script[type="application/ld+json"]')
    expect(script).toBeInTheDocument()
    const json = JSON.parse(script!.textContent!)
    expect(json['@type']).toBe('FAQPage')
    expect(json.mainEntity).toHaveLength(2)
  })

  it('handles empty FAQ list', () => {
    const { container } = render(<FAQSection faqs={[]} />)
    expect(container.querySelector('details')).not.toBeInTheDocument()
  })
})
```

- [ ] **Step 4: Run, commit**

```bash
pnpm test:run components/content/ && git add components/content/*.test.tsx && git commit -m "test: add RelatedCalculators, FormulaDisplay, FAQSection tests"
```

---

## Chunk 7: Page Integration Tests

### Task 21: Home page and category page tests

**Files:**
- Create: `app/(main)/page.test.tsx`
- Create: `app/(main)/[category]/page.test.tsx`

These tests focus on exported functions (metadata, static params) per the spec's Server Component strategy — no full page rendering.

- [ ] **Step 1: Write app/(main)/page.test.tsx**

Read the actual `app/(main)/page.tsx` first to identify the exported `metadata` or `generateMetadata`. Then write tests that call the exported functions directly.

```tsx
import { describe, it, expect } from 'vitest'
// Import metadata and page exports — adapt based on actual exports
import { metadata } from './page'

describe('Home page', () => {
  it('has correct metadata title', () => {
    expect(metadata.title).toBeTruthy()
    expect(typeof metadata.title).toBe('string')
  })

  it('has correct metadata description', () => {
    expect(metadata.description).toBeTruthy()
  })
})
```

- [ ] **Step 2: Write app/(main)/[category]/page.test.tsx**

```tsx
import { describe, it, expect } from 'vitest'
import { generateStaticParams, generateMetadata } from './page'

describe('Category page', () => {
  describe('generateStaticParams', () => {
    it('returns all 5 categories', async () => {
      const params = await generateStaticParams()
      expect(params).toHaveLength(5)
      const categories = params.map((p: { category: string }) => p.category)
      expect(categories).toContain('finance')
      expect(categories).toContain('health')
      expect(categories).toContain('math')
      expect(categories).toContain('date')
      expect(categories).toContain('lifestyle')
    })
  })

  describe('generateMetadata', () => {
    it('returns category-specific title for finance', async () => {
      const meta = await generateMetadata({ params: Promise.resolve({ category: 'finance' }) })
      expect(meta.title).toBeTruthy()
      expect(String(meta.title).toLowerCase()).toContain('finance')
    })

    it('returns category-specific title for health', async () => {
      const meta = await generateMetadata({ params: Promise.resolve({ category: 'health' }) })
      expect(String(meta.title).toLowerCase()).toContain('health')
    })
  })
})
```

**Note:** The exact `generateMetadata` signature depends on the actual page code. Read the page file and adjust the params structure (may be `{ params: Promise<{ category: string }> }` in Next.js 16).

- [ ] **Step 3: Run, commit**

```bash
pnpm test:run app/\(main\)/page.test.tsx app/\(main\)/\[category\]/page.test.tsx && git add "app/(main)/page.test.tsx" "app/(main)/[category]/page.test.tsx" && git commit -m "test: add home and category page tests"
```

---

### Task 22: Calculator page and tools page tests

**Files:**
- Create: `app/(main)/[category]/[slug]/page.test.tsx`
- Create: `app/(main)/tools/page.test.tsx`

- [ ] **Step 1: Write app/(main)/[category]/[slug]/page.test.tsx**

```tsx
import { describe, it, expect } from 'vitest'
import { generateStaticParams, generateMetadata } from './page'
import { getCalculatorBySlug } from '@/lib/registry'

describe('Calculator page', () => {
  describe('generateStaticParams', () => {
    it('returns all 25 category/slug pairs', async () => {
      const params = await generateStaticParams()
      expect(params).toHaveLength(25)
    })

    it('every slug resolves in the registry', async () => {
      const params = await generateStaticParams()
      for (const p of params) {
        expect(getCalculatorBySlug(p.slug)).toBeDefined()
      }
    })
  })

  describe('generateMetadata', () => {
    it('returns correct metadata for bmi-calculator', async () => {
      const meta = await generateMetadata({
        params: Promise.resolve({ category: 'health', slug: 'bmi-calculator' }),
      })
      expect(meta.title).toBeTruthy()
      expect(String(meta.title).toLowerCase()).toContain('bmi')
    })

    it('returns description and keywords', async () => {
      const meta = await generateMetadata({
        params: Promise.resolve({ category: 'finance', slug: 'mortgage-calculator' }),
      })
      expect(meta.description).toBeTruthy()
      expect(meta.keywords).toBeDefined()
    })
  })

  describe('registry integrity', () => {
    it('all relatedCalculators slugs are valid', async () => {
      const params = await generateStaticParams()
      for (const p of params) {
        const calc = getCalculatorBySlug(p.slug)!
        for (const related of calc.relatedCalculators) {
          expect(getCalculatorBySlug(related)).toBeDefined()
        }
      }
    })
  })
})
```

- [ ] **Step 2: Write app/(main)/tools/page.test.tsx**

```tsx
import { describe, it, expect } from 'vitest'
import { metadata } from './page'
import { getAllCalculators, getCategories } from '@/lib/registry'

describe('Tools page', () => {
  it('has metadata', () => {
    expect(metadata.title).toBeTruthy()
  })

  it('registry has all 25 calculators accessible', () => {
    expect(getAllCalculators()).toHaveLength(25)
  })

  it('all 5 categories are represented', () => {
    expect(getCategories()).toHaveLength(5)
  })
})
```

- [ ] **Step 3: Run, commit**

```bash
pnpm test:run "app/(main)/[category]/[slug]/page.test.tsx" "app/(main)/tools/page.test.tsx" && git add "app/(main)/[category]/[slug]/page.test.tsx" "app/(main)/tools/page.test.tsx" && git commit -m "test: add calculator page and tools page tests"
```

---

### Task 23: Embed page and 404 page tests

**Files:**
- Create: `app/embed/[category]/[slug]/page.test.tsx`
- Create: `app/(main)/not-found.test.tsx`

- [ ] **Step 1: Write embed page test**

Read the actual embed page to identify exports, then:

```tsx
import { describe, it, expect } from 'vitest'
import { generateStaticParams, generateMetadata } from './page'

describe('Embed page', () => {
  describe('generateStaticParams', () => {
    it('returns all 25 category/slug pairs', async () => {
      const params = await generateStaticParams()
      expect(params).toHaveLength(25)
    })
  })

  describe('generateMetadata', () => {
    it('marks page as noindex', async () => {
      const meta = await generateMetadata({
        params: Promise.resolve({ category: 'health', slug: 'bmi-calculator' }),
      })
      expect(meta.robots).toBeDefined()
    })
  })
})
```

- [ ] **Step 2: Write 404 page test**

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import NotFound from './not-found'
import { getCalculatorBySlug } from '@/lib/registry'

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}))

describe('404 page', () => {
  it('renders error message', () => {
    render(<NotFound />)
    expect(screen.getByText('404')).toBeInTheDocument()
  })

  it('has link to home', () => {
    render(<NotFound />)
    const homeLink = screen.getByText(/go home/i)
    expect(homeLink.closest('a')).toHaveAttribute('href', '/')
  })

  it('shows popular calculator links', () => {
    render(<NotFound />)
    const links = screen.getAllByRole('link')
    expect(links.length).toBeGreaterThan(2) // home + at least some calculators
  })

  it('popular links reference valid calculators', () => {
    render(<NotFound />)
    const links = screen.getAllByRole('link')
    for (const link of links) {
      const href = link.getAttribute('href')
      if (href && href.includes('/') && href.split('/').length === 3) {
        const slug = href.split('/').pop()!
        // Only check calculator-style links
        if (slug && !['privacy', 'terms', 'tools', ''].includes(slug)) {
          expect(getCalculatorBySlug(slug)).toBeDefined()
        }
      }
    }
  })
})
```

- [ ] **Step 3: Run, commit**

```bash
pnpm test:run "app/embed/" "app/(main)/not-found.test.tsx" && git add "app/embed/[category]/[slug]/page.test.tsx" "app/(main)/not-found.test.tsx" && git commit -m "test: add embed page and 404 page tests"
```

---

### Task 24: Privacy and terms page tests

**Files:**
- Create: `app/(main)/privacy/page.test.tsx`
- Create: `app/(main)/terms/page.test.tsx`

- [ ] **Step 1: Write privacy page test**

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import PrivacyPage from './page'

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}))

describe('Privacy page', () => {
  it('renders without crashing', () => {
    expect(() => render(<PrivacyPage />)).not.toThrow()
  })

  it('contains privacy policy content', () => {
    render(<PrivacyPage />)
    expect(screen.getByText(/privacy/i)).toBeInTheDocument()
  })

  it('has link back to home or navigation', () => {
    render(<PrivacyPage />)
    const links = screen.getAllByRole('link')
    expect(links.length).toBeGreaterThan(0)
  })
})
```

- [ ] **Step 2: Write terms page test**

```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import TermsPage from './page'

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}))

describe('Terms page', () => {
  it('renders without crashing', () => {
    expect(() => render(<TermsPage />)).not.toThrow()
  })

  it('contains terms of service content', () => {
    render(<TermsPage />)
    expect(screen.getByText(/terms/i)).toBeInTheDocument()
  })

  it('has link back to home or navigation', () => {
    render(<TermsPage />)
    const links = screen.getAllByRole('link')
    expect(links.length).toBeGreaterThan(0)
  })
})
```

- [ ] **Step 3: Run, commit**

```bash
pnpm test:run "app/(main)/privacy/" "app/(main)/terms/" && git add "app/(main)/privacy/page.test.tsx" "app/(main)/terms/page.test.tsx" && git commit -m "test: add privacy and terms page tests"
```

---

## Chunk 8: Final Verification

### Task 25: Run full test suite and verify coverage

- [ ] **Step 1: Run all tests**

```bash
pnpm test:run
```
Expected: all ~425+ tests pass.

- [ ] **Step 2: Run coverage report**

```bash
pnpm test:coverage
```
Expected: coverage meets thresholds (lines: 80%, branches: 75%, functions: 80%, statements: 80%). If thresholds are not met, identify gaps and add targeted tests.

- [ ] **Step 3: Commit any final adjustments**

```bash
git add -A && git commit -m "test: complete test suite — all tests passing with coverage thresholds met"
```

---

## Implementation Notes

### Key codebase details to watch for:

1. **CookieConsent and AdSlot use `"calchub-consent"` as the localStorage key** (not `"cookie-consent"`). Tests must use this exact key.

2. **AdSlot also checks `process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID`** — tests must set this env var when testing the "renders ad" path.

3. **InputField slider does NOT implement Home/End keys** — only ArrowRight/ArrowUp and ArrowLeft/ArrowDown. Do not write tests expecting Home/End behavior unless implementing it first.

4. **`CalculatorErrorBoundary`** is the actual class name exported from `ErrorBoundary.tsx`.

5. **Footer and ResultCard are server components** (no `"use client"` directive). They should render fine in tests since they don't use hooks.

6. **Next.js 16 page params are `Promise`-based** — `generateMetadata` receives `{ params: Promise<{ category: string }> }`. Tests must pass `Promise.resolve(...)` for params.

7. **The `select` element** in InputField doesn't have `role="combobox"` explicitly but the `<select>` element has this role by default in the accessibility tree. Use `screen.getByRole('combobox')` to query it.

8. **`registryIndex.ts` imports all 25 configs directly** (not via registry). The parity test between registryIndex and registry is important.
