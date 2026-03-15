import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "Salary to Hourly Converter",
  slug: "salary-to-hourly-converter",
  category: "finance",
  tier: "simple",
  description: "Convert your annual salary to an hourly rate, plus see weekly and monthly gross pay breakdowns.",
  metaTitle: "Salary to Hourly Calculator - Convert Annual Pay",
  metaDescription: "Convert your annual salary to an hourly wage instantly. See weekly and monthly gross pay. Adjust hours per week and weeks per year. Free, fast, no sign-up.",
  keywords: ["salary to hourly", "hourly rate", "salary converter", "wage calculator", "pay calculator"],
  inputs: [
    {
      name: "salary",
      label: "Annual Salary",
      type: "number",
      default: 50000,
      min: 0,
      step: 1000,
      unit: "$/yr",
      placeholder: "Enter annual salary",
    },
    {
      name: "hoursPerWeek",
      label: "Hours Per Week",
      type: "number",
      default: 40,
      min: 1,
      max: 80,
      step: 1,
      unit: "hrs",
      placeholder: "Enter hours per week",
    },
    {
      name: "weeksPerYear",
      label: "Weeks Per Year",
      type: "number",
      default: 52,
      min: 1,
      max: 52,
      step: 1,
      unit: "wks",
      placeholder: "Enter weeks worked per year",
    },
  ],
  results: [
    { name: "hourlyRate", label: "Hourly Rate", format: "currency", primary: true },
    { name: "monthlyGross", label: "Monthly Gross", format: "currency" },
    { name: "weeklyGross", label: "Weekly Gross", format: "currency" },
  ],
  calculate: (inputs) => {
    const salary = Number(inputs.salary);
    const hoursPerWeek = Number(inputs.hoursPerWeek);
    const weeksPerYear = Number(inputs.weeksPerYear);

    const hourlyRate = salary / (hoursPerWeek * weeksPerYear);
    const weeklyGross = salary / weeksPerYear;
    const monthlyGross = salary / 12;

    return {
      values: {
        hourlyRate: Math.round(hourlyRate * 100) / 100,
        monthlyGross: Math.round(monthlyGross * 100) / 100,
        weeklyGross: Math.round(weeklyGross * 100) / 100,
      },
    };
  },
  validate: (inputs): Record<string, string> | null => {
    if (Number(inputs.salary) < 0) return { salary: "Salary must be 0 or greater" };
    if (Number(inputs.hoursPerWeek) < 1) return { hoursPerWeek: "Must work at least 1 hour per week" };
    if (Number(inputs.weeksPerYear) < 1) return { weeksPerYear: "Must work at least 1 week per year" };
    return null;
  },
  relatedCalculators: ["roi-calculator", "tip-calculator", "loan-calculator", "savings-goal-calculator"],
};
