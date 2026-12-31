import { describe, expect, it, vi } from 'vitest'
import { validateIndicatorSeries } from '../contracts/validate'
import { EUROSTAT_INDICATORS, buildEurostatUrl, createEurostatSource, fetchEurostatSeries, normalizeEurostat, yearlyGrowth } from './eurostat'
// Real, unmodified response captured 2026-12-31 from dataset demo_gind
//   ?format=JSON&lang=EN&freq=A&indic_de=JAN&geo=NO&geo=SE&geo=DK
import realResponse from './__fixtures__/eurostat.population.json'

type Json = { id: string[]; size: number[]; value: Record<string, unknown>; dimension: Record<string, any>; updated: string }
const copy = () => JSON.parse(JSON.stringify(realResponse)) as Json
const deps = (body: unknown = realResponse) => ({ fetchJson: () => Promise.resolve(body), now: () => new Date('2026-12-31T15:00:00Z') })
const at = (s: { points: Array<{ region: string; period: string; value: number | null }> }, region: string, period: string) =>
  s.points.find((p) => p.region === region && p.period === period)?.value

describe('Eurostat population_comparison', () => {
  it('asks for total population on 1 January in the three countries', () => {
    const url = new URL(buildEurostatUrl(EUROSTAT_INDICATORS.population_comparison))
    expect(url.pathname).toMatch(/\/demo_gind$/)
    expect(url.searchParams.get('indic_de')).toBe('JAN')
    // No country filter: the reader chooses among all the dataset has.
    expect(url.searchParams.getAll('geo')).toEqual([])
  })

  it('normalises the real response', async () => {
    const series = await fetchEurostatSeries('population_comparison', undefined, deps())
    expect(validateIndicatorSeries(series)).toEqual([])
    expect(series.regions.map((r) => r.name)).toEqual(['Norge', 'Sverige', 'Danmark'])
    expect(series.points).toHaveLength(3 * 67)
    // The response lists DK first, so these also prove the country mapping.
    expect(['NO', 'SE', 'DK'].map((r) => at(series, r, '2026'))).toEqual([5627400, 10605529, 6025603])
    expect(['NO', 'SE', 'DK'].map((r) => at(series, r, '2024'))).toEqual([5550203, 10551707, 5961249])
    expect(series.points.slice(0, 3).map((p) => p.region)).toEqual(['NO', 'SE', 'DK'])
    expect(series.calculation).toBeUndefined()
    expect(series.source).toMatchObject({
      updatedAt: '2026-11-26T10:00:00.000Z',
      fetchedAt: '2026-12-31T15:00:00.000Z',
    })
    expect(series.source.selection?.map((s) => s.value)).toContain('Population on 1 January - total')
  })

  it('maps cells by dimension id when the storage order changes', () => {
    const body = copy()
    const [years, countries] = [body.dimension.time.category.index, body.dimension.geo.category.index]
    const [nYears, nCountries] = [Object.keys(years).length, Object.keys(countries).length]
    const value: Record<string, unknown> = {}
    for (const c of Object.values<number>(countries)) {
      for (const y of Object.values<number>(years)) value[y * nCountries + c] = body.value[c * nYears + y]
    }
    const swapped = { ...body, id: ['freq', 'indic_de', 'time', 'geo'], size: [1, 1, nYears, nCountries], value }
    expect(normalizeEurostat(swapped, 'population_comparison', '').points).toEqual(
      normalizeEurostat(realResponse, 'population_comparison', '').points,
    )
  })

  it('keeps a missing cell as a gap, never zero', () => {
    const body = copy()
    delete body.value[String(body.dimension.geo.category.index.SE * 67 + body.dimension.time.category.index['2026'])]
    const series = normalizeEurostat(body, 'population_comparison', '')
    expect(at(series, 'SE', '2026')).toBeNull()
    expect(at(series, 'NO', '2026')).toBe(5627400)
  })

  it('filters regions and period', async () => {
    const series = await fetchEurostatSeries('population_comparison', { regions: ['DK', 'XX'], from: '2025' }, deps())
    expect(series.regions).toEqual([{ code: 'DK', name: 'Danmark' }])
    expect(series.points.map((p) => p.period)).toEqual(['2025', '2026'])
  })
})

describe('Eurostat population_growth', () => {
  it('computes growth from the year before', async () => {
    const series = await fetchEurostatSeries('population_growth', undefined, deps())
    expect(validateIndicatorSeries(series)).toEqual([])
    const rounded = (year: string) => ['NO', 'SE', 'DK'].map((r) => Number(at(series, r, year)!.toFixed(2)))
    expect(rounded('2025')).toEqual([0.8, 0.34, 0.53])
    expect(rounded('2026')).toEqual([0.59, 0.17, 0.55])
    expect(series.points[0].period).toBe('1961')
    expect(series.unit.display).toBe('percent')
    expect(series.calculation).toContain('100 ×')
  })

  it('computes before trimming, so the first year shown has its growth', async () => {
    const series = await fetchEurostatSeries('population_growth', { from: '2026', regions: ['NO'] }, deps())
    expect(series.points).toHaveLength(1)
    expect(series.points[0].value).toBeCloseTo(0.591, 3)
  })

  it('leaves a gap for a missing year, the year after it, and a zero base', () => {
    const p = (period: string, value: number | null) => ({ region: 'NO', period, value })
    const growth = (...points: ReturnType<typeof p>[]) => yearlyGrowth(points).map((x) => x.value)
    expect(growth(p('2000', 100), p('2001', null), p('2002', 110), p('2003', 121))).toEqual([null, null, expect.closeTo(10)])
    // A year absent from the list must not be bridged.
    expect(growth(p('2000', 100), p('2002', 110))).toEqual([null])
    expect(growth(p('2000', 0), p('2001', 110))).toEqual([null])
  })
})

describe('Eurostat failures', () => {
  it.each<[string, (b: Json) => unknown]>([
    ['not a dataset', () => ({ error: [{ status: 404 }] })],
    ['an extra dimension', (b) => ({ ...b, id: ['sex', ...b.id], size: [1, ...b.size] })],
    ['a non-numeric value', (b) => ({ ...b, value: { ...b.value, 0: '5' } })],
    ['a size that does not match', (b) => ({ ...b, size: [1, 1, 2, 67] })],
    ['an unreadable date', (b) => ({ ...b, updated: 'i går' })],
    ['another indicator', (b) => { b.dimension.indic_de.category.index = { DEC: 0 }; return b }],
  ])('rejects %s as invalid', (_name, change) => {
    expect(() => normalizeEurostat(change(copy()), 'population_comparison', '')).toThrow(
      expect.objectContaining({ code: 'invalid' }),
    )
  })

  it('reports an empty answer as not_found and a network failure as source_unavailable', async () => {
    await expect(fetchEurostatSeries('population_comparison', undefined, deps({ ...copy(), value: {} }))).rejects.toMatchObject({ code: 'not_found' })
    const fetchJson = () => Promise.reject(new Error('nede'))
    await expect(fetchEurostatSeries('population_comparison', undefined, { fetchJson })).rejects.toMatchObject({ code: 'source_unavailable' })
  })

  it('rejects unknown regions and does not fetch unknown indicators', async () => {
    await expect(fetchEurostatSeries('population_comparison', { regions: ['XX'] }, deps())).rejects.toMatchObject({ code: 'invalid' })
    const fetchJson = vi.fn()
    expect(await createEurostatSource({ fetchJson }).fetch('toString')).toBeNull()
    expect(fetchJson).not.toHaveBeenCalled()
  })
})
