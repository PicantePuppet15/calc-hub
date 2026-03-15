// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { config } from './config'
import { runStandardSuite } from '../../../tests/helpers/calculatorTestFactory'

runStandardSuite(config)

describe('Discount Calculator - specific cases', () => {
  const calc = config.calculate

  it('20% off $100 = $80 sale price, $20 savings', () => {
    const result = calc({ originalPrice: 100, discountPercent: 20, taxRate: 0 })
    expect(result.values.finalPrice).toBe(80)
    expect(result.values.savings).toBe(20)
  })

  it('zero discount = original price', () => {
    const result = calc({ originalPrice: 50, discountPercent: 0, taxRate: 0 })
    expect(result.values.finalPrice).toBe(50)
    expect(result.values.savings).toBe(0)
  })

  it('tax applied after discount', () => {
    const result = calc({ originalPrice: 100, discountPercent: 50, taxRate: 10 })
    expect(result.values.finalPrice).toBe(50)
    expect(result.values.priceAfterTax).toBe(55)
  })

  it('produces breakdown with 5 discount levels', () => {
    const result = calc({ originalPrice: 100, discountPercent: 20, taxRate: 8 })
    expect(result.breakdown).toBeDefined()
    expect(result.breakdown!.length).toBe(5)
  })

  it('validate rejects negative price', () => {
    const errors = config.validate!({ originalPrice: -10, discountPercent: 20, taxRate: 8 })
    expect(errors).not.toBeNull()
    expect(errors!.originalPrice).toBeDefined()
  })
})
