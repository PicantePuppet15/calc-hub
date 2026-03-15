// @vitest-environment node
import { describe, it, expect } from "vitest";
import { registryIndex } from "@/lib/registryIndex";
import { getAllCalculators } from "@/lib/registry";

describe("registryIndex", () => {
  it("has exactly 25 entries", () => {
    expect(registryIndex).toHaveLength(25);
  });

  it("every slug in registryIndex exists in the server-side registry", () => {
    const serverSlugs = new Set(getAllCalculators().map((c) => c.slug));
    for (const entry of registryIndex) {
      expect(serverSlugs.has(entry.slug)).toBe(true);
    }
  });

  it("every server-side calculator has a registryIndex entry", () => {
    const indexSlugs = new Set(registryIndex.map((e) => e.slug));
    for (const calc of getAllCalculators()) {
      expect(indexSlugs.has(calc.slug)).toBe(true);
    }
  });

  it("has no duplicate slugs", () => {
    const slugs = registryIndex.map((e) => e.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("each entry has the correct shape", () => {
    for (const entry of registryIndex) {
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
      expect(entry.name).toBeTruthy();
      expect(entry.slug).toBeTruthy();
      expect(entry.category).toBeTruthy();
      expect(entry.keywords.length).toBeGreaterThan(0);
    }
  });
});
