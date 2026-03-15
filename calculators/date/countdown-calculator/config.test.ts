// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Countdown Calculator - specific cases', () => {
  const calc = config.calculate

  it('Dec 31 2025 is 364 days from Jan 1 2025', () => {
    const result = calc({ targetYear: 2025, targetMonth: 12, targetDay: 31 })
    expect(result.values.totalDays).toBe(364)
  })

  it('Jan 1 2025 = 0 days (same as reference)', () => {
    const result = calc({ targetYear: 2025, targetMonth: 1, targetDay: 1 })
    expect(result.values.totalDays).toBe(0)
  })

  it('past date gives negative days', () => {
    const result = calc({ targetYear: 2024, targetMonth: 1, targetDay: 1 })
    expect(result.values.totalDays).toBeLessThan(0)
  })

  it('hours = |days| * 24', () => {
    const result = calc({ targetYear: 2025, targetMonth: 1, targetDay: 8 })
    expect(result.values.hours).toBe(Math.abs(result.values.totalDays as number) * 24)
  })

  it('validate rejects invalid month', () => {
    const errors = config.validate!({ targetYear: 2025, targetMonth: 13, targetDay: 1 })
    expect(errors).not.toBeNull()
  })
})
