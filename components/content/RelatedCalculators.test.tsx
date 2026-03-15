import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

import { RelatedCalculators } from "./RelatedCalculators";
import type { RegistryEntry } from "@/types/calculator";

const mockCalcs: RegistryEntry[] = [
  { name: "BMI Calculator", slug: "bmi", category: "health", tier: "simple", description: "Calc BMI", keywords: ["bmi"] },
  { name: "Tip Calculator", slug: "tip", category: "finance", tier: "simple", description: "Calc tip", keywords: ["tip"] },
];

describe("RelatedCalculators", () => {
  it("renders links for each calculator", () => {
    render(<RelatedCalculators calculators={mockCalcs} />);
    expect(screen.getByText("BMI Calculator")).toBeInTheDocument();
    expect(screen.getByText("Tip Calculator")).toBeInTheDocument();
  });

  it("links have correct href", () => {
    render(<RelatedCalculators calculators={mockCalcs} />);
    expect(screen.getByText("BMI Calculator").closest("a")).toHaveAttribute("href", "/health/bmi");
    expect(screen.getByText("Tip Calculator").closest("a")).toHaveAttribute("href", "/finance/tip");
  });

  it("renders nothing for empty array", () => {
    const { container } = render(<RelatedCalculators calculators={[]} />);
    expect(container.innerHTML).toBe("");
  });

  it('renders "Related Calculators" heading', () => {
    render(<RelatedCalculators calculators={mockCalcs} />);
    expect(screen.getByText("Related Calculators")).toBeInTheDocument();
  });
});
