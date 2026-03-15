import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "Compound Interest Calculator",
  slug: "compound-interest-calculator",
  category: "finance",
  tier: "complex",
  description:
    "Calculate compound interest with monthly contributions. See how your savings grow over time with detailed yearly breakdowns and charts.",
  metaTitle: "Compound Interest Calculator - Free Savings Growth Tool",
  metaDescription:
    "Calculate compound interest with monthly contributions. Visualize your investment growth with yearly breakdowns, charts, and total interest earned. Free, instant results.",
  keywords: [
    "compound interest",
    "compound interest calculator",
    "savings calculator",
    "investment growth",
    "interest calculator",
    "monthly contribution",
  ],
  inputs: [
    {
      name: "principal",
      label: "Initial Principal",
      type: "number",
      default: 10000,
      min: 0,
      unit: "$",
      placeholder: "Enter starting amount",
    },
    {
      name: "monthlyContribution",
      label: "Monthly Contribution",
      type: "number",
      default: 200,
      min: 0,
      unit: "$",
      placeholder: "Enter monthly contribution",
    },
    {
      name: "annualRate",
      label: "Annual Interest Rate",
      type: "slider",
      default: 7,
      min: 0,
      max: 20,
      step: 0.1,
      unit: "%",
    },
    {
      name: "years",
      label: "Investment Period",
      type: "slider",
      default: 20,
      min: 1,
      max: 50,
      unit: "years",
    },
  ],
  results: [
    {
      name: "futureValue",
      label: "Future Value",
      format: "currency",
      primary: true,
    },
    {
      name: "totalContributions",
      label: "Total Contributions",
      format: "currency",
    },
    { name: "totalInterest", label: "Total Interest Earned", format: "currency" },
  ],
  breakdownColumns: [
    { key: "year", label: "Year", format: "number" },
    { key: "contributions", label: "Contributions", format: "currency" },
    { key: "interest", label: "Interest", format: "currency" },
    { key: "balance", label: "Balance", format: "currency" },
  ],
  chartConfig: {
    type: "area",
    xLabel: "Year",
    yLabel: "Balance",
    yFormat: "currency",
  },
  calculate: (inputs) => {
    const principal = Number(inputs.principal);
    const monthlyContribution = Number(inputs.monthlyContribution);
    const annualRate = Number(inputs.annualRate) / 100;
    const years = Number(inputs.years);

    const monthlyRate = annualRate / 12;
    const breakdown = [];
    const chartData = [];

    let balance = principal;
    let totalContributions = principal;
    let totalInterest = 0;

    for (let year = 1; year <= years; year++) {
      let yearlyInterest = 0;

      for (let month = 1; month <= 12; month++) {
        const interest = balance * monthlyRate;
        yearlyInterest += interest;
        balance += interest + monthlyContribution;
      }

      totalContributions += monthlyContribution * 12;
      totalInterest += yearlyInterest;

      breakdown.push({
        year,
        contributions: Math.round(totalContributions * 100) / 100,
        interest: Math.round(totalInterest * 100) / 100,
        balance: Math.round(balance * 100) / 100,
      });

      chartData.push({
        x: year,
        y: Math.round(balance * 100) / 100,
      });
    }

    return {
      values: {
        futureValue: Math.round(balance * 100) / 100,
        totalContributions: Math.round(totalContributions * 100) / 100,
        totalInterest: Math.round(totalInterest * 100) / 100,
      },
      breakdown,
      chartData,
    };
  },
  validate: (inputs) => {
    if (Number(inputs.principal) < 0)
      return { principal: "Principal must be 0 or greater" } as Record<string, string>;
    if (Number(inputs.monthlyContribution) < 0)
      return { monthlyContribution: "Monthly contribution must be 0 or greater" } as Record<string, string>;
    if (Number(inputs.annualRate) < 0)
      return { annualRate: "Interest rate must be 0 or greater" } as Record<string, string>;
    if (Number(inputs.years) < 1)
      return { years: "Investment period must be at least 1 year" } as Record<string, string>;
    return null;
  },
  relatedCalculators: ["roi-calculator", "credit-card-payoff-calculator", "savings-goal-calculator", "mortgage-calculator"],
};
