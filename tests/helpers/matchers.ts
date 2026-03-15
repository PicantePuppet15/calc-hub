interface MatcherResult {
  pass: boolean
  message: () => string
}

export function toBeValidResult(received: unknown): MatcherResult {
  const pass = (() => {
    if (typeof received !== 'object' || received === null) return false

    const obj = received as Record<string, unknown>

    // Must have values as a Record with at least one key
    if (typeof obj.values !== 'object' || obj.values === null) return false
    const values = obj.values as Record<string, unknown>
    const keys = Object.keys(values)
    if (keys.length === 0) return false
    for (const key of keys) {
      const v = values[key]
      if (typeof v !== 'number' && typeof v !== 'string') return false
    }

    // Optional breakdown must be an array
    if ('breakdown' in obj && obj.breakdown !== undefined) {
      if (!Array.isArray(obj.breakdown)) return false
    }

    // Optional chartData must be array of objects with x and numeric y
    if ('chartData' in obj && obj.chartData !== undefined) {
      if (!Array.isArray(obj.chartData)) return false
      for (const point of obj.chartData) {
        if (typeof point !== 'object' || point === null) return false
        const p = point as Record<string, unknown>
        if (!('x' in p)) return false
        if (typeof p.y !== 'number') return false
      }
    }

    return true
  })()

  return {
    pass,
    message: () =>
      pass
        ? 'expected value not to be a valid CalculateResult'
        : 'expected value to be a valid CalculateResult with values Record<string, number|string>, optional breakdown array, and optional chartData array of {x, y: number}',
  }
}

export function toBeValidBreakdown(received: unknown): MatcherResult {
  const pass = (() => {
    if (!Array.isArray(received)) return false
    if (received.length === 0) return true

    const firstKeys = Object.keys(received[0] as Record<string, unknown>).sort().join(',')
    for (const row of received) {
      if (typeof row !== 'object' || row === null) return false
      const rowKeys = Object.keys(row as Record<string, unknown>).sort().join(',')
      if (rowKeys !== firstKeys) return false
    }

    return true
  })()

  return {
    pass,
    message: () =>
      pass
        ? 'expected value not to be a valid breakdown'
        : 'expected value to be a valid breakdown array where all rows have the same keys',
  }
}
