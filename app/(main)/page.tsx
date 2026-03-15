import Link from "next/link";
import { getCategories, getCalculatorsByCategory } from "@/lib/registry";

const categoryMeta: Record<string, { emoji: string; name: string; color: string }> = {
  finance: { emoji: "\uD83D\uDCB0", name: "Finance", color: "border-cat-finance/30" },
  health: { emoji: "\u2764\uFE0F", name: "Health", color: "border-cat-health/30" },
  math: { emoji: "\uD83D\uDCD0", name: "Math", color: "border-cat-math/30" },
  date: { emoji: "\uD83D\uDCC5", name: "Date & Time", color: "border-cat-date/30" },
  lifestyle: { emoji: "\uD83C\uDFE0", name: "Lifestyle", color: "border-cat-lifestyle/30" },
};

const popular = [
  { name: "Mortgage", href: "/finance/mortgage-calculator" },
  { name: "BMI", href: "/health/bmi-calculator" },
  { name: "Percentage", href: "/math/percentage-calculator" },
  { name: "Tip", href: "/finance/tip-calculator" },
  { name: "Age", href: "/date/age-calculator" },
];

export default function HomePage() {
  const categories = getCategories();

  return (
    <>
      {/* Hero */}
      <section className="text-center py-10">
        <h1 className="text-3xl font-bold text-text-primary mb-2">
          Every calculator you&apos;ll ever need
        </h1>
        <p className="text-text-secondary text-sm mb-6">
          Fast, free, no sign-up. 50+ tools for finance, health, math & more.
        </p>

        {/* Popular tags */}
        <div className="flex gap-2 flex-wrap justify-center">
          {popular.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className="bg-bg-elevated border border-border px-3 py-1
                rounded-pill text-xs text-accent hover:text-accent-hover
                transition-colors"
            >
              {p.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Category grid */}
      <section className="mb-10">
        <h2 className="text-xs font-bold uppercase tracking-widest text-text-secondary mb-3">
          Categories
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {categories.map((cat) => {
            const meta = categoryMeta[cat];
            if (!meta) return null;
            const calcs = getCalculatorsByCategory(cat);
            return (
              <Link
                key={cat}
                href={`/${cat}`}
                className={`bg-bg-elevated border ${meta.color} rounded-card p-3
                  hover:border-border-active transition-colors`}
              >
                <div className="text-xl mb-1">{meta.emoji}</div>
                <div className="text-sm font-bold text-text-primary">{meta.name}</div>
                <div className="text-xs text-text-secondary">{calcs.length} calculator{calcs.length !== 1 ? "s" : ""}</div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Full directory */}
      <section>
        <h2 className="text-xs font-bold uppercase tracking-widest text-text-secondary mb-4">
          All Calculators
        </h2>
        {categories.map((cat) => {
          const meta = categoryMeta[cat];
          if (!meta) return null;
          const calcs = getCalculatorsByCategory(cat);
          return (
            <div key={cat} className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-bold text-text-primary">
                  {meta.emoji} {meta.name}
                </h3>
                <Link href={`/${cat}`} className="text-xs text-text-secondary hover:text-text-body">
                  See all &rarr;
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {calcs.map((calc) => (
                  <Link
                    key={calc.slug}
                    href={`/${calc.category}/${calc.slug}`}
                    className="bg-bg-elevated px-3 py-1.5 rounded text-xs
                      text-text-body hover:text-accent transition-colors"
                  >
                    {calc.name}
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
}
