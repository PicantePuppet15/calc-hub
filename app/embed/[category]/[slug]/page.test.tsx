// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { generateStaticParams, generateMetadata } from './page'

describe('Embed page', () => {
  it('generateStaticParams returns 25 category/slug pairs', async () => {
    const params = await generateStaticParams()
    expect(params).toHaveLength(25)
    for (const p of params) {
      expect(p).toHaveProperty('category')
      expect(p).toHaveProperty('slug')
    }
  })

  it('generateMetadata marks page as noindex', async () => {
    const meta = await generateMetadata()
    expect(meta.robots).toEqual({ index: false, follow: false })
  })

  it('every static param has non-empty category and slug', async () => {
    const params = await generateStaticParams()
    for (const p of params) {
      expect(p.category.length).toBeGreaterThan(0)
      expect(p.slug.length).toBeGreaterThan(0)
    }
  })
})
