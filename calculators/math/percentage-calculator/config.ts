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
  relatedCalculators: ["fraction-calculator", "discount-calculator", "tip-calculator", "gpa-calculator"],
};
