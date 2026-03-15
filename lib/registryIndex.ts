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
