import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "Savings Goal Calculator",
  slug: "savings-goal-calculator",
  category: "finance",
  tier: "medium",
  description:
    "Calculate how long it takes to reach a savings goal with monthly contributions and compound interest.",
  metaTitle:
    "Savings Goal Calculator - Time to Reach Your Financial Target",
  metaDescription:
    "Find out how many months it takes to reach your savings goal with regular contributions and compound interest. Track progress every 6 months. Free, instant results.",
  keywords: [
    "savings calculator",
    "savings goal",
    "compound interest",
    "monthly savings",
    "financial planning",
  ],
  inputs: [
    {
      name: "goalAmount",
      label: "Goal Amount",
      type: "number",
      default: 10000,
      min: 1,
      max: 100000000,
      step: 100,
      unit: "$",
      placeholder: "Enter goal amount",
    },
    {
      name: "currentSavings",
      label: "Current Savings",
      type: "number",
      default: 0,
      min: 0,
      max: 100000000,
      step: 100,
      unit: "$",
      placeholder: "Enter current savings",
    },
    {
      name: "monthlyContribution",
      label: "Monthly Contribution",
      type: "number",
      default: 500,
      min: 1,
      max: 1000000,
      step: 10,
      unit: "$",
      placeholder: "Enter monthly contribution",
    },
    {
      name: "annualRate",
      label: "Annual Interest Rate",
      type: "slider",
      default: 5,
      min: 0,
      max: 15,
      step: 0.1,
      unit: "%",
    },
  ],
  results: [
    {
      name: "monthsToGoal",
      label: "Months to Goal",
      format: "number",
      primary: true,
    },
    {
      name: "totalContributions",
      label: "Total Contributions",
      format: "currency",
    },
    { name: "interestEarned", label: "Interest Earned", format: "currency" },
  ],
  breakdownColumns: [
    { key: "month", label: "Month", format: "number" },
    { key: "contribution", label: "Contribution", format: "currency" },
    { key: "interest", label: "Interest", format: "currency" },
    { key: "balance", label: "Balance", format: "currency" },
  ],
  calculate: (inputs) => {
    const goal = Number(inputs.goalAmount);
    const current = Number(inputs.currentSavings);
    const monthly = Number(inputs.monthlyContribution);
    const annualRate = Number(inputs.annualRate);
    const monthlyRate = annualRate / 100 / 12;

    let balance = current;
    let totalContributions = current;
    let month = 0;
    const maxMonths = 1200;

    const breakdown: Array<{ [key: string]: number | string }> = [];
    let cumulativeContribution = 0;
    let cumulativeInterest = 0;

    while (balance < goal && month < maxMonths) {
      const interest = balance * monthlyRate;
      balance += interest + monthly;
      cumulativeContribution += monthly;
      cumulativeInterest += interest;
      month++;

      if (month % 6 === 0 && breakdown.length < 10) {
        breakdown.push({
          month,
          contribution: Math.round(cumulativeContribution * 100) / 100,
          interest: Math.round(cumulativeInterest * 100) / 100,
          balance: Math.round(balance * 100) / 100,
        });
      }
    }

    if (breakdown.length < 10 && month > 0 && month % 6 !== 0) {
      breakdown.push({
        month,
        contribution: Math.round(cumulativeContribution * 100) / 100,
        interest: Math.round(cumulativeInterest * 100) / 100,
        balance: Math.round(balance * 100) / 100,
      });
    }

    totalContributions = current + cumulativeContribution;
    const interestEarned = cumulativeInterest;

    return {
      values: {
        monthsToGoal: month,
        totalContributions: Math.round(totalContributions * 100) / 100,
        interestEarned: Math.round(interestEarned * 100) / 100,
      },
      breakdown,
    };
  },
  relatedCalculators: ["loan-calculator", "compound-interest-calculator", "roi-calculator", "mortgage-calculator"],
};
