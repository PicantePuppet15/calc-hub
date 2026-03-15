// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Credit Card Payoff Calculator - specific cases', () => {
  const calc = config.calculate

  it('payment below interest returns "Never"', () => {
    const result = calc({ balance: 5000, apr: 22, monthlyPayment: 50 })
    expect(result.values.monthsToPayoff).toBe('Never')
  })

  it('zero APR pays off in balance / payment months', () => {
    const result = calc({ balance: 3000, apr: 0, monthlyPayment: 500 })
    expect(result.values.monthsToPayoff).toBe(6)
    expect(result.values.totalInterest).toBe(0)
  })

  it('higher payment pays off faster', () => {
    const low = calc({ balance: 5000, apr: 22, monthlyPayment: 150 })
    const high = calc({ balance: 5000, apr: 22, monthlyPayment: 300 })
    expect(high.values.monthsToPayoff).toBeLessThan(low.values.monthsToPayoff as number)
  })

  it('produces chartData and breakdown', () => {
    const result = calc({ balance: 5000, apr: 22, monthlyPayment: 150 })
    expect(result.chartData).toBeDefined()
    expect(result.chartData!.length).toBeGreaterThan(0)
    expect(result.breakdown).toBeDefined()
    expect(result.breakdown!.length).toBeGreaterThan(0)
  })

  it('validate rejects payment below first month interest', () => {
    const errors = config.validate!({ balance: 5000, apr: 24, monthlyPayment: 50 })
    expect(errors).not.toBeNull()
    expect(errors!.monthlyPayment).toBeDefined()
  })
})
