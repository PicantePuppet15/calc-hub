import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CalculatorShell } from "./CalculatorShell";
import type { CalculatorConfig } from "@/types/calculator";

// --- Mocks ---

const mockSearchParams = new URLSearchParams();
vi.mock("next/navigation", () => ({
  useSearchParams: () => mockSearchParams,
}));

// Minimal ResultChart mock to avoid recharts dependency in tests
vi.mock("./ResultChart", () => ({
  ResultChart: () => <div data-testid="result-chart">Chart</div>,
}));

// --- Test configs ---

const testConfig: CalculatorConfig = {
  name: "Test",
  slug: "test",
  category: "math",
  tier: "simple",
  description: "Test",
  metaTitle: "Test",
  metaDescription: "Test",
  keywords: ["test"],
  inputs: [
    { name: "a", label: "Value A", type: "number", default: 10, min: 0, max: 100 },
    { name: "b", label: "Value B", type: "number", default: 20, min: 0, max: 100 },
  ],
  results: [{ name: "sum", label: "Sum", format: "number", primary: true }],
  calculate: (inputs) => ({ values: { sum: Number(inputs.a) + Number(inputs.b) } }),
  relatedCalculators: [],
};

const configWithValidation: CalculatorConfig = {
  ...testConfig,
  name: "Validation Test",
  slug: "validation-test",
  validate: (inputs) => {
    const errors: Record<string, string> = {};
    if (Number(inputs.a) < 0) errors.a = "Value A must be non-negative";
    if (Number(inputs.b) < 0) errors.b = "Value B must be non-negative";
    return Object.keys(errors).length > 0 ? errors : null;
  },
};

const throwingConfig: CalculatorConfig = {
  ...testConfig,
  name: "Throwing Test",
  slug: "throwing-test",
  calculate: () => {
    throw new Error("Calculation failed");
  },
};

const mediumConfig: CalculatorConfig = {
  ...testConfig,
  name: "Medium Test",
  slug: "medium-test",
  tier: "medium",
  breakdownColumns: [
    { key: "label", label: "Item", format: "text" },
    { key: "value", label: "Value", format: "number" },
  ],
  calculate: (inputs) => ({
    values: { sum: Number(inputs.a) + Number(inputs.b) },
    breakdown: [
      { label: "A", value: Number(inputs.a) },
      { label: "B", value: Number(inputs.b) },
    ],
  }),
};

// --- Helpers ---

function clickCalculate() {
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
}

