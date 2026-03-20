"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import type {
  CalculatorConfig,
  CalculateResult,
} from "@/types/calculator";
import { InputField } from "./InputField";
import { ResultCard } from "./ResultCard";
import { ResultTable } from "./ResultTable";
import { ResultChart } from "./ResultChart";
import { CalculatorErrorBoundary } from "./ErrorBoundary";

interface CalculatorShellProps {
  config: CalculatorConfig;
}

function parseParamValue(
  raw: string | null,
  input: CalculatorConfig["inputs"][number],
): number | string {
  if (raw === null) return input.default;

  if (input.type === "select" || input.type === "radio") {
    const valid = input.options?.find((o) => String(o.value) === raw);
    return valid ? valid.value : input.default;
  }

  const num = parseFloat(raw);
  if (isNaN(num)) return input.default;
  if (input.min !== undefined && num < input.min) return input.min;
  if (input.max !== undefined && num > input.max) return input.max;
  return num;
}

export function CalculatorShell({ config }: CalculatorShellProps) {
  const searchParams = useSearchParams();

  const [values, setValues] = useState<Record<string, number | string>>(() => {
    const initial: Record<string, number | string> = {};
    for (const input of config.inputs) {
      initial[input.name] = parseParamValue(
        searchParams.get(input.name),
        input,
      );
    }
    return initial;
  });

  const [result, setResult] = useState<CalculateResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [calcError, setCalcError] = useState(false);
  const valuesRef = useRef(values);
  valuesRef.current = values;

  // Auto-calculate on load if URL has params
  useEffect(() => {
    const hasParams = config.inputs.some((i) => searchParams.has(i.name));
    if (hasParams) {
      doCalculate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = useCallback((name: string, value: number | string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  // Use ref to avoid stale closure in useEffect
  const doCalculate = useCallback(() => {
    const currentValues = valuesRef.current;
    if (config.validate) {
      const validationErrors = config.validate(currentValues);
      if (validationErrors) {
        setErrors(validationErrors);
        return;
      }
    }
    setErrors({});

    try {
      const calcResult = config.calculate(currentValues);
      setResult(calcResult);
      setCalcError(false);

      const params = new URLSearchParams();
      for (const input of config.inputs) {
        params.set(input.name, String(currentValues[input.name]));
      }
      window.history.replaceState(null, "", `?${params.toString()}`);
    } catch {
      setCalcError(true);
      setResult(null);
    }
  }, [config]);

  const handleCalculate = useCallback(() => {
    doCalculate();
  }, [doCalculate]);

  const handleCopyLink = useCallback(() => {
    navigator.clipboard.writeText(window.location.href);
  }, []);

  return (
    <div className="bg-bg-surface border border-border rounded-card overflow-hidden">
      {/* Inputs */}
      <div className="p-4 flex flex-col gap-4">
        {config.inputs.map((input) => (
          <InputField
            key={input.name}
            input={input}
            value={values[input.name]}
            error={errors[input.name]}
            onChange={handleChange}
          />
        ))}

        <button
          id="calculate-button"
          type="button"
          onClick={handleCalculate}
          className="w-full py-2.5 rounded-input bg-accent hover:bg-accent-hover
            text-white font-bold text-sm transition-colors mt-2"
        >
          Calculate
        </button>
      </div>

      {/* Results — wrapped in ErrorBoundary to catch render-phase errors */}
      <CalculatorErrorBoundary>
        {calcError && (
          <div className="px-4 pb-4">
            <p className="text-sm text-error text-center">
              Something went wrong with this calculation. Try adjusting your
              inputs.
            </p>
          </div>
        )}

        {result && !calcError && (
          <>
            <ResultCard results={config.results} data={result} />

            {config.tier !== "simple" &&
              result.breakdown &&
              config.breakdownColumns && (
                <div className="px-4 pb-2">
                  <ResultTable
                    columns={config.breakdownColumns}
                    rows={result.breakdown}
                  />
                </div>
              )}

            {config.tier === "complex" &&
              result.chartData &&
              config.chartConfig && (
                <div className="px-4 pb-2">
                  <ResultChart data={result.chartData} config={config.chartConfig} />
                </div>
              )}

            {/* Share buttons */}
            <div className="flex gap-2 px-4 pb-4">
              <button
                id="copy-link-button"
                type="button"
                onClick={handleCopyLink}
                className="flex-1 py-1.5 rounded-input bg-bg-elevated border
                  border-border text-text-secondary text-xs hover:text-text-body
                  transition-colors"
              >
                Copy Link
              </button>
            </div>
          </>
        )}
      </CalculatorErrorBoundary>
    </div>
  );
}
