import type { ResultFormat } from "@/types/calculator";

export function formatResult(value: number | string, format: ResultFormat): string {
  if (typeof value === "string") return value;

  switch (format) {
    case "currency":
      return new Intl.NumberFormat("en-US", {
        style: "currency", currency: "USD",
        minimumFractionDigits: 2, maximumFractionDigits: 2,
      }).format(value);
    case "percentage":
      return `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 1, maximumFractionDigits: 2,
      }).format(value)}%`;
    case "number":
      return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);
    case "duration": {
      const totalMonths = Math.round(value);
      const years = Math.floor(totalMonths / 12);
      const months = totalMonths % 12;
      if (years === 0) return `${months} month${months !== 1 ? "s" : ""}`;
      if (months === 0) return `${years} year${years !== 1 ? "s" : ""}`;
      return `${years} year${years !== 1 ? "s" : ""} ${months} month${months !== 1 ? "s" : ""}`;
    }
    case "date":
      return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" }).format(new Date(value));
    case "text":
    default:
      return String(value);
  }
}
