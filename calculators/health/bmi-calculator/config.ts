import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "BMI Calculator",
  slug: "bmi-calculator",
  category: "health",
  tier: "simple",
  description: "Calculate your Body Mass Index (BMI) based on weight and height to assess your weight category.",
  metaTitle: "BMI Calculator - Free Body Mass Index Tool",
  metaDescription: "Calculate your BMI instantly using weight and height. Find out if you are underweight, normal, overweight, or obese. Free, fast, no sign-up.",
  keywords: ["bmi", "body mass index", "bmi calculator", "weight", "health"],
  inputs: [
    {
      name: "weight",
      label: "Weight",
      type: "number",
      default: 150,
      min: 50,
      max: 500,
      step: 1,
      unit: "lbs",
      placeholder: "Enter weight in pounds",
    },
    {
      name: "height",
      label: "Height",
      type: "number",
      default: 67,
      min: 36,
      max: 96,
      step: 1,
      unit: "inches",
      placeholder: "Enter height in inches",
    },
  ],
  results: [
    { name: "bmi", label: "BMI", format: "number", primary: true },
    { name: "category", label: "Category", format: "text" },
  ],
  calculate: (inputs) => {
    const weight = Number(inputs.weight);
    const height = Number(inputs.height);
    const bmi = (weight / (height * height)) * 703;

    let category: string;
    if (bmi < 18.5) {
      category = "Underweight";
    } else if (bmi < 25) {
      category = "Normal";
    } else if (bmi < 30) {
      category = "Overweight";
    } else {
      category = "Obese";
    }

    return {
      values: {
        bmi: Math.round(bmi * 10) / 10,
        category,
      },
    };
  },
  validate: (inputs): Record<string, string> | null => {
    if (Number(inputs.weight) < 50) return { weight: "Weight must be at least 50 lbs" };
    if (Number(inputs.height) < 36) return { height: "Height must be at least 36 inches" };
    return null;
  },
  relatedCalculators: ["ideal-weight-calculator", "body-fat-percentage", "calorie-calculator", "kg-to-lbs-converter"],
};
