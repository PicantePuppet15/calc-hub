// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Body Fat Percentage Calculator - specific cases', () => {
  const calc = config.calculate

  it('male body fat uses Navy formula', () => {
    const result = calc({ gender: 'male', weight: 180, waist: 34, neck: 15, height: 70, hip: 0 })
    expect(result.values.bodyFat).toBeGreaterThan(0)
    expect(result.values.bodyFat).toBeLessThan(50)
  })

  it('female body fat includes hip measurement', () => {
    const result = calc({ gender: 'female', weight: 140, waist: 30, neck: 13, height: 65, hip: 38 })
    expect(result.values.bodyFat).toBeGreaterThan(0)
    expect(result.values.category).toBeDefined()
  })

  it('fat mass + lean mass = total weight', () => {
    const result = calc({ gender: 'male', weight: 180, waist: 34, neck: 15, height: 70, hip: 0 })
    const total = (result.values.fatMass as number) + (result.values.leanMass as number)
    expect(total).toBeCloseTo(180, 0)
  })

  it('validate rejects waist <= neck', () => {
    const errors = config.validate!({ gender: 'male', weight: 180, waist: 14, neck: 15, height: 70, hip: 0 })
    expect(errors).not.toBeNull()
    expect(errors!.waist).toBeDefined()
  })

  it('validate requires hip for females', () => {
    const errors = config.validate!({ gender: 'female', weight: 140, waist: 30, neck: 13, height: 65, hip: 0 })
    expect(errors).not.toBeNull()
    expect(errors!.hip).toBeDefined()
  })
})
