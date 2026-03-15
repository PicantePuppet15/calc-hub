// @vitest-environment node
import { describe, it, expect } from 'vitest'

// Home page has no exported metadata or generateMetadata — it's a plain component.
// We test that the module loads and the registry functions it uses work correctly.
import { getCategories, getCalculatorsByCategory } from '@/lib/registry'

describe('HomePage', () => {
  it('registry returns 5 categories used by the home page', () => {
    const categories = getCategories()
    expect(categories).toHaveLength(5)
    expect(categories).toEqual(
      expect.arrayContaining(['finance', 'health', 'math', 'date', 'lifestyle']),
    )
  })

  it('every category has at least one calculator', () => {
    const categories = getCategories()
    for (const cat of categories) {
      const calcs = getCalculatorsByCategory(cat)
      expect(calcs.length).toBeGreaterThan(0)
    }
  })

  it('module exports a default function component', async () => {
    const mod = await import('./page')
    expect(typeof mod.default).toBe('function')
  })
})
