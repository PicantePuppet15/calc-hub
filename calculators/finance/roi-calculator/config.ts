import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "ROI Calculator",
  slug: "roi-calculator",
  category: "finance",
  tier: "simple",
  description: "Calculate return on investment (ROI) as a percentage and see your net profit from any investment.",
  metaTitle: "ROI Calculator - Free Return on Investment Tool",
  metaDescription: "Calculate your return on investment instantly. Enter initial cost and final value to see ROI percentage and net profit. Free, fast, no sign-up.",
  keywords: ["roi", "return on investment", "roi calculator", "investment return", "profit calculator"],
  inputs: [
    {
      name: "initialInvestment",
      label: "Initial Investment",
      type: "number",
      default: 10000,
      min: 0,
      step: 100,
      unit: "$",
      placeholder: "Enter initial investment",
    },
    {
      name: "finalValue",
      label: "Final Value",
      type: "number",
      default: 15000,
      min: 0,
      step: 100,
      unit: "$",
      placeholder: "Enter final value",
    },
  ],
  results: [
    { name: "roi", label: "ROI", format: "percentage", primary: true },
    { name: "netProfit", label: "Net Profit", format: "currency" },
  ],
  calculate: (inputs) => {
    const initialInvestment = Number(inputs.initialInvestment);
    const finalValue = Number(inputs.finalValue);

    const netProfit = finalValue - initialInvestment;
    const roi = initialInvestment > 0 ? (netProfit / initialInvestment) * 100 : 0;

    return {
      values: {
        roi: Math.round(roi * 100) / 100,
        netProfit: Math.round(netProfit * 100) / 100,
      },
    };
  },
  validate: (inputs): Record<string, string> | null => {
    if (Number(inputs.initialInvestment) < 0) return { initialInvestment: "Investment must be 0 or greater" };
    if (Number(inputs.finalValue) < 0) return { finalValue: "Final value must be 0 or greater" };
    if (Number(inputs.initialInvestment) === 0) return { initialInvestment: "Investment must be greater than 0 to calculate ROI" };
    return null;
  },
  relatedCalculators: ["compound-interest-calculator", "savings-goal-calculator", "loan-calculator", "percentage-calculator"],
};
