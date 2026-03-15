// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('BMI Calculator - specific cases', () => {
  const calc = config.calculate

  it('normal weight: 150 lbs, 67 inches', () => {
    const result = calc({ weight: 150, height: 67 })
    expect(result.values.bmi).toBeCloseTo(23.5, 0)
    expect(result.values.category).toBe('Normal')
  })

  it('underweight classification', () => {
    const result = calc({ weight: 100, height: 72 })
    expect(result.values.category).toBe('Underweight')
  })

  it('obese classification', () => {
    const result = calc({ weight: 300, height: 65 })
    expect(result.values.category).toBe('Obese')
  })

  it('overweight classification', () => {
    const result = calc({ weight: 180, height: 67 })
    expect(result.values.category).toBe('Overweight')
  })

  it('validate rejects weight below 50 lbs', () => {
    const errors = config.validate!({ weight: 30, height: 67 })
    expect(errors).not.toBeNull()
    expect(errors!.weight).toBeDefined()
  })
})
