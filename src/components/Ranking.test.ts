import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { IndicatorSeries } from '../contracts/indicator'
import { dividedBy } from '../adapters/ssb'
import Ranking, { ranking, rankingYear } from './Ranking'

const series = (points: Array<[string, string, number | null]>): IndicatorSeries => ({
  indicator: 'x', title: 'x', unit: { code: 'x', display: 'number' }, source: { id: 'ssb', label: 'x', official: true },
  regions: [...new Set(points.map(([region]) => region))].map((code) => ({ code, name: code })),
  points: points.map(([region, period, value]) => ({ region, period, value })),
})

describe('ranking of countries', () => {
  const data = series([['NO', '2024', 2], ['SE', '2024', 3], ['DK', '2024', 1], ['NO', '2025', 5], ['SE', '2025', null], ['DK', '2025', null]])
  it('skips a newest year few countries have reported', () => expect(rankingYear(data)).toBe('2024'))
  it('lists the highest first and leaves out missing ones', () => {
    expect(ranking(data, '2024').map((row) => row.code)).toEqual(['SE', 'NO', 'DK'])
    expect(ranking(data, '2025').map((row) => row.code)).toEqual(['NO'])
  })
})

describe('a series set against another', () => {
  const amount = series([['NO', '1999', 5], ['NO', '2015', 20], ['NO', '2016', 33], ['NO', '2017', null]])
  const other = series([['NO', '2015', 100], ['NO', '2016', 110], ['NO', '2017', 120]])
  const per = { indicator: 'cpi_annual_total', calculation: 'c', divisor: 'd' } as const
  it('gives a share, drops years without a divisor and keeps gaps', () => {
    expect(dividedBy(amount, other, per).points.map((p) => [p.period, p.value])).toEqual([['2015', 20], ['2016', 30], ['2017', null]])
  })
  it('can set a base year to 100 and says what it divided by', () => {
    const result = dividedBy(amount, other, { ...per, baseYear: '2015' })
    expect(result.points.map((p) => p.value && Math.round(p.value))).toEqual([100, 150, null])
    expect(result.source.selection).toEqual([{ label: 'Delt på', value: 'd' }])
  })
})

describe('the one ranking on a page', () => {
  const data = series([['NO', '2025', 2], ['SE', '2025', 3], ['DE', '2025', 1]])
  it('shows the chosen countries and offers the rest', () => {
    const html = renderToStaticMarkup(createElement(Ranking, { series: data, selected: new Set(['NO', 'SE']) }))
    expect(html).toContain('>SE<')
    expect(html).not.toContain('>DE<')
    expect(html).toContain('Vis alle 3 land')
  })
})
