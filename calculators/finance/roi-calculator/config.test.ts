// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('ROI Calculator - specific cases', () => {
  const calc = config.calculate

  it('profit case: $10k to $15k = 50% ROI', () => {
    const result = calc({ initialInvestment: 10000, finalValue: 15000 })
    expect(result.values.roi).toBe(50)
    expect(result.values.netProfit).toBe(5000)
  })

  it('loss case: $10k to $5k = -50% ROI', () => {
    const result = calc({ initialInvestment: 10000, finalValue: 5000 })
    expect(result.values.roi).toBe(-50)
    expect(result.values.netProfit).toBe(-5000)
  })

  it('break-even: same initial and final = 0% ROI', () => {
    const result = calc({ initialInvestment: 10000, finalValue: 10000 })
    expect(result.values.roi).toBe(0)
    expect(result.values.netProfit).toBe(0)
  })

  it('validate rejects zero initial investment', () => {
    const errors = config.validate!({ initialInvestment: 0, finalValue: 5000 })
    expect(errors).not.toBeNull()
    expect(errors!.initialInvestment).toBeDefined()
  })
})
