import { expect } from 'vitest'
import '@testing-library/jest-dom/vitest'
import { toBeValidResult, toBeValidBreakdown } from './matchers'

expect.extend({ toBeValidResult, toBeValidBreakdown })

declare module 'vitest' {
  interface Assertion {
    toBeValidResult(): void
    toBeValidBreakdown(): void
  }
  interface AsymmetricMatchersContaining {
    toBeValidResult(): void
    toBeValidBreakdown(): void
  }
}
