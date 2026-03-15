import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "Credit Card Payoff Calculator",
  slug: "credit-card-payoff-calculator",
  category: "finance",
  tier: "complex",
  description:
    "Calculate how long it takes to pay off credit card debt. See total interest paid, monthly breakdowns, and a payoff timeline chart.",
  metaTitle: "Credit Card Payoff Calculator - Free Debt Payoff Tool",
  metaDescription:
    "Calculate your credit card payoff timeline and total interest. Enter your balance, APR, and monthly payment to see a detailed payoff plan. Free, instant results.",
  keywords: [
    "credit card payoff",
    "credit card calculator",
    "debt payoff calculator",
    "credit card interest",
    "pay off credit card",
    "debt calculator",
  ],
  inputs: [
    {
      name: "balance",
      label: "Current Balance",
      type: "number",
      default: 5000,
      min: 1,
      unit: "$",
      placeholder: "Enter current balance",
    },
    {
      name: "apr",
      label: "Annual Percentage Rate (APR)",
      type: "slider",
      default: 22,
      min: 0,
      max: 35,
      step: 0.1,
      unit: "%",
    },
    {
      name: "monthlyPayment",
      label: "Monthly Payment",
      type: "number",
      default: 150,
      min: 1,
      unit: "$",
      placeholder: "Enter monthly payment",
    },
  ],
  results: [
    {
      name: "monthsToPayoff",
      label: "Months to Pay Off",
      format: "number",
      primary: true,
    },
    { name: "totalInterest", label: "Total Interest Paid", format: "currency" },
    { name: "totalPaid", label: "Total Amount Paid", format: "currency" },
  ],
  breakdownColumns: [
    { key: "month", label: "Month", format: "number" },
    { key: "payment", label: "Payment", format: "currency" },
    { key: "principal", label: "Principal", format: "currency" },
    { key: "interest", label: "Interest", format: "currency" },
    { key: "balance", label: "Balance", format: "currency" },
  ],
  chartConfig: {
    type: "line",
    xLabel: "Month",
    yLabel: "Balance",
    yFormat: "currency",
  },
  calculate: (inputs) => {
    const startBalance = Number(inputs.balance);
    const apr = Number(inputs.apr) / 100;
    const monthlyPayment = Number(inputs.monthlyPayment);

    const monthlyRate = apr / 12;
    const firstMonthInterest = startBalance * monthlyRate;

    if (monthlyPayment <= firstMonthInterest) {
      return {
        values: {
          monthsToPayoff: "Never",
          totalInterest: 0,
          totalPaid: 0,
        },
      };
    }

    const breakdown = [];
    const chartData = [];
    let balance = startBalance;
    let totalInterest = 0;
    let month = 0;

    while (balance > 0 && month < 600) {
      month++;
      const interest = Math.round(balance * monthlyRate * 100) / 100;
      let payment = monthlyPayment;
      let principal = payment - interest;

      if (balance + interest <= payment) {
        payment = Math.round((balance + interest) * 100) / 100;
        principal = Math.round((payment - interest) * 100) / 100;
        balance = 0;
      } else {
        balance = Math.round((balance - principal) * 100) / 100;
      }

      totalInterest += interest;

      if (month <= 12) {
        breakdown.push({
          month,
          payment: Math.round(payment * 100) / 100,
          principal: Math.round(principal * 100) / 100,
          interest: Math.round(interest * 100) / 100,
          balance: Math.round(balance * 100) / 100,
        });
      }

      if (month <= 24 || month % 6 === 0 || balance === 0) {
        chartData.push({
          x: month,
          y: Math.round(balance * 100) / 100,
        });
      }
    }

    return {
      values: {
        monthsToPayoff: month,
        totalInterest: Math.round(totalInterest * 100) / 100,
        totalPaid: Math.round((startBalance + totalInterest) * 100) / 100,
      },
      breakdown,
      chartData,
    };
  },
  validate: (inputs) => {
    const balance = Number(inputs.balance);
    const apr = Number(inputs.apr);
    const monthlyPayment = Number(inputs.monthlyPayment);

    if (balance < 1) return { balance: "Balance must be at least $1" } as Record<string, string>;
    if (apr < 0) return { apr: "APR must be 0 or greater" } as Record<string, string>;
    if (monthlyPayment < 1)
      return { monthlyPayment: "Monthly payment must be at least $1" } as Record<string, string>;

    const firstMonthInterest = balance * (apr / 100 / 12);
    if (monthlyPayment <= firstMonthInterest) {
      return {
        monthlyPayment: `Payment must exceed $${firstMonthInterest.toFixed(2)} (first month's interest) to pay off the balance`,
      };
    }

    return null;
  },
  relatedCalculators: ["compound-interest-calculator", "loan-calculator", "savings-goal-calculator", "mortgage-calculator"],
};
