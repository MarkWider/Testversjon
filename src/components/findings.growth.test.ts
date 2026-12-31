import { describe, expect, it } from 'vitest'
import type { IndicatorSeries, RegionCode } from '../contracts/indicator'
import { growthFindings } from './findings'

const names: Record<string, string> = { NO: 'Norge', SE: 'Sverige', DK: 'Danmark' }
const growth = (points: Array<[RegionCode, string, number | null]>): IndicatorSeries => ({
  indicator: 'population_growth', title: 'x', unit: { code: 'prosent', display: 'percent', decimals: 2 },
  source: { id: 'eurostat', label: 'x', official: true },
  regions: (['NO', 'SE', 'DK'] as RegionCode[]).filter((code) => points.some(([region]) => region === code)).map((code) => ({ code, name: names[code] })),
  points: points.map(([region, period, value]) => ({ region, period, value })),
})

describe('growth comparison with missing years', () => {
  it('shows an empty state when the countries share no year', () => {
    const series = growth([['NO', '2023', 1], ['SE', '2024', 2], ['DK', '2024', 3]])
    expect(growthFindings(series, series).heading).toBe('Ingen felles år i utvalget')
  })

  it('counts only years where all shown countries have a value', () => {
    const series = growth([
      ['NO', '2023', 9], ['SE', '2023', 1],
      ['NO', '2024', 1], ['SE', '2024', 2], ['DK', '2024', 3],
    ])
    const findings = growthFindings(series, series)
    expect(findings.notes[0]).toBe('Norge hadde høyest vekst alene i 0 av 1 år i utvalget.')
    expect(findings.heading).toBe('Danmark vokste raskest til 1. januar 2024')
  })
})
