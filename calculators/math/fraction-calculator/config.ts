import type { CalculatorConfig } from "@/types/calculator";

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    [a, b] = [b, a % b];
  }
  return a;
}

export const config: CalculatorConfig = {
  name: "Fraction Calculator",
  slug: "fraction-calculator",
  category: "math",
  tier: "simple",
  description:
    "Add, subtract, multiply, or divide two fractions with automatic simplification.",
  metaTitle: "Fraction Calculator - Add, Subtract, Multiply, Divide Fractions",
  metaDescription:
    "Calculate fraction arithmetic instantly. Add, subtract, multiply, or divide fractions with automatic GCD simplification. Free, fast, no sign-up.",
  keywords: [
    "fraction",
    "fraction calculator",
    "add fractions",
    "simplify fractions",
    "math",
  ],
  inputs: [
    {
      name: "num1",
      label: "Numerator 1",
      type: "number",
      default: 1,
      step: 1,
      placeholder: "Numerator",
    },
    {
      name: "den1",
      label: "Denominator 1",
      type: "number",
      default: 2,
      min: 1,
      step: 1,
      placeholder: "Denominator",
    },
    {
      name: "operation",
      label: "Operation",
      type: "radio",
      default: "add",
      options: [
        { label: "Add", value: "add" },
        { label: "Subtract", value: "subtract" },
        { label: "Multiply", value: "multiply" },
        { label: "Divide", value: "divide" },
      ],
    },
    {
      name: "num2",
      label: "Numerator 2",
      type: "number",
      default: 1,
      step: 1,
      placeholder: "Numerator",
    },
    {
      name: "den2",
      label: "Denominator 2",
      type: "number",
      default: 3,
      min: 1,
      step: 1,
      placeholder: "Denominator",
    },
  ],
  results: [
    {
      name: "resultNum",
      label: "Result Numerator",
      format: "number",
      primary: true,
    },
    { name: "resultDen", label: "Result Denominator", format: "number" },
    { name: "decimal", label: "Decimal", format: "number" },
  ],
  calculate: (inputs) => {
    const n1 = Number(inputs.num1);
    const d1 = Number(inputs.den1);
    const n2 = Number(inputs.num2);
    const d2 = Number(inputs.den2);
    const op = String(inputs.operation);

    let resNum: number;
    let resDen: number;

    switch (op) {
      case "subtract":
        resNum = n1 * d2 - n2 * d1;
        resDen = d1 * d2;
        break;
      case "multiply":
        resNum = n1 * n2;
        resDen = d1 * d2;
        break;
      case "divide":
        resNum = n1 * d2;
        resDen = d1 * n2;
        break;
      default:
        resNum = n1 * d2 + n2 * d1;
        resDen = d1 * d2;
        break;
    }

    if (resDen < 0) {
      resNum = -resNum;
      resDen = -resDen;
    }

    const divisor = gcd(Math.abs(resNum), resDen);
    resNum = resNum / divisor;
    resDen = resDen / divisor;

    return {
      values: {
        resultNum: resNum,
        resultDen: resDen,
        decimal: Math.round((resNum / resDen) * 1000000) / 1000000,
      },
    };
  },
  validate: (inputs): Record<string, string> | null => {
    if (Number(inputs.den1) === 0)
      return { den1: "Denominator cannot be zero" } as Record<string, string>;
    if (Number(inputs.den2) === 0)
      return { den2: "Denominator cannot be zero" } as Record<string, string>;
    if (
      String(inputs.operation) === "divide" &&
      Number(inputs.num2) === 0
    )
      return { num2: "Cannot divide by zero" } as Record<string, string>;
    return null;
  },
  relatedCalculators: ["percentage-calculator", "scientific-notation-converter", "gpa-calculator"],
};
