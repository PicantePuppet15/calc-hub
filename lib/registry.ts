// This is a hand-written registry that imports all calculator configs directly.
// When adding a new calculator, add an import + array entry here.
// This runs server-side only (generateStaticParams, generateMetadata).

import type { CalculatorConfig, RegistryEntry } from "@/types/calculator";

// Finance
import { config as salaryToHourly } from "@/calculators/finance/salary-to-hourly-converter/config";
import { config as roiCalculator } from "@/calculators/finance/roi-calculator/config";
import { config as mortgageCalculator } from "@/calculators/finance/mortgage-calculator/config";
import { config as tipCalculator } from "@/calculators/finance/tip-calculator/config";
import { config as loanCalculator } from "@/calculators/finance/loan-calculator/config";
import { config as savingsGoal } from "@/calculators/finance/savings-goal-calculator/config";
import { config as compoundInterest } from "@/calculators/finance/compound-interest-calculator/config";
import { config as creditCardPayoff } from "@/calculators/finance/credit-card-payoff-calculator/config";

// Health
import { config as bmiCalculator } from "@/calculators/health/bmi-calculator/config";
import { config as idealWeight } from "@/calculators/health/ideal-weight-calculator/config";
import { config as calorieCalculator } from "@/calculators/health/calorie-calculator/config";
import { config as bodyFat } from "@/calculators/health/body-fat-percentage/config";
import { config as macroCalculator } from "@/calculators/health/macro-calculator/config";

// Math
import { config as percentageCalculator } from "@/calculators/math/percentage-calculator/config";
import { config as fractionCalculator } from "@/calculators/math/fraction-calculator/config";
import { config as scientificNotation } from "@/calculators/math/scientific-notation-converter/config";
import { config as gpaCalculator } from "@/calculators/math/gpa-calculator/config";
import { config as stdDevCalculator } from "@/calculators/math/standard-deviation-calculator/config";

// Date
import { config as dateDifference } from "@/calculators/date/date-difference-calculator/config";
import { config as timeZone } from "@/calculators/date/time-zone-converter/config";
import { config as countdown } from "@/calculators/date/countdown-calculator/config";
import { config as ageCalculator } from "@/calculators/date/age-calculator/config";

// Lifestyle
import { config as kgToLbs } from "@/calculators/lifestyle/kg-to-lbs-converter/config";
import { config as celsiusToFahrenheit } from "@/calculators/lifestyle/celsius-to-fahrenheit-converter/config";
import { config as discountCalculator } from "@/calculators/lifestyle/discount-calculator/config";

const allConfigs: CalculatorConfig[] = [
  // Finance
  salaryToHourly,
  roiCalculator,
  mortgageCalculator,
  tipCalculator,
  loanCalculator,
  savingsGoal,
  compoundInterest,
  creditCardPayoff,
  // Health
  bmiCalculator,
  idealWeight,
  calorieCalculator,
  bodyFat,
  macroCalculator,
  // Math
  percentageCalculator,
  fractionCalculator,
  scientificNotation,
  gpaCalculator,
  stdDevCalculator,
  // Date
  dateDifference,
  timeZone,
  countdown,
  ageCalculator,
  // Lifestyle
  kgToLbs,
  celsiusToFahrenheit,
  discountCalculator,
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
