// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Celsius to Fahrenheit Converter - specific cases', () => {
  const calc = config.calculate

  it('boiling point: 100C = 212F', () => {
    const result = calc({ value: 100, direction: 'c-to-f' })
    expect(result.values.result).toBe(212)
  })

  it('freezing point: 0C = 32F', () => {
    const result = calc({ value: 0, direction: 'c-to-f' })
    expect(result.values.result).toBe(32)
  })

  it('body temp: 37C ~ 98.6F', () => {
    const result = calc({ value: 37, direction: 'c-to-f' })
    expect(result.values.result).toBeCloseTo(98.6, 0)
  })

  it('-40 is the same in both scales', () => {
    const result = calc({ value: -40, direction: 'c-to-f' })
    expect(result.values.result).toBe(-40)
  })

  it('reverse: 98.6F to C', () => {
    const result = calc({ value: 98.6, direction: 'f-to-c' })
    expect(result.values.result).toBeCloseTo(37, 0)
  })
})
