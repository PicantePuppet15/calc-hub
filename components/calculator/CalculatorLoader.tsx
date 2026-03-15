"use client";

import { CalculatorShell } from "./CalculatorShell";
import type { CalculatorConfig } from "@/types/calculator";

// Client-side config imports — functions can't cross the server/client boundary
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

const configs: Record<string, CalculatorConfig> = {
  "salary-to-hourly-converter": salaryToHourly,
  "roi-calculator": roiCalculator,
  "mortgage-calculator": mortgageCalculator,
  "tip-calculator": tipCalculator,
  "loan-calculator": loanCalculator,
  "savings-goal-calculator": savingsGoal,
  "compound-interest-calculator": compoundInterest,
  "credit-card-payoff-calculator": creditCardPayoff,
  "bmi-calculator": bmiCalculator,
  "ideal-weight-calculator": idealWeight,
  "calorie-calculator": calorieCalculator,
  "body-fat-percentage": bodyFat,
  "macro-calculator": macroCalculator,
  "percentage-calculator": percentageCalculator,
  "fraction-calculator": fractionCalculator,
  "scientific-notation-converter": scientificNotation,
  "gpa-calculator": gpaCalculator,
  "standard-deviation-calculator": stdDevCalculator,
  "date-difference-calculator": dateDifference,
  "time-zone-converter": timeZone,
  "countdown-calculator": countdown,
  "age-calculator": ageCalculator,
  "kg-to-lbs-converter": kgToLbs,
  "celsius-to-fahrenheit-converter": celsiusToFahrenheit,
  "discount-calculator": discountCalculator,
};

interface CalculatorLoaderProps {
  slug: string;
}

export function CalculatorLoader({ slug }: CalculatorLoaderProps) {
  const config = configs[slug];
  if (!config) return null;
  return <CalculatorShell config={config} />;
}
