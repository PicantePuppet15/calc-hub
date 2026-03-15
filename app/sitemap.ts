import type { MetadataRoute } from "next";
import { getAllCalculators, getCategories } from "@/lib/registry";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://calchub.io";
  const calcs = getAllCalculators();
  const categories = getCategories();

  const staticPages = [
    { url: baseUrl, changeFrequency: "weekly" as const, priority: 1.0 },
    { url: `${baseUrl}/tools`, changeFrequency: "weekly" as const, priority: 0.8 },
    { url: `${baseUrl}/privacy`, changeFrequency: "yearly" as const, priority: 0.2 },
    { url: `${baseUrl}/terms`, changeFrequency: "yearly" as const, priority: 0.2 },
  ];

  const categoryPages = categories.map((cat) => ({
    url: `${baseUrl}/${cat}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const calcPages = calcs.map((calc) => ({
    url: `${baseUrl}/${calc.category}/${calc.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  return [...staticPages, ...categoryPages, ...calcPages];
}
