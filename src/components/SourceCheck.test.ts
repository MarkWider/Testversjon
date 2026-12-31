import { describe, expect, it } from 'vitest'
import type { IndicatorSeries } from '../contracts/indicator'
import { checkRows } from './SourceCheck'

const series = (points: Array<[string, number]>) => ({
  points: points.map(([period, value]) => ({ region: 'NO', period, value })),
}) as IndicatorSeries

describe('source check', () => {
  it('shows the latest common year and the known difference', () => {
    expect(checkRows(series([['1973', 3948235], ['2025', 10], ['2026', 11]]), series([['1973', 3948234], ['2025', 10]]))).toEqual([
      { year: '2025', ssb: 10, eurostat: 10 },
      { year: '1973', ssb: 3948235, eurostat: 3948234 },
    ])
  })
})
