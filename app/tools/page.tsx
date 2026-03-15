import Link from "next/link";
import type { Metadata } from "next";
import { getAllCalculators } from "@/lib/registry";

export const metadata: Metadata = {
  title: "All Calculators - Free Online Tools",
  description: "Browse all free online calculators on CalcHub. Finance, health, math, date, and lifestyle tools.",
};

export default function ToolsPage() {
  const calcs = getAllCalculators();
  const byCategory = calcs.reduce(
    (acc, c) => {
      (acc[c.category] = acc[c.category] || []).push(c);
      return acc;
    },
    {} as Record<string, typeof calcs>,
  );

  return (
    <>
      <h1 className="text-2xl font-bold text-text-primary mb-1">
        All Calculators
      </h1>
      <p className="text-sm text-text-secondary mb-6">
        {calcs.length} free online calculators across {Object.keys(byCategory).length} categories.
      </p>

      {Object.entries(byCategory).map(([category, items]) => (
        <div key={category} className="mb-6">
          <h2 className="text-sm font-bold text-text-primary mb-2 capitalize">
            {category}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {items.map((calc) => (
              <Link
                key={calc.slug}
                href={`/${calc.category}/${calc.slug}`}
                className="bg-bg-surface border border-border rounded-card p-3
                  hover:border-border-active transition-colors group"
              >
                <div className="text-sm font-semibold text-text-primary group-hover:text-accent transition-colors">
                  {calc.name}
                </div>
                <div className="text-xs text-text-secondary mt-0.5">{calc.description}</div>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
