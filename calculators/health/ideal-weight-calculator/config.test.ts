// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Ideal Weight Calculator - specific cases', () => {
  const calc = config.calculate

  it('male ideal weight at 67 inches uses Devine formula', () => {
    const result = calc({ height: 67, gender: 'male' })
    // 110.23 + 5.07 * (67-60) = 110.23 + 35.49 = 145.72
    expect(result.values.idealWeight).toBeCloseTo(145.7, 0)
  })

  it('female ideal weight is lower than male at same height', () => {
    const male = calc({ height: 67, gender: 'male' })
    const female = calc({ height: 67, gender: 'female' })
    expect(female.values.idealWeight).toBeLessThan(male.values.idealWeight as number)
  })

  it('taller height gives higher ideal weight', () => {
    const short = calc({ height: 60, gender: 'male' })
    const tall = calc({ height: 72, gender: 'male' })
    expect(tall.values.idealWeight).toBeGreaterThan(short.values.idealWeight as number)
  })

  it('returns BMI range as text', () => {
    const result = calc({ height: 67, gender: 'male' })
    expect(result.values.bmiRange).toMatch(/\d+ - \d+ lbs/)
  })

  it('validate rejects height below 48 inches', () => {
    const errors = config.validate!({ height: 40, gender: 'male' })
    expect(errors).not.toBeNull()
    expect(errors!.height).toBeDefined()
  })
})
