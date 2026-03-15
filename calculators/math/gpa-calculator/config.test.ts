// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('GPA Calculator - specific cases', () => {
  const calc = config.calculate

  it('perfect 4.0 with all A grades', () => {
    const result = calc({
      course1Grade: 'A', course1Credits: 3,
      course2Grade: 'A', course2Credits: 3,
      course3Grade: 'A', course3Credits: 4,
      course4Grade: 'A', course4Credits: 3,
      course5Grade: 'A', course5Credits: 0,
      course6Grade: 'A', course6Credits: 0,
    })
    expect(result.values.gpa).toBe(4.0)
    expect(result.values.totalCredits).toBe(13)
  })

  it('mixed grades produce expected GPA', () => {
    const result = calc({
      course1Grade: 'A', course1Credits: 3,  // 12
      course2Grade: 'B', course2Credits: 3,  // 9
      course3Grade: 'C', course3Credits: 3,  // 6
      course4Grade: 'A', course4Credits: 0,
      course5Grade: 'A', course5Credits: 0,
      course6Grade: 'A', course6Credits: 0,
    })
    // (12+9+6)/9 = 3.0
    expect(result.values.gpa).toBe(3.0)
  })

  it('zero credits courses are skipped', () => {
    const result = calc({
      course1Grade: 'A', course1Credits: 3,
      course2Grade: 'F', course2Credits: 0,
      course3Grade: 'A', course3Credits: 0,
      course4Grade: 'A', course4Credits: 0,
      course5Grade: 'A', course5Credits: 0,
      course6Grade: 'A', course6Credits: 0,
    })
    expect(result.values.gpa).toBe(4.0)
    expect(result.values.totalCredits).toBe(3)
  })

  it('validate requires at least one course with credits', () => {
    const errors = config.validate!({
      course1Grade: 'A', course1Credits: 0,
      course2Grade: 'A', course2Credits: 0,
      course3Grade: 'A', course3Credits: 0,
      course4Grade: 'A', course4Credits: 0,
      course5Grade: 'A', course5Credits: 0,
      course6Grade: 'A', course6Credits: 0,
    })
    expect(errors).not.toBeNull()
  })
})
