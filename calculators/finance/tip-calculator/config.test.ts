// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Tip Calculator - specific cases', () => {
  const calc = config.calculate

  it('$50 bill at 18% = $9 tip, $59 total', () => {
    const result = calc({ billAmount: 50, tipPercentage: 18, numberOfPeople: 1 })
    expect(result.values.tipAmount).toBe(9)
    expect(result.values.totalAmount).toBe(59)
  })

  it('split bill between people', () => {
    const result = calc({ billAmount: 200, tipPercentage: 20, numberOfPeople: 4 })
    expect(result.values.tipAmount).toBe(40)
    expect(result.values.totalAmount).toBe(240)
    expect(result.values.perPerson).toBe(60)
  })

  it('zero tip percentage means no tip', () => {
    const result = calc({ billAmount: 100, tipPercentage: 0, numberOfPeople: 1 })
    expect(result.values.tipAmount).toBe(0)
    expect(result.values.totalAmount).toBe(100)
  })

  it('breakdown shows comparison of common tip rates', () => {
    const result = calc({ billAmount: 100, tipPercentage: 18, numberOfPeople: 1 })
    expect(result.breakdown).toBeDefined()
    expect(result.breakdown!.length).toBe(4)
  })
})
