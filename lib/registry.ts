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
