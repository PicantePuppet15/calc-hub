// @vitest-environment node
import { describe, it, expect } from "vitest";
import type { CalculatorConfig } from "@/types/calculator";
import {
  generateWebApplicationJsonLd,
  generateBreadcrumbJsonLd,
} from "./seo";

const mockConfig = {
  name: "Test Calculator",
  slug: "test-calculator",
  category: "finance",
  description: "A test",
} as CalculatorConfig;

describe("generateWebApplicationJsonLd", () => {
  it("returns valid JSON-LD structure with correct @context and @type", () => {
    const result = generateWebApplicationJsonLd(mockConfig);
    expect(result["@context"]).toBe("https://schema.org");
    expect(result["@type"]).toBe("WebApplication");
  });

  it("builds correct URL from category and slug", () => {
    const result = generateWebApplicationJsonLd(mockConfig);
    expect(result.url).toBe("https://calchub.io/finance/test-calculator");
  });

  it("includes a free offer", () => {
    const result = generateWebApplicationJsonLd(mockConfig);
    expect(result.offers).toEqual({
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    });
  });

  it("produces valid JSON when serialized", () => {
    const result = generateWebApplicationJsonLd(mockConfig);
    const json = JSON.stringify(result);
    expect(() => JSON.parse(json)).not.toThrow();
  });

  it("handles special characters in name and description", () => {
    const config = {
      ...mockConfig,
      name: 'Loan & "Mortgage" Calculator',
      description: "Calculates <interest> & more",
    } as CalculatorConfig;
    const result = generateWebApplicationJsonLd(config);
    expect(result.name).toBe('Loan & "Mortgage" Calculator');
    expect(result.description).toBe("Calculates <interest> & more");
    expect(() => JSON.parse(JSON.stringify(result))).not.toThrow();
  });
});

describe("generateBreadcrumbJsonLd", () => {
  it("returns valid BreadcrumbList structure", () => {
    const result = generateBreadcrumbJsonLd("finance", "Test Calculator");
    expect(result["@context"]).toBe("https://schema.org");
    expect(result["@type"]).toBe("BreadcrumbList");
    expect(result.itemListElement).toBeInstanceOf(Array);
  });

  it("has correct hierarchy: Home > Category > Calculator", () => {
    const result = generateBreadcrumbJsonLd("finance", "Test Calculator");
    const items = result.itemListElement;
    expect(items).toHaveLength(3);
    expect(items[0]).toMatchObject({ position: 1, name: "Home" });
    expect(items[1]).toMatchObject({ position: 2, name: "Finance" });
    expect(items[2]).toMatchObject({ position: 3, name: "Test Calculator" });
  });

  it("capitalizes the category name", () => {
    const result = generateBreadcrumbJsonLd("health");
    const categoryItem = result.itemListElement[1];
    expect(categoryItem.name).toBe("Health");
  });

  it("returns only 2 items when calculator name is omitted", () => {
    const result = generateBreadcrumbJsonLd("math");
    expect(result.itemListElement).toHaveLength(2);
    expect(result.itemListElement[0].name).toBe("Home");
    expect(result.itemListElement[1].name).toBe("Math");
  });

  it("produces valid JSON when serialized", () => {
    const result = generateBreadcrumbJsonLd("finance", "Test Calculator");
    const json = JSON.stringify(result);
    expect(() => JSON.parse(json)).not.toThrow();
  });
});
