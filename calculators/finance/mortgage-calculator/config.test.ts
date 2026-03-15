// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Mortgage Calculator - specific cases', () => {
  const calc = config.calculate

  it('known monthly payment for $300k at 6.5% over 30 years', () => {
    const result = calc({ loanAmount: 300000, interestRate: 6.5, loanTerm: 30 })
    expect(result.values.monthlyPayment).toBeCloseTo(1896.20, 0)
  })

  it('zero interest rate gives simple division', () => {
    const result = calc({ loanAmount: 300000, interestRate: 0, loanTerm: 30 })
    expect(result.values.monthlyPayment).toBeCloseTo(833.33, 1)
    expect(result.values.totalInterest).toBeCloseTo(0, 0)
  })

  it('produces breakdown with year entries', () => {
    const result = calc({ loanAmount: 300000, interestRate: 6.5, loanTerm: 30 })
    expect(result.breakdown).toBeDefined()
    expect(result.breakdown!.length).toBeGreaterThan(0)
    expect(result.breakdown![0]).toHaveProperty('year')
    expect(result.breakdown![0]).toHaveProperty('principal')
    expect(result.breakdown![0]).toHaveProperty('interest')
  })

  it('total interest = total payment - loan amount', () => {
    const result = calc({ loanAmount: 100000, interestRate: 5, loanTerm: 15 })
    const expectedInterest = (result.values.totalPayment as number) - 100000
    expect(result.values.totalInterest).toBeCloseTo(expectedInterest, 2)
  })
})
