// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Calorie Calculator - specific cases', () => {
  const calc = config.calculate

  it('male BMR uses +5 constant', () => {
    const result = calc({ weight: 150, height: 67, age: 30, gender: 'male', activityLevel: 'sedentary' })
    // BMR = 10*(150*0.453592) + 6.25*(67*2.54) - 5*30 + 5
    const weightKg = 150 * 0.453592
    const heightCm = 67 * 2.54
    const bmr = 10 * weightKg + 6.25 * heightCm - 5 * 30 + 5
    expect(result.values.bmr).toBe(Math.round(bmr))
  })

  it('female BMR uses -161 constant', () => {
    const result = calc({ weight: 150, height: 67, age: 30, gender: 'female', activityLevel: 'sedentary' })
    const weightKg = 150 * 0.453592
    const heightCm = 67 * 2.54
    const bmr = 10 * weightKg + 6.25 * heightCm - 5 * 30 - 161
    expect(result.values.bmr).toBe(Math.round(bmr))
  })

  it('higher activity level gives more calories', () => {
    const sed = calc({ weight: 150, height: 67, age: 30, gender: 'male', activityLevel: 'sedentary' })
    const active = calc({ weight: 150, height: 67, age: 30, gender: 'male', activityLevel: 'active' })
    expect(active.values.dailyCalories).toBeGreaterThan(sed.values.dailyCalories as number)
  })

  it('produces breakdown with all 5 activity levels', () => {
    const result = calc({ weight: 150, height: 67, age: 30, gender: 'male', activityLevel: 'moderate' })
    expect(result.breakdown).toBeDefined()
    expect(result.breakdown!.length).toBe(5)
  })
})
