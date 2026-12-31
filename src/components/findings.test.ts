import { describe, expect, it } from 'vitest'
import type { IndicatorSeries } from '../contracts/indicator'
import { changeFromYearBefore, cpiFindings, latestSummary } from './findings'

const cpi: IndicatorSeries = {
  indicator: 'cpi_annual_total', title: 'KPI',
  unit: { code: 'Indeks (2025=100)', display: 'number', decimals: 1 },
  source: { id: 'ssb', label: 'SSB', official: true },
  regions: [{ code: 'NO', name: 'Norge' }],
  points: [['2022', 80], ['2023', 92], ['2024', 97], ['2025', 100]].map(([period, value]) => ({ region: 'NO', period: String(period), value: Number(value) })),
}

describe('derived facts', () => {
  it('separates the index level from price growth', () => {
    expect(latestSummary(cpi)).toEqual({ value: '100,0', period: 'årsgjennomsnitt 2025', change: 'Prisvekst fra 2024: 3,1\u00a0% (beregnet av oss)' })
  })

  it('describes the shown period and names the largest yearly growth', () => {
    const findings = cpiFindings(cpi)
    expect(findings.heading).toBe('Prisnivået var 25,0\u00a0% høyere i 2025 enn i 2022')
    expect(findings.lead).toBe('Fra 2024 til 2025 steg prisnivået med 3,1\u00a0%.')
    expect(findings.notes[0]).toBe('Den største årsveksten i utvalget var 15,0\u00a0%, i 2023.')
  })

  it('does not bridge a missing year', () => {
    const gap = { ...cpi, points: cpi.points.filter((point) => point.period !== '2024') }
    expect(changeFromYearBefore(gap, '2025')).toBeUndefined()
    expect(latestSummary(gap)?.change).toBeUndefined()
  })
})
