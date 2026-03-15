import type { CalculatorConfig } from "@/types/calculator";

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year: number, month: number): number {
  const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (month === 2 && isLeapYear(year)) return 29;
  return days[month - 1];
}

function dateToDays(year: number, month: number, day: number): number {
  let total = 0;
  for (let y = 1; y < year; y++) {
    total += isLeapYear(y) ? 366 : 365;
  }
  for (let m = 1; m < month; m++) {
    total += daysInMonth(year, m);
  }
  total += day;
  return total;
}

const monthOptions = Array.from({ length: 12 }, (_, i) => ({
  label: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ][i],
  value: i + 1,
}));

export const config: CalculatorConfig = {
  name: "Date Difference Calculator",
  slug: "date-difference-calculator",
  category: "date",
  tier: "simple",
  description:
    "Calculate the number of days, weeks, and months between two dates.",
  metaTitle: "Date Difference Calculator - Days Between Two Dates",
  metaDescription:
    "Find the exact number of days, weeks, and months between any two dates. Handles leap years and all edge cases. Free, fast, no sign-up.",
  keywords: [
    "date difference",
    "days between dates",
    "date calculator",
    "calendar",
    "date",
  ],
  inputs: [
    {
      name: "startYear",
      label: "Start Year",
      type: "number",
      default: 2024,
      min: 1,
      max: 9999,
      step: 1,
      placeholder: "Year",
    },
    {
      name: "startMonth",
      label: "Start Month",
      type: "select",
      default: 1,
      options: monthOptions,
    },
    {
      name: "startDay",
      label: "Start Day",
      type: "number",
      default: 1,
      min: 1,
      max: 31,
      step: 1,
      placeholder: "Day",
    },
    {
      name: "endYear",
      label: "End Year",
      type: "number",
      default: 2024,
      min: 1,
      max: 9999,
      step: 1,
      placeholder: "Year",
    },
    {
      name: "endMonth",
      label: "End Month",
      type: "select",
      default: 12,
      options: monthOptions,
    },
    {
      name: "endDay",
      label: "End Day",
      type: "number",
      default: 31,
      min: 1,
      max: 31,
      step: 1,
      placeholder: "Day",
    },
  ],
  results: [
    {
      name: "totalDays",
      label: "Total Days",
      format: "number",
      primary: true,
    },
    { name: "weeks", label: "Weeks", format: "number" },
    { name: "months", label: "Months", format: "number" },
  ],
  calculate: (inputs) => {
    const sy = Number(inputs.startYear);
    const sm = Number(inputs.startMonth);
    const sd = Number(inputs.startDay);
    const ey = Number(inputs.endYear);
    const em = Number(inputs.endMonth);
    const ed = Number(inputs.endDay);

    const clampedSd = Math.min(sd, daysInMonth(sy, sm));
    const clampedEd = Math.min(ed, daysInMonth(ey, em));

    const startDays = dateToDays(sy, sm, clampedSd);
    const endDays = dateToDays(ey, em, clampedEd);

    const totalDays = Math.abs(endDays - startDays);
    const weeks = Math.floor(totalDays / 7);
    const months = Math.round((totalDays / 365.25) * 12 * 100) / 100;

    return {
      values: {
        totalDays,
        weeks,
        months,
      },
    };
  },
  validate: (inputs): Record<string, string> | null => {
    const sm = Number(inputs.startMonth);
    const em = Number(inputs.endMonth);
    if (sm < 1 || sm > 12) return { startMonth: "Month must be 1-12" } as Record<string, string>;
    if (em < 1 || em > 12) return { endMonth: "Month must be 1-12" } as Record<string, string>;
    if (Number(inputs.startDay) < 1)
      return { startDay: "Day must be at least 1" } as Record<string, string>;
    if (Number(inputs.endDay) < 1)
      return { endDay: "Day must be at least 1" } as Record<string, string>;
    return null;
  },
  relatedCalculators: ["age-calculator", "countdown-calculator", "time-zone-converter"],
};
