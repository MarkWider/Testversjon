import { describe, expect, it } from 'vitest'
import type { IndicatorSeries } from '../contracts/indicator'
import { compareFindings, growthRateFindings } from './findings'
import { initialCountries, selectRecentPeriods } from './IndicatorContent'

const names: Record<string, string> = { NO: 'Norge', SE: 'Sverige', DK: 'Danmark', EU27_2020: 'EU-snittet', DE: 'Tyskland' }
const series = (values: Record<string, number>): IndicatorSeries => ({
  indicator: 'land_x', title: 'x', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  source: { id: 'eurostat', label: 'x', official: true },
  regions: Object.keys(values).map((code) => ({ code, name: names[code] })),
  points: Object.entries(values).map(([region, value]) => ({ region, period: '2025', value })),
})

describe('comparison with chosen countries', () => {
  it('ranks Norway among countries, with the EU average beside', () => {
    const findings = compareFindings(series({ NO: 4, SE: 8, DK: 6, EU27_2020: 3 }))
    expect(findings.heading).toBe('Norge lå lavest i 2025')
    expect(findings.notes[0]).toMatch(/^Norge lå over EU-snittet, som var 3,0\s%\.$/)
  })

  it('shows only Sweden and Denmark from the start', () => {
    expect([...initialCountries(series({ NO: 1, SE: 2, DK: 3, EU27_2020: 4, DE: 5 }))]).toEqual(['NO', 'SE', 'DK'])
  })

  it('counts calendar years, also with gaps between observations', () => {
    const points = ['2009', '2013', '2017', '2021', '2025'].map((period) => ({ region: 'NO', period, value: 1 }))
    expect(selectRecentPeriods(points, 10)).toEqual(['2017', '2021', '2025'])
  })
})

describe('a yearly growth rate', () => {
  it('is compared with the average of the period, not with its first year', () => {
    const data: IndicatorSeries = { ...series({ NO: 0 }), indicator: 'mainland_growth', points: [
      { region: 'NO', period: '2023', value: 4 }, { region: 'NO', period: '2024', value: -1 }, { region: 'NO', period: '2025', value: 3 },
    ] }
    const findings = growthRateFindings(data)
    expect(findings.heading).toBe('Veksten i 2025 var over gjennomsnittet')
    expect(findings.notes[0]).toContain('2024')
  })
})
