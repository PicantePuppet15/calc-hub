import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "Body Fat Percentage Calculator",
  slug: "body-fat-percentage",
  category: "health",
  tier: "medium",
  description:
    "Estimate your body fat percentage using the US Navy method based on body measurements.",
  metaTitle: "Body Fat Percentage Calculator - US Navy Method",
  metaDescription:
    "Calculate your body fat percentage using the US Navy formula. Enter your measurements to estimate fat mass, lean mass, and fitness category. Free and instant.",
  keywords: [
    "body fat",
    "body fat percentage",
    "navy method",
    "fat calculator",
    "lean mass",
    "health",
  ],
  inputs: [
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
    {
      name: "weight",
      label: "Weight",
      type: "number",
      default: 180,
      min: 50,
      max: 500,
      step: 1,
      unit: "lbs",
      placeholder: "Enter weight in pounds",
    },
    {
      name: "waist",
      label: "Waist Circumference",
      type: "number",
      default: 34,
      min: 20,
      max: 60,
      step: 0.5,
      unit: "inches",
      placeholder: "Measure at navel level",
    },
    {
      name: "neck",
      label: "Neck Circumference",
      type: "number",
      default: 15,
      min: 8,
      max: 30,
      step: 0.5,
      unit: "inches",
      placeholder: "Measure below the larynx",
    },
    {
      name: "height",
      label: "Height",
      type: "number",
      default: 70,
      min: 36,
      max: 96,
      step: 1,
      unit: "inches",
      placeholder: "Enter height in inches",
    },
    {
      name: "hip",
      label: "Hip Circumference",
      type: "number",
      default: 0,
      min: 0,
      max: 70,
      step: 0.5,
      unit: "inches",
      placeholder: "Required for females",
    },
  ],
  results: [
    {
      name: "bodyFat",
      label: "Body Fat",
      format: "percentage",
      primary: true,
    },
    { name: "fatMass", label: "Fat Mass", format: "number" },
    { name: "leanMass", label: "Lean Mass", format: "number" },
    { name: "category", label: "Category", format: "text" },
  ],
  breakdownColumns: [
    { key: "category", label: "Category", format: "text" },
    { key: "range", label: "Range", format: "text" },
    { key: "description", label: "Description", format: "text" },
  ],
  calculate: (inputs) => {
    const gender = String(inputs.gender);
    const weight = Number(inputs.weight);
    const waist = Number(inputs.waist);
    const neck = Number(inputs.neck);
    const height = Number(inputs.height);
    const hip = Number(inputs.hip);

    let bodyFat: number;

    if (gender === "female") {
      bodyFat =
        163.205 * Math.log10(waist + hip - neck) -
        97.684 * Math.log10(height) -
        78.387;
    } else {
      bodyFat =
        86.01 * Math.log10(waist - neck) -
        70.041 * Math.log10(height) +
        36.76;
    }

    bodyFat = Math.max(0, bodyFat);
    const fatMass = Math.round((weight * bodyFat) / 100 * 10) / 10;
    const leanMass = Math.round((weight - fatMass) * 10) / 10;

    let category: string;
    if (gender === "female") {
      if (bodyFat < 14) category = "Essential Fat";
      else if (bodyFat < 21) category = "Athletic";
      else if (bodyFat < 25) category = "Fit";
      else if (bodyFat < 32) category = "Average";
      else category = "Obese";
    } else {
      if (bodyFat < 6) category = "Essential Fat";
      else if (bodyFat < 14) category = "Athletic";
      else if (bodyFat < 18) category = "Fit";
      else if (bodyFat < 25) category = "Average";
      else category = "Obese";
    }

    const maleBreakdown = [
      { category: "Essential Fat", range: "2–5%", description: "Minimum fat needed for basic health" },
      { category: "Athletic", range: "6–13%", description: "Typical for athletes and very active people" },
      { category: "Fit", range: "14–17%", description: "Healthy and lean physique" },
      { category: "Average", range: "18–24%", description: "Acceptable range for general population" },
      { category: "Obese", range: "25%+", description: "Excess fat associated with health risks" },
    ];

    const femaleBreakdown = [
      { category: "Essential Fat", range: "10–13%", description: "Minimum fat needed for basic health" },
      { category: "Athletic", range: "14–20%", description: "Typical for athletes and very active people" },
      { category: "Fit", range: "21–24%", description: "Healthy and lean physique" },
      { category: "Average", range: "25–31%", description: "Acceptable range for general population" },
      { category: "Obese", range: "32%+", description: "Excess fat associated with health risks" },
    ];

    return {
      values: {
        bodyFat: Math.round(bodyFat * 10) / 10,
        fatMass,
        leanMass,
        category,
      },
      breakdown: gender === "female" ? femaleBreakdown : maleBreakdown,
    };
  },
  validate: (inputs) => {
    const gender = String(inputs.gender);
    const waist = Number(inputs.waist);
    const neck = Number(inputs.neck);
    if (waist <= neck) return { waist: "Waist must be larger than neck" } as Record<string, string>;
    if (gender === "female" && Number(inputs.hip) === 0)
      return { hip: "Hip measurement is required for females" } as Record<string, string>;
    return null;
  },
  relatedCalculators: ["bmi-calculator", "ideal-weight-calculator", "macro-calculator", "calorie-calculator"],
};
