import Link from "next/link";

const popularCalcs = [
  { name: "Percentage", href: "/math/percentage-calculator" },
  { name: "BMI", href: "/health/bmi-calculator" },
  { name: "Mortgage", href: "/finance/mortgage-calculator" },
  { name: "Tip", href: "/finance/tip-calculator" },
  { name: "Age", href: "/date/age-calculator" },
];

const categories = [
  { name: "Finance", href: "/finance" },
  { name: "Health", href: "/health" },
  { name: "Math", href: "/math" },
  { name: "Date & Time", href: "/date" },
  { name: "Lifestyle", href: "/lifestyle" },
];

export default function NotFound() {
  return (
    <div className="text-center py-16">
      <h1 className="text-4xl font-bold text-text-primary mb-2">404</h1>
      <p className="text-text-secondary mb-6">
        Calculator not found. Try one of these popular tools or browse by
        category.
      </p>

      <div className="flex gap-2 flex-wrap justify-center mb-6">
        {popularCalcs.map((calc) => (
          <Link
            key={calc.href}
            href={calc.href}
            className="bg-bg-elevated border border-border px-3 py-1.5
              rounded-pill text-xs text-accent hover:text-accent-hover
              transition-colors"
          >
            {calc.name}
          </Link>
        ))}
      </div>

      <div className="flex gap-2 flex-wrap justify-center mb-6">
        {categories.map((cat) => (
          <Link
            key={cat.href}
            href={cat.href}
            className="text-xs text-text-secondary hover:text-text-body transition-colors"
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <div className="flex gap-3 justify-center">
        <Link
          href="/"
          id="go-home-button"
          className="px-4 py-2 rounded-input bg-accent text-white text-sm font-semibold hover:bg-accent-hover transition-colors"
        >
          Go Home
        </Link>
        <Link
          href="/tools"
          id="all-calculators-button"
          className="px-4 py-2 rounded-input bg-bg-elevated border border-border text-text-body text-sm hover:text-accent transition-colors"
        >
          All Calculators
        </Link>
      </div>
    </div>
  );
}
