import Link from "next/link";
import type { RegistryEntry } from "@/types/calculator";

interface RelatedCalculatorsProps {
  calculators: RegistryEntry[];
}

export function RelatedCalculators({ calculators }: RelatedCalculatorsProps) {
  if (calculators.length === 0) return null;

  return (
    <div className="mt-6">
      <h2 className="text-sm font-semibold text-text-primary mb-2">
        Related Calculators
      </h2>
      <div className="flex gap-2 flex-wrap">
        {calculators.map((calc) => (
          <Link
            key={calc.slug}
            href={`/${calc.category}/${calc.slug}`}
            className="bg-bg-elevated border border-border px-3 py-1.5
              rounded-pill text-xs text-accent hover:text-accent-hover
              transition-colors"
          >
            {calc.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
