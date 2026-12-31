import { describe, expect, it } from 'vitest'
import type { IndicatorSeries } from '../contracts/indicator'
import { latestNorway, yearlyChange } from './KeyFigures'

const series = (points: Array<[string, number | null]>) => ({
  points: points.map(([period, value]) => ({ region: 'NO', period, value })),
}) as IndicatorSeries

describe('front page figures', () => {
  it('uses the latest year with a value', () => {
    expect(latestNorway(series([['2024', 5], ['2025', null]]))?.period).toBe('2024')
  })

  it('computes price growth from the year before', () => {
    expect(yearlyChange(series([['2024', 97], ['2025', 100]]))).toBeCloseTo(3.0928, 3)
  })

  it('leaves a gap when the year before is missing or zero', () => {
    expect(yearlyChange(series([['2023', 97], ['2025', 100]]))).toBeUndefined()
    expect(yearlyChange(series([['2024', 0], ['2025', 100]]))).toBeUndefined()
  })
})
