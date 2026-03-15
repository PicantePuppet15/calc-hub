import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ResultCard } from "./ResultCard";
import type { CalculatorResult, CalculateResult } from "@/types/calculator";

const primaryResult: CalculatorResult = {
  name: "total",
  label: "Total Cost",
  format: "currency",
  primary: true,
};

const secondaryResults: CalculatorResult[] = [
  { name: "tax", label: "Tax", format: "currency" },
  { name: "rate", label: "Rate", format: "percentage" },
];

const data: CalculateResult = {
  values: { total: 1234.56, tax: 99.99, rate: 5.5 },
};

describe("ResultCard", () => {
  it("renders primary result with label and formatted value", () => {
    render(
      <ResultCard results={[primaryResult]} data={data} />
    );
    expect(screen.getByText("Total Cost")).toBeInTheDocument();
    expect(screen.getByText("$1,234.56")).toBeInTheDocument();
  });

  it("renders secondary results", () => {
    render(
      <ResultCard
        results={[primaryResult, ...secondaryResults]}
        data={data}
      />
    );
    expect(screen.getByText("Tax")).toBeInTheDocument();
    expect(screen.getByText("$99.99")).toBeInTheDocument();
    expect(screen.getByText("Rate")).toBeInTheDocument();
    expect(screen.getByText("5.5%")).toBeInTheDocument();
  });

  it("handles missing values gracefully", () => {
    const emptyData: CalculateResult = { values: {} };
    render(
      <ResultCard results={[primaryResult, ...secondaryResults]} data={emptyData} />
    );
    // Should not crash; formatResult receives "" for missing values
    expect(screen.getByText("Total Cost")).toBeInTheDocument();
  });

  it("has aria-live='polite'", () => {
    const { container } = render(
      <ResultCard results={[primaryResult]} data={data} />
    );
    const liveRegion = container.querySelector("[aria-live='polite']");
    expect(liveRegion).toBeInTheDocument();
  });

  it("renders with only primary result and no secondary", () => {
    render(<ResultCard results={[primaryResult]} data={data} />);
    expect(screen.getByText("$1,234.56")).toBeInTheDocument();
    // No secondary grid rendered
    expect(screen.queryByText("Tax")).not.toBeInTheDocument();
  });
});
