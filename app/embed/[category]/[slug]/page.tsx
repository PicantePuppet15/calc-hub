import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getAllCalculators, getCalculatorBySlug } from "@/lib/registry";
import { CalculatorLoader } from "@/components/calculator/CalculatorLoader";

interface PageProps {
  params: Promise<{ category: string; slug: string }>;
}

export async function generateStaticParams() {
  return getAllCalculators().map((c) => ({ category: c.category, slug: c.slug }));
}

export async function generateMetadata() {
  return { robots: { index: false, follow: false } };
}

export default async function EmbedPage({ params }: PageProps) {
  const { category, slug } = await params;
  const config = getCalculatorBySlug(slug);
  if (!config || config.category !== category) notFound();

  return (
    <div className="p-4 bg-bg-primary min-h-screen">
      <Suspense fallback={null}>
        <CalculatorLoader slug={config.slug} />
      </Suspense>
      <p className="text-center text-xs text-text-dim mt-3">
        Powered by{" "}
        <a
          href={`https://calchub.io/${config.category}/${config.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent hover:text-accent-hover"
        >
          CalcHub
        </a>
      </p>
    </div>
  );
}
