import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { FormulaDisplay } from "./FormulaDisplay";

describe("FormulaDisplay", () => {
  it("renders formula text", () => {
    render(<FormulaDisplay formula="E = mc²" />);
    expect(screen.getByText("E = mc²")).toBeInTheDocument();
  });

  it("renders description when provided", () => {
    render(<FormulaDisplay formula="a² + b² = c²" description="Pythagorean theorem" />);
    expect(screen.getByText("Pythagorean theorem")).toBeInTheDocument();
  });

  it("does not render description element when not provided", () => {
    const { container } = render(<FormulaDisplay formula="x + y" />);
    expect(container.querySelector("p")).not.toBeInTheDocument();
  });
});
