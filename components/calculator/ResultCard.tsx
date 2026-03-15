import type { CalculatorResult, CalculateResult } from "@/types/calculator";
import { formatResult } from "@/lib/format";

interface ResultCardProps {
  results: CalculatorResult[];
  data: CalculateResult;
}

export function ResultCard({ results, data }: ResultCardProps) {
  const primary = results.find((r) => r.primary);
  const secondary = results.filter((r) => !r.primary);

  const gridCols =
    secondary.length === 1
      ? "grid-cols-1"
      : secondary.length === 2
      ? "grid-cols-2"
      : "grid-cols-1 sm:grid-cols-2 md:grid-cols-3";

  return (
    <div aria-live="polite" aria-atomic="true">
      {primary && (
        <div className="text-center mb-6">
          <p className="text-sm text-text-body mb-1">{primary.label}</p>
          <p
            className="text-7xl font-bold"
            style={{ color: primary.color ?? "var(--color-accent-result)" }}
          >
            {formatResult(data.values[primary.name] ?? "", primary.format)}
          </p>
        </div>
      )}

      {secondary.length > 0 && (
        <div className={`grid ${gridCols} gap-4`}>
          {secondary.map((result) => (
            <div
              key={result.name}
              className="bg-bg-elevated rounded-card p-4 text-center"
            >
              <p className="text-xs text-text-secondary mb-1">{result.label}</p>
              <p
                className="text-xl font-semibold"
                style={{ color: result.color ?? "var(--color-accent-result)" }}
              >
                {formatResult(data.values[result.name] ?? "", result.format)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
