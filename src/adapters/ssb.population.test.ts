import { afterEach, describe, expect, it, vi } from 'vitest'
import { validateIndicatorSeries } from '../contracts/validate'
import { getIndicatorData } from '../services/indicators'
import { SSB_INDICATORS, buildSsbUrl, normalizeSsb, parseSsbPayload } from './ssb'
// Real, unmodified SSB response captured 2026-12-31T14:15Z from table 05803
//   &valuecodes[ContentsCode]=Personer&valuecodes[Tid]=*
import realResponse from './__fixtures__/ssb.populationTotal.json'

const ID = 'population_total'
const FETCHED_AT = '2026-12-31T14:15:00.000Z'

type Json = { id: string[]; size: number[]; dimension: Record<string, any>; value: Array<number | null> }
const copy = () => JSON.parse(JSON.stringify(realResponse)) as Json
const normalize = (body: unknown) => normalizeSsb(parseSsbPayload(body), ID, FETCHED_AT)

afterEach(() => vi.unstubAllGlobals())

describe('SSB population_total', () => {
  it('requests the national series from table 05803', () => {
    const url = new URL(buildSsbUrl(SSB_INDICATORS[ID]))
    expect(url.pathname).toContain('/tables/05803/data')
    expect(url.searchParams.get('valuecodes[ContentsCode]')).toBe('Personer')
    expect(url.searchParams.get('valuecodes[Tid]')).toBe('*')
  })

  it('normalises the real response to a contract-valid series from 1816', () => {
    const series = normalize(realResponse)
    expect(validateIndicatorSeries(series)).toEqual([])
    expect(series.regions).toEqual([{ code: 'NO', name: 'Norge' }])
    expect(series.unit).toEqual({ code: 'personer', display: 'number', decimals: 0 })
    expect(series.points).toHaveLength(211)
    expect(series.points[0].period).toBe('1816')
    expect(series.points.at(-1)).toEqual({ region: 'NO', period: '2026', value: 5627400 })
    expect(series.points.every((p) => p.value !== null)).toBe(true)
  })

  it('returns the full history by default through the service', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(realResponse) })))
    const series = await getIndicatorData(ID)
    expect(series.source.label).toBe('Statistisk sentralbyrå, tabell 05803')
    expect(series.points[0].period).toBe('1816')
  })

  it('keeps a missing value as a gap', () => {
    const body = copy()
    body.value[body.value.length - 1] = null
    expect(normalize(body).points.at(-1)?.value).toBeNull()
  })

  it.each([
    ['measuringType', 'Average'],
    ['refperiod', '31.12.'],
  ])('rejects a changed %s', (key, value) => {
    const body = copy()
    body.dimension.ContentsCode.extension[key].Personer = value
    expect(() => normalize(body)).toThrow(expect.objectContaining({ code: 'invalid' }))
  })

  it('rejects an unexpected extra dimension', () => {
    const body = copy()
    body.id = ['Region', ...body.id]
    body.size = [1, ...body.size]
    body.dimension.Region = { category: { index: { '03': 0 }, label: { '03': 'Oslo' } } }
    expect(() => normalize(body)).toThrow(expect.objectContaining({ code: 'invalid' }))
  })
})
