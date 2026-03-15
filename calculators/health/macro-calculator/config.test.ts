// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Macro Calculator - specific cases', () => {
  const calc = config.calculate

  it('maintain goal uses 30/40/30 split', () => {
    const result = calc({ calories: 2000, goal: 'maintain' })
    expect(result.values.protein).toBe(150)  // 2000*0.30/4
    expect(result.values.carbs).toBe(200)    // 2000*0.40/4
    expect(result.values.fat).toBe(67)       // 2000*0.30/9 rounded
  })

  it('lose weight goal uses 40/40/20 split', () => {
    const result = calc({ calories: 2000, goal: 'lose' })
    expect(result.values.protein).toBe(200)  // 2000*0.40/4
    expect(result.values.carbs).toBe(200)    // 2000*0.40/4
    expect(result.values.fat).toBe(44)       // 2000*0.20/9 rounded
  })

  it('gain muscle goal uses 30/50/20 split', () => {
    const result = calc({ calories: 2000, goal: 'gain' })
    expect(result.values.protein).toBe(150)  // 2000*0.30/4
    expect(result.values.carbs).toBe(250)    // 2000*0.50/4
    expect(result.values.fat).toBe(44)       // 2000*0.20/9 rounded
  })

  it('breakdown has 3 macros', () => {
    const result = calc({ calories: 2000, goal: 'maintain' })
    expect(result.breakdown).toBeDefined()
    expect(result.breakdown!.length).toBe(3)
  })

  it('validate rejects calories below 1000', () => {
    const errors = config.validate!({ calories: 500, goal: 'maintain' })
    expect(errors).not.toBeNull()
    expect(errors!.calories).toBeDefined()
  })
})
