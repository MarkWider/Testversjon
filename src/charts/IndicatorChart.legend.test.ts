import { describe, expect, it } from 'vitest'
import type { IndicatorSeries } from '../contracts/indicator'
import { buildIndicatorChartOption } from './IndicatorChart'

describe('chart legend', () => {
  it('cannot hide a country that the buttons and table still show', () => {
    const series: IndicatorSeries = {
      indicator: 'gdp_per_capita', title: 'x', unit: { code: 'USD', display: 'number' },
      source: { id: 'worldbank', label: 'x', official: true }, regions: [{ code: 'NO', name: 'Norge' }], points: [],
    }
    const colors = { background: '', surface: '', text: '', muted: '', border: '', latest: '' }
    expect(buildIndicatorChartOption(series, { reducedMotion: true, colors }).legend).toMatchObject({ selectedMode: false })
  })
})
