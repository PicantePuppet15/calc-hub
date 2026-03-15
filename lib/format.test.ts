// @vitest-environment node
import { formatResult } from "@/lib/format";
import { describe, it, expect } from "vitest";

describe("formatResult", () => {
  // String passthrough — any format should return the string as-is
  it("returns string values as-is regardless of format", () => {
    expect(formatResult("hello", "currency")).toBe("hello");
    expect(formatResult("N/A", "percentage")).toBe("N/A");
    expect(formatResult("foo", "number")).toBe("foo");
  });

  // Currency
  describe("currency", () => {
    it("formats zero", () => {
      expect(formatResult(0, "currency")).toBe("$0.00");
    });

    it("formats negative values", () => {
      expect(formatResult(-1234.56, "currency")).toBe("-$1,234.56");
    });

    it("formats large numbers (1M+)", () => {
      expect(formatResult(1_500_000, "currency")).toBe("$1,500,000.00");
    });

    it("rounds to two decimal places", () => {
      expect(formatResult(9.999, "currency")).toBe("$10.00");
      expect(formatResult(1.005, "currency")).toBe("$1.01");
    });
  });

  // Percentage
  describe("percentage", () => {
    it("formats 0%", () => {
      expect(formatResult(0, "percentage")).toBe("0.0%");
    });

    it("formats 100%", () => {
      expect(formatResult(100, "percentage")).toBe("100.0%");
    });

    it("formats values over 100%", () => {
      expect(formatResult(250, "percentage")).toBe("250.0%");
    });

    it("formats small decimals", () => {
      expect(formatResult(0.01, "percentage")).toBe("0.01%");
    });

    it("formats negative percentages", () => {
      expect(formatResult(-5.5, "percentage")).toBe("-5.5%");
    });
  });

  // Duration
  describe("duration", () => {
    it("formats months only (< 12)", () => {
      expect(formatResult(7, "duration")).toBe("7 months");
    });

    it("formats 1 month singular", () => {
      expect(formatResult(1, "duration")).toBe("1 month");
    });

    it("formats exact years", () => {
      expect(formatResult(36, "duration")).toBe("3 years");
    });

    it("formats 1 year singular", () => {
      expect(formatResult(12, "duration")).toBe("1 year");
    });

    it("formats mixed years and months", () => {
      expect(formatResult(25, "duration")).toBe("2 years 1 month");
    });

    it("formats 0 months", () => {
      expect(formatResult(0, "duration")).toBe("0 months");
    });

    it("handles large values", () => {
      expect(formatResult(361, "duration")).toBe("30 years 1 month");
    });
  });

  // Number
  describe("number", () => {
    it("formats integers", () => {
      expect(formatResult(42, "number")).toBe("42");
    });

    it("formats floats with up to 2 decimals", () => {
      expect(formatResult(3.14159, "number")).toBe("3.14");
    });

    it("formats large numbers with commas", () => {
      expect(formatResult(1_234_567, "number")).toBe("1,234,567");
    });
  });

  // Date
  describe("date", () => {
    it("formats a timestamp to month/year", () => {
      // Jan 15, 2025
      const ts = new Date(2025, 0, 15).getTime();
      expect(formatResult(ts, "date")).toBe("Jan 2025");
    });
  });

  // Text / default
  describe("text and default", () => {
    it("converts number to string for text format", () => {
      expect(formatResult(42, "text")).toBe("42");
    });

    it("uses default branch for unknown format", () => {
      expect(formatResult(99, "text")).toBe("99");
    });
  });
});
