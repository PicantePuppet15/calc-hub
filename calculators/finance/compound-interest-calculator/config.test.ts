// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Compound Interest Calculator - specific cases', () => {
  const calc = config.calculate

  it('zero rate = principal + contributions only', () => {
    const result = calc({ principal: 10000, monthlyContribution: 200, annualRate: 0, years: 5 })
    const expected = 10000 + 200 * 12 * 5
    expect(result.values.futureValue).toBe(expected)
    expect(result.values.totalInterest).toBe(0)
  })

  it('zero principal still grows from contributions', () => {
    const result = calc({ principal: 0, monthlyContribution: 500, annualRate: 7, years: 10 })
    expect(result.values.futureValue).toBeGreaterThan(500 * 12 * 10)
  })

  it('produces chartData for complex tier', () => {
    const result = calc({ principal: 10000, monthlyContribution: 200, annualRate: 7, years: 20 })
    expect(result.chartData).toBeDefined()
    expect(result.chartData!.length).toBe(20)
  })

  it('validate rejects negative principal', () => {
    const errors = config.validate!({ principal: -100, monthlyContribution: 200, annualRate: 7, years: 20 })
    expect(errors).not.toBeNull()
    expect(errors!.principal).toBeDefined()
  })

  it('validate rejects years less than 1', () => {
    const errors = config.validate!({ principal: 10000, monthlyContribution: 200, annualRate: 7, years: 0 })
    expect(errors).not.toBeNull()
    expect(errors!.years).toBeDefined()
  })
})
