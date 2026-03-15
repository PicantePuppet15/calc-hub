// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Salary to Hourly Converter - specific cases', () => {
  const calc = config.calculate

  it('$52,000/year at 40hrs/week = $25/hr', () => {
    const result = calc({ salary: 52000, hoursPerWeek: 40, weeksPerYear: 52 })
    expect(result.values.hourlyRate).toBe(25)
  })

  it('monthly gross is salary / 12', () => {
    const result = calc({ salary: 60000, hoursPerWeek: 40, weeksPerYear: 52 })
    expect(result.values.monthlyGross).toBe(5000)
  })

  it('different hours/week changes hourly rate', () => {
    const result = calc({ salary: 52000, hoursPerWeek: 20, weeksPerYear: 52 })
    expect(result.values.hourlyRate).toBe(50)
  })

  it('validate rejects negative salary', () => {
    const errors = config.validate!({ salary: -1, hoursPerWeek: 40, weeksPerYear: 52 })
    expect(errors).not.toBeNull()
    expect(errors!.salary).toBeDefined()
  })

  it('validate rejects zero hours per week', () => {
    const errors = config.validate!({ salary: 50000, hoursPerWeek: 0, weeksPerYear: 52 })
    expect(errors).not.toBeNull()
    expect(errors!.hoursPerWeek).toBeDefined()
  })
})
