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
  name: "Countdown Calculator",
  slug: "countdown-calculator",
  category: "date",
  tier: "simple",
  description:
    "Calculate the number of days, weeks, and hours from January 1, 2025 to any target date.",
  metaTitle: "Countdown Calculator - Days Until a Date",
  metaDescription:
    "Calculate how many days, weeks, and hours remain until any target date from a fixed reference. Free, fast, no sign-up.",
  keywords: [
    "countdown",
    "days until",
    "countdown calculator",
    "date countdown",
    "date",
  ],
  inputs: [
    {
      name: "targetYear",
      label: "Target Year",
      type: "number",
      default: 2025,
      min: 1,
      max: 9999,
      step: 1,
      placeholder: "Year",
    },
    {
      name: "targetMonth",
      label: "Target Month",
      type: "select",
      default: 12,
      options: monthOptions,
    },
    {
      name: "targetDay",
      label: "Target Day",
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
    { name: "hours", label: "Hours", format: "number" },
  ],
  calculate: (inputs) => {
    const ty = Number(inputs.targetYear);
    const tm = Number(inputs.targetMonth);
    const td = Number(inputs.targetDay);

    const clampedTd = Math.min(td, daysInMonth(ty, tm));

    // Fixed reference date: January 1, 2025
    const refDays = dateToDays(2025, 1, 1);
    const targetDays = dateToDays(ty, tm, clampedTd);

    const totalDays = targetDays - refDays;
    const weeks = Math.floor(Math.abs(totalDays) / 7);
    const hours = Math.abs(totalDays) * 24;

    return {
      values: {
        totalDays,
        weeks,
        hours,
      },
    };
  },
  validate: (inputs): Record<string, string> | null => {
    const tm = Number(inputs.targetMonth);
    if (tm < 1 || tm > 12) return { targetMonth: "Month must be 1-12" };
    if (Number(inputs.targetDay) < 1)
      return { targetDay: "Day must be at least 1" };
    return null;
  },
  relatedCalculators: ["date-difference-calculator", "age-calculator", "time-zone-converter"],
};
