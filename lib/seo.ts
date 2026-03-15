import type { CalculatorConfig } from "@/types/calculator";

export function generateWebApplicationJsonLd(config: CalculatorConfig) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: config.name,
    description: config.description,
    url: `https://calchub.io/${config.category}/${config.slug}`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}

export function generateBreadcrumbJsonLd(
  category: string,
  calcName?: string,
) {
  const items = [
    { name: "Home", url: "https://calchub.io" },
    {
      name: category.charAt(0).toUpperCase() + category.slice(1),
      url: `https://calchub.io/${category}`,
    },
  ];

  if (calcName) {
    items.push({ name: calcName, url: "" });
  }

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      ...(item.url ? { item: item.url } : {}),
    })),
  };
}
