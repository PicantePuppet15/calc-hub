// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { generateStaticParams, generateMetadata } from './page'

describe('[category] page', () => {
  it('generateStaticParams returns 5 categories', async () => {
    const params = await generateStaticParams()
    expect(params).toHaveLength(5)
    const cats = params.map((p) => p.category)
    expect(cats).toEqual(
      expect.arrayContaining(['finance', 'health', 'math', 'date', 'lifestyle']),
    )
  })

  it('generateMetadata returns title for finance', async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ category: 'finance' }),
    })
    expect(meta.title).toContain('Finance & Money')
    expect(meta.description).toBeTruthy()
  })

  it('generateMetadata returns title for health', async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ category: 'health' }),
    })
    expect(meta.title).toContain('Health & Fitness')
    expect(meta.description).toBeTruthy()
  })

  it('generateMetadata returns empty object for unknown category', async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ category: 'nonexistent' }),
    })
    expect(meta).toEqual({})
  })

  it('every param category is a valid string', async () => {
    const params = await generateStaticParams()
    for (const p of params) {
      expect(typeof p.category).toBe('string')
      expect(p.category.length).toBeGreaterThan(0)
    }
  })
})
