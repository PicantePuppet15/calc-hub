// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { metadata } from './page'
import { getAllCalculators, getCategories } from '@/lib/registry'

describe('Tools page', () => {
  it('exports metadata with title and description', () => {
    expect(metadata.title).toBeTruthy()
    expect(metadata.description).toBeTruthy()
  })

  it('registry has 25 calculators', () => {
    const calcs = getAllCalculators()
    expect(calcs).toHaveLength(25)
  })

  it('5 categories are represented', () => {
    const categories = getCategories()
    expect(categories).toHaveLength(5)
  })
})
