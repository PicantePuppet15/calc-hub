// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Age Calculator - specific cases', () => {
  const calc = config.calculate

  it('born 1990-01-01, current 2026-03-14 = 36 years', () => {
    const result = calc({ birthYear: 1990, birthMonth: 1, birthDay: 1, currentYear: 2026, currentMonth: 3, currentDay: 14 })
    expect(result.values.years).toBe(36)
    expect(result.values.months).toBe(2)
    expect(result.values.days).toBe(13)
  })

  it('same birthday = 0 years 0 months 0 days', () => {
    const result = calc({ birthYear: 2000, birthMonth: 6, birthDay: 15, currentYear: 2000, currentMonth: 6, currentDay: 15 })
    expect(result.values.years).toBe(0)
    expect(result.values.months).toBe(0)
    expect(result.values.days).toBe(0)
  })

  it('birthday not yet reached this year', () => {
    const result = calc({ birthYear: 2000, birthMonth: 12, birthDay: 25, currentYear: 2026, currentMonth: 3, currentDay: 14 })
    expect(result.values.years).toBe(25)
  })

  it('produces breakdown with periods', () => {
    const result = calc({ birthYear: 1990, birthMonth: 1, birthDay: 1, currentYear: 2026, currentMonth: 3, currentDay: 14 })
    expect(result.breakdown).toBeDefined()
    expect(result.breakdown!.length).toBe(5)
  })

  it('totalDays is positive for past birth date', () => {
    const result = calc({ birthYear: 2000, birthMonth: 1, birthDay: 1, currentYear: 2026, currentMonth: 1, currentDay: 1 })
    expect(result.values.totalDays).toBeGreaterThan(0)
  })
})
