import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "Age Calculator",
  slug: "age-calculator",
  category: "date",
  tier: "medium",
  description:
    "Calculate your exact age in years, months, days, weeks, and hours from your birth date.",
  metaTitle: "Age Calculator - Find Your Exact Age in Years, Months & Days",
  metaDescription:
    "Calculate your precise age in years, months, days, weeks, and hours. Enter your birth date to get a full age breakdown instantly. Free, no sign-up.",
  keywords: [
    "age calculator",
    "how old am i",
    "date of birth",
    "age in days",
    "age in weeks",
  ],
  inputs: [
    {
      name: "birthYear",
      label: "Birth Year",
      type: "number",
      default: 1990,
      min: 1900,
      max: 2026,
      step: 1,
      placeholder: "Enter birth year",
    },
    {
      name: "birthMonth",
      label: "Birth Month",
      type: "select",
      default: 1,
      options: [
        { label: "January", value: 1 },
        { label: "February", value: 2 },
        { label: "March", value: 3 },
        { label: "April", value: 4 },
        { label: "May", value: 5 },
        { label: "June", value: 6 },
        { label: "July", value: 7 },
        { label: "August", value: 8 },
        { label: "September", value: 9 },
        { label: "October", value: 10 },
        { label: "November", value: 11 },
        { label: "December", value: 12 },
      ],
    },
    {
      name: "birthDay",
      label: "Birth Day",
      type: "number",
      default: 1,
      min: 1,
      max: 31,
      step: 1,
      placeholder: "Enter birth day",
    },
    {
      name: "currentYear",
      label: "Current Year",
      type: "number",
      default: 2026,
      min: 1900,
      max: 2100,
      step: 1,
      placeholder: "Enter current year",
    },
    {
      name: "currentMonth",
      label: "Current Month",
      type: "select",
      default: 3,
      options: [
        { label: "January", value: 1 },
        { label: "February", value: 2 },
        { label: "March", value: 3 },
        { label: "April", value: 4 },
        { label: "May", value: 5 },
        { label: "June", value: 6 },
        { label: "July", value: 7 },
        { label: "August", value: 8 },
        { label: "September", value: 9 },
        { label: "October", value: 10 },
        { label: "November", value: 11 },
        { label: "December", value: 12 },
      ],
    },
    {
      name: "currentDay",
      label: "Current Day",
      type: "number",
      default: 14,
      min: 1,
      max: 31,
      step: 1,
      placeholder: "Enter current day",
    },
  ],
  results: [
    { name: "years", label: "Years", format: "number", primary: true },
    { name: "months", label: "Months", format: "number" },
    { name: "days", label: "Days", format: "number" },
    { name: "totalDays", label: "Total Days", format: "number" },
  ],
  breakdownColumns: [
    { key: "period", label: "Period", format: "text" },
    { key: "value", label: "Value", format: "number" },
  ],
  calculate: (inputs) => {
    const birthYear = Number(inputs.birthYear);
    const birthMonth = Number(inputs.birthMonth);
    const birthDay = Number(inputs.birthDay);
    const currentYear = Number(inputs.currentYear);
    const currentMonth = Number(inputs.currentMonth);
    const currentDay = Number(inputs.currentDay);

    const birth = new Date(birthYear, birthMonth - 1, birthDay);
    const current = new Date(currentYear, currentMonth - 1, currentDay);

    const totalDays = Math.floor(
      (current.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24)
    );

    let years = currentYear - birthYear;
    let months = currentMonth - birthMonth;
    let days = currentDay - birthDay;

    if (days < 0) {
      months--;
      const prevMonth = new Date(currentYear, currentMonth - 1, 0);
      days += prevMonth.getDate();
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    const totalWeeks = Math.floor(totalDays / 7);
    const totalHours = totalDays * 24;

    return {
      values: {
        years,
        months,
        days,
        totalDays,
      },
      breakdown: [
        { period: "Years", value: years },
        { period: "Months", value: months },
        { period: "Days", value: days },
        { period: "Total Weeks", value: totalWeeks },
        { period: "Total Hours", value: totalHours },
      ],
    };
  },
  relatedCalculators: ["date-difference-calculator", "countdown-calculator", "time-zone-converter"],
};
