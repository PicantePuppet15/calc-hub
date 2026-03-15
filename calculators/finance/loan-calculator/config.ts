import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "Loan Calculator",
  slug: "loan-calculator",
  category: "finance",
  tier: "medium",
  description:
    "Calculate monthly loan payments, total interest, and view a yearly amortization summary for any loan.",
  metaTitle: "Loan Calculator - Monthly Payment & Interest Breakdown",
  metaDescription:
    "Calculate your monthly loan payment and total interest for auto loans, personal loans, and more. See a yearly amortization summary. Free, instant results.",
  keywords: [
    "loan calculator",
    "monthly payment",
    "auto loan",
    "personal loan",
    "amortization",
  ],
  inputs: [
    {
      name: "principal",
      label: "Loan Amount",
      type: "number",
      default: 25000,
      min: 100,
      max: 10000000,
      step: 100,
      unit: "$",
      placeholder: "Enter loan amount",
    },
    {
      name: "rate",
      label: "Interest Rate",
      type: "slider",
      default: 7,
      min: 0,
      max: 30,
      step: 0.1,
      unit: "%",
    },
    {
      name: "term",
      label: "Loan Term",
      type: "number",
      default: 60,
      min: 1,
      max: 360,
      step: 1,
      unit: "months",
      placeholder: "Enter term in months",
    },
  ],
  results: [
    {
      name: "monthlyPayment",
      label: "Monthly Payment",
      format: "currency",
      primary: true,
    },
    { name: "totalPaid", label: "Total Paid", format: "currency" },
    { name: "totalInterest", label: "Total Interest", format: "currency" },
  ],
  breakdownColumns: [
    { key: "year", label: "Year", format: "text" },
    { key: "principalPaid", label: "Principal Paid", format: "currency" },
    { key: "interestPaid", label: "Interest Paid", format: "currency" },
    {
      key: "remainingBalance",
      label: "Remaining Balance",
      format: "currency",
    },
  ],
  calculate: (inputs) => {
    const P = Number(inputs.principal);
    const annualRate = Number(inputs.rate);
    const n = Number(inputs.term);
    const r = annualRate / 100 / 12;

    let monthlyPayment: number;
    if (r === 0) {
      monthlyPayment = P / n;
    } else {
      monthlyPayment =
        (P * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
    }

    const totalPaid = monthlyPayment * n;
    const totalInterest = totalPaid - P;

    const breakdown: Array<{ [key: string]: number | string }> = [];
    let balance = P;
    const totalYears = Math.ceil(n / 12);

    for (let y = 1; y <= totalYears; y++) {
      let yearPrincipal = 0;
      let yearInterest = 0;
      const monthsInYear = Math.min(12, n - (y - 1) * 12);

      for (let m = 0; m < monthsInYear; m++) {
        const interestPayment = balance * r;
        const principalPayment = monthlyPayment - interestPayment;
        yearPrincipal += principalPayment;
        yearInterest += interestPayment;
        balance -= principalPayment;
      }

      breakdown.push({
        year: `Year ${y}`,
        principalPaid: Math.round(yearPrincipal * 100) / 100,
        interestPaid: Math.round(yearInterest * 100) / 100,
        remainingBalance: Math.max(0, Math.round(balance * 100) / 100),
      });
    }

    return {
      values: {
        monthlyPayment: Math.round(monthlyPayment * 100) / 100,
        totalPaid: Math.round(totalPaid * 100) / 100,
        totalInterest: Math.round(totalInterest * 100) / 100,
      },
      breakdown,
    };
  },
  relatedCalculators: ["mortgage-calculator", "savings-goal-calculator", "compound-interest-calculator", "credit-card-payoff-calculator"],
};
