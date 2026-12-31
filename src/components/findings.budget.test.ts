import { describe, expect, it } from 'vitest'
import type { IndicatorSeries } from '../contracts/indicator'
import { emissionFindings, findingsFor } from './findings'
import { latestAmounts } from './HealthAmounts'

const series = (indicator: string, points: Array<[string, number | null]>, display: 'number' | 'percent' = 'number'): IndicatorSeries => ({
  indicator, title: indicator, unit: { code: 'x', display, decimals: display === 'percent' ? 2 : 0 },
  source: { id: 'ssb', label: 'SSB', official: true }, regions: [{ code: 'NO', name: 'Norge' }],
  points: points.map(([period, value]) => ({ region: 'NO', period, value })),
})

describe('health share and emissions', () => {
  it('states the latest share and where the period started', () => {
    const findings = findingsFor(series('health_expenditure_share', [['2001', 16], ['2025', 14.63]], 'percent'), series('health_expenditure_share', []))
    expect(findings.heading).toBe('Helse utgjorde 14,63 % av de offentlige utgiftene i 2025')
    expect(findings.lead).toBe('I 2001 var andelen 16,00 %.')
  })

  it('compares emissions with the shown start and with the first year', () => {
    const full = series('greenhouse_gas_emissions', [['1990', 50], ['2001', 55], ['2025', 44]])
    const shown = series('greenhouse_gas_emissions', [['2001', 55], ['2025', 44]])
    const findings = emissionFindings(shown, full)
    expect(findings.heading).toBe('Utslippene var 20,0\u00a0% lavere i 2025 enn i 2001')
    expect(findings.notes[0]).toBe('Sammenlignet med 1990 var utslippene 12,0\u00a0% lavere i 2025.')
  })

  it('shows the amounts for the latest year both have', () => {
    expect(latestAmounts(series('a', [['2024', 1], ['2025', 2]]), series('b', [['2024', 10], ['2025', null]]))).toEqual({ year: '2024', health: 1, total: 10 })
  })
})
