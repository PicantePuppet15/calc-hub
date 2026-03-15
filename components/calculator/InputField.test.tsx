import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { InputField } from "./InputField";

const numberInput = {
  name: "amount",
  label: "Amount",
  type: "number" as const,
  default: 100,
  min: 0,
  max: 1000,
  step: 1,
  unit: "$",
};

const selectInput = {
  name: "period",
  label: "Period",
  type: "select" as const,
  default: "monthly",
  options: [
    { label: "Monthly", value: "monthly" },
    { label: "Yearly", value: "yearly" },
  ],
};

const sliderInput = {
  name: "rate",
  label: "Rate",
  type: "slider" as const,
  default: 5,
  min: 0,
  max: 20,
  step: 0.5,
  unit: "%",
};

const radioInput = {
  name: "gender",
  label: "Gender",
  type: "radio" as const,
  default: "male",
  options: [
    { label: "Male", value: "male" },
    { label: "Female", value: "female" },
  ],
};

describe("InputField", () => {
  // --- Number input ---
  describe("Number input", () => {
    it("renders with label", () => {
      render(<InputField input={numberInput} value={100} onChange={vi.fn()} />);
      expect(screen.getByLabelText("Amount")).toBeInTheDocument();
    });

    it("displays the current value", () => {
      render(<InputField input={numberInput} value={250} onChange={vi.fn()} />);
      expect(screen.getByLabelText("Amount")).toHaveValue(250);
    });

    it("calls onChange when value changes", () => {
      const onChange = vi.fn();
      render(<InputField input={numberInput} value={100} onChange={onChange} />);
      fireEvent.change(screen.getByLabelText("Amount"), {
        target: { value: "500" },
      });
      expect(onChange).toHaveBeenCalledWith("amount", 500);
    });

    it("shows unit indicator", () => {
      render(<InputField input={numberInput} value={100} onChange={vi.fn()} />);
      expect(screen.getByText("$")).toBeInTheDocument();
    });

    it("shows error with role='alert'", () => {
      render(
        <InputField
          input={numberInput}
          value={-1}
          error="Must be positive"
          onChange={vi.fn()}
        />
      );
      const alert = screen.getByRole("alert");
      expect(alert).toHaveTextContent("Must be positive");
    });
  });

  // --- Select input ---
  describe("Select input", () => {
    it("renders all options", () => {
      render(
        <InputField
          input={selectInput}
          value="monthly"
          onChange={vi.fn()}
        />
      );
      expect(screen.getByRole("option", { name: "Monthly" })).toBeInTheDocument();
      expect(screen.getByRole("option", { name: "Yearly" })).toBeInTheDocument();
    });

    it("selects the default value", () => {
      render(
        <InputField
          input={selectInput}
          value="monthly"
          onChange={vi.fn()}
        />
      );
      expect(screen.getByLabelText("Period")).toHaveValue("monthly");
    });

    it("fires onChange on selection", () => {
      const onChange = vi.fn();
      render(
        <InputField input={selectInput} value="monthly" onChange={onChange} />
      );
      fireEvent.change(screen.getByLabelText("Period"), {
        target: { value: "yearly" },
      });
      expect(onChange).toHaveBeenCalledWith("period", "yearly");
    });
  });

  // --- Slider input ---
  describe("Slider input", () => {
    it("has correct aria attributes", () => {
      render(<InputField input={sliderInput} value={5} onChange={vi.fn()} />);
      const slider = screen.getByRole("slider");
      expect(slider).toHaveAttribute("aria-valuemin", "0");
      expect(slider).toHaveAttribute("aria-valuemax", "20");
      expect(slider).toHaveAttribute("aria-valuenow", "5");
    });

    it("shows value with unit", () => {
      render(<InputField input={sliderInput} value={5} onChange={vi.fn()} />);
      expect(screen.getByText("5 %")).toBeInTheDocument();
    });

    it("increments on ArrowRight", () => {
      const onChange = vi.fn();
      render(<InputField input={sliderInput} value={5} onChange={onChange} />);
      fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowRight" });
      expect(onChange).toHaveBeenCalledWith("rate", 5.5);
    });

    it("decrements on ArrowLeft", () => {
      const onChange = vi.fn();
      render(<InputField input={sliderInput} value={5} onChange={onChange} />);
      fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowLeft" });
      expect(onChange).toHaveBeenCalledWith("rate", 4.5);
    });

    it("respects min bound", () => {
      const onChange = vi.fn();
      render(<InputField input={sliderInput} value={0} onChange={onChange} />);
      fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowLeft" });
      expect(onChange).not.toHaveBeenCalled();
    });

    it("respects max bound", () => {
      const onChange = vi.fn();
      render(<InputField input={sliderInput} value={20} onChange={onChange} />);
      fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowRight" });
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  // --- Radio input ---
  describe("Radio input", () => {
    it("renders all options", () => {
      render(
        <InputField input={radioInput} value="male" onChange={vi.fn()} />
      );
      expect(screen.getByText("Male")).toBeInTheDocument();
      expect(screen.getByText("Female")).toBeInTheDocument();
    });

    it("marks selected option as aria-checked", () => {
      render(
        <InputField input={radioInput} value="male" onChange={vi.fn()} />
      );
      const radios = screen.getAllByRole("radio");
      expect(radios[0]).toHaveAttribute("aria-checked", "true");
      expect(radios[1]).toHaveAttribute("aria-checked", "false");
    });

    it("fires onChange on click", () => {
      const onChange = vi.fn();
      render(
        <InputField input={radioInput} value="male" onChange={onChange} />
      );
      fireEvent.click(screen.getByText("Female"));
      expect(onChange).toHaveBeenCalledWith("gender", "female");
    });

    it("has radiogroup with aria-label", () => {
      render(
        <InputField input={radioInput} value="male" onChange={vi.fn()} />
      );
      const group = screen.getByRole("radiogroup");
      expect(group).toHaveAttribute("aria-label", "Gender");
    });
  });

  // --- Accessibility ---
  describe("Accessibility", () => {
    it("links number label via htmlFor/id", () => {
      render(<InputField input={numberInput} value={100} onChange={vi.fn()} />);
      const input = screen.getByLabelText("Amount");
      expect(input).toHaveAttribute("id", "amount");
    });

    it("links select label via htmlFor/id", () => {
      render(
        <InputField input={selectInput} value="monthly" onChange={vi.fn()} />
      );
      const select = screen.getByLabelText("Period");
      expect(select).toHaveAttribute("id", "period");
    });

    it("number error uses aria-describedby", () => {
      render(
        <InputField
          input={numberInput}
          value={-1}
          error="Invalid"
          onChange={vi.fn()}
        />
      );
      const input = screen.getByLabelText("Amount");
      expect(input).toHaveAttribute("aria-describedby", "amount-error");
      expect(screen.getByRole("alert")).toHaveAttribute("id", "amount-error");
    });

    it("slider error uses aria-describedby", () => {
      render(
        <InputField
          input={sliderInput}
          value={5}
          error="Too low"
          onChange={vi.fn()}
        />
      );
      const slider = screen.getByRole("slider");
      expect(slider).toHaveAttribute("aria-describedby", "rate-error");
    });
  });
});
