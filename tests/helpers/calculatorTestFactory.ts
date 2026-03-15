import { describe, it, expect } from 'vitest'
import type { CalculatorConfig } from '@/types/calculator'
import { getAllCalculators } from '@/lib/registry'

export function runStandardSuite(config: CalculatorConfig) {
  describe(`${config.name} - standard suite`, () => {
    // 1. Config has required fields
    it('has all required fields', () => {
      expect(config.name).toBeTruthy()
      expect(config.slug).toBeTruthy()
      expect(config.category).toBeTruthy()
      expect(config.description).toBeTruthy()
      expect(config.inputs).toBeDefined()
      expect(config.results).toBeDefined()
      expect(config.calculate).toBeTypeOf('function')
      expect(['simple', 'medium', 'complex']).toContain(config.tier)
    })

    // 2. Each input has label, type, valid default
    describe('inputs', () => {
      config.inputs.forEach((input) => {
        it(`input "${input.name}" has label, type, and valid default`, () => {
          expect(input.label).toBeTruthy()
          expect(['number', 'select', 'slider', 'radio']).toContain(input.type)
          expect(input.default).toBeDefined()

          if (input.type === 'select' || input.type === 'radio') {
            expect(input.options).toBeDefined()
            expect(input.options!.length).toBeGreaterThan(0)
            const optionValues = input.options!.map((o) => o.value)
            expect(optionValues).toContain(input.default)
          }
        })
      })
    })

    // 3. calculate() with defaults produces valid CalculateResult
    it('calculate() with defaults produces valid CalculateResult', () => {
      const defaults: Record<string, number | string> = {}
      for (const input of config.inputs) {
        defaults[input.name] = input.default
      }
      const result = config.calculate(defaults)
      expect(result).toBeValidResult()
    })

    // 4. Result values contain entries for all defined results
    it('result values contain entries for all defined results', () => {
      const defaults: Record<string, number | string> = {}
      for (const input of config.inputs) {
        defaults[input.name] = input.default
      }
      const result = config.calculate(defaults)
      for (const resultDef of config.results) {
        expect(result.values).toHaveProperty(resultDef.name)
      }
    })

    // 5. Medium/complex tiers produce breakdown and have breakdownColumns
    if (config.tier === 'medium' || config.tier === 'complex') {
      it('produces breakdown and has breakdownColumns', () => {
        const defaults: Record<string, number | string> = {}
        for (const input of config.inputs) {
          defaults[input.name] = input.default
        }
        const result = config.calculate(defaults)
        expect(result.breakdown).toBeDefined()
        expect(result.breakdown).toBeValidBreakdown()
        expect(config.breakdownColumns).toBeDefined()
        expect(config.breakdownColumns!.length).toBeGreaterThan(0)
      })
    }

    // 6. Complex tier produces chartData and has chartConfig
    if (config.tier === 'complex') {
      it('produces chartData and has chartConfig', () => {
        const defaults: Record<string, number | string> = {}
        for (const input of config.inputs) {
          defaults[input.name] = input.default
        }
        const result = config.calculate(defaults)
        expect(result.chartData).toBeDefined()
        expect(Array.isArray(result.chartData)).toBe(true)
        expect(result.chartData!.length).toBeGreaterThan(0)
        expect(config.chartConfig).toBeDefined()
      })
    }

    // 7. relatedCalculators reference valid slugs
    it('relatedCalculators reference valid slugs', () => {
      const allSlugs = getAllCalculators().map((c) => c.slug)
      for (const slug of config.relatedCalculators) {
        expect(allSlugs).toContain(slug)
      }
    })

    // 8. validate() returns null for valid defaults (if validate exists)
    if (config.validate) {
      it('validate() returns null for valid defaults', () => {
        const defaults: Record<string, number | string> = {}
        for (const input of config.inputs) {
          defaults[input.name] = input.default
        }
        const errors = config.validate!(defaults)
        expect(errors).toBeNull()
      })
    }
  })
}
