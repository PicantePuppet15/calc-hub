// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { generateStaticParams, generateMetadata } from './page'
import { getCalculatorBySlug, getAllCalculators } from '@/lib/registry'

describe('[category]/[slug] page', () => {
  it('generateStaticParams returns 25 category/slug pairs', async () => {
    const params = await generateStaticParams()
    expect(params).toHaveLength(25)
    for (const p of params) {
      expect(p).toHaveProperty('category')
      expect(p).toHaveProperty('slug')
    }
  })

  it('every slug from staticParams resolves in registry', async () => {
    const params = await generateStaticParams()
    for (const p of params) {
      const config = getCalculatorBySlug(p.slug)
      expect(config).toBeDefined()
      expect(config!.category).toBe(p.category)
    }
  })

  it('generateMetadata returns title/description/keywords for bmi-calculator', async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ category: 'health', slug: 'bmi-calculator' }),
    })
    expect(meta.title).toBeTruthy()
    expect(meta.description).toBeTruthy()
    expect(meta.keywords).toBeTruthy()
  })

  it('generateMetadata returns empty object for unknown slug', async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ category: 'health', slug: 'nonexistent' }),
    })
    expect(meta).toEqual({})
  })

  it('every calculator relatedCalculators references valid slugs', () => {
    const allCalcs = getAllCalculators()
    const allSlugs = new Set(allCalcs.map((c) => c.slug))
    for (const calc of allCalcs) {
      for (const relatedSlug of calc.relatedCalculators) {
        expect(allSlugs.has(relatedSlug)).toBe(true)
      }
    }
  })
})
