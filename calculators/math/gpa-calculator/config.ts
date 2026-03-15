import type { CalculatorConfig } from "@/types/calculator";

const gradePoints: Record<string, number> = {
  A: 4.0,
  "A-": 3.7,
  "B+": 3.3,
  B: 3.0,
  "B-": 2.7,
  "C+": 2.3,
  C: 2.0,
  "C-": 1.7,
  "D+": 1.3,
  D: 1.0,
  F: 0.0,
};

const gradeOptions = Object.keys(gradePoints).map((g) => ({
  label: g,
  value: g,
}));

function makeCourseInputs(
  index: number,
  defaultGrade: string,
  defaultCredits: number,
) {
  return [
    {
      name: `course${index}Grade`,
      label: `Course ${index} Grade`,
      type: "select" as const,
      default: defaultGrade,
      options: gradeOptions,
    },
    {
      name: `course${index}Credits`,
      label: `Course ${index} Credits`,
      type: "number" as const,
      default: defaultCredits,
      min: 0,
      max: 6,
      step: 1,
      placeholder: "Credits (0 to skip)",
    },
  ];
}

export const config: CalculatorConfig = {
  name: "GPA Calculator",
  slug: "gpa-calculator",
  category: "math",
  tier: "medium",
  description:
    "Calculate your semester GPA from course grades and credit hours using the standard 4.0 scale.",
  metaTitle: "GPA Calculator - Free Grade Point Average Tool",
  metaDescription:
    "Calculate your GPA instantly. Enter up to 6 courses with grades and credit hours to find your semester grade point average. Free, fast, no sign-up.",
  keywords: [
    "gpa",
    "grade point average",
    "gpa calculator",
    "college gpa",
    "semester gpa",
  ],
  inputs: [
    ...makeCourseInputs(1, "A", 3),
    ...makeCourseInputs(2, "B", 3),
    ...makeCourseInputs(3, "A-", 4),
    ...makeCourseInputs(4, "B+", 3),
    ...makeCourseInputs(5, "A", 0),
    ...makeCourseInputs(6, "A", 0),
  ],
  results: [
    { name: "gpa", label: "GPA", format: "number", primary: true },
    { name: "totalCredits", label: "Total Credits", format: "number" },
    { name: "totalPoints", label: "Total Points", format: "number" },
  ],
  breakdownColumns: [
    { key: "course", label: "Course", format: "text" },
    { key: "grade", label: "Grade", format: "text" },
    { key: "credits", label: "Credits", format: "number" },
    { key: "points", label: "Points", format: "number" },
  ],
  calculate: (inputs) => {
    let totalCredits = 0;
    let totalPoints = 0;
    const breakdown = [];

    for (let i = 1; i <= 6; i++) {
      const grade = String(inputs[`course${i}Grade`]);
      const credits = Number(inputs[`course${i}Credits`]);

      if (credits === 0) continue;

      const points = (gradePoints[grade] ?? 0) * credits;
      totalCredits += credits;
      totalPoints += points;

      breakdown.push({
        course: `Course ${i}`,
        grade,
        credits,
        points: Math.round(points * 100) / 100,
      });
    }

    const gpa = totalCredits > 0 ? totalPoints / totalCredits : 0;

    return {
      values: {
        gpa: Math.round(gpa * 100) / 100,
        totalCredits,
        totalPoints: Math.round(totalPoints * 100) / 100,
      },
      breakdown,
    };
  },
  validate: (inputs) => {
    let hasCredits = false;
    for (let i = 1; i <= 6; i++) {
      if (Number(inputs[`course${i}Credits`]) > 0) {
        hasCredits = true;
        break;
      }
    }
    if (!hasCredits)
      return { course1Credits: "At least one course must have credits" };
    return null;
  },
  relatedCalculators: ["percentage-calculator", "standard-deviation-calculator", "fraction-calculator"],
};
