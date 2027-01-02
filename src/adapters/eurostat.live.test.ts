// NETWORK TEST — run with `pnpm test:live`.
import { describe, expect, it } from 'vitest'
import { EUROSTAT_INDICATORS, buildEurostatUrl, fetchEurostatSeries } from './eurostat'
import { fetchSsbSeries } from './ssb'

describe('Eurostat live — population', () => {
  it('agrees with SSB for Norway in every shared year except 1973', async () => {
    const [eurostat, ssb] = await Promise.all([
      fetchEurostatSeries('population_comparison', { regions: ['NO'] }),
      fetchSsbSeries('population_total'),
    ])
    const ssbByYear = new Map(ssb.points.map((p) => [p.period, p.value]))
    const shared = eurostat.points.filter((p) => ssbByYear.has(p.period))
    expect(shared.length).toBeGreaterThanOrEqual(67)
    // SSB says 3 948 235 and Eurostat 3 948 234. Cause unknown.
    expect(shared.filter((p) => p.value !== ssbByYear.get(p.period)).map((p) => p.period)).toEqual(['1973'])
  })

  it('has no gaps through 2026 and no status flags such as breaks', { timeout: 60_000 }, async () => {
    const [series, raw] = await Promise.all([
      fetchEurostatSeries('population_comparison', { to: '2026', regions: ['NO', 'SE', 'DK'] }),
      fetch(`${buildEurostatUrl(EUROSTAT_INDICATORS.population_comparison)}&geo=NO&geo=SE&geo=DK`).then((r) => r.json() as Promise<{ status?: unknown }>),
    ])
    expect(series.points).toHaveLength(3 * 67)
    expect(series.points.every((p) => p.value !== null)).toBe(true)
    // A flag here means the contract needs a field for it (DEC-018).
    expect(raw.status).toBeUndefined()
  })

  it('has the same totals as dataset demo_pjan', async () => {
    const res = await fetch('https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/demo_pjan?format=JSON&lang=EN&freq=A&unit=NR&age=TOTAL&sex=T&geo=NO&geo=SE&geo=DK')
    const body = (await res.json()) as {
      value: Record<string, number>
      dimension: Record<'geo' | 'time', { category: { index: Record<string, number> } }>
    }
    const geo = body.dimension.geo.category.index
    const time = body.dimension.time.category.index
    const series = await fetchEurostatSeries('population_comparison', { regions: ['NO', 'SE', 'DK'] })
    const shared = series.points.filter((p) => p.period in time)
    expect(shared.length).toBeGreaterThanOrEqual(3 * 66)
    for (const p of shared) {
      expect(p.value, `${p.region} ${p.period}`).toBe(body.value[geo[p.region] * Object.keys(time).length + time[p.period]])
    }
  })
})
