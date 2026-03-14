# CalcHub Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a production-ready calculator hub with 25 calculators across 5 niches, dark theme, MDX content, three-tier component system, SEO, accessibility, and ad monetization.

**Architecture:** Next.js 16 App Router with static generation. Calculator configs colocated with MDX content. Three-tier component system (simple/medium/complex) sharing a common CalculatorShell. Registry pattern for auto-discovery at build time.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, MDX, Recharts, Fuse.js, Vercel

**Spec:** `docs/superpowers/specs/2026-03-14-calchub-design.md`

### Important Notes for Implementers

1. **Calculator batch tasks (33-36):** These list calculators to build but do not include full code for each. Use the Percentage Calculator (Task 21-22) as a template. For each calculator: study the formula online, define appropriate inputs/results, write the calculate function, and create 300-500 words of MDX content. The implementing agent should research each formula independently.

2. **Variable-length inputs** (GPA Calculator, Standard Deviation Calculator): The `CalculatorInput` type does not support repeatable/array inputs. Workaround: use a fixed set of numbered inputs (e.g., `course1Grade`, `course1Credits`, `course2Grade`, ..., up to 8-10 courses) with unused ones defaulting to empty. This avoids a type system change while shipping.

3. **Countdown Calculator date input:** The type system has no `date` InputType. Workaround: use three `number` inputs (year, month, day) or a `select` for month + `number` for day/year.

---

## Chunk 1: Foundation — Types, Config, Dependencies, Theme

### Task 1: Install dependencies

**Files:**
- Modify: `package.json`
- Modify: `next.config.ts`

- [ ] **Step 1: Install MDX, Recharts, Fuse.js dependencies**

```bash
pnpm add @next/mdx @mdx-js/loader @mdx-js/react recharts fuse.js
pnpm add -D @types/mdx
```

- [ ] **Step 2: Configure next.config.ts for MDX and security headers**

```typescript
// next.config.ts
import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const cspDefault = [
  "default-src 'self'",
  "script-src 'self' *.google.com *.googletagmanager.com *.googlesyndication.com *.doubleclick.net",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: *.google.com *.googlesyndication.com *.doubleclick.net",
  "frame-ancestors 'none'",
  "connect-src 'self' *.google-analytics.com *.googletagmanager.com",
].join("; ");

const cspEmbed = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "frame-ancestors *",
].join("; ");

const sharedHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
];

const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  async headers() {
    return [
      {
        source: "/embed/:path*",
        headers: [
          { key: "Content-Security-Policy", value: cspEmbed },
          ...sharedHeaders,
        ],
      },
      {
        source: "/((?!embed).*)",
        headers: [
          { key: "Content-Security-Policy", value: cspDefault },
          { key: "X-Frame-Options", value: "DENY" },
          ...sharedHeaders,
        ],
      },
    ];
  },
};

const withMDX = createMDX({});

export default withMDX(nextConfig);
```

- [ ] **Step 3: Verify build passes**

```bash
pnpm build
```
Expected: Build succeeds with no errors.

- [ ] **Step 4: Commit**

```bash
git add package.json pnpm-lock.yaml next.config.ts
git commit -m "feat: add MDX, Recharts, Fuse.js deps and security headers"
```

---

### Task 2: TypeScript types

**Files:**
- Create: `types/calculator.ts`

- [ ] **Step 1: Create the calculator type definitions**

```typescript
// types/calculator.ts

export type InputType = "number" | "select" | "slider" | "radio";
export type Tier = "simple" | "medium" | "complex";
export type ResultFormat =
  | "currency"
  | "percentage"
  | "number"
  | "duration"
  | "date"
  | "text";

export interface InputOption {
  label: string;
  value: string | number;
}

export interface CalculatorInput {
  name: string;
  label: string;
  type: InputType;
  default: number | string;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: InputOption[];
  placeholder?: string;
}

export interface CalculatorResult {
  name: string;
  label: string;
  format: ResultFormat;
  primary?: boolean;
  color?: string;
}

export interface BreakdownColumn {
  key: string;
  label: string;
  format: ResultFormat;
}

export interface BreakdownRow {
  [key: string]: number | string;
}

export interface ChartDataPoint {
  x: number | string;
  y: number;
  label?: string;
}

export interface CalculateResult {
  values: Record<string, number | string>;
  breakdown?: BreakdownRow[];
  chartData?: ChartDataPoint[];
}

export interface ChartConfig {
  type: "line" | "area" | "bar";
  xLabel: string;
  yLabel: string;
  xFormat?: ResultFormat;
  yFormat: ResultFormat;
}

export interface CalculatorConfig {
  name: string;
  slug: string;
  category: string;
  tier: Tier;
  description: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  inputs: CalculatorInput[];
  results: CalculatorResult[];
  breakdownColumns?: BreakdownColumn[];
  chartConfig?: ChartConfig;
  calculate: (inputs: Record<string, number | string>) => CalculateResult;
  validate?: (
    inputs: Record<string, number | string>,
  ) => Record<string, string> | null;
  relatedCalculators: string[];
}

export interface RegistryEntry {
  name: string;
  slug: string;
  category: string;
  tier: Tier;
  description: string;
  keywords: string[];
}
```

- [ ] **Step 2: Verify types compile**

```bash
pnpm exec tsc --noEmit
```
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add types/calculator.ts
git commit -m "feat: add calculator TypeScript type definitions"
```

---

### Task 3: Format utilities

**Files:**
- Create: `lib/format.ts`

- [ ] **Step 1: Create formatting functions**

```typescript
// lib/format.ts
import type { ResultFormat } from "@/types/calculator";

export function formatResult(
  value: number | string,
  format: ResultFormat,
): string {
  if (typeof value === "string") return value;

  switch (format) {
    case "currency":
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value);
    case "percentage":
      return `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 2,
      }).format(value)}%`;
    case "number":
      return new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 2,
      }).format(value);
    case "duration": {
      const totalMonths = Math.round(value);
      const years = Math.floor(totalMonths / 12);
      const months = totalMonths % 12;
      if (years === 0) return `${months} month${months !== 1 ? "s" : ""}`;
      if (months === 0) return `${years} year${years !== 1 ? "s" : ""}`;
      return `${years} year${years !== 1 ? "s" : ""} ${months} month${months !== 1 ? "s" : ""}`;
    }
    case "date":
      return new Intl.DateTimeFormat("en-US", {
        month: "short",
        year: "numeric",
      }).format(new Date(value));
    case "text":
    default:
      return String(value);
  }
}
```

- [ ] **Step 2: Verify it compiles**

```bash
pnpm exec tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add lib/format.ts
git commit -m "feat: add result formatting utilities"
```

---

### Task 4: Tailwind dark theme and global styles

**Files:**
- Modify: `app/globals.css`

- [ ] **Step 1: Replace globals.css with dark theme base**

```css
/* app/globals.css */
@import "tailwindcss";

@theme {
  --color-bg-primary: #0d0d14;
  --color-bg-surface: #12121e;
  --color-bg-elevated: #1a1a2a;
  --color-bg-input: #0d2240;
  --color-border: #2a2a3a;
  --color-border-active: #3a7bd5;

  --color-text-primary: #f0f0f0;
  --color-text-body: #aaaaaa;
  --color-text-secondary: #808080;
  --color-text-dim: #888888;

  --color-accent: #3a7bd5;
  --color-accent-hover: #5a9bf5;
  --color-accent-result: #7ab8f5;
  --color-error: #e8a080;
  --color-success: #a0d0a0;

  --color-cat-finance: #a0d0a0;
  --color-cat-health: #d0a0a0;
  --color-cat-math: #a0a0d0;
  --color-cat-date: #d0d0a0;
  --color-cat-lifestyle: #a0c0d0;

  --radius-card: 8px;
  --radius-input: 6px;
  --radius-pill: 16px;
}

body {
  background-color: var(--color-bg-primary);
  color: var(--color-text-body);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    sans-serif;
}

/* Skip link */
.skip-link {
  position: absolute;
  top: -40px;
  left: 0;
  padding: 8px 16px;
  background: var(--color-accent);
  color: white;
  z-index: 100;
  transition: top 0.2s;
}
.skip-link:focus {
  top: 0;
}

/* Focus visible ring */
*:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}
```

- [ ] **Step 2: Verify dev server starts**

```bash
pnpm dev &
sleep 3 && curl -s http://localhost:3000 | head -20
```

- [ ] **Step 3: Commit**

```bash
git add app/globals.css
git commit -m "feat: configure dark theme with Tailwind CSS custom properties"
```

---

### Task 5: robots.txt

**Files:**
- Create: `public/robots.txt`

- [ ] **Step 1: Create robots.txt**

```
User-agent: *
Allow: /
Disallow: /embed/

