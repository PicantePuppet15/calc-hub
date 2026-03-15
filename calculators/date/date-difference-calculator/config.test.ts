// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Date Difference Calculator - specific cases', () => {
  const calc = config.calculate

  it('same day = 0 days', () => {
    const result = calc({ startYear: 2024, startMonth: 6, startDay: 15, endYear: 2024, endMonth: 6, endDay: 15 })
    expect(result.values.totalDays).toBe(0)
    expect(result.values.weeks).toBe(0)
  })

  it('one week apart = 7 days', () => {
    const result = calc({ startYear: 2024, startMonth: 1, startDay: 1, endYear: 2024, endMonth: 1, endDay: 8 })
    expect(result.values.totalDays).toBe(7)
    expect(result.values.weeks).toBe(1)
  })

  it('full year 2024 (leap year) = 366 days', () => {
    const result = calc({ startYear: 2024, startMonth: 1, startDay: 1, endYear: 2025, endMonth: 1, endDay: 1 })
    expect(result.values.totalDays).toBe(366)
  })

  it('handles end before start (absolute difference)', () => {
    const result = calc({ startYear: 2024, startMonth: 12, startDay: 31, endYear: 2024, endMonth: 1, endDay: 1 })
    expect(result.values.totalDays).toBeGreaterThan(0)
  })

  it('validate rejects invalid month', () => {
    const errors = config.validate!({ startYear: 2024, startMonth: 13, startDay: 1, endYear: 2024, endMonth: 12, endDay: 31 })
    expect(errors).not.toBeNull()
  })
})
