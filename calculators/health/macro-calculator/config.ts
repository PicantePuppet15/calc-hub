import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "Macro Calculator",
  slug: "macro-calculator",
  category: "health",
  tier: "medium",
  description:
    "Calculate your daily macronutrient targets for protein, carbohydrates, and fat based on your calorie goal.",
  metaTitle: "Macro Calculator - Daily Protein, Carbs & Fat",
  metaDescription:
    "Calculate your ideal macronutrient split for weight loss, maintenance, or muscle gain. Get protein, carb, and fat targets in grams. Free and instant.",
  keywords: [
    "macro calculator",
    "macronutrients",
    "protein",
    "carbs",
    "fat",
    "diet",
    "nutrition",
  ],
  inputs: [
    {
      name: "calories",
      label: "Daily Calories",
      type: "number",
      default: 2000,
      min: 1000,
      max: 5000,
      step: 50,
      unit: "kcal",
      placeholder: "Enter daily calorie target",
    },
    {
      name: "goal",
      label: "Goal",
      type: "radio",
      default: "maintain",
      options: [
        { label: "Lose Weight", value: "lose" },
        { label: "Maintain", value: "maintain" },
        { label: "Gain Muscle", value: "gain" },
      ],
    },
  ],
  results: [
    {
      name: "protein",
      label: "Protein",
      format: "number",
      primary: true,
    },
    { name: "carbs", label: "Carbs", format: "number" },
    { name: "fat", label: "Fat", format: "number" },
  ],
  breakdownColumns: [
    { key: "macro", label: "Macro", format: "text" },
    { key: "grams", label: "Grams", format: "number" },
    { key: "calories", label: "Calories", format: "number" },
    { key: "percentage", label: "Percentage", format: "percentage" },
  ],
  calculate: (inputs) => {
    const calories = Number(inputs.calories);
    const goal = String(inputs.goal);

    let proteinPct: number;
    let carbPct: number;
    let fatPct: number;

    if (goal === "lose") {
      proteinPct = 40;
      carbPct = 40;
      fatPct = 20;
    } else if (goal === "gain") {
      proteinPct = 30;
      carbPct = 50;
      fatPct = 20;
    } else {
      proteinPct = 30;
      carbPct = 40;
      fatPct = 30;
    }

    const proteinCals = calories * (proteinPct / 100);
    const carbCals = calories * (carbPct / 100);
    const fatCals = calories * (fatPct / 100);

    const proteinGrams = Math.round(proteinCals / 4);
    const carbGrams = Math.round(carbCals / 4);
    const fatGrams = Math.round(fatCals / 9);

    return {
      values: {
        protein: proteinGrams,
        carbs: carbGrams,
        fat: fatGrams,
      },
      breakdown: [
        {
          macro: "Protein",
          grams: proteinGrams,
          calories: proteinCals,
          percentage: proteinPct,
        },
        {
          macro: "Carbs",
          grams: carbGrams,
          calories: carbCals,
          percentage: carbPct,
        },
        {
          macro: "Fat",
          grams: fatGrams,
          calories: fatCals,
          percentage: fatPct,
        },
      ],
    };
  },
  validate: (inputs) => {
    const calories = Number(inputs.calories);
    if (calories < 1000) return { calories: "Calories must be at least 1000" };
    if (calories > 5000) return { calories: "Calories must be 5000 or less" };
    return null;
  },
  relatedCalculators: ["calorie-calculator", "bmi-calculator", "body-fat-percentage", "ideal-weight-calculator"],
};