Sitemap: https://calchub.io/sitemap.xml
```

- [ ] **Step 2: Commit**

```bash
git add public/robots.txt
git commit -m "feat: add robots.txt with embed disallow"
```

---

### Task 6: MDX components registry

**Files:**
- Create: `mdx-components.tsx`

- [ ] **Step 1: Create the MDX components file**

```typescript
// mdx-components.tsx
import type { MDXComponents } from "mdx/types";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    ...components,
    // FormulaDisplay and FAQSection will be registered in Chunk 3
  };
}
```

- [ ] **Step 2: Commit**

```bash
git add mdx-components.tsx
git commit -m "feat: add MDX component registry scaffold"
```

---

## Chunk 2: Calculator Components — InputField, ResultCard, ResultTable, CalculatorShell

### Task 7: InputField component

**Files:**
- Create: `components/calculator/InputField.tsx`

- [ ] **Step 1: Create the InputField component**

This handles all four input types: number, slider, radio, select. Each type has full ARIA support per Spec Section 11.

```tsx
// components/calculator/InputField.tsx
"use client";

import type { CalculatorInput } from "@/types/calculator";

interface InputFieldProps {
  input: CalculatorInput;
  value: number | string;
  error?: string;
  onChange: (name: string, value: number | string) => void;
}

