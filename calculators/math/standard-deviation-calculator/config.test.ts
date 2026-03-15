// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Standard Deviation Calculator - specific cases', () => {
  const calc = config.calculate

  it('all same values gives std dev of 0', () => {
    const result = calc({ val1: 5, val2: 5, val3: 5, val4: 5, val5: 0, val6: 0, val7: 0, val8: 0 })
    expect(result.values.stdDev).toBe(0)
    expect(result.values.mean).toBe(5)
    expect(result.values.variance).toBe(0)
  })

  it('known dataset: [10, 20, 30, 40]', () => {
    const result = calc({ val1: 10, val2: 20, val3: 30, val4: 40, val5: 0, val6: 0, val7: 0, val8: 0 })
    expect(result.values.mean).toBe(25)
    expect(result.values.count).toBe(4)
    // variance = ((225+25+25+225)/4) = 125, std = sqrt(125) ~ 11.1803
    expect(result.values.variance).toBeCloseTo(125, 0)
    expect(result.values.stdDev).toBeCloseTo(11.1803, 2)
  })

  it('single value has zero std dev', () => {
    const result = calc({ val1: 42, val2: 0, val3: 0, val4: 0, val5: 0, val6: 0, val7: 0, val8: 0 })
    expect(result.values.stdDev).toBe(0)
    expect(result.values.count).toBe(1)
  })

  it('produces breakdown with deviations', () => {
    const result = calc({ val1: 10, val2: 20, val3: 30, val4: 40, val5: 0, val6: 0, val7: 0, val8: 0 })
    expect(result.breakdown).toBeDefined()
    expect(result.breakdown!.length).toBe(4)
    expect(result.breakdown![0]).toHaveProperty('deviation')
  })

  it('validate requires at least one non-zero value', () => {
    const errors = config.validate!({ val1: 0, val2: 0, val3: 0, val4: 0, val5: 0, val6: 0, val7: 0, val8: 0 })
    expect(errors).not.toBeNull()
  })
})
