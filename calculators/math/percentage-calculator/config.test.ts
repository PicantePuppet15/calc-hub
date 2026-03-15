// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Percentage Calculator - specific cases', () => {
  const calc = config.calculate

  it('25% of 200 = 50', () => {
    const result = calc({ value: 200, percentage: 25 })
    expect(result.values.result).toBe(50)
  })

  it('0% of any value = 0', () => {
    const result = calc({ value: 500, percentage: 0 })
    expect(result.values.result).toBe(0)
  })

  it('100% of value = the value', () => {
    const result = calc({ value: 123, percentage: 100 })
    expect(result.values.result).toBe(123)
  })

  it('percentage of zero = 0', () => {
    const result = calc({ value: 0, percentage: 50 })
    expect(result.values.result).toBe(0)
  })

  it('validate rejects negative value', () => {
    const errors = config.validate!({ value: -5, percentage: 25 })
    expect(errors).not.toBeNull()
    expect(errors!.value).toBeDefined()
  })
})
