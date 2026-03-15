import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllCalculators, getCalculatorBySlug } from "@/lib/registry";
import { generateWebApplicationJsonLd, generateBreadcrumbJsonLd } from "@/lib/seo";
import { CalculatorLoader } from "@/components/calculator/CalculatorLoader";
import { RelatedCalculators } from "@/components/content/RelatedCalculators";

interface PageProps {
  params: Promise<{ category: string; slug: string }>;
}

export async function generateStaticParams() {
  const calcs = getAllCalculators();
  return calcs.map((c) => ({ category: c.category, slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const config = getCalculatorBySlug(slug);
  if (!config) return {};

  return {
    title: config.metaTitle,
    description: config.metaDescription,
    keywords: config.keywords,
    alternates: {
      canonical: `/${config.category}/${config.slug}`,
    },
    openGraph: {
      title: config.metaTitle,
      description: config.metaDescription,
      type: "website",
    },
  };
}

export default async function CalculatorPage({ params }: PageProps) {
  const { category, slug } = await params;
  const config = getCalculatorBySlug(slug);

  if (!config || config.category !== category) {
    notFound();
  }

  // Dynamic import of MDX content
  let Content: React.ComponentType | null = null;
  try {
    const mod = await import(
      `@/calculators/${config.category}/${config.slug}/content.mdx`
    );
    Content = mod.default;
  } catch {
    // No content file — calculator still renders
  }

  // Get related calculators
  const allCalcs = getAllCalculators();
  const related = config.relatedCalculators
    .map((relatedSlug) => allCalcs.find((c) => c.slug === relatedSlug))
    .filter(Boolean)
    .map((c) => ({
      name: c!.name,
      slug: c!.slug,
      category: c!.category,
      tier: c!.tier,
      description: c!.description,
      keywords: c!.keywords,
    }));

  const webAppJsonLd = generateWebApplicationJsonLd(config);
  const breadcrumbJsonLd = generateBreadcrumbJsonLd(config.category, config.name);

  return (
    <article>
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-3">
        <ol className="flex text-xs text-text-secondary gap-1">
          <li><a href="/" className="text-accent hover:text-accent-hover">Home</a></li>
          <li className="before:content-['›'] before:mx-1">
            <a href={`/${config.category}`} className="text-accent hover:text-accent-hover">
              {config.category.charAt(0).toUpperCase() + config.category.slice(1)}
            </a>
          </li>
          <li className="before:content-['›'] before:mx-1 text-text-body">
            {config.name}
          </li>
        </ol>
      </nav>

      {/* Title */}
      <h1 className="text-2xl font-bold text-text-primary mb-1">
        {config.name}
      </h1>
      <p className="text-sm text-text-secondary mb-4">{config.description}</p>

      {/* Calculator */}
      <Suspense fallback={null}>
        <CalculatorLoader slug={config.slug} />
      </Suspense>

      {/* MDX Content */}
      {Content && (
        <div className="mt-8 prose prose-invert prose-sm max-w-none">
          <Content />
        </div>
      )}

      {/* Related */}
      <RelatedCalculators calculators={related} />
    </article>
  );
}
