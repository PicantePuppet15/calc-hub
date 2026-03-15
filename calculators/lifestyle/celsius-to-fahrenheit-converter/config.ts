import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "Celsius to Fahrenheit Converter",
  slug: "celsius-to-fahrenheit-converter",
  category: "lifestyle",
  tier: "simple",
  description:
    "Convert between Celsius and Fahrenheit temperatures with the standard formula.",
  metaTitle: "Celsius to Fahrenheit Converter - Temperature Conversion",
  metaDescription:
    "Convert Celsius to Fahrenheit or Fahrenheit to Celsius instantly. Uses the standard formula. Free, fast, no sign-up.",
  keywords: [
    "celsius to fahrenheit",
    "fahrenheit to celsius",
    "temperature converter",
    "temperature",
    "lifestyle",
  ],
  inputs: [
    {
      name: "value",
      label: "Temperature",
      type: "number",
      default: 100,
      step: 0.1,
      placeholder: "Enter temperature",
    },
    {
      name: "direction",
      label: "Conversion Direction",
      type: "radio",
      default: "c-to-f",
      options: [
        { label: "Celsius to Fahrenheit", value: "c-to-f" },
        { label: "Fahrenheit to Celsius", value: "f-to-c" },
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

    if (direction === "f-to-c") {
      const result = Math.round(((value - 32) * (5 / 9)) * 10000) / 10000;
      return {
        values: {
          result,
          formula: `(${value} − 32) × 5/9 = ${result} °C`,
        },
      };
    }

    const result = Math.round((value * (9 / 5) + 32) * 10000) / 10000;
    return {
      values: {
        result,
        formula: `${value} × 9/5 + 32 = ${result} °F`,
      },
    };
  },
  relatedCalculators: ["kg-to-lbs-converter", "discount-calculator", "scientific-notation-converter"],
};
