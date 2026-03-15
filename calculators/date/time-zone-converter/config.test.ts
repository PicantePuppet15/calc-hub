// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Time Zone Converter - specific cases', () => {
  const calc = config.calculate

  it('UTC+0 12:00 to UTC+5 = 17:00', () => {
    const result = calc({ hour: 12, minute: 0, fromOffset: 0, toOffset: 5 })
    expect(result.values.convertedTime).toBe('17:00')
    expect(result.values.timeDifference).toBe('+5 hours')
  })

  it('same timezone = same time', () => {
    const result = calc({ hour: 15, minute: 30, fromOffset: 3, toOffset: 3 })
    expect(result.values.convertedTime).toBe('15:30')
    expect(result.values.timeDifference).toBe('+0 hours')
  })

  it('wraps to next day when crossing midnight', () => {
    const result = calc({ hour: 23, minute: 0, fromOffset: 0, toOffset: 5 })
    expect(result.values.convertedTime).toContain('+1 day')
  })

  it('wraps to previous day when going negative', () => {
    const result = calc({ hour: 2, minute: 0, fromOffset: 5, toOffset: -5 })
    expect(result.values.convertedTime).toContain('-1 day')
  })

  it('1 hour difference uses singular "hour"', () => {
    const result = calc({ hour: 12, minute: 0, fromOffset: 0, toOffset: 1 })
    expect(result.values.timeDifference).toBe('+1 hour')
  })
})
