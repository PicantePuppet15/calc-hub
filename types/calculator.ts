export type InputType = "number" | "select" | "slider" | "radio";
export type Tier = "simple" | "medium" | "complex";
export type ResultFormat = "currency" | "percentage" | "number" | "duration" | "date" | "text";

export interface InputOption {
  label: string;
  value: string | number;
}

export interface CalculatorInput {
  name: string;
  label: string;
  type: InputType;
  default: number | string;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: InputOption[];
  placeholder?: string;
}

export interface CalculatorResult {
  name: string;
  label: string;
  format: ResultFormat;
  primary?: boolean;
  color?: string;
}

export interface BreakdownColumn {
  key: string;
  label: string;
  format: ResultFormat;
}

export interface BreakdownRow {
  [key: string]: number | string;
}

export interface ChartDataPoint {
  x: number | string;
  y: number;
  label?: string;
}

export interface CalculateResult {
  values: Record<string, number | string>;
  breakdown?: BreakdownRow[];
  chartData?: ChartDataPoint[];
}

export interface ChartConfig {
  type: "line" | "area" | "bar";
  xLabel: string;
  yLabel: string;
  xFormat?: ResultFormat;
  yFormat: ResultFormat;
}

export interface CalculatorConfig {
  name: string;
  slug: string;
  category: string;
  tier: Tier;
  description: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  inputs: CalculatorInput[];
  results: CalculatorResult[];
  breakdownColumns?: BreakdownColumn[];
  chartConfig?: ChartConfig;
  calculate: (inputs: Record<string, number | string>) => CalculateResult;
  validate?: (inputs: Record<string, number | string>) => Record<string, string> | null;
  relatedCalculators: string[];
}

export interface RegistryEntry {
  name: string;
  slug: string;
  category: string;
  tier: Tier;
  description: string;
  keywords: string[];
}
