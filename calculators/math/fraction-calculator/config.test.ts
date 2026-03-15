// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Fraction Calculator - specific cases', () => {
  const calc = config.calculate

  it('1/2 + 1/3 = 5/6', () => {
    const result = calc({ num1: 1, den1: 2, operation: 'add', num2: 1, den2: 3 })
    expect(result.values.resultNum).toBe(5)
    expect(result.values.resultDen).toBe(6)
  })

  it('1/2 - 1/3 = 1/6', () => {
    const result = calc({ num1: 1, den1: 2, operation: 'subtract', num2: 1, den2: 3 })
    expect(result.values.resultNum).toBe(1)
    expect(result.values.resultDen).toBe(6)
  })

  it('2/3 * 3/4 = 1/2 (simplified)', () => {
    const result = calc({ num1: 2, den1: 3, operation: 'multiply', num2: 3, den2: 4 })
    expect(result.values.resultNum).toBe(1)
    expect(result.values.resultDen).toBe(2)
  })

  it('1/2 / 1/4 = 2/1', () => {
    const result = calc({ num1: 1, den1: 2, operation: 'divide', num2: 1, den2: 4 })
    expect(result.values.resultNum).toBe(2)
    expect(result.values.resultDen).toBe(1)
  })

  it('validate rejects zero denominator', () => {
    const errors = config.validate!({ num1: 1, den1: 0, operation: 'add', num2: 1, den2: 3 })
    expect(errors).not.toBeNull()
    expect(errors!.den1).toBeDefined()
  })

  it('validate rejects divide by zero fraction', () => {
    const errors = config.validate!({ num1: 1, den1: 2, operation: 'divide', num2: 0, den2: 3 })
    expect(errors).not.toBeNull()
    expect(errors!.num2).toBeDefined()
  })
})
