// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Savings Goal Calculator - specific cases', () => {
  const calc = config.calculate

  it('already reached goal returns 0 months', () => {
    const result = calc({ goalAmount: 5000, currentSavings: 10000, monthlyContribution: 500, annualRate: 5 })
    expect(result.values.monthsToGoal).toBe(0)
  })

  it('zero interest rate still reaches goal via contributions', () => {
    const result = calc({ goalAmount: 6000, currentSavings: 0, monthlyContribution: 1000, annualRate: 0 })
    expect(result.values.monthsToGoal).toBe(6)
  })

  it('higher interest rate means fewer months', () => {
    const low = calc({ goalAmount: 10000, currentSavings: 0, monthlyContribution: 500, annualRate: 0 })
    const high = calc({ goalAmount: 10000, currentSavings: 0, monthlyContribution: 500, annualRate: 10 })
    expect(high.values.monthsToGoal).toBeLessThan(low.values.monthsToGoal as number)
  })

  it('produces breakdown entries', () => {
    const result = calc({ goalAmount: 10000, currentSavings: 0, monthlyContribution: 500, annualRate: 5 })
    expect(result.breakdown).toBeDefined()
    expect(result.breakdown!.length).toBeGreaterThan(0)
  })
})
