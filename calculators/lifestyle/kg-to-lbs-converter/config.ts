import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "Kg to Lbs Converter",
  slug: "kg-to-lbs-converter",
  category: "lifestyle",
  tier: "simple",
  description:
    "Convert between kilograms and pounds instantly with the exact conversion formula.",
  metaTitle: "Kg to Lbs Converter - Kilograms to Pounds & Back",
  metaDescription:
    "Convert kilograms to pounds or pounds to kilograms instantly. Uses the exact 2.20462 conversion factor. Free, fast, no sign-up.",
  keywords: [
    "kg to lbs",
    "lbs to kg",
    "weight converter",
    "kilograms",
    "pounds",
    "lifestyle",
  ],
  inputs: [
    {
      name: "value",
      label: "Value",
      type: "number",
      default: 70,
      min: 0,
      step: 0.1,
      placeholder: "Enter weight",
    },
    {
      name: "direction",
      label: "Conversion Direction",
      type: "radio",
      default: "kg-to-lbs",
      options: [
        { label: "Kg to Lbs", value: "kg-to-lbs" },
        { label: "Lbs to Kg", value: "lbs-to-kg" },
      ],
    },
  ],
  results: [
    { name: "result", label: "Result", format: "number", primary: true },
    { name: "formula", label: "Formula Used", format: "text" },
  ],
  calculate: (inputs) => {
    const value = Number(inputs.value);
    const direction = String(inputs.direction);

    if (direction === "lbs-to-kg") {
      const result = Math.round((value / 2.20462) * 10000) / 10000;
      return {
        values: {
          result,
          formula: `${value} lbs ÷ 2.20462 = ${result} kg`,
        },
      };
    }

    const result = Math.round(value * 2.20462 * 10000) / 10000;
    return {
      values: {
        result,
        formula: `${value} kg × 2.20462 = ${result} lbs`,
      },
    };
  },
  validate: (inputs) => {
    if (Number(inputs.value) < 0)
      return { value: "Value must be 0 or greater" };
    return null;
  },
  relatedCalculators: ["celsius-to-fahrenheit-converter", "bmi-calculator", "ideal-weight-calculator"],
};
