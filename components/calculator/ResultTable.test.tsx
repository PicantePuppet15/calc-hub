import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ResultTable } from "./ResultTable";
import type { BreakdownColumn, BreakdownRow } from "@/types/calculator";

const columns: BreakdownColumn[] = [
  { key: "year", label: "Year", format: "number" },
  { key: "balance", label: "Balance", format: "currency" },
  { key: "interest", label: "Interest", format: "currency" },
];

const rows: BreakdownRow[] = Array.from({ length: 20 }, (_, i) => ({
  year: i + 1,
  balance: 1000 * (i + 1),
  interest: 50 * (i + 1),
}));

describe("ResultTable", () => {
  it("renders column headers", () => {
    render(<ResultTable columns={columns} rows={rows.slice(0, 3)} />);
    expect(screen.getByText("Year")).toBeInTheDocument();
    expect(screen.getByText("Balance")).toBeInTheDocument();
    expect(screen.getByText("Interest")).toBeInTheDocument();
  });

  it("renders all rows with formatted values", () => {
    const threeRows = rows.slice(0, 3);
    render(<ResultTable columns={columns} rows={threeRows} />);
    expect(screen.getByText("$1,000.00")).toBeInTheDocument();
    expect(screen.getByText("$2,000.00")).toBeInTheDocument();
    expect(screen.getByText("$3,000.00")).toBeInTheDocument();
  });

  it("handles empty rows", () => {
    const { container } = render(<ResultTable columns={columns} rows={[]} />);
    const tbody = container.querySelector("tbody");
    expect(tbody).toBeInTheDocument();
    expect(tbody!.children).toHaveLength(0);
  });

  it("truncates beyond maxRows and shows count message", () => {
    render(<ResultTable columns={columns} rows={rows} maxRows={12} />);
    expect(screen.getByText("Showing 12 of 20 rows")).toBeInTheDocument();
    // Should have exactly 12 body rows
    const tbodyRows = screen.getAllByRole("row").length - 1; // minus header
    expect(tbodyRows).toBe(12);
  });

  it("shows em-dash for missing values", () => {
    const sparseRows: BreakdownRow[] = [{ year: 1 }]; // balance and interest missing
    const { container } = render(
      <ResultTable columns={columns} rows={sparseRows} />
    );
    const cells = container.querySelectorAll("td");
    // year=1, balance=\u2014, interest=\u2014
    const emDashes = Array.from(cells).filter(
      (td) => td.textContent === "\u2014"
    );
    expect(emDashes).toHaveLength(2);
  });
});
