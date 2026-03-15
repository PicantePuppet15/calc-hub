import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "Scientific Notation Converter",
  slug: "scientific-notation-converter",
  category: "math",
  tier: "simple",
  description:
    "Convert any number to scientific notation, showing the coefficient and exponent.",
  metaTitle: "Scientific Notation Converter - Free Online Tool",
  metaDescription:
    "Convert numbers to scientific notation instantly. See the coefficient, exponent, and formatted result. Free, fast, no sign-up.",
  keywords: [
    "scientific notation",
    "scientific notation converter",
    "exponent",
    "coefficient",
    "math",
  ],
  inputs: [
    {
      name: "number",
      label: "Number",
      type: "number",
      default: 12345,
      placeholder: "Enter any number",
    },
  ],
  results: [
    {
      name: "scientific",
      label: "Scientific Notation",
      format: "text",
      primary: true,
    },
    { name: "coefficient", label: "Coefficient", format: "number" },
    { name: "exponent", label: "Exponent", format: "number" },
  ],
  calculate: (inputs) => {
    const num = Number(inputs.number);

    if (num === 0) {
      return {
        values: {
          scientific: "0 × 10^0",
          coefficient: 0,
          exponent: 0,
        },
      };
    }

    const absNum = Math.abs(num);
    const exponent = Math.floor(Math.log10(absNum));
    const coefficient =
      Math.round((num / Math.pow(10, exponent)) * 1000000) / 1000000;

    return {
      values: {
        scientific: `${coefficient} × 10^${exponent}`,
        coefficient,
        exponent,
      },
    };
  },
  validate: (inputs) => {
    if (inputs.number === "" || isNaN(Number(inputs.number)))
      return { number: "Please enter a valid number" };
    return null;
  },
  relatedCalculators: ["fraction-calculator", "percentage-calculator", "standard-deviation-calculator"],
};
