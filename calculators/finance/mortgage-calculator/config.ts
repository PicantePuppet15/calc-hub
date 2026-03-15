import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "Mortgage Calculator",
  slug: "mortgage-calculator",
  category: "finance",
  tier: "medium",
  description:
    "Calculate your monthly mortgage payment, total interest, and view a yearly amortization breakdown.",
  metaTitle: "Mortgage Calculator - Monthly Payment & Amortization Schedule",
  metaDescription:
    "Calculate your monthly mortgage payment with an amortization breakdown. See total interest paid over 15, 20, or 30 year terms. Free, instant results.",
  keywords: [
    "mortgage calculator",
    "home loan",
    "monthly payment",
    "amortization",
    "interest rate",
  ],
  inputs: [
    {
      name: "loanAmount",
      label: "Loan Amount",
      type: "number",
      default: 300000,
      min: 1000,
      max: 10000000,
      step: 1000,
      unit: "$",
      placeholder: "Enter loan amount",
    },
    {
      name: "interestRate",
      label: "Interest Rate",
      type: "slider",
      default: 6.5,
      min: 0,
      max: 15,
      step: 0.1,
      unit: "%",
    },
    {
      name: "loanTerm",
      label: "Loan Term",
      type: "select",
      default: 30,
      options: [
        { label: "15 Years", value: 15 },
        { label: "20 Years", value: 20 },
        { label: "30 Years", value: 30 },
      ],
    },
  ],
  results: [
    {
      name: "monthlyPayment",
      label: "Monthly Payment",
      format: "currency",
      primary: true,
    },
    { name: "totalPayment", label: "Total Payment", format: "currency" },
    { name: "totalInterest", label: "Total Interest", format: "currency" },
  ],
  breakdownColumns: [
    { key: "year", label: "Year", format: "text" },
    { key: "principal", label: "Principal", format: "currency" },
    { key: "interest", label: "Interest", format: "currency" },
    { key: "balance", label: "Balance", format: "currency" },
  ],
  calculate: (inputs) => {
    const P = Number(inputs.loanAmount);
    const annualRate = Number(inputs.interestRate);
    const years = Number(inputs.loanTerm);
    const n = years * 12;
    const r = annualRate / 100 / 12;

    let monthlyPayment: number;
    if (r === 0) {
      monthlyPayment = P / n;
    } else {
      monthlyPayment = (P * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
    }

    const totalPayment = monthlyPayment * n;
    const totalInterest = totalPayment - P;

    const breakdown: Array<{ [key: string]: number | string }> = [];
    let balance = P;
    const maxYears = Math.min(years, 10);

    for (let y = 1; y <= maxYears; y++) {
      let yearPrincipal = 0;
      let yearInterest = 0;

      for (let m = 0; m < 12; m++) {
        const interestPayment = balance * r;
        const principalPayment = monthlyPayment - interestPayment;
        yearPrincipal += principalPayment;
        yearInterest += interestPayment;
        balance -= principalPayment;
      }

      breakdown.push({
        year: `Year ${y}`,
        principal: Math.round(yearPrincipal * 100) / 100,
        interest: Math.round(yearInterest * 100) / 100,
        balance: Math.max(0, Math.round(balance * 100) / 100),
      });
    }

    return {
      values: {
        monthlyPayment: Math.round(monthlyPayment * 100) / 100,
        totalPayment: Math.round(totalPayment * 100) / 100,
        totalInterest: Math.round(totalInterest * 100) / 100,
      },
      breakdown,
    };
  },
  relatedCalculators: ["loan-calculator", "compound-interest-calculator", "credit-card-payoff-calculator", "savings-goal-calculator"],
};
