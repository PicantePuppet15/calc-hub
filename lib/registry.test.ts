// @vitest-environment node
import { describe, it, expect } from "vitest";
import {
  getAllCalculators,
  getCalculatorBySlug,
  getCalculatorsByCategory,
  getCategories,
  getRegistryEntries,
} from "@/lib/registry";

describe("getAllCalculators", () => {
  it("returns exactly 25 calculators", () => {
    expect(getAllCalculators()).toHaveLength(25);
  });

  it("every calculator has required fields", () => {
    for (const calc of getAllCalculators()) {
      expect(calc.name).toBeTruthy();
      expect(calc.slug).toBeTruthy();
      expect(calc.category).toBeTruthy();
      expect(calc.tier).toBeTruthy();
      expect(calc.description).toBeTruthy();
      expect(calc.metaTitle).toBeTruthy();
      expect(calc.metaDescription).toBeTruthy();
      expect(calc.keywords).toBeInstanceOf(Array);
      expect(calc.keywords.length).toBeGreaterThan(0);
      expect(calc.inputs).toBeInstanceOf(Array);
      expect(calc.results).toBeInstanceOf(Array);
      expect(calc.relatedCalculators).toBeInstanceOf(Array);
      expect(typeof calc.calculate).toBe("function");
    }
  });
});

describe("getCalculatorBySlug", () => {
  it("finds an existing calculator by slug", () => {
    const calc = getCalculatorBySlug("bmi-calculator");
    expect(calc).toBeDefined();
    expect(calc!.slug).toBe("bmi-calculator");
    expect(calc!.name).toBeTruthy();
  });

  it("returns undefined for an unknown slug", () => {
    expect(getCalculatorBySlug("nonexistent-calculator")).toBeUndefined();
  });

  it("finds every registered calculator by its slug", () => {
    const all = getAllCalculators();
    for (const calc of all) {
      const found = getCalculatorBySlug(calc.slug);
      expect(found).toBeDefined();
      expect(found!.slug).toBe(calc.slug);
    }
  });
});

describe("getCalculatorsByCategory", () => {
  it.each([
    ["finance", 8],
    ["health", 5],
    ["math", 5],
    ["date", 4],
    ["lifestyle", 3],
  ] as const)("returns %i calculators for category '%s'", (category, count) => {
    const results = getCalculatorsByCategory(category);
    expect(results).toHaveLength(count);
    for (const calc of results) {
      expect(calc.category).toBe(category);
    }
  });

  it("returns empty array for unknown category", () => {
    expect(getCalculatorsByCategory("unknown")).toHaveLength(0);
  });
});

describe("getCategories", () => {
  it("returns all 5 categories", () => {
    const categories = getCategories();
    expect(categories).toHaveLength(5);
    expect(categories).toContain("finance");
    expect(categories).toContain("health");
    expect(categories).toContain("math");
    expect(categories).toContain("date");
    expect(categories).toContain("lifestyle");
  });
});

describe("slug uniqueness", () => {
  it("has no duplicate slugs", () => {
    const slugs = getAllCalculators().map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe("relatedCalculators integrity", () => {
  it("every referenced slug exists in the registry", () => {
    const allSlugs = new Set(getAllCalculators().map((c) => c.slug));
    for (const calc of getAllCalculators()) {
      for (const related of calc.relatedCalculators) {
        expect(allSlugs.has(related)).toBe(true);
      }
    }
  });

  it("no calculator references itself in relatedCalculators", () => {
    for (const calc of getAllCalculators()) {
      expect(calc.relatedCalculators).not.toContain(calc.slug);
    }
  });
});

describe("getRegistryEntries", () => {
  it("returns exactly 25 entries", () => {
    expect(getRegistryEntries()).toHaveLength(25);
  });

  it("every entry has the correct shape", () => {
    for (const entry of getRegistryEntries()) {
      expect(entry).toEqual(
        expect.objectContaining({
          name: expect.any(String),
          slug: expect.any(String),
          category: expect.any(String),
          tier: expect.any(String),
          description: expect.any(String),
          keywords: expect.any(Array),
        }),
      );
    }
  });

  it("entries match getAllCalculators data", () => {
    const entries = getRegistryEntries();
    const all = getAllCalculators();
    for (let i = 0; i < entries.length; i++) {
      expect(entries[i].slug).toBe(all[i].slug);
      expect(entries[i].name).toBe(all[i].name);
      expect(entries[i].category).toBe(all[i].category);
    }
  });
});
