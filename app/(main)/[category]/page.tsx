import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getCategories, getCalculatorsByCategory } from "@/lib/registry";
import { generateBreadcrumbJsonLd } from "@/lib/seo";

const categoryMeta: Record<string, { emoji: string; title: string; description: string }> = {
  finance: { emoji: "\uD83D\uDCB0", title: "Finance & Money", description: "Calculators for loans, investments, savings, and more." },
  health: { emoji: "\u2764\uFE0F", title: "Health & Fitness", description: "Calculators for BMI, calories, body composition, and nutrition." },
  math: { emoji: "\uD83D\uDCD0", title: "Math & Education", description: "Calculators for percentages, GPA, statistics, and formulas." },
  date: { emoji: "\uD83D\uDCC5", title: "Date & Time", description: "Calculators for age, date differences, time zones, and countdowns." },
  lifestyle: { emoji: "\uD83C\uDFE0", title: "Everyday / Lifestyle", description: "Converters and calculators for daily life." },
};

interface PageProps {
  params: Promise<{ category: string }>;
}

export async function generateStaticParams() {
  return getCategories().map((c) => ({ category: c }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category } = await params;
  const meta = categoryMeta[category];
  if (!meta) return {};
  return {
    title: `${meta.title} Calculators - Free Online Tools | CalcHub`,
    description: meta.description,
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { category } = await params;
  const meta = categoryMeta[category];
  if (!meta) notFound();

  const calcs = getCalculatorsByCategory(category);
  if (calcs.length === 0) notFound();

  const breadcrumbJsonLd = generateBreadcrumbJsonLd(category);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="mb-3">
        <ol className="flex text-xs text-text-secondary gap-1">
          <li><a href="/" className="text-accent hover:text-accent-hover">Home</a></li>
          <li className="before:content-['\u203A'] before:mx-1 text-text-body">{meta.title}</li>
        </ol>
      </nav>

      <h1 className="text-2xl font-bold text-text-primary mb-1">
        {meta.emoji} {meta.title}
      </h1>
      <p className="text-sm text-text-secondary mb-6">{meta.description}</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {calcs.map((calc) => (
          <Link
            key={calc.slug}
            href={`/${calc.category}/${calc.slug}`}
            className="bg-bg-surface border border-border rounded-card p-4
              hover:border-border-active transition-colors group"
          >
            <h2 className="text-sm font-semibold text-text-primary group-hover:text-accent transition-colors">
              {calc.name}
            </h2>
            <p className="text-xs text-text-secondary mt-1">{calc.description}</p>
            <span className="text-[10px] text-text-dim mt-2 inline-block uppercase tracking-wide">
              {calc.tier}
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
