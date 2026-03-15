import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "Tip Calculator",
  slug: "tip-calculator",
  category: "finance",
  tier: "medium",
  description:
    "Calculate tip amount, total bill, and per-person split with a comparison of common tip rates.",
  metaTitle: "Tip Calculator - Calculate Tip & Split the Bill",
  metaDescription:
    "Calculate the tip amount and split the bill between friends. Compare 15%, 18%, 20%, and 25% tip rates side by side. Free, instant results.",
  keywords: [
    "tip calculator",
    "gratuity",
    "split bill",
    "restaurant tip",
    "tip percentage",
  ],
  inputs: [
    {
      name: "billAmount",
      label: "Bill Amount",
      type: "number",
      default: 50,
      min: 0.01,
      max: 100000,
      step: 0.01,
      unit: "$",
      placeholder: "Enter bill amount",
    },
    {
      name: "tipPercentage",
      label: "Tip Percentage",
      type: "slider",
      default: 18,
      min: 0,
      max: 50,
      step: 1,
      unit: "%",
    },
    {
      name: "numberOfPeople",
      label: "Number of People",
      type: "number",
      default: 1,
      min: 1,
      max: 20,
      step: 1,
      placeholder: "Enter number of people",
    },
  ],
  results: [
    {
      name: "tipAmount",
      label: "Tip Amount",
      format: "currency",
      primary: true,
    },
    { name: "totalAmount", label: "Total Amount", format: "currency" },
    { name: "perPerson", label: "Per Person", format: "currency" },
  ],
  breakdownColumns: [
    { key: "tipRate", label: "Tip Rate", format: "percentage" },
    { key: "tipAmount", label: "Tip Amount", format: "currency" },
    { key: "total", label: "Total", format: "currency" },
    { key: "perPerson", label: "Per Person", format: "currency" },
  ],
  calculate: (inputs) => {
    const bill = Number(inputs.billAmount);
    const tipPct = Number(inputs.tipPercentage);
    const people = Math.max(1, Number(inputs.numberOfPeople));

    const tipAmount = bill * (tipPct / 100);
    const totalAmount = bill + tipAmount;
    const perPerson = totalAmount / people;

    const rates = [15, 18, 20, 25];
    const breakdown = rates.map((rate) => {
      const tip = bill * (rate / 100);
      const total = bill + tip;
      return {
        tipRate: rate,
        tipAmount: Math.round(tip * 100) / 100,
        total: Math.round(total * 100) / 100,
        perPerson: Math.round((total / people) * 100) / 100,
      };
    });

    return {
      values: {
        tipAmount: Math.round(tipAmount * 100) / 100,
        totalAmount: Math.round(totalAmount * 100) / 100,
        perPerson: Math.round(perPerson * 100) / 100,
      },
      breakdown,
    };
  },
  relatedCalculators: ["discount-calculator", "percentage-calculator", "salary-to-hourly-converter"],
};
