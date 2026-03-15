import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "Calorie Calculator",
  slug: "calorie-calculator",
  category: "health",
  tier: "medium",
  description:
    "Estimate your daily calorie needs based on the Mifflin-St Jeor equation and your activity level.",
  metaTitle: "Calorie Calculator - Daily Caloric Needs by Activity Level",
  metaDescription:
    "Calculate your daily calorie needs using the Mifflin-St Jeor formula. See BMR and calorie estimates for every activity level. Free, instant results.",
  keywords: [
    "calorie calculator",
    "daily calories",
    "bmr",
    "mifflin st jeor",
    "tdee",
    "metabolism",
  ],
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
    {
      name: "age",
      label: "Age",
      type: "number",
      default: 30,
      min: 15,
      max: 100,
      step: 1,
      placeholder: "Enter your age",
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
    {
      name: "activityLevel",
      label: "Activity Level",
      type: "select",
      default: "moderate",
      options: [
        { label: "Sedentary", value: "sedentary" },
        { label: "Lightly Active", value: "light" },
        { label: "Moderately Active", value: "moderate" },
        { label: "Active", value: "active" },
        { label: "Very Active", value: "very-active" },
      ],
    },
  ],
  results: [
    {
      name: "dailyCalories",
      label: "Daily Calories",
      format: "number",
      primary: true,
    },
    { name: "bmr", label: "BMR", format: "number" },
  ],
  breakdownColumns: [
    { key: "activity", label: "Activity Level", format: "text" },
    { key: "calories", label: "Calories", format: "number" },
    { key: "description", label: "Description", format: "text" },
  ],
  calculate: (inputs) => {
    const weightLbs = Number(inputs.weight);
    const heightIn = Number(inputs.height);
    const age = Number(inputs.age);
    const gender = String(inputs.gender);

    const weightKg = weightLbs * 0.453592;
    const heightCm = heightIn * 2.54;

    let bmr: number;
    if (gender === "male") {
      bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
    } else {
      bmr = 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
    }

    const activityFactors: Record<
      string,
      { factor: number; description: string }
    > = {
      sedentary: {
        factor: 1.2,
        description: "Little or no exercise, desk job",
      },
      light: {
        factor: 1.375,
        description: "Light exercise 1-3 days per week",
      },
      moderate: {
        factor: 1.55,
        description: "Moderate exercise 3-5 days per week",
      },
      active: {
        factor: 1.725,
        description: "Hard exercise 6-7 days per week",
      },
      "very-active": {
        factor: 1.9,
        description: "Very hard exercise, physical job",
      },
    };

    const selectedLevel = String(inputs.activityLevel);
    const dailyCalories = Math.round(
      bmr * (activityFactors[selectedLevel]?.factor ?? 1.55)
    );

    const breakdown = Object.entries(activityFactors).map(
      ([key, { factor, description }]) => ({
        activity:
          key === "very-active"
            ? "Very Active"
            : key.charAt(0).toUpperCase() + key.slice(1),
        calories: Math.round(bmr * factor),
        description,
      })
    );

    return {
      values: {
        dailyCalories,
        bmr: Math.round(bmr),
      },
      breakdown,
    };
  },
  relatedCalculators: ["bmi-calculator", "macro-calculator", "ideal-weight-calculator", "body-fat-percentage"],
};
