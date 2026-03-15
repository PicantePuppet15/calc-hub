// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { metadata } from './page'

describe('Privacy page', () => {
  it('exports metadata with title', () => {
    expect(metadata.title).toBe('Privacy Policy')
  })

  it('exports metadata with description', () => {
    expect(metadata.description).toBeTruthy()
    expect(metadata.description).toContain('privacy')
  })
})
