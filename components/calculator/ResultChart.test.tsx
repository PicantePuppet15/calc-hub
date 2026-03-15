import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: any) => (
    <div data-testid="chart-container">{children}</div>
  ),
  LineChart: ({ children }: any) => (
    <div data-testid="line-chart">{children}</div>
  ),
  AreaChart: ({ children }: any) => (
    <div data-testid="area-chart">{children}</div>
  ),
  BarChart: ({ children }: any) => (
    <div data-testid="bar-chart">{children}</div>
  ),
  Line: () => <div data-testid="line" />,
  Area: () => <div data-testid="area" />,
  Bar: () => <div data-testid="bar" />,
  XAxis: () => null,
  YAxis: () => null,
  Tooltip: () => null,
  CartesianGrid: () => null,
}));

import { ResultChart } from "./ResultChart";
import type { ChartDataPoint, ChartConfig } from "@/types/calculator";

const sampleData: ChartDataPoint[] = [
  { x: 1, y: 100 },
  { x: 2, y: 200 },
  { x: 3, y: 300 },
];

const lineConfig: ChartConfig = {
  type: "line",
  xLabel: "Year",
  yLabel: "Balance",
  yFormat: "currency",
};

const areaConfig: ChartConfig = {
  type: "area",
  xLabel: "Year",
  yLabel: "Balance",
  yFormat: "currency",
};

const barConfig: ChartConfig = {
  type: "bar",
  xLabel: "Year",
  yLabel: "Balance",
  yFormat: "currency",
};

describe("ResultChart", () => {
  it("renders a line chart", () => {
    render(<ResultChart data={sampleData} config={lineConfig} />);
    expect(screen.getByTestId("line-chart")).toBeInTheDocument();
    expect(screen.queryByTestId("area-chart")).not.toBeInTheDocument();
    expect(screen.queryByTestId("bar-chart")).not.toBeInTheDocument();
  });

  it("renders an area chart", () => {
    render(<ResultChart data={sampleData} config={areaConfig} />);
    expect(screen.getByTestId("area-chart")).toBeInTheDocument();
    expect(screen.queryByTestId("line-chart")).not.toBeInTheDocument();
  });

  it("renders a bar chart", () => {
    render(<ResultChart data={sampleData} config={barConfig} />);
    expect(screen.getByTestId("bar-chart")).toBeInTheDocument();
    expect(screen.queryByTestId("line-chart")).not.toBeInTheDocument();
  });

  it("renders with empty data without crashing", () => {
    render(<ResultChart data={[]} config={lineConfig} />);
    expect(screen.getByTestId("chart-container")).toBeInTheDocument();
  });
});