export function InputField({ input, value, error, onChange }: InputFieldProps) {
  const numValue = typeof value === "number" ? value : parseFloat(String(value));

  switch (input.type) {
    case "slider":
      return (
        <div className="mb-4">
          <div className="flex justify-between mb-1">
            <label className="text-sm font-semibold text-text-body">
              {input.label}
            </label>
            <span className="text-sm font-semibold text-accent-result">
              {input.unit ? `${value} ${input.unit}` : value}
            </span>
          </div>
          <input
            type="range"
            role="slider"
            aria-label={input.label}
            aria-valuemin={input.min}
            aria-valuemax={input.max}
            aria-valuenow={numValue}
            aria-valuetext={input.unit ? `${value} ${input.unit}` : String(value)}
            tabIndex={0}
            min={input.min}
            max={input.max}
            step={input.step ?? 1}
            value={numValue}
            onChange={(e) => onChange(input.name, parseFloat(e.target.value))}
            className="w-full h-1.5 rounded-full appearance-none cursor-pointer
              bg-bg-elevated accent-accent"
          />
          <div className="flex justify-between mt-0.5">
            <span className="text-xs text-text-secondary">{input.min}</span>
            <span className="text-xs text-text-secondary">{input.max}</span>
          </div>
          {error && (
            <p className="text-sm text-error mt-1" role="alert">
              {error}
            </p>
          )}
        </div>
      );

    case "radio":
      return (
        <div className="mb-4">
          <label className="text-sm font-semibold text-text-body block mb-1.5">
            {input.label}
          </label>
          <div role="radiogroup" aria-label={input.label} className="flex gap-2">
            {input.options?.map((opt) => {
              const isSelected = value === opt.value;
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => onChange(input.name, opt.value)}
                  onKeyDown={(e) => {
                    const options = input.options ?? [];
                    const idx = options.findIndex((o) => o.value === value);
                    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                      e.preventDefault();
                      const next = options[(idx + 1) % options.length];
                      onChange(input.name, next.value);
                    }
                    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                      e.preventDefault();
                      const prev =
                        options[(idx - 1 + options.length) % options.length];
                      onChange(input.name, prev.value);
                    }
                  }}
                  className={`flex-1 py-1.5 px-3 rounded-input text-sm text-center
                    border transition-colors
                    ${
                      isSelected
                        ? "bg-bg-input border-border-active text-accent-result font-bold"
                        : "bg-bg-elevated border-border text-text-secondary"
                    }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          {error && (
            <p className="text-sm text-error mt-1" role="alert">
              {error}
            </p>
          )}
        </div>
      );

    case "select":
      return (
        <div className="mb-4">
          <label
            htmlFor={`input-${input.name}`}
            className="text-sm font-semibold text-text-body block mb-1.5"
          >
            {input.label}
          </label>
          <select
            id={`input-${input.name}`}
            value={value}
            onChange={(e) => onChange(input.name, e.target.value)}
            className="w-full py-2 px-3 rounded-input bg-bg-elevated border
              border-border text-text-body text-sm"
          >
            {input.options?.map((opt) => (
              <option key={String(opt.value)} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {error && (
            <p className="text-sm text-error mt-1" role="alert">
              {error}
            </p>
          )}
        </div>
      );

    case "number":
    default:
      return (
        <div className="mb-4">
          <label
            htmlFor={`input-${input.name}`}
            className="text-sm font-semibold text-text-body block mb-1.5"
          >
            {input.label}
          </label>
          <div className="relative">
            <input
              id={`input-${input.name}`}
              type="number"
              min={input.min}
              max={input.max}
              step={input.step}
              value={value}
              placeholder={input.placeholder}
              onChange={(e) => onChange(input.name, parseFloat(e.target.value) || 0)}
              className={`w-full py-2 px-3 rounded-input bg-bg-elevated border
                text-text-body text-sm
                ${error ? "border-error" : "border-border"}`}
            />
            {input.unit && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-secondary">
                {input.unit}
              </span>
            )}
          </div>
          {error && (
            <p className="text-sm text-error mt-1" role="alert">
              {error}
            </p>
          )}
        </div>
      );
  }
}
```

- [ ] **Step 2: Verify it compiles**

```bash
pnpm exec tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add components/calculator/InputField.tsx
git commit -m "feat: add InputField component with all 4 types and ARIA support"
```

---

### Task 8: ResultCard component

**Files:**
- Create: `components/calculator/ResultCard.tsx`

- [ ] **Step 1: Create the ResultCard component**

```tsx
// components/calculator/ResultCard.tsx
import type { CalculatorResult, CalculateResult } from "@/types/calculator";
import { formatResult } from "@/lib/format";

interface ResultCardProps {
  results: CalculatorResult[];
  data: CalculateResult;
}

export function ResultCard({ results, data }: ResultCardProps) {
  const primary = results.find((r) => r.primary);
  const secondary = results.filter((r) => !r.primary);

  return (
    <div
      className="bg-bg-primary border-t border-border p-4"
      aria-live="polite"
      aria-atomic="true"
    >
      {primary && data.values[primary.name] !== undefined && (
        <div className="text-center mb-3">
          <div className="text-xs uppercase tracking-widest text-text-secondary mb-0.5">
            {primary.label}
          </div>
          <div
            className="text-3xl font-bold"
            style={{ color: primary.color ?? "var(--color-accent-result)" }}
          >
            {formatResult(data.values[primary.name], primary.format)}
          </div>
        </div>
      )}

      {secondary.length > 0 && (
        <div
          className={`grid gap-2 ${
            secondary.length >= 3
              ? "grid-cols-3"
              : secondary.length === 2
                ? "grid-cols-2"
                : "grid-cols-1"
          }`}
        >
          {secondary.map((r) => (
            <div
              key={r.name}
              className="bg-bg-surface p-2 rounded-input text-center"
            >
              <div className="text-[11px] text-text-secondary mb-0.5">
                {r.label}
              </div>
              <div
                className="text-sm font-bold"
                style={{ color: r.color ?? "var(--color-text-primary)" }}
              >
                {data.values[r.name] !== undefined
                  ? formatResult(data.values[r.name], r.format)
                  : "—"}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify it compiles**

```bash
pnpm exec tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add components/calculator/ResultCard.tsx
git commit -m "feat: add ResultCard component with primary/secondary display"
```

---

### Task 9: ResultTable component

**Files:**
- Create: `components/calculator/ResultTable.tsx`

- [ ] **Step 1: Create the ResultTable component**

```tsx
// components/calculator/ResultTable.tsx
import type { BreakdownColumn, BreakdownRow } from "@/types/calculator";
import { formatResult } from "@/lib/format";

interface ResultTableProps {
  columns: BreakdownColumn[];
  rows: BreakdownRow[];
  maxRows?: number;
}

export function ResultTable({ columns, rows, maxRows = 12 }: ResultTableProps) {
  const displayRows = rows.slice(0, maxRows);
  const hasMore = rows.length > maxRows;

  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-border">
            {columns.map((col) => (
              <th
                key={col.key}
                className="py-1.5 px-2 text-left text-text-secondary font-semibold"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {displayRows.map((row, i) => (
            <tr key={i} className="border-b border-border/50">
              {columns.map((col) => (
                <td key={col.key} className="py-1.5 px-2 text-text-body">
                  {row[col.key] !== undefined
                    ? formatResult(row[col.key], col.format)
                    : "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {hasMore && (
        <p className="text-xs text-text-secondary text-center mt-2">
          Showing {maxRows} of {rows.length} rows
        </p>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify it compiles**

```bash
pnpm exec tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add components/calculator/ResultTable.tsx
git commit -m "feat: add ResultTable component for medium tier breakdown"
```

---

### Task 10: ResultChart component

**Files:**
- Create: `components/calculator/ResultChart.tsx`

- [ ] **Step 1: Create the ResultChart component**

```tsx
// components/calculator/ResultChart.tsx
"use client";

import type { ChartDataPoint, ChartConfig } from "@/types/calculator";
import { formatResult } from "@/lib/format";
import {
  ResponsiveContainer,
  LineChart,
  AreaChart,
  BarChart,
  Line,
  Area,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface ResultChartProps {
  data: ChartDataPoint[];
  config: ChartConfig;
}

export function ResultChart({ data, config }: ResultChartProps) {
  const chartColor = "var(--color-accent)";

  const commonProps = {
    data,
    margin: { top: 5, right: 5, bottom: 5, left: 5 },
  };

  const xAxisProps = {
    dataKey: "x" as const,
    tick: { fill: "#808080", fontSize: 10 },
    tickFormatter: config.xFormat
      ? (v: number | string) => formatResult(v, config.xFormat!)
      : undefined,
  };

  const yAxisProps = {
    tick: { fill: "#808080", fontSize: 10 },
    tickFormatter: (v: number) => formatResult(v, config.yFormat),
    width: 60,
  };

  const tooltipProps = {
    contentStyle: {
      background: "#12121e",
      border: "1px solid #2a2a3a",
      borderRadius: "6px",
      fontSize: "12px",
    },
    labelStyle: { color: "#808080" },
    formatter: (v: number) => [formatResult(v, config.yFormat), config.yLabel],
  };

  const gridProps = {
    strokeDasharray: "3 3",
    stroke: "#2a2a3a",
  };

  return (
    <div className="mt-3 h-48">
      <ResponsiveContainer width="100%" height="100%">
        {config.type === "bar" ? (
          <BarChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            <Tooltip {...tooltipProps} />
            <Bar dataKey="y" fill={chartColor} radius={[4, 4, 0, 0]} />
          </BarChart>
        ) : config.type === "area" ? (
          <AreaChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            <Tooltip {...tooltipProps} />
            <Area
              type="monotone"
              dataKey="y"
              stroke={chartColor}
              fill={chartColor}
              fillOpacity={0.15}
            />
          </AreaChart>
        ) : (
          <LineChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            <Tooltip {...tooltipProps} />
            <Line
              type="monotone"
              dataKey="y"
              stroke={chartColor}
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
```

- [ ] **Step 2: Verify it compiles**

```bash
pnpm exec tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add components/calculator/ResultChart.tsx
git commit -m "feat: add ResultChart component for complex tier visualization"
```

---

### Task 11: ErrorBoundary and CalculatorShell

**Files:**
- Create: `components/calculator/ErrorBoundary.tsx`
- Create: `components/calculator/CalculatorShell.tsx`

- [ ] **Step 1: Create the ErrorBoundary class component**

Per spec Section 10: the Error Boundary prevents the entire page from crashing. Content, related calculators, and navigation remain functional even if the calculator throws during rendering.

```tsx
// components/calculator/ErrorBoundary.tsx
"use client";

import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class CalculatorErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="p-4 text-center">
            <p className="text-sm text-error">
              Something went wrong with this calculator. Try refreshing the
              page.
            </p>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
```

- [ ] **Step 2: Create the CalculatorShell**

This is the core wrapper that handles state, validation, calculation, and URL sync. The ErrorBoundary wraps the result rendering to catch render-phase errors.

```tsx
// components/calculator/CalculatorShell.tsx
"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import type {
  CalculatorConfig,
  CalculateResult,
} from "@/types/calculator";
import { InputField } from "./InputField";
import { ResultCard } from "./ResultCard";
import { ResultTable } from "./ResultTable";
import { ResultChart } from "./ResultChart";
import { CalculatorErrorBoundary } from "./ErrorBoundary";

interface CalculatorShellProps {
  config: CalculatorConfig;
}

function parseParamValue(
  raw: string | null,
  input: CalculatorConfig["inputs"][number],
): number | string {
  if (raw === null) return input.default;

  if (input.type === "select" || input.type === "radio") {
    const valid = input.options?.find((o) => String(o.value) === raw);
    return valid ? valid.value : input.default;
  }

  const num = parseFloat(raw);
  if (isNaN(num)) return input.default;
  if (input.min !== undefined && num < input.min) return input.min;
  if (input.max !== undefined && num > input.max) return input.max;
  return num;
}

export function CalculatorShell({ config }: CalculatorShellProps) {
  const searchParams = useSearchParams();

  const [values, setValues] = useState<Record<string, number | string>>(() => {
    const initial: Record<string, number | string> = {};
    for (const input of config.inputs) {
      initial[input.name] = parseParamValue(
        searchParams.get(input.name),
        input,
      );
    }
    return initial;
  });

  const [result, setResult] = useState<CalculateResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [calcError, setCalcError] = useState(false);
  const valuesRef = useRef(values);
  valuesRef.current = values;

  // Auto-calculate on load if URL has params
  useEffect(() => {
    const hasParams = config.inputs.some((i) => searchParams.has(i.name));
    if (hasParams) {
      doCalculate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = useCallback((name: string, value: number | string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  // Use ref to avoid stale closure in useEffect
  const doCalculate = useCallback(() => {
    const currentValues = valuesRef.current;
    if (config.validate) {
      const validationErrors = config.validate(currentValues);
      if (validationErrors) {
        setErrors(validationErrors);
        return;
      }
    }
    setErrors({});

    try {
      const calcResult = config.calculate(currentValues);
      setResult(calcResult);
      setCalcError(false);

      const params = new URLSearchParams();
      for (const input of config.inputs) {
        params.set(input.name, String(currentValues[input.name]));
      }
      window.history.replaceState(null, "", `?${params.toString()}`);
    } catch {
      setCalcError(true);
      setResult(null);
    }
  }, [config]);

  const handleCalculate = useCallback(() => {
    doCalculate();
  }, [doCalculate]);

  const handleCopyLink = useCallback(() => {
    navigator.clipboard.writeText(window.location.href);
  }, []);

  return (
    <div className="bg-bg-surface border border-border rounded-card overflow-hidden">
      {/* Inputs */}
      <div className="p-4">
        {config.inputs.map((input) => (
          <InputField
            key={input.name}
            input={input}
            value={values[input.name]}
            error={errors[input.name]}
            onChange={handleChange}
          />
        ))}

        <button
          type="button"
          onClick={handleCalculate}
          className="w-full py-2.5 rounded-input bg-accent hover:bg-accent-hover
            text-white font-bold text-sm transition-colors"
        >
          Calculate
        </button>
      </div>

      {/* Results — wrapped in ErrorBoundary to catch render-phase errors */}
      <CalculatorErrorBoundary>
        {calcError && (
          <div className="px-4 pb-4">
            <p className="text-sm text-error text-center">
              Something went wrong with this calculation. Try adjusting your
              inputs.
            </p>
          </div>
        )}

        {result && !calcError && (
          <>
            <ResultCard results={config.results} data={result} />

            {config.tier !== "simple" &&
              result.breakdown &&
              config.breakdownColumns && (
                <div className="px-4 pb-2">
                  <ResultTable
                    columns={config.breakdownColumns}
                    rows={result.breakdown}
                  />
                </div>
              )}

            {config.tier === "complex" &&
              result.chartData &&
              config.chartConfig && (
                <div className="px-4 pb-2">
                  <ResultChart data={result.chartData} config={config.chartConfig} />
                </div>
              )}

            {/* Share buttons */}
            <div className="flex gap-2 px-4 pb-4">
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex-1 py-1.5 rounded-input bg-bg-elevated border
                  border-border text-text-secondary text-xs hover:text-text-body
                  transition-colors"
              >
                Copy Link
              </button>
            </div>
          </>
        )}
      </CalculatorErrorBoundary>
    </div>
  );
}
```

- [ ] **Step 2: Verify it compiles**

```bash
pnpm exec tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add components/calculator/ErrorBoundary.tsx components/calculator/CalculatorShell.tsx
git commit -m "feat: add ErrorBoundary and CalculatorShell with validation, URL sync, tier rendering"
```

---

## Chunk 3: Content Components, Registry, and Layout

### Task 12: FormulaDisplay component

**Files:**
- Create: `components/content/FormulaDisplay.tsx`

- [ ] **Step 1: Create the component**

```tsx
// components/content/FormulaDisplay.tsx
interface FormulaDisplayProps {
  formula: string;
  description?: string;
}

export function FormulaDisplay({ formula, description }: FormulaDisplayProps) {
  return (
    <div className="bg-bg-surface border border-border rounded-card p-3 my-3 text-center">
      <code className="text-accent-result text-sm font-mono">{formula}</code>
      {description && (
        <p className="text-xs text-text-secondary mt-2">{description}</p>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify it compiles**

```bash
pnpm exec tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add components/content/FormulaDisplay.tsx
git commit -m "feat: add FormulaDisplay component for formula blocks"
```

---

### Task 13: FAQSection component

**Files:**
- Create: `components/content/FAQSection.tsx`

- [ ] **Step 1: Create the component with JSON-LD**

```tsx
// components/content/FAQSection.tsx
interface FAQ {
  question: string;
  answer: string;
}

interface FAQSectionProps {
  faqs: FAQ[];
}

export function FAQSection({ faqs }: FAQSectionProps) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="space-y-2">
        {faqs.map((faq, i) => (
          <details
            key={i}
            className="bg-bg-surface border border-border rounded-card group"
          >
            <summary className="px-3 py-2.5 text-sm font-semibold text-text-primary cursor-pointer list-none flex justify-between items-center">
              {faq.question}
              <span className="text-text-secondary group-open:rotate-180 transition-transform">
                ▼
              </span>
            </summary>
            <div className="px-3 pb-2.5 text-sm text-text-body leading-relaxed">
              {faq.answer}
            </div>
          </details>
        ))}
      </div>
    </>
  );
}
```

- [ ] **Step 2: Verify it compiles**

```bash
pnpm exec tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add components/content/FAQSection.tsx
git commit -m "feat: add FAQSection with JSON-LD structured data"
```

---

### Task 14: RelatedCalculators component

**Files:**
- Create: `components/content/RelatedCalculators.tsx`

- [ ] **Step 1: Create the component**

```tsx
// components/content/RelatedCalculators.tsx
import Link from "next/link";
import type { RegistryEntry } from "@/types/calculator";

interface RelatedCalculatorsProps {
  calculators: RegistryEntry[];
}

export function RelatedCalculators({ calculators }: RelatedCalculatorsProps) {
  if (calculators.length === 0) return null;

  return (
    <div className="mt-6">
      <h2 className="text-sm font-semibold text-text-primary mb-2">
        Related Calculators
      </h2>
      <div className="flex gap-2 flex-wrap">
        {calculators.map((calc) => (
          <Link
            key={calc.slug}
            href={`/${calc.category}/${calc.slug}`}
            className="bg-bg-elevated border border-border px-3 py-1.5
              rounded-pill text-xs text-accent hover:text-accent-hover
              transition-colors"
          >
            {calc.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify it compiles**

```bash
pnpm exec tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add components/content/RelatedCalculators.tsx
git commit -m "feat: add RelatedCalculators pill links component"
```

---

### Task 15: Update MDX components registry

**Files:**
- Modify: `mdx-components.tsx`

- [ ] **Step 1: Register FormulaDisplay and FAQSection**

```typescript
// mdx-components.tsx
import type { MDXComponents } from "mdx/types";
import { FormulaDisplay } from "@/components/content/FormulaDisplay";
import { FAQSection } from "@/components/content/FAQSection";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    ...components,
    FormulaDisplay,
    FAQSection,
  };
}
```

- [ ] **Step 2: Commit**

```bash
git add mdx-components.tsx
git commit -m "feat: register FormulaDisplay and FAQSection in MDX components"
```

---

### Task 16: Registry (server-side)

**Files:**
- Create: `lib/registry.ts`

- [ ] **Step 1: Create the server-side registry**

```typescript
// lib/registry.ts
//
// This is a hand-written registry that imports all calculator configs directly.
// Using require() or dynamic import() with fs.readdirSync won't work with .ts
// files in Next.js server context. Instead, we import each config statically.
// When adding a new calculator, add an import + array entry here.
//
// This runs server-side only (generateStaticParams, generateMetadata).

import type { CalculatorConfig, RegistryEntry } from "@/types/calculator";
import { config as percentageCalculator } from "@/calculators/math/percentage-calculator/config";
// Import additional calculator configs here as they are created

const allConfigs: CalculatorConfig[] = [
  percentageCalculator,
  // Add new calculator configs here
];

export function getAllCalculators(): CalculatorConfig[] {
  return allConfigs;
}

export function getCalculatorBySlug(
  slug: string,
): CalculatorConfig | undefined {
  return allConfigs.find((c) => c.slug === slug);
}

export function getCalculatorsByCategory(
  category: string,
): CalculatorConfig[] {
  return allConfigs.filter((c) => c.category === category);
}

export function getCategories(): string[] {
  return [...new Set(allConfigs.map((c) => c.category))];
}

export function getRegistryEntries(): RegistryEntry[] {
  return allConfigs.map((c) => ({
    name: c.name,
    slug: c.slug,
    category: c.category,
    tier: c.tier,
    description: c.description,
    keywords: c.keywords,
  }));
}
```

> **Note:** Both `lib/registry.ts` (server) and `lib/registryIndex.ts` (client) use explicit imports. When adding a calculator, add its import to both files. This is a conscious trade-off per the spec: one line per calculator in exchange for type safety and no build scripts.

- [ ] **Step 2: Commit**

```bash
git add lib/registry.ts
git commit -m "feat: add server-side calculator registry with auto-discovery"
```

---

### Task 17: SEO utilities

**Files:**
- Create: `lib/seo.ts`

- [ ] **Step 1: Create JSON-LD generators**

```typescript
// lib/seo.ts
import type { CalculatorConfig } from "@/types/calculator";

export function generateWebApplicationJsonLd(config: CalculatorConfig) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: config.name,
    description: config.description,
    url: `https://calchub.io/${config.category}/${config.slug}`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}

export function generateBreadcrumbJsonLd(
  category: string,
  calcName?: string,
) {
  const items = [
    { name: "Home", url: "https://calchub.io" },
    {
      name: category.charAt(0).toUpperCase() + category.slice(1),
      url: `https://calchub.io/${category}`,
    },
  ];

  if (calcName) {
    items.push({ name: calcName, url: "" });
  }

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      ...(item.url ? { item: item.url } : {}),
    })),
  };
}
```

- [ ] **Step 2: Commit**

```bash
git add lib/seo.ts
git commit -m "feat: add SEO JSON-LD generators for WebApplication and BreadcrumbList"
```

---

### Task 18: Navbar component

**Files:**
- Create: `components/layout/Navbar.tsx`

- [ ] **Step 1: Create the Navbar**

```tsx
// components/layout/Navbar.tsx
"use client";

import { useState } from "react";
import Link from "next/link";

const categories = [
  { name: "Finance", href: "/finance" },
  { name: "Health", href: "/health" },
  { name: "Math", href: "/math" },
  { name: "Date", href: "/date" },
  { name: "Lifestyle", href: "/lifestyle" },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="border-b border-border" aria-label="Main navigation">
      <div className="max-w-3xl mx-auto px-4 py-3 flex justify-between items-center">
        <Link
          href="/"
          className="text-text-primary font-bold text-lg hover:text-accent transition-colors"
        >
          ⚡ CalcHub
        </Link>

        {/* Desktop nav */}
        <div className="hidden sm:flex gap-4 text-xs text-text-secondary items-center">
          {categories.map((cat) => (
            <Link
              key={cat.href}
              href={cat.href}
              className="hover:text-text-body transition-colors"
            >
              {cat.name}
            </Link>
          ))}
          <Link
            href="/tools"
            className="bg-bg-elevated border border-border rounded-input px-2 py-1
              text-text-secondary hover:text-text-body transition-colors"
          >
            🔍 Search
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="sm:hidden text-text-secondary hover:text-text-body p-1"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="sm:hidden border-t border-border px-4 py-3 space-y-2">
          {categories.map((cat) => (
            <Link
              key={cat.href}
              href={cat.href}
              onClick={() => setMenuOpen(false)}
              className="block text-sm text-text-secondary hover:text-text-body transition-colors"
            >
              {cat.name}
            </Link>
          ))}
          <Link
            href="/tools"
            onClick={() => setMenuOpen(false)}
            className="block text-sm text-accent hover:text-accent-hover transition-colors"
          >
            🔍 Search all calculators
          </Link>
        </div>
      )}
    </nav>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/layout/Navbar.tsx
git commit -m "feat: add Navbar component with category links"
```

---

### Task 19: Footer component

**Files:**
- Create: `components/layout/Footer.tsx`

- [ ] **Step 1: Create the Footer**

```tsx
// components/layout/Footer.tsx
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border mt-12">
      <div className="max-w-3xl mx-auto px-4 py-6 text-center text-xs text-text-secondary">
        <div className="flex justify-center gap-4 mb-2">
          <Link href="/privacy" className="hover:text-text-body transition-colors">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-text-body transition-colors">
            Terms of Use
          </Link>
          <Link href="/tools" className="hover:text-text-body transition-colors">
            All Calculators
          </Link>
        </div>
        <p>© {new Date().getFullYear()} CalcHub — Free online calculators</p>
      </div>
    </footer>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/layout/Footer.tsx
git commit -m "feat: add Footer with privacy, terms, and tools links"
```

---

### Task 20: Root layout

**Files:**
- Modify: `app/layout.tsx`

- [ ] **Step 1: Update root layout with dark theme, skip link, nav, footer**

```tsx
// app/layout.tsx
import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "CalcHub — Every calculator you'll ever need",
    template: "%s | CalcHub",
  },
  description:
    "Fast, free online calculators for finance, health, math, and more. No sign-up required.",
  metadataBase: new URL("https://calchub.io"),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body>
        <a href="#main-content" className="skip-link">
          Skip to calculator
        </a>
        <Navbar />
        <main id="main-content" className="max-w-3xl mx-auto px-4 py-6">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Verify dev server renders**

```bash
pnpm dev &
sleep 3 && curl -s http://localhost:3000 | grep "CalcHub"
```

- [ ] **Step 3: Commit**

```bash
git add app/layout.tsx
git commit -m "feat: update root layout with dark theme, skip link, nav, footer"
```

---

## Chunk 4: First Calculator (Percentage — Simple Tier) and Dynamic Route

### Task 21: Percentage Calculator config

**Files:**
- Create: `calculators/math/percentage-calculator/config.ts`

- [ ] **Step 1: Create the config**

```typescript
// calculators/math/percentage-calculator/config.ts
import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "Percentage Calculator",
  slug: "percentage-calculator",
  category: "math",
  tier: "simple",
  description: "Calculate percentages, percentage change, and what percent one number is of another.",
  metaTitle: "Percentage Calculator - Free Online Tool",
  metaDescription: "Calculate percentages instantly. Find what percent one number is of another, percentage increase/decrease, and more. Free, fast, no sign-up.",
  keywords: ["percentage", "percent", "percentage calculator", "percent change", "math"],
  inputs: [
    {
      name: "value",
      label: "Value",
      type: "number",
      default: 200,
      min: 0,
      step: 1,
      placeholder: "Enter a number",
    },
    {
      name: "percentage",
      label: "Percentage",
      type: "slider",
      default: 25,
      min: 0,
      max: 100,
      step: 0.5,
      unit: "%",
    },
  ],
  results: [
    { name: "result", label: "Result", format: "number", primary: true },
    { name: "value", label: "Original", format: "number" },
    { name: "percentage", label: "Percentage", format: "percentage" },
  ],
  calculate: (inputs) => {
    const value = Number(inputs.value);
    const percentage = Number(inputs.percentage);
    return {
      values: {
        result: (value * percentage) / 100,
        value: value,
        percentage: percentage,
      },
    };
  },
  validate: (inputs) => {
    if (Number(inputs.value) < 0) return { value: "Value must be 0 or greater" };
    return null;
  },
  relatedCalculators: [],
};
```

- [ ] **Step 2: Commit**

```bash
mkdir -p calculators/math/percentage-calculator
git add calculators/math/percentage-calculator/config.ts
git commit -m "feat: add Percentage Calculator config (simple tier)"
```

---

### Task 22: Percentage Calculator content

**Files:**
- Create: `calculators/math/percentage-calculator/content.mdx`

- [ ] **Step 1: Create the MDX content**

```mdx
## How to Use This Calculator

Enter any number in the **Value** field and adjust the **Percentage** slider to calculate what that percentage of the value equals. For example, entering 200 with 25% will return 50.

## The Formula

<FormulaDisplay formula="Result = Value × (Percentage / 100)" description="Where Value is your base number and Percentage is the rate you want to apply." />

## Example

To find 25% of 200: multiply 200 by 0.25, which gives you **50**. This is useful for calculating tips, discounts, tax amounts, and proportions.

<FAQSection faqs={[
  { question: "How do I calculate a percentage of a number?", answer: "Multiply the number by the percentage divided by 100. For example, 20% of 150 is 150 × (20/100) = 30." },
  { question: "What is the difference between percentage and percentile?", answer: "A percentage is a fraction of 100 (e.g., 25% means 25 out of 100). A percentile indicates a value below which a given percentage of data falls (e.g., the 90th percentile means 90% of values are below it)." },
  { question: "How do I calculate percentage change?", answer: "Percentage change = ((New Value - Old Value) / Old Value) × 100. A positive result means an increase, negative means a decrease." }
]} />
```

- [ ] **Step 2: Commit**

```bash
git add calculators/math/percentage-calculator/content.mdx
git commit -m "feat: add Percentage Calculator MDX content"
```

---

### Task 23: Client-side registry index

**Files:**
- Create: `lib/registryIndex.ts`

- [ ] **Step 1: Create the registry index with the first calculator**

```typescript
// lib/registryIndex.ts
import type { RegistryEntry } from "@/types/calculator";
import { config as percentageCalculator } from "@/calculators/math/percentage-calculator/config";

function toEntry(c: { name: string; slug: string; category: string; tier: import("@/types/calculator").Tier; description: string; keywords: string[] }): RegistryEntry {
  return {
    name: c.name,
    slug: c.slug,
    category: c.category,
    tier: c.tier,
    description: c.description,
    keywords: c.keywords,
  };
}

export const registryIndex: RegistryEntry[] = [
  toEntry(percentageCalculator),
];
```

- [ ] **Step 2: Commit**

```bash
git add lib/registryIndex.ts
git commit -m "feat: add client-side registry index with Percentage Calculator"
```

---

### Task 24: Calculator page dynamic route

**Files:**
- Create: `app/[category]/[slug]/page.tsx`

- [ ] **Step 1: Create the dynamic route**

```tsx
// app/[category]/[slug]/page.tsx
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllCalculators, getCalculatorBySlug } from "@/lib/registry";
import { generateWebApplicationJsonLd, generateBreadcrumbJsonLd } from "@/lib/seo";
import { CalculatorShell } from "@/components/calculator/CalculatorShell";
import { RelatedCalculators } from "@/components/content/RelatedCalculators";

interface PageProps {
  params: Promise<{ category: string; slug: string }>;
}

export async function generateStaticParams() {
  const calcs = getAllCalculators();
  return calcs.map((c) => ({ category: c.category, slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const config = getCalculatorBySlug(slug);
  if (!config) return {};

  return {
    title: config.metaTitle,
    description: config.metaDescription,
    keywords: config.keywords,
    alternates: {
      canonical: `/${config.category}/${config.slug}`,
    },
    openGraph: {
      title: config.metaTitle,
      description: config.metaDescription,
      type: "website",
    },
  };
}

export default async function CalculatorPage({ params }: PageProps) {
  const { category, slug } = await params;
  const config = getCalculatorBySlug(slug);

  if (!config || config.category !== category) {
    notFound();
  }

  // Dynamic import of MDX content
  let Content: React.ComponentType | null = null;
  try {
    const mod = await import(
      `@/calculators/${config.category}/${config.slug}/content.mdx`
    );
    Content = mod.default;
  } catch {
    // No content file — calculator still renders
  }

  // Get related calculators
  const allCalcs = getAllCalculators();
  const related = config.relatedCalculators
    .map((slug) => allCalcs.find((c) => c.slug === slug))
    .filter(Boolean)
    .map((c) => ({
      name: c!.name,
      slug: c!.slug,
      category: c!.category,
      tier: c!.tier,
      description: c!.description,
      keywords: c!.keywords,
    }));

  const webAppJsonLd = generateWebApplicationJsonLd(config);
  const breadcrumbJsonLd = generateBreadcrumbJsonLd(config.category, config.name);

  return (
    <article>
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-3">
        <ol className="flex text-xs text-text-secondary gap-1">
          <li><a href="/" className="text-accent hover:text-accent-hover">Home</a></li>
          <li className="before:content-['›'] before:mx-1">
            <a href={`/${config.category}`} className="text-accent hover:text-accent-hover">
              {config.category.charAt(0).toUpperCase() + config.category.slice(1)}
            </a>
          </li>
          <li className="before:content-['›'] before:mx-1 text-text-body">
            {config.name}
          </li>
        </ol>
      </nav>

      {/* Title */}
      <h1 className="text-2xl font-bold text-text-primary mb-1">
        {config.name}
      </h1>
      <p className="text-sm text-text-secondary mb-4">{config.description}</p>

      {/* Calculator */}
      <Suspense fallback={null}>
        <CalculatorShell config={config} />
      </Suspense>

      {/* MDX Content */}
      {Content && (
        <div className="mt-8 prose prose-invert prose-sm max-w-none">
          <Content />
        </div>
      )}

      {/* Related */}
      <RelatedCalculators calculators={related} />
    </article>
  );
}
```

- [ ] **Step 2: Verify build succeeds**

```bash
pnpm build
```
Expected: Build succeeds, `/math/percentage-calculator` is generated.

- [ ] **Step 3: Verify page renders**

```bash
pnpm dev &
sleep 3 && curl -s http://localhost:3000/math/percentage-calculator | grep "Percentage Calculator"
```

- [ ] **Step 4: Commit**

```bash
git add app/\[category\]/\[slug\]/page.tsx
git commit -m "feat: add calculator page dynamic route with SSG, SEO, MDX content"
```

---

## Chunk 5: Homepage, Category Pages, Static Pages

### Task 25: Category page

**Files:**
- Create: `app/[category]/page.tsx`

- [ ] **Step 1: Create category page**

```tsx
// app/[category]/page.tsx
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getCategories, getCalculatorsByCategory } from "@/lib/registry";
import { generateBreadcrumbJsonLd } from "@/lib/seo";

const categoryMeta: Record<string, { emoji: string; title: string; description: string }> = {
  finance: { emoji: "💰", title: "Finance & Money", description: "Calculators for loans, investments, savings, and more." },
  health: { emoji: "❤️", title: "Health & Fitness", description: "Calculators for BMI, calories, body composition, and nutrition." },
  math: { emoji: "📐", title: "Math & Education", description: "Calculators for percentages, GPA, statistics, and formulas." },
  date: { emoji: "📅", title: "Date & Time", description: "Calculators for age, date differences, time zones, and countdowns." },
  lifestyle: { emoji: "🏠", title: "Everyday / Lifestyle", description: "Converters and calculators for daily life." },
};

interface PageProps {
  params: Promise<{ category: string }>;
}

export async function generateStaticParams() {
  return getCategories().map((c) => ({ category: c }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category } = await params;
  const meta = categoryMeta[category];
  if (!meta) return {};
  return {
    title: `${meta.title} Calculators - Free Online Tools | CalcHub`,
    description: meta.description,
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { category } = await params;
  const meta = categoryMeta[category];
  if (!meta) notFound();

  const calcs = getCalculatorsByCategory(category);
  if (calcs.length === 0) notFound();

  const breadcrumbJsonLd = generateBreadcrumbJsonLd(category);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="mb-3">
        <ol className="flex text-xs text-text-secondary gap-1">
          <li><a href="/" className="text-accent hover:text-accent-hover">Home</a></li>
          <li className="before:content-['›'] before:mx-1 text-text-body">{meta.title}</li>
        </ol>
      </nav>

      <h1 className="text-2xl font-bold text-text-primary mb-1">
        {meta.emoji} {meta.title}
      </h1>
      <p className="text-sm text-text-secondary mb-6">{meta.description}</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {calcs.map((calc) => (
          <Link
            key={calc.slug}
            href={`/${calc.category}/${calc.slug}`}
            className="bg-bg-surface border border-border rounded-card p-4
              hover:border-border-active transition-colors group"
          >
            <h2 className="text-sm font-semibold text-text-primary group-hover:text-accent transition-colors">
              {calc.name}
            </h2>
            <p className="text-xs text-text-secondary mt-1">{calc.description}</p>
            <span className="text-[10px] text-text-dim mt-2 inline-block uppercase tracking-wide">
              {calc.tier}
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/\[category\]/page.tsx
git commit -m "feat: add category page with calculator grid"
```

---

### Task 26: Homepage

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Create the hybrid homepage**

```tsx
// app/page.tsx
import Link from "next/link";
import { getCategories, getCalculatorsByCategory } from "@/lib/registry";

const categoryMeta: Record<string, { emoji: string; name: string; color: string }> = {
  finance: { emoji: "💰", name: "Finance", color: "border-cat-finance/30" },
  health: { emoji: "❤️", name: "Health", color: "border-cat-health/30" },
  math: { emoji: "📐", name: "Math", color: "border-cat-math/30" },
  date: { emoji: "📅", name: "Date & Time", color: "border-cat-date/30" },
  lifestyle: { emoji: "🏠", name: "Lifestyle", color: "border-cat-lifestyle/30" },
};

const popular = [
  { name: "Mortgage", href: "/finance/mortgage-calculator" },
  { name: "BMI", href: "/health/bmi-calculator" },
  { name: "Percentage", href: "/math/percentage-calculator" },
  { name: "Tip", href: "/finance/tip-calculator" },
  { name: "Age", href: "/date/age-calculator" },
];

export default function HomePage() {
  const categories = getCategories();

  return (
    <>
      {/* Hero */}
      <section className="text-center py-10">
        <h1 className="text-3xl font-bold text-text-primary mb-2">
          Every calculator you&apos;ll ever need
        </h1>
        <p className="text-text-secondary text-sm mb-6">
          Fast, free, no sign-up. 50+ tools for finance, health, math & more.
        </p>

        {/* Popular tags */}
        <div className="flex gap-2 flex-wrap justify-center">
          {popular.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className="bg-bg-elevated border border-border px-3 py-1
                rounded-pill text-xs text-accent hover:text-accent-hover
                transition-colors"
            >
              {p.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Category grid */}
      <section className="mb-10">
        <h2 className="text-xs font-bold uppercase tracking-widest text-text-secondary mb-3">
          Categories
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {categories.map((cat) => {
            const meta = categoryMeta[cat];
            if (!meta) return null;
            const calcs = getCalculatorsByCategory(cat);
            return (
              <Link
                key={cat}
                href={`/${cat}`}
                className={`bg-bg-elevated border ${meta.color} rounded-card p-3
                  hover:border-border-active transition-colors`}
              >
                <div className="text-xl mb-1">{meta.emoji}</div>
                <div className="text-sm font-bold text-text-primary">{meta.name}</div>
                <div className="text-xs text-text-secondary">{calcs.length} calculator{calcs.length !== 1 ? "s" : ""}</div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Full directory */}
      <section>
        <h2 className="text-xs font-bold uppercase tracking-widest text-text-secondary mb-4">
          All Calculators
        </h2>
        {categories.map((cat) => {
          const meta = categoryMeta[cat];
          if (!meta) return null;
          const calcs = getCalculatorsByCategory(cat);
          return (
            <div key={cat} className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-bold text-text-primary">
                  {meta.emoji} {meta.name}
                </h3>
                <Link href={`/${cat}`} className="text-xs text-text-secondary hover:text-text-body">
                  See all →
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {calcs.map((calc) => (
                  <Link
                    key={calc.slug}
                    href={`/${calc.category}/${calc.slug}`}
                    className="bg-bg-elevated px-3 py-1.5 rounded text-xs
                      text-text-body hover:text-accent transition-colors"
                  >
                    {calc.name}
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
}
```

- [ ] **Step 2: Verify build**

```bash
pnpm build
```

- [ ] **Step 3: Commit**

```bash
git add app/page.tsx
git commit -m "feat: add hybrid homepage with hero, category grid, and full directory"
```

---

### Task 27: Custom 404 page

**Files:**
- Create: `app/not-found.tsx`

- [ ] **Step 1: Create 404 page**

```tsx
// app/not-found.tsx
import Link from "next/link";

const popularCalcs = [
  { name: "Percentage", href: "/math/percentage-calculator" },
  { name: "BMI", href: "/health/bmi-calculator" },
  { name: "Mortgage", href: "/finance/mortgage-calculator" },
  { name: "Tip", href: "/finance/tip-calculator" },
  { name: "Age", href: "/date/age-calculator" },
];

const categories = [
  { name: "Finance", href: "/finance" },
  { name: "Health", href: "/health" },
  { name: "Math", href: "/math" },
  { name: "Date & Time", href: "/date" },
  { name: "Lifestyle", href: "/lifestyle" },
];

export default function NotFound() {
  return (
    <div className="text-center py-16">
      <h1 className="text-4xl font-bold text-text-primary mb-2">404</h1>
      <p className="text-text-secondary mb-6">
        Calculator not found. Try one of these popular tools or browse by
        category.
      </p>

      <div className="flex gap-2 flex-wrap justify-center mb-6">
        {popularCalcs.map((calc) => (
          <Link
            key={calc.href}
            href={calc.href}
            className="bg-bg-elevated border border-border px-3 py-1.5
              rounded-pill text-xs text-accent hover:text-accent-hover
              transition-colors"
          >
            {calc.name}
          </Link>
        ))}
      </div>

      <div className="flex gap-2 flex-wrap justify-center mb-6">
        {categories.map((cat) => (
          <Link
            key={cat.href}
            href={cat.href}
            className="text-xs text-text-secondary hover:text-text-body transition-colors"
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <div className="flex gap-3 justify-center">
        <Link
          href="/"
          className="px-4 py-2 rounded-input bg-accent text-white text-sm font-semibold hover:bg-accent-hover transition-colors"
        >
          Go Home
        </Link>
        <Link
          href="/tools"
          className="px-4 py-2 rounded-input bg-bg-elevated border border-border text-text-body text-sm hover:text-accent transition-colors"
        >
          All Calculators
        </Link>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/not-found.tsx
git commit -m "feat: add custom 404 page"
```

---

### Task 28: Privacy policy page

**Files:**
- Create: `app/privacy/page.tsx`

- [ ] **Step 1: Create privacy policy page**

```tsx
// app/privacy/page.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "CalcHub privacy policy — how we handle your data.",
};

export default function PrivacyPage() {
  return (
    <article className="prose prose-invert prose-sm max-w-none">
      <h1>Privacy Policy</h1>
      <p><em>Last updated: 2026-03-14</em></p>

      <h2>What We Collect</h2>
      <p>CalcHub uses Google Analytics 4 to understand how visitors use the site. This collects anonymized usage data including pages visited, time on site, and device type. No personally identifiable information is collected through the calculators — all calculations run entirely in your browser.</p>

      <h2>Cookies &amp; Third-Party Services</h2>
      <p>We use cookies only after you provide consent via our cookie banner:</p>
      <ul>
        <li><strong>Google Analytics 4</strong> — anonymized usage analytics</li>
        <li><strong>Google AdSense</strong> — display advertising</li>
      </ul>
      <p>These services may set their own cookies. You can opt out at any time by clearing your browser data.</p>

      <h2>How to Opt Out</h2>
      <p>You can decline cookies when prompted by the consent banner. If you previously accepted, clear your browser&apos;s localStorage for this site to reset your preference.</p>

      <h2>Contact</h2>
      <p>Questions about this policy? Open an issue on our GitHub repository.</p>
    </article>
  );
}
```

- [ ] **Step 2: Commit**

```bash
mkdir -p app/privacy
git add app/privacy/page.tsx
git commit -m "feat: add privacy policy page (required for AdSense)"
```

---

### Task 29: Terms of use page

**Files:**
- Create: `app/terms/page.tsx`

- [ ] **Step 1: Create terms page**

```tsx
// app/terms/page.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "CalcHub terms of use.",
};

export default function TermsPage() {
  return (
    <article className="prose prose-invert prose-sm max-w-none">
      <h1>Terms of Use</h1>
      <p><em>Last updated: 2026-03-14</em></p>

      <h2>Disclaimer</h2>
      <p>The calculators on CalcHub are provided for <strong>informational and educational purposes only</strong>. They are not a substitute for professional financial, medical, or legal advice. Results are estimates and should not be relied upon for critical decisions.</p>

      <h2>Accuracy</h2>
      <p>While we strive for accuracy, CalcHub makes no guarantees about the correctness of any calculation. Formulas and methods are documented on each calculator page. Always verify important calculations independently.</p>

      <h2>Use at Your Own Risk</h2>
      <p>By using CalcHub, you agree that you use the calculators at your own risk. CalcHub is not liable for any damages arising from the use of the site or its calculators.</p>
    </article>
  );
}
```

- [ ] **Step 2: Commit**

```bash
mkdir -p app/terms
git add app/terms/page.tsx
git commit -m "feat: add terms of use page"
```

---

### Task 30: Tools index page

**Files:**
- Create: `app/tools/page.tsx`

- [ ] **Step 1: Create tools page**

```tsx
// app/tools/page.tsx
import Link from "next/link";
import type { Metadata } from "next";
import { getAllCalculators } from "@/lib/registry";

export const metadata: Metadata = {
  title: "All Calculators - Free Online Tools",
  description: "Browse all free online calculators on CalcHub. Finance, health, math, date, and lifestyle tools.",
};

export default function ToolsPage() {
  const calcs = getAllCalculators();
  const byCategory = calcs.reduce(
    (acc, c) => {
      (acc[c.category] = acc[c.category] || []).push(c);
      return acc;
    },
    {} as Record<string, typeof calcs>,
  );

  return (
    <>
      <h1 className="text-2xl font-bold text-text-primary mb-1">
        All Calculators
      </h1>
      <p className="text-sm text-text-secondary mb-6">
        {calcs.length} free online calculators across {Object.keys(byCategory).length} categories.
      </p>

      {Object.entries(byCategory).map(([category, items]) => (
        <div key={category} className="mb-6">
          <h2 className="text-sm font-bold text-text-primary mb-2 capitalize">
            {category}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {items.map((calc) => (
              <Link
                key={calc.slug}
                href={`/${calc.category}/${calc.slug}`}
                className="bg-bg-surface border border-border rounded-card p-3
                  hover:border-border-active transition-colors group"
              >
                <div className="text-sm font-semibold text-text-primary group-hover:text-accent transition-colors">
                  {calc.name}
                </div>
                <div className="text-xs text-text-secondary mt-0.5">{calc.description}</div>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
```

- [ ] **Step 2: Verify full build**

```bash
pnpm build
```
Expected: All pages generate successfully.

- [ ] **Step 3: Commit**

```bash
mkdir -p app/tools
git add app/tools/page.tsx
git commit -m "feat: add tools index page with all calculators"
```

---

## Chunk 6: Cookie Consent, Ad Slot, and Remaining Calculators

### Task 31: Cookie consent banner

**Files:**
- Create: `components/legal/CookieConsent.tsx`
- Modify: `app/layout.tsx`

- [ ] **Step 1: Create CookieConsent component**

```tsx
// components/legal/CookieConsent.tsx
"use client";

import { useState, useEffect } from "react";

const CONSENT_KEY = "calchub-consent";

export function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem(CONSENT_KEY);
    if (!consent) setShow(true);
  }, []);

  const handleAccept = () => {
    localStorage.setItem(CONSENT_KEY, "accepted");
    setShow(false);
    // GA4 and AdSense scripts would load here via consent mode v2
  };

  const handleDecline = () => {
    localStorage.setItem(CONSENT_KEY, "declined");
    setShow(false);
  };

  if (!show) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 bg-bg-surface border-t border-border
        p-4 z-50"
      role="dialog"
      aria-label="Cookie consent"
    >
      <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center gap-3">
        <p className="text-xs text-text-body flex-1">
          We use cookies for analytics and ads.{" "}
          <a href="/privacy" className="text-accent hover:text-accent-hover underline">
            Learn more
          </a>
        </p>
        <div className="flex gap-2">
          <button
            onClick={handleDecline}
            className="px-3 py-1.5 rounded-input bg-bg-elevated border border-border
              text-xs text-text-secondary hover:text-text-body transition-colors"
          >
            Manage preferences
          </button>
          <button
            onClick={handleAccept}
            className="px-3 py-1.5 rounded-input bg-accent text-white text-xs
              font-semibold hover:bg-accent-hover transition-colors"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Add CookieConsent to root layout**

In `app/layout.tsx`, add `import { CookieConsent } from "@/components/legal/CookieConsent";` and render `<CookieConsent />` before the closing `</body>` tag.

- [ ] **Step 3: Commit**

```bash
git add components/legal/CookieConsent.tsx app/layout.tsx
git commit -m "feat: add cookie consent banner with localStorage persistence"
```

---

### Task 32: Ad slot component

**Files:**
- Create: `components/ads/AdSlot.tsx`

- [ ] **Step 1: Create the lazy-loaded AdSlot**

```tsx
// components/ads/AdSlot.tsx
"use client";

import { useEffect, useRef, useState } from "react";

const CONSENT_KEY = "calchub-consent";

export function AdSlot() {
  const ref = useRef<HTMLDivElement>(null);
  const [hasConsent, setHasConsent] = useState(false);

  useEffect(() => {
    setHasConsent(localStorage.getItem(CONSENT_KEY) === "accepted");
  }, []);

  if (!hasConsent || !process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID) {
    return null;
  }

  return (
    <div
      ref={ref}
      className="my-6 min-h-[90px] flex items-center justify-center
        bg-bg-surface border border-border/50 rounded-card"
      aria-hidden="true"
    >
      <p className="text-xs text-text-dim">Advertisement</p>
      {/* AdSense ins tag will be injected here once approved */}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/ads/AdSlot.tsx
git commit -m "feat: add AdSlot component with consent check"
```

---

### Task 33: Remaining calculators — batch 1 (simple tier)

**Files to create (config.ts + content.mdx for each):**
- `calculators/health/bmi-calculator/`
- `calculators/finance/salary-to-hourly-converter/`
- `calculators/finance/roi-calculator/`
- `calculators/health/ideal-weight-calculator/`

Each follows the same pattern as the Percentage Calculator. For each calculator:

- [ ] **Step 1: Create config.ts with inputs, formula, metadata**
- [ ] **Step 2: Create content.mdx with ~300 words (how-to, formula, example, FAQs)**
- [ ] **Step 3: Add entry to `lib/registryIndex.ts`**
- [ ] **Step 4: Verify build**
- [ ] **Step 5: Commit**

```bash
git commit -m "feat: add BMI, Salary-to-Hourly, ROI, Ideal Weight calculators"
```

---

### Task 34: Remaining calculators — batch 2 (simple tier continued)

**Files:** config.ts + content.mdx for:
- `calculators/math/fraction-calculator/`
- `calculators/math/scientific-notation-converter/`
- `calculators/date/date-difference-calculator/`
- `calculators/date/time-zone-converter/`
- `calculators/date/countdown-calculator/`
- `calculators/lifestyle/kg-to-lbs-converter/`
- `calculators/lifestyle/celsius-to-fahrenheit-converter/`

- [ ] **Step 1-5:** Same pattern as Task 33 for each calculator.
- [ ] **Step 6: Commit**

```bash
git commit -m "feat: add 7 simple tier calculators (math, date, lifestyle)"
```

---

### Task 35: Medium tier calculators

**Files:** config.ts + content.mdx for:
- `calculators/date/age-calculator/` (breakdown: years/months/days/hours)
- `calculators/finance/mortgage-calculator/` (amortization table)
- `calculators/finance/tip-calculator/` (split-the-bill table)
- `calculators/finance/loan-calculator/` (payment breakdown)
- `calculators/finance/savings-goal-calculator/`
- `calculators/health/calorie-calculator/` (activity level breakdown)
- `calculators/health/body-fat-percentage/`
- `calculators/health/macro-calculator/` (protein/carb/fat split)
- `calculators/math/gpa-calculator/` (semester + cumulative)
- `calculators/math/standard-deviation-calculator/`
- `calculators/lifestyle/discount-calculator/` (multi-discount table)

Each medium tier calculator additionally needs:
- `breakdownColumns` in config
- `breakdown` array in `calculate()` return value

- [ ] **Step 1-5:** Same pattern, with breakdown table data.
- [ ] **Step 6: Commit**

```bash
git commit -m "feat: add 11 medium tier calculators with breakdown tables"
```

---

### Task 36: Complex tier calculators

**Files:** config.ts + content.mdx for:
- `calculators/finance/compound-interest-calculator/` (area chart: growth over time)
- `calculators/finance/credit-card-payoff-calculator/` (line chart: balance over time)

Each complex tier calculator additionally needs:
- `chartConfig` in config
- `chartData` array in `calculate()` return value

- [ ] **Step 1-5:** Same pattern, with chart data.
- [ ] **Step 6: Update all `relatedCalculators` arrays across all 25 configs** — each calculator should reference 3-5 related calculators.
- [ ] **Step 7: Update `lib/registryIndex.ts`** with all 25 calculator imports.
- [ ] **Step 8: Full build verification**

```bash
pnpm build
```
Expected: All 25 calculator pages + 5 category pages + homepage generate.

- [ ] **Step 9: Commit**

```bash
git commit -m "feat: add 2 complex tier calculators and wire up related calculator links"
```

---

## Chunk 7: OG Images, Sitemap, Embed Route, Final Polish

### Task 37: OG image generation

**Files:**
- Create: `app/[category]/[slug]/opengraph-image.tsx`

- [ ] **Step 1: Create the OG image route**

```tsx
// app/[category]/[slug]/opengraph-image.tsx
import { ImageResponse } from "next/og";
import { getCalculatorBySlug } from "@/lib/registry";

export const runtime = "edge";
export const alt = "CalcHub Calculator";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const config = getCalculatorBySlug(slug);

  const name = config?.metaTitle?.slice(0, 60) ?? "Calculator";
  const desc = config?.metaDescription?.slice(0, 155) ?? "";
  const category = config?.category ?? "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "60px",
          background: "#0d0d14",
          color: "#f0f0f0",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ fontSize: 24, color: "#3a7bd5", marginBottom: 16 }}>
          ⚡ CalcHub — {category}
        </div>
        <div style={{ fontSize: 48, fontWeight: 700, marginBottom: 16 }}>
          {name}
        </div>
        <div style={{ fontSize: 22, color: "#808080" }}>{desc}</div>
      </div>
    ),
    {
      ...size,
      headers: {
        "Cache-Control":
          "public, max-age=86400, s-maxage=2592000, stale-while-revalidate=86400",
      },
    },
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/\[category\]/\[slug\]/opengraph-image.tsx
git commit -m "feat: add auto-generated OG images with caching headers"
```

---

### Task 38: Sitemap

**Files:**
- Create: `app/sitemap.ts`

- [ ] **Step 1: Create sitemap generator**

```typescript
// app/sitemap.ts
import type { MetadataRoute } from "next";
import { getAllCalculators, getCategories } from "@/lib/registry";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://calchub.io";
  const calcs = getAllCalculators();
  const categories = getCategories();

  const staticPages = [
    { url: baseUrl, changeFrequency: "weekly" as const, priority: 1.0 },
    { url: `${baseUrl}/tools`, changeFrequency: "weekly" as const, priority: 0.8 },
    { url: `${baseUrl}/privacy`, changeFrequency: "yearly" as const, priority: 0.2 },
    { url: `${baseUrl}/terms`, changeFrequency: "yearly" as const, priority: 0.2 },
  ];

  const categoryPages = categories.map((cat) => ({
    url: `${baseUrl}/${cat}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const calcPages = calcs.map((calc) => ({
    url: `${baseUrl}/${calc.category}/${calc.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  return [...staticPages, ...categoryPages, ...calcPages];
}
```

- [ ] **Step 2: Commit**

```bash
git add app/sitemap.ts
git commit -m "feat: add auto-generated sitemap from calculator registry"
```

---

### Task 39: Embed route

**Files:**
- Create: `app/embed/[category]/[slug]/page.tsx`

- [ ] **Step 1: Create embed page (no chrome)**

```tsx
// app/embed/[category]/[slug]/page.tsx
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getAllCalculators, getCalculatorBySlug } from "@/lib/registry";
import { CalculatorShell } from "@/components/calculator/CalculatorShell";

interface PageProps {
  params: Promise<{ category: string; slug: string }>;
}

export async function generateStaticParams() {
  return getAllCalculators().map((c) => ({ category: c.category, slug: c.slug }));
}

export async function generateMetadata() {
  return { robots: { index: false, follow: false } };
}

export default async function EmbedPage({ params }: PageProps) {
  const { category, slug } = await params;
  const config = getCalculatorBySlug(slug);
  if (!config || config.category !== category) notFound();

  return (
    <div className="p-4 bg-bg-primary min-h-screen">
      <Suspense fallback={null}>
        <CalculatorShell config={config} />
      </Suspense>
      <p className="text-center text-xs text-text-dim mt-3">
        Powered by{" "}
        <a
          href={`https://calchub.io/${config.category}/${config.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent hover:text-accent-hover"
        >
          CalcHub
        </a>
      </p>
    </div>
  );
}
```

- [ ] **Step 2: Create embed layout (no nav/footer)**

The embed route needs its own root layout to avoid inheriting the Navbar/Footer from the main layout. To achieve this, restructure with route groups:

1. Move all existing routes under `app/(main)/` (route group — doesn't affect URLs)
2. The main layout with Navbar/Footer lives at `app/(main)/layout.tsx`
3. The embed layout lives at `app/embed/layout.tsx` — minimal, no chrome
4. The root `app/layout.tsx` only provides `<html>`, `<body>`, and globals

```tsx
// app/embed/layout.tsx
import "../globals.css";

export default function EmbedLayout({ children }: { children: React.ReactNode }) {
  return children;
}
```

The root `app/layout.tsx` provides the `<html>` and `<body>` shell. The embed layout inherits it and just passes children through (no nav/footer). The `(main)` route group layout adds the Navbar, Footer, CookieConsent, and skip link.

> **Note:** This restructure is a one-time cost. If the implementing agent finds it simpler, an alternative is to keep the current flat structure and conditionally hide nav/footer in the embed route using a context or pathname check. Either approach works.

- [ ] **Step 3: Commit**

```bash
mkdir -p app/embed/\[category\]/\[slug\]
git add app/embed/
git commit -m "feat: add embed route with no-chrome layout and noindex"
```

---

### Task 40: Final build verification and cleanup

- [ ] **Step 1: Full build**

```bash
pnpm build
```
Expected: All pages generate. No TypeScript errors. No warnings.

- [ ] **Step 2: Verify page count**

Check the build output lists:
- 1 homepage
- 5 category pages
- 25 calculator pages
- 25 embed pages
- 1 tools page
- 1 privacy page
- 1 terms page
- 1 404 page
- 1 sitemap

- [ ] **Step 3: Spot-check a few pages in dev**

```bash
pnpm dev
```
Manually verify:
- Homepage renders with categories and directory
- `/math/percentage-calculator` shows calculator, content, breadcrumb
- `/finance` shows category page
- `/tools` shows all calculators
- `/embed/math/percentage-calculator` shows calculator only
- 404 page shows on invalid route

- [ ] **Step 4: Final commit**

Stage only known project files — do NOT use `git add -A` (could stage .env or IDE configs):

```bash
git add app/ calculators/ components/ lib/ types/ mdx-components.tsx public/
git status
git commit -m "chore: final build verification — all 25 calculators live"
```
