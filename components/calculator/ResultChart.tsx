"use client";

import type { ChartDataPoint, ChartConfig } from "@/types/calculator";
import { formatResult } from "@/lib/format";
import {
  ResponsiveContainer,
  LineChart,
  AreaChart,
  BarChart,
  Line,
  Area,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface ResultChartProps {
  data: ChartDataPoint[];
  config: ChartConfig;
}

export function ResultChart({ data, config }: ResultChartProps) {
  const chartColor = "var(--color-accent)";

  const commonProps = {
    data,
    margin: { top: 5, right: 5, bottom: 5, left: 5 },
  };

  const xAxisProps = {
    dataKey: "x" as const,
    tick: { fill: "#808080", fontSize: 10 },
    tickFormatter: config.xFormat
      ? (v: number | string) => formatResult(v, config.xFormat!)
      : undefined,
  };

  const yAxisProps = {
    tick: { fill: "#808080", fontSize: 10 },
    tickFormatter: (v: number) => formatResult(v, config.yFormat),
    width: 60,
  };

  const tooltipProps = {
    contentStyle: {
      background: "#12121e",
      border: "1px solid #2a2a3a",
      borderRadius: "6px",
      fontSize: "12px",
    },
    labelStyle: { color: "#808080" },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    formatter: ((v: any) => [formatResult(Number(v ?? 0), config.yFormat), config.yLabel]) as never,
  };

  const gridProps = {
    strokeDasharray: "3 3",
    stroke: "#2a2a3a",
  };

  return (
    <div className="mt-3 h-48">
      <ResponsiveContainer width="100%" height="100%">
        {config.type === "bar" ? (
          <BarChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            <Tooltip {...tooltipProps} />
            <Bar dataKey="y" fill={chartColor} radius={[4, 4, 0, 0]} />
          </BarChart>
        ) : config.type === "area" ? (
          <AreaChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            <Tooltip {...tooltipProps} />
            <Area
              type="monotone"
              dataKey="y"
              stroke={chartColor}
              fill={chartColor}
              fillOpacity={0.15}
            />
          </AreaChart>
        ) : (
          <LineChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            <Tooltip {...tooltipProps} />
            <Line
              type="monotone"
              dataKey="y"
              stroke={chartColor}
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
