import type { BreakdownColumn, BreakdownRow } from "@/types/calculator";
import { formatResult } from "@/lib/format";

interface ResultTableProps {
  columns: BreakdownColumn[];
  rows: BreakdownRow[];
  maxRows?: number;
}

export function ResultTable({ columns, rows, maxRows = 12 }: ResultTableProps) {
  const displayRows = rows.slice(0, maxRows);
  const hasMore = rows.length > maxRows;

  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-border">
            {columns.map((col) => (
              <th
                key={col.key}
                className="py-1.5 px-2 text-left text-text-secondary font-semibold"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {displayRows.map((row, i) => (
            <tr key={i} className="border-b border-border/50">
              {columns.map((col) => (
                <td key={col.key} className="py-1.5 px-2 text-text-body">
                  {row[col.key] !== undefined
                    ? formatResult(row[col.key], col.format)
                    : "\u2014"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {hasMore && (
        <p className="text-xs text-text-secondary text-center mt-2">
          Showing {maxRows} of {rows.length} rows
        </p>
      )}
    </div>
  );
}
