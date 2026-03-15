import type { RegistryEntry, Tier } from "@/types/calculator";

import { config as salaryToHourly } from "@/calculators/finance/salary-to-hourly-converter/config";
import { config as roiCalculator } from "@/calculators/finance/roi-calculator/config";
import { config as mortgageCalculator } from "@/calculators/finance/mortgage-calculator/config";
import { config as tipCalculator } from "@/calculators/finance/tip-calculator/config";
import { config as loanCalculator } from "@/calculators/finance/loan-calculator/config";
import { config as savingsGoal } from "@/calculators/finance/savings-goal-calculator/config";
import { config as compoundInterest } from "@/calculators/finance/compound-interest-calculator/config";
import { config as creditCardPayoff } from "@/calculators/finance/credit-card-payoff-calculator/config";
import { config as bmiCalculator } from "@/calculators/health/bmi-calculator/config";
import { config as idealWeight } from "@/calculators/health/ideal-weight-calculator/config";
import { config as calorieCalculator } from "@/calculators/health/calorie-calculator/config";
import { config as bodyFat } from "@/calculators/health/body-fat-percentage/config";
import { config as macroCalculator } from "@/calculators/health/macro-calculator/config";
import { config as percentageCalculator } from "@/calculators/math/percentage-calculator/config";
import { config as fractionCalculator } from "@/calculators/math/fraction-calculator/config";
import { config as scientificNotation } from "@/calculators/math/scientific-notation-converter/config";
import { config as gpaCalculator } from "@/calculators/math/gpa-calculator/config";
import { config as stdDevCalculator } from "@/calculators/math/standard-deviation-calculator/config";
import { config as dateDifference } from "@/calculators/date/date-difference-calculator/config";
import { config as timeZone } from "@/calculators/date/time-zone-converter/config";
import { config as countdown } from "@/calculators/date/countdown-calculator/config";
import { config as ageCalculator } from "@/calculators/date/age-calculator/config";
import { config as kgToLbs } from "@/calculators/lifestyle/kg-to-lbs-converter/config";
import { config as celsiusToFahrenheit } from "@/calculators/lifestyle/celsius-to-fahrenheit-converter/config";
import { config as discountCalculator } from "@/calculators/lifestyle/discount-calculator/config";

function toEntry(c: { name: string; slug: string; category: string; tier: Tier; description: string; keywords: string[] }): RegistryEntry {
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
  toEntry(salaryToHourly),
  toEntry(roiCalculator),
  toEntry(mortgageCalculator),
  toEntry(tipCalculator),
  toEntry(loanCalculator),
  toEntry(savingsGoal),
  toEntry(compoundInterest),
  toEntry(creditCardPayoff),
  toEntry(bmiCalculator),
  toEntry(idealWeight),
  toEntry(calorieCalculator),
  toEntry(bodyFat),
  toEntry(macroCalculator),
  toEntry(percentageCalculator),
  toEntry(fractionCalculator),
  toEntry(scientificNotation),
  toEntry(gpaCalculator),
  toEntry(stdDevCalculator),
  toEntry(dateDifference),
  toEntry(timeZone),
  toEntry(countdown),
  toEntry(ageCalculator),
  toEntry(kgToLbs),
  toEntry(celsiusToFahrenheit),
  toEntry(discountCalculator),
];
