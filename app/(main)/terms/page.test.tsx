// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { metadata } from './page'

describe('Terms page', () => {
  it('exports metadata with title', () => {
    expect(metadata.title).toBe('Terms of Use')
  })

  it('exports metadata with description', () => {
    expect(metadata.description).toBeTruthy()
  })
})
