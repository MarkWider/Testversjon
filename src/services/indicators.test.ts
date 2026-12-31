import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { IndicatorSeries } from '../contracts/indicator'
import { validateIndicatorSeries } from '../contracts/validate'
import { IndicatorError, getIndicatorData, getSourceReference } from './indicators'
import gdpFixture from '../adapters/__fixtures__/eurostat.gdpPerCapita.json'

function response(body: unknown, ok = true, status = 200): Response {
  return { ok, status, json: () => Promise.resolve(body) } as unknown as Response
}

const fetchMock = vi.fn((_url: string | URL | Request) => Promise.resolve(response(gdpFixture)))

beforeEach(() => {
  fetchMock.mockClear()
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => vi.unstubAllGlobals())

const uniquePeriods = (series: IndicatorSeries) => [...new Set(series.points.map((p) => p.period))].sort()

describe('getIndicatorData("gdp_per_capita") — Eurostat (DEC-024)', () => {
  it('is a contract-valid Eurostat series in purchasing power standards', async () => {
    const series = await getIndicatorData('gdp_per_capita')
    expect(validateIndicatorSeries(series)).toEqual([])
    expect(series.source).toMatchObject({ id: 'eurostat', official: true, reference: getSourceReference('gdp_per_capita') })
    expect(series.unit).toEqual({ code: 'PPS per innbygger', display: 'number', decimals: 0 })
    expect(series.regions.map((r) => r.code)).toEqual(['NO', 'SE', 'DK'])
    const url = new URL(String(fetchMock.mock.calls[0][0]))
    expect(url.searchParams.get('unit')).toBe('CP_PPS_EU27_2020_HAB')
    expect(url.searchParams.get('na_item')).toBe('B1GQ')
  })

  it('carries the published values, sorted by period then region', async () => {
    const series = await getIndicatorData('gdp_per_capita')
    const at = (region: string, period: string) => series.points.find((p) => p.region === region && p.period === period)?.value
    expect(at('NO', '2025')).toBe(67048.5)
    expect(at('DK', '2025')).toBe(53940.8)
    // The dataset's time axis starts in 1975, the three countries in 1995.
    expect(uniquePeriods(series)[0]).toBe('1995')
    expect(series.points.slice(-3).map((p) => [p.period, p.region])).toEqual([['2025', 'NO'], ['2025', 'SE'], ['2025', 'DK']])
  })

  it('gives the same full series for both period modes, and honours from, to and regions', async () => {
    const all = await getIndicatorData('gdp_per_capita', { periodMode: 'all' })
    expect(uniquePeriods(await getIndicatorData('gdp_per_capita'))).toEqual(uniquePeriods(all))
    const cut = await getIndicatorData('gdp_per_capita', { from: '2020', to: '2022', regions: ['DK', 'NO'] })
    expect(uniquePeriods(cut)).toEqual(['2020', '2021', '2022'])
    expect(cut.regions.map((r) => r.code)).toEqual(['NO', 'DK'])
  })
})

describe('getIndicatorData error codes', () => {
  it('unknown indicator → not_found, without a network call', async () => {
    await expect(getIndicatorData('does_not_exist')).rejects.toBeInstanceOf(IndicatorError)
    await expect(getIndicatorData('does_not_exist')).rejects.toMatchObject({ code: 'not_found' })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it.each([
    ['HTTP failure', () => Promise.resolve(response(null, false, 503)), 'source_unavailable'],
    ['network throw', () => Promise.reject(new Error('ECONNRESET')), 'source_unavailable'],
    ['unparseable body', () => Promise.resolve(response('garbage')), 'invalid'],
  ] as const)('%s → %s', async (_, reply, code) => {
    fetchMock.mockImplementationOnce(reply)
    await expect(getIndicatorData('gdp_per_capita')).rejects.toMatchObject({ code })
  })
})

describe('validateIndicatorSeries', () => {
  const base = (): IndicatorSeries => ({
    indicator: 'x',
    title: 'X',
    unit: { code: 'USD', display: 'currency', currency: 'USD', decimals: 0 },
    source: { id: 'sample', label: 'Sample', official: false },
    regions: [{ code: 'NO', name: 'Norge' }],
    points: [{ region: 'NO', period: '2020', value: 1 }],
  })

  it('accepts a well-formed series', () => {
    expect(validateIndicatorSeries(base())).toEqual([])
  })

  it('rejects a non-object', () => {
    expect(validateIndicatorSeries(null).length).toBeGreaterThan(0)
    expect(validateIndicatorSeries('nope').length).toBeGreaterThan(0)
  })

  it('requires unit.currency when unit.display is "currency"', () => {
    const bad = base()
    delete bad.unit.currency
    expect(validateIndicatorSeries(bad)).toContain(
      "unit.currency må være satt når unit.display === 'currency'",
    )
  })

  it('rejects a point whose region is not declared in regions', () => {
    const bad = base()
    bad.points.push({ region: 'ZZ', period: '2020', value: 2 })
    expect(validateIndicatorSeries(bad).some((m) => m.includes('ZZ'))).toBe(true)
  })

  it('rejects an empty regions list', () => {
    const bad = base()
    bad.regions = []
    expect(validateIndicatorSeries(bad)).toContain(
      'regions må inneholde minst én region',
    )
  })

  it('accepts null as a point value (known gap)', () => {
    const ok = base()
    ok.points.push({ region: 'NO', period: '2021', value: null })
    expect(validateIndicatorSeries(ok)).toEqual([])
  })
})
