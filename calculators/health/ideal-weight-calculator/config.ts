import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "Ideal Weight Calculator",
  slug: "ideal-weight-calculator",
  category: "health",
  tier: "simple",
  description: "Calculate your ideal body weight based on height and gender using the Devine formula.",
  metaTitle: "Ideal Weight Calculator - Devine Formula Tool",
  metaDescription: "Find your ideal body weight based on height and gender using the Devine formula. See your healthy BMI weight range. Free, fast, no sign-up.",
  keywords: ["ideal weight", "ideal body weight", "devine formula", "healthy weight", "weight calculator"],
  inputs: [
    {
      name: "height",
      label: "Height",
      type: "number",
      default: 67,
      min: 48,
      max: 84,
      step: 1,
      unit: "inches",
      placeholder: "Enter height in inches",
    },
    {
      name: "gender",
      label: "Gender",
      type: "radio",
      default: "male",
      options: [
        { label: "Male", value: "male" },
        { label: "Female", value: "female" },
      ],
    },
  ],
  results: [
    { name: "idealWeight", label: "Ideal Weight", format: "number", primary: true },
    { name: "bmiRange", label: "Healthy BMI Range", format: "text" },
  ],
  calculate: (inputs) => {
    const height = Number(inputs.height);
    const gender = String(inputs.gender);

    let idealWeight: number;
    if (gender === "male") {
      idealWeight = 110.23 + 5.07 * (height - 60);
    } else {
      idealWeight = 100.31 + 5.07 * (height - 60);
    }

    // Healthy BMI range (18.5-24.9) converted to weight for this height
    const heightM = height * 0.0254;
    const lowWeight = Math.round(18.5 * heightM * heightM * 2.205);
    const highWeight = Math.round(24.9 * heightM * heightM * 2.205);

    return {
      values: {
        idealWeight: Math.round(idealWeight * 10) / 10,
        bmiRange: `${lowWeight} - ${highWeight} lbs`,
      },
    };
  },
  validate: (inputs) => {
    if (Number(inputs.height) < 48) return { height: "Height must be at least 48 inches" };
    if (Number(inputs.height) > 84) return { height: "Height must be at most 84 inches" };
    return null;
  },
  relatedCalculators: ["bmi-calculator", "body-fat-percentage", "calorie-calculator", "kg-to-lbs-converter"],
};
