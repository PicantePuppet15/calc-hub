import type { CalculatorConfig } from "@/types/calculator";

const utcOffsets = Array.from({ length: 27 }, (_, i) => {
  const offset = i - 12;
  const sign = offset >= 0 ? "+" : "";
  return {
    label: `UTC${sign}${offset}`,
    value: offset,
  };
});

export const config: CalculatorConfig = {
  name: "Time Zone Converter",
  slug: "time-zone-converter",
  category: "date",
  tier: "simple",
  description:
    "Convert time between UTC offsets and see the hour difference at a glance.",
  metaTitle: "Time Zone Converter - Convert Between UTC Offsets",
  metaDescription:
    "Convert time between any UTC offsets instantly. See the converted time and hour difference. Free, fast, no sign-up.",
  keywords: [
    "time zone",
    "time zone converter",
    "UTC",
    "time conversion",
    "date",
  ],
  inputs: [
    {
      name: "hour",
      label: "Hour (0-23)",
      type: "number",
      default: 12,
      min: 0,
      max: 23,
      step: 1,
      placeholder: "Hour",
    },
    {
      name: "minute",
      label: "Minute (0-59)",
      type: "number",
      default: 0,
      min: 0,
      max: 59,
      step: 1,
      placeholder: "Minute",
    },
    {
      name: "fromOffset",
      label: "From (UTC Offset)",
      type: "select",
      default: 0,
      options: utcOffsets,
    },
    {
      name: "toOffset",
      label: "To (UTC Offset)",
      type: "select",
      default: 5,
      options: utcOffsets,
    },
  ],
  results: [
    {
      name: "convertedTime",
      label: "Converted Time",
      format: "text",
      primary: true,
    },
    { name: "timeDifference", label: "Time Difference", format: "text" },
  ],
  calculate: (inputs) => {
    const hour = Number(inputs.hour);
    const minute = Number(inputs.minute);
    const fromOff = Number(inputs.fromOffset);
    const toOff = Number(inputs.toOffset);

    const diff = toOff - fromOff;
    let convertedHour = hour + diff;

    let dayShift = "";
    if (convertedHour >= 24) {
      convertedHour -= 24;
      dayShift = " (+1 day)";
    } else if (convertedHour < 0) {
      convertedHour += 24;
      dayShift = " (-1 day)";
    }

    const hh = String(convertedHour).padStart(2, "0");
    const mm = String(minute).padStart(2, "0");

    const sign = diff >= 0 ? "+" : "";

    return {
      values: {
        convertedTime: `${hh}:${mm}${dayShift}`,
        timeDifference: `${sign}${diff} hour${Math.abs(diff) !== 1 ? "s" : ""}`,
      },
    };
  },
  validate: (inputs): Record<string, string> | null => {
    const h = Number(inputs.hour);
    const m = Number(inputs.minute);
    if (h < 0 || h > 23) return { hour: "Hour must be 0-23" } as Record<string, string>;
    if (m < 0 || m > 59) return { minute: "Minute must be 0-59" } as Record<string, string>;
    return null;
  },
  relatedCalculators: ["date-difference-calculator", "countdown-calculator", "age-calculator"],
};