function changeInput(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

// --- Tests ---

beforeEach(() => {
  // Clear search params between tests
  for (const key of [...mockSearchParams.keys()]) {
    mockSearchParams.delete(key);
  }
  vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
});

describe("CalculatorShell", () => {
  // ---- Rendering ----
  describe("rendering", () => {
    it("renders all input fields", () => {
      render(<CalculatorShell config={testConfig} />);
      expect(screen.getByLabelText("Value A")).toBeInTheDocument();
      expect(screen.getByLabelText("Value B")).toBeInTheDocument();
    });

    it("renders the calculate button", () => {
      render(<CalculatorShell config={testConfig} />);
      expect(screen.getByRole("button", { name: "Calculate" })).toBeInTheDocument();
    });

    it("does not show results before calculation", () => {
      render(<CalculatorShell config={testConfig} />);
      expect(screen.queryByText("Sum")).not.toBeInTheDocument();
    });

    it("renders inputs with default values", () => {
      render(<CalculatorShell config={testConfig} />);
      expect(screen.getByLabelText("Value A")).toHaveValue(10);
      expect(screen.getByLabelText("Value B")).toHaveValue(20);
    });
  });

  // ---- Calculate button flow ----
  describe("calculate button flow", () => {
    it("shows results after clicking calculate", () => {
      render(<CalculatorShell config={testConfig} />);
      clickCalculate();
      expect(screen.getByText("Sum")).toBeInTheDocument();
      expect(screen.getByText("30")).toBeInTheDocument();
    });

    it("updates results when inputs change and calculate is clicked again", () => {
      render(<CalculatorShell config={testConfig} />);
      clickCalculate();
      expect(screen.getByText("30")).toBeInTheDocument();

      changeInput("Value A", "50");
      clickCalculate();
      expect(screen.getByText("70")).toBeInTheDocument();
    });

    it("does not update results on input change alone (without clicking calculate)", () => {
      render(<CalculatorShell config={testConfig} />);
      clickCalculate();
      expect(screen.getByText("30")).toBeInTheDocument();

      changeInput("Value A", "50");
      // Result should still be 30 since we haven't clicked calculate
      expect(screen.getByText("30")).toBeInTheDocument();
    });

    it("shows breakdown table for medium tier after calculation", () => {
      render(<CalculatorShell config={mediumConfig} />);
      clickCalculate();
      expect(screen.getByRole("table")).toBeInTheDocument();
      expect(screen.getByText("Item")).toBeInTheDocument();
      expect(screen.getByText("Value")).toBeInTheDocument();
    });

    it("updates URL after calculation via replaceState", () => {
      render(<CalculatorShell config={testConfig} />);
      clickCalculate();
      expect(window.history.replaceState).toHaveBeenCalledWith(
        null,
        "",
        "?a=10&b=20",
      );
    });

    it("shows copy link button after calculation", () => {
      render(<CalculatorShell config={testConfig} />);
      clickCalculate();
      expect(screen.getByRole("button", { name: "Copy Link" })).toBeInTheDocument();
    });
  });

  // ---- Validation ----
  describe("validation", () => {
    it("shows inline errors when validation fails", () => {
      render(<CalculatorShell config={configWithValidation} />);
      changeInput("Value A", "-5");
      clickCalculate();
      expect(screen.getByText("Value A must be non-negative")).toBeInTheDocument();
    });

    it("does not show results when validation fails", () => {
      render(<CalculatorShell config={configWithValidation} />);
      changeInput("Value A", "-5");
      clickCalculate();
      expect(screen.queryByText("Sum")).not.toBeInTheDocument();
    });

    it("shows multiple validation errors at once", () => {
      render(<CalculatorShell config={configWithValidation} />);
      changeInput("Value A", "-5");
      changeInput("Value B", "-10");
      clickCalculate();
      expect(screen.getByText("Value A must be non-negative")).toBeInTheDocument();
      expect(screen.getByText("Value B must be non-negative")).toBeInTheDocument();
    });

    it("clears field error when that input changes", () => {
      render(<CalculatorShell config={configWithValidation} />);
      changeInput("Value A", "-5");
      clickCalculate();
      expect(screen.getByText("Value A must be non-negative")).toBeInTheDocument();

      changeInput("Value A", "5");
      expect(screen.queryByText("Value A must be non-negative")).not.toBeInTheDocument();
    });

    it("clears only the changed field error, leaving others", () => {
      render(<CalculatorShell config={configWithValidation} />);
      changeInput("Value A", "-5");
      changeInput("Value B", "-10");
      clickCalculate();
      expect(screen.getByText("Value A must be non-negative")).toBeInTheDocument();
      expect(screen.getByText("Value B must be non-negative")).toBeInTheDocument();

      changeInput("Value A", "5");
      expect(screen.queryByText("Value A must be non-negative")).not.toBeInTheDocument();
      expect(screen.getByText("Value B must be non-negative")).toBeInTheDocument();
    });
  });

  // ---- Error handling ----
  describe("error handling", () => {
    it("shows error message when calculate throws", () => {
      render(<CalculatorShell config={throwingConfig} />);
      clickCalculate();
      expect(
        screen.getByText(/something went wrong with this calculation/i),
      ).toBeInTheDocument();
    });

    it("does not show results when calculate throws", () => {
      render(<CalculatorShell config={throwingConfig} />);
      clickCalculate();
      expect(screen.queryByText("Sum")).not.toBeInTheDocument();
    });

    it("recovers from error when a valid calculation succeeds", () => {
      const recoverConfig: CalculatorConfig = {
        ...testConfig,
        calculate: vi.fn()
          .mockImplementationOnce(() => { throw new Error("fail"); })
          .mockImplementationOnce((inputs) => ({
            values: { sum: Number(inputs.a) + Number(inputs.b) },
          })),
      };
      render(<CalculatorShell config={recoverConfig} />);

      clickCalculate();
      expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();

      clickCalculate();
      expect(screen.queryByText(/something went wrong/i)).not.toBeInTheDocument();
      expect(screen.getByText("30")).toBeInTheDocument();
    });
  });

  // ---- URL params ----
  describe("URL params", () => {
    it("populates inputs from URL params on mount", () => {
      mockSearchParams.set("a", "42");
      mockSearchParams.set("b", "58");
      render(<CalculatorShell config={testConfig} />);
      expect(screen.getByLabelText("Value A")).toHaveValue(42);
      expect(screen.getByLabelText("Value B")).toHaveValue(58);
    });

    it("auto-calculates when URL has params", () => {
      mockSearchParams.set("a", "42");
      mockSearchParams.set("b", "58");
      render(<CalculatorShell config={testConfig} />);
      expect(screen.getByText("100")).toBeInTheDocument();
    });

    it("falls back to default for non-numeric URL param", () => {
      mockSearchParams.set("a", "abc");
      mockSearchParams.set("b", "20");
      render(<CalculatorShell config={testConfig} />);
      expect(screen.getByLabelText("Value A")).toHaveValue(10); // default
    });

    it("clamps out-of-range URL param to max", () => {
      mockSearchParams.set("a", "999");
      render(<CalculatorShell config={testConfig} />);
      expect(screen.getByLabelText("Value A")).toHaveValue(100); // max
    });

    it("clamps out-of-range URL param to min", () => {
      mockSearchParams.set("a", "-50");
      render(<CalculatorShell config={testConfig} />);
      expect(screen.getByLabelText("Value A")).toHaveValue(0); // min
    });

    it("uses defaults for missing URL params", () => {
      mockSearchParams.set("a", "42");
      // b is missing
      render(<CalculatorShell config={testConfig} />);
      expect(screen.getByLabelText("Value A")).toHaveValue(42);
      expect(screen.getByLabelText("Value B")).toHaveValue(20); // default
    });

    it("updates URL with all input values after calculation", () => {
      render(<CalculatorShell config={testConfig} />);
      changeInput("Value A", "33");
      clickCalculate();
      expect(window.history.replaceState).toHaveBeenCalledWith(
        null,
        "",
        "?a=33&b=20",
      );
    });
  });
});
