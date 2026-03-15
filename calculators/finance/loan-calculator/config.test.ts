// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Loan Calculator - specific cases', () => {
  const calc = config.calculate

  it('zero interest = simple division', () => {
    const result = calc({ principal: 12000, rate: 0, term: 12 })
    expect(result.values.monthlyPayment).toBe(1000)
    expect(result.values.totalInterest).toBeCloseTo(0, 0)
  })

  it('known payment for $25k at 7% over 60 months', () => {
    const result = calc({ principal: 25000, rate: 7, term: 60 })
    expect(result.values.monthlyPayment).toBeCloseTo(495.03, 0)
  })

  it('short term loan has higher monthly payment', () => {
    const short = calc({ principal: 10000, rate: 5, term: 12 })
    const long = calc({ principal: 10000, rate: 5, term: 60 })
    expect(short.values.monthlyPayment).toBeGreaterThan(long.values.monthlyPayment as number)
  })

  it('total interest increases with longer term', () => {
    const short = calc({ principal: 10000, rate: 5, term: 24 })
    const long = calc({ principal: 10000, rate: 5, term: 60 })
    expect(long.values.totalInterest).toBeGreaterThan(short.values.totalInterest as number)
  })

  it('produces year-by-year breakdown', () => {
    const result = calc({ principal: 25000, rate: 7, term: 60 })
    expect(result.breakdown).toBeDefined()
    expect(result.breakdown!.length).toBe(5)
  })
})
