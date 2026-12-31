import { describe, expect, it } from 'vitest'
import type { IndicatorSeries } from '../contracts/indicator'
import { changeFromYearBefore, cpiFindings, growthFindings, latestSummary, populationFindings, toLastCommonPeriod } from './findings'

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

const growth: IndicatorSeries = {
  ...cpi, indicator: 'population_growth', unit: { code: 'prosent', display: 'percent', decimals: 2 },
  regions: [{ code: 'NO', name: 'Norge' }, { code: 'SE', name: 'Sverige' }],
  points: [
    { region: 'NO', period: '2025', value: 0.8 }, { region: 'SE', period: '2025', value: 0.34 },
    { region: 'NO', period: '2026', value: 0.59 }, { region: 'SE', period: '2026', value: null },
  ],
}

describe('population', () => {
  it('stops a comparison at the last common year and says why', () => {
    const common = toLastCommonPeriod(growth)
    expect(common.points.every((point) => point.period === '2025')).toBe(true)
    const findings = growthFindings(common, growth)
    expect(findings.heading).toBe('Norge vokste raskest til 1. januar 2025')
    expect(findings.notes).toContain('Sverige mangler tall for 2026, så sammenligningen stopper i 2025.')
  })

  it('does not take a percent of a percent', () => {
    expect(latestSummary(toLastCommonPeriod({ ...growth, regions: [growth.regions[0]] }))?.change).toBe('Året før: 0,80 %')
  })

  it('states the count and the yearly change for Norway', () => {
    const total = { ...cpi, indicator: 'population_total', unit: { code: 'personer', display: 'number' as const } }
    const findings = populationFindings(total)
    expect(findings.heading).toBe('Norge hadde 100 innbyggere 1. januar 2025')
    expect(findings.lead).toBe('Det var 3 flere enn ett år tidligere.')
  })
})
