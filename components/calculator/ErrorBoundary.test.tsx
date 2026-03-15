import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { CalculatorErrorBoundary } from "./ErrorBoundary";

function ThrowingChild(): JSX.Element {
  throw new Error("Test explosion");
}

describe("CalculatorErrorBoundary", () => {
  it("renders children when no error", () => {
    render(
      <CalculatorErrorBoundary>
        <p>Calculator works</p>
      </CalculatorErrorBoundary>
    );
    expect(screen.getByText("Calculator works")).toBeInTheDocument();
  });

  it("renders fallback UI when child throws", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <CalculatorErrorBoundary>
        <ThrowingChild />
      </CalculatorErrorBoundary>
    );
    expect(
      screen.getByText(/Something went wrong with this calculator/)
    ).toBeInTheDocument();
    spy.mockRestore();
  });

  it("renders custom fallback when provided", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <CalculatorErrorBoundary fallback={<p>Custom error</p>}>
        <ThrowingChild />
      </CalculatorErrorBoundary>
    );
    expect(screen.getByText("Custom error")).toBeInTheDocument();
    expect(
      screen.queryByText(/Something went wrong/)
    ).not.toBeInTheDocument();
    spy.mockRestore();
  });

  it("does not affect siblings outside boundary", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <div>
        <p>Sibling content</p>
        <CalculatorErrorBoundary>
          <ThrowingChild />
        </CalculatorErrorBoundary>
      </div>
    );
    expect(screen.getByText("Sibling content")).toBeInTheDocument();
    expect(
      screen.getByText(/Something went wrong/)
    ).toBeInTheDocument();
    spy.mockRestore();
  });
});
