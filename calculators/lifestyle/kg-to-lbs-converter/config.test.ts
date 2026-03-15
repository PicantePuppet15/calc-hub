// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Kg to Lbs Converter - specific cases', () => {
  const calc = config.calculate

  it('70 kg = ~154.3234 lbs', () => {
    const result = calc({ value: 70, direction: 'kg-to-lbs' })
    expect(result.values.result).toBeCloseTo(154.3234, 1)
  })

  it('zero converts to zero', () => {
    const result = calc({ value: 0, direction: 'kg-to-lbs' })
    expect(result.values.result).toBe(0)
  })

  it('reverse: lbs to kg', () => {
    const result = calc({ value: 154.3234, direction: 'lbs-to-kg' })
    expect(result.values.result).toBeCloseTo(70, 0)
  })

  it('round-trip conversion is consistent', () => {
    const toL = calc({ value: 100, direction: 'kg-to-lbs' })
    const backToK = calc({ value: toL.values.result as number, direction: 'lbs-to-kg' })
    expect(backToK.values.result).toBeCloseTo(100, 1)
  })

  it('validate rejects negative value', () => {
    const errors = config.validate!({ value: -5, direction: 'kg-to-lbs' })
    expect(errors).not.toBeNull()
    expect(errors!.value).toBeDefined()
  })
})
