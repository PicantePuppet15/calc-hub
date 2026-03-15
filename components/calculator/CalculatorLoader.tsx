"use client";

import { CalculatorShell } from "./CalculatorShell";
import type { CalculatorConfig } from "@/types/calculator";

// Client-side config imports — functions can't cross the server/client boundary
import { config as percentageCalculator } from "@/calculators/math/percentage-calculator/config";

const configs: Record<string, CalculatorConfig> = {
  "percentage-calculator": percentageCalculator,
  // Add new calculator configs here
};

interface CalculatorLoaderProps {
  slug: string;
}

export function CalculatorLoader({ slug }: CalculatorLoaderProps) {
  const config = configs[slug];
  if (!config) return null;
  return <CalculatorShell config={config} />;
}
