import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "Standard Deviation Calculator",
  slug: "standard-deviation-calculator",
  category: "math",
  tier: "medium",
  description:
    "Calculate the standard deviation, mean, and variance of a data set to measure statistical spread.",
  metaTitle: "Standard Deviation Calculator - Free Statistics Tool",
  metaDescription:
    "Calculate standard deviation, mean, and variance instantly. Enter up to 8 values to analyze statistical spread. Free, fast, no sign-up.",
  keywords: [
    "standard deviation",
    "variance",
    "mean",
    "statistics",
    "data spread",
    "math",
  ],
  inputs: [
    { name: "val1", label: "Value 1", type: "number", default: 10, step: 1, placeholder: "Enter value" },
    { name: "val2", label: "Value 2", type: "number", default: 20, step: 1, placeholder: "Enter value" },
    { name: "val3", label: "Value 3", type: "number", default: 30, step: 1, placeholder: "Enter value" },
    { name: "val4", label: "Value 4", type: "number", default: 40, step: 1, placeholder: "Enter value" },
    { name: "val5", label: "Value 5", type: "number", default: 0, step: 1, placeholder: "0 to skip" },
    { name: "val6", label: "Value 6", type: "number", default: 0, step: 1, placeholder: "0 to skip" },
    { name: "val7", label: "Value 7", type: "number", default: 0, step: 1, placeholder: "0 to skip" },
    { name: "val8", label: "Value 8", type: "number", default: 0, step: 1, placeholder: "0 to skip" },
  ],
  results: [
    {
      name: "stdDev",
      label: "Standard Deviation",
      format: "number",
      primary: true,
    },
    { name: "mean", label: "Mean", format: "number" },
    { name: "variance", label: "Variance", format: "number" },
    { name: "count", label: "Count", format: "number" },
  ],
  breakdownColumns: [
    { key: "value", label: "Value", format: "number" },
    { key: "deviation", label: "Deviation", format: "number" },
    { key: "squaredDeviation", label: "Squared Deviation", format: "number" },
  ],
  calculate: (inputs) => {
    const values: number[] = [];
    for (let i = 1; i <= 8; i++) {
      const v = Number(inputs[`val${i}`]);
      if (v !== 0) values.push(v);
    }

    if (values.length === 0) {
      return {
        values: { stdDev: 0, mean: 0, variance: 0, count: 0 },
        breakdown: [],
      };
    }

    const count = values.length;
    const mean = values.reduce((sum, v) => sum + v, 0) / count;
    const squaredDeviations = values.map((v) => (v - mean) ** 2);
    const variance = squaredDeviations.reduce((sum, v) => sum + v, 0) / count;
    const stdDev = Math.sqrt(variance);

    const breakdown = values.map((v, i) => ({
      value: v,
      deviation: Math.round((v - mean) * 10000) / 10000,
      squaredDeviation: Math.round(squaredDeviations[i] * 10000) / 10000,
    }));

    return {
      values: {
        stdDev: Math.round(stdDev * 10000) / 10000,
        mean: Math.round(mean * 10000) / 10000,
        variance: Math.round(variance * 10000) / 10000,
        count,
      },
      breakdown,
    };
  },
  validate: (inputs) => {
    let hasValue = false;
    for (let i = 1; i <= 8; i++) {
      if (Number(inputs[`val${i}`]) !== 0) {
        hasValue = true;
        break;
      }
    }
    if (!hasValue) return { val1: "At least one non-zero value is required" };
    return null;
  },
  relatedCalculators: ["percentage-calculator", "gpa-calculator", "scientific-notation-converter"],
};
