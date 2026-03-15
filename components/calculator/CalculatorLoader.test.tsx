import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { CalculatorLoader } from "./CalculatorLoader";

vi.mock("./CalculatorShell", () => ({
  CalculatorShell: ({ config }: { config: { name: string } }) => (
    <div data-testid="calculator-shell">{config.name}</div>
  ),
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));

describe("CalculatorLoader", () => {
  it("renders CalculatorShell with correct name for a valid slug", () => {
    render(<CalculatorLoader slug="tip-calculator" />);
    expect(screen.getByTestId("calculator-shell")).toHaveTextContent(
      "Tip Calculator",
    );
  });

  it("renders nothing for an unknown slug", () => {
    const { container } = render(<CalculatorLoader slug="nonexistent" />);
    expect(container.innerHTML).toBe("");
  });

  it("resolves representative slugs from each category", () => {
    const slugsAndExpectedNames = [
      // finance
      ["salary-to-hourly-converter", "Salary to Hourly"],
      ["mortgage-calculator", "Mortgage"],
      ["compound-interest-calculator", "Compound Interest"],
      // health
      ["bmi-calculator", "BMI"],
      ["calorie-calculator", "Calorie"],
      // math
      ["percentage-calculator", "Percentage"],
      ["gpa-calculator", "GPA"],
      // date
      ["date-difference-calculator", "Date Difference"],
      ["age-calculator", "Age"],
      // lifestyle
      ["kg-to-lbs-converter", "Kg to Lbs"],
      ["discount-calculator", "Discount"],
    ];

    for (const [slug, expectedPartial] of slugsAndExpectedNames) {
      const { unmount } = render(<CalculatorLoader slug={slug} />);
      const shell = screen.getByTestId("calculator-shell");
      expect(shell.textContent).toContain(expectedPartial);
      unmount();
    }
  });

  it("has configs for all 25 calculator slugs", () => {
    const allSlugs = [
      "salary-to-hourly-converter",
      "roi-calculator",
      "mortgage-calculator",
      "tip-calculator",
      "loan-calculator",
      "savings-goal-calculator",
      "compound-interest-calculator",
      "credit-card-payoff-calculator",
      "bmi-calculator",
      "ideal-weight-calculator",
      "calorie-calculator",
      "body-fat-percentage",
      "macro-calculator",
      "percentage-calculator",
      "fraction-calculator",
      "scientific-notation-converter",
      "gpa-calculator",
      "standard-deviation-calculator",
      "date-difference-calculator",
      "time-zone-converter",
      "countdown-calculator",
      "age-calculator",
      "kg-to-lbs-converter",
      "celsius-to-fahrenheit-converter",
      "discount-calculator",
    ];

    for (const slug of allSlugs) {
      const { unmount } = render(<CalculatorLoader slug={slug} />);
      expect(screen.getByTestId("calculator-shell")).toBeInTheDocument();
      unmount();
    }
  });
});
