// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Scientific Notation Converter - specific cases', () => {
  const calc = config.calculate

  it('12345 = 1.2345 x 10^4', () => {
    const result = calc({ number: 12345 })
    expect(result.values.coefficient).toBeCloseTo(1.2345, 4)
    expect(result.values.exponent).toBe(4)
  })

  it('zero returns 0 x 10^0', () => {
    const result = calc({ number: 0 })
    expect(result.values.coefficient).toBe(0)
    expect(result.values.exponent).toBe(0)
    expect(result.values.scientific).toBe('0 × 10^0')
  })

  it('small decimal: 0.00456', () => {
    const result = calc({ number: 0.00456 })
    expect(result.values.coefficient).toBeCloseTo(4.56, 1)
    expect(result.values.exponent).toBe(-3)
  })

  it('large number: 1000000', () => {
    const result = calc({ number: 1000000 })
    expect(result.values.coefficient).toBeCloseTo(1, 0)
    expect(result.values.exponent).toBe(6)
  })

  it('negative number handled correctly', () => {
    const result = calc({ number: -500 })
    expect(result.values.coefficient).toBeCloseTo(-5, 0)
    expect(result.values.exponent).toBe(2)
  })
})
