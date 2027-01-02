// The source standard (docs/sources/README.md, DEC-017): every published
// indicator links to the table its numbers actually come from.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { validateIndicatorSeries } from '../contracts/validate'
import { buildSsbUrl, SSB_INDICATORS } from '../adapters/ssb'
import { getIndicatorData, getSourceReference, listIndicatorSources } from './indicators'
import cpi from '../adapters/__fixtures__/ssb.cpiAnnualTotal.json'
import health from '../adapters/__fixtures__/ssb.healthShare.json'
import emissions from '../adapters/__fixtures__/ssb.emissions.json'
import population from '../adapters/__fixtures__/ssb.populationTotal.json'
import eurostat from '../adapters/__fixtures__/eurostat.population.json'
import gdp from '../adapters/__fixtures__/eurostat.gdpPerCapita.json'

/** Real responses per indicator, with the table code the RESPONSE reports. */
const RESPONSES: Record<string, { body: unknown; tableId: string }> = {
  cpi_annual_total: { body: cpi, tableId: cpi.extension.px.tableid },
  population_total: { body: population, tableId: population.extension.px.tableid },
  population_comparison: { body: eurostat, tableId: eurostat.extension.id.toLowerCase() },
  population_growth: { body: eurostat, tableId: eurostat.extension.id.toLowerCase() },
  health_expenditure: { body: health, tableId: health.extension.px.tableid },
  public_expenditure_total: { body: health, tableId: health.extension.px.tableid },
  health_expenditure_share: { body: health, tableId: health.extension.px.tableid },
  greenhouse_gas_emissions: { body: emissions, tableId: emissions.extension.px.tableid },
  gdp_per_capita: { body: gdp, tableId: gdp.extension.id.toLowerCase() },
}

/** One recorded response per trend and comparison (DEC-026). */
const RECORDED = import.meta.glob('../adapters/__fixtures__/recorded/*.json', { eager: true, import: 'default' })
for (const [path, body] of Object.entries(RECORDED)) {
  const extension = (body as { extension: { id?: string; px?: { tableid: string } } }).extension
  RESPONSES[path.split('/').at(-1)!.replace('.json', '')] = { body, tableId: extension.px?.tableid ?? extension.id!.toLowerCase() }
}

afterEach(() => vi.unstubAllGlobals())

/** Fetch through the service and record the request URL. */
async function load(id: string) {
  // A computed series also asks for its divisor.
  const per = Object.hasOwn(SSB_INDICATORS, id) ? SSB_INDICATORS[id].per : undefined
  const fetchMock = vi.fn((url: string) => {
    const body = per && url === buildSsbUrl(SSB_INDICATORS[per.indicator]) ? RESPONSES[per.indicator].body : RESPONSES[id].body
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) })
  })
  vi.stubGlobal('fetch', fetchMock)
  const series = await getIndicatorData(id, { periodMode: 'all' })
  return { series, requestUrl: new URL(String(fetchMock.mock.calls[0][0])) }
}

describe('source references', () => {
  it('has a recorded response for every published indicator', () => {
    // Fails when an indicator is added without being covered below.
    expect(listIndicatorSources().map((s) => s.indicator).sort()).toEqual(Object.keys(RESPONSES).sort())
  })

  it.each(Object.keys(RESPONSES))('%s links to the table the data came from', async (id) => {
    const { series, requestUrl } = await load(id)
    const { reference, tableName, updatedAt, fetchedAt } = series.source
    const { tableId } = RESPONSES[id]

    expect(reference).toEqual(getSourceReference(id))
    expect(reference?.tableId).toBe(tableId)
    expect(reference?.linkText).toContain(tableId)
    expect(new URL(reference!.tableUrl).pathname.split('/')).toContain(tableId)
    expect(requestUrl.pathname.split('/')).toContain(tableId)
    expect(tableName).toBeTruthy()
    expect(updatedAt).toBeTruthy()
    expect(fetchedAt).toBeTruthy()
    expect(validateIndicatorSeries(series)).toEqual([])
  })

  it.each(['cpi_annual_total', 'population_total', 'health_expenditure_share', 'greenhouse_gas_emissions'])('%s: the exact-numbers link has the same selection as the request', async (id) => {
    const { series, requestUrl } = await load(id)
    const dataUrl = new URL(series.source.reference!.dataUrl!)
    expect(dataUrl.origin + dataUrl.pathname).toBe(requestUrl.origin + requestUrl.pathname)
    const choices = (url: URL) =>
      [...url.searchParams].filter(([key]) => key.startsWith('valuecodes') && key !== 'valuecodes[Tid]')
    expect(choices(dataUrl)).toEqual(choices(requestUrl))
    expect(dataUrl.searchParams.get('outputFormat')).toBe('html')
  })

  it('starts the population link in the same year as the series', async () => {
    const { series } = await load('population_total')
    const dataUrl = new URL(series.source.reference!.dataUrl!)
    expect(dataUrl.searchParams.get('valuecodes[Tid]')).toBe(`from(${series.points[0].period})`)
  })

  it.each(['unknown', 'toString', '__proto__'])('has no reference for "%s"', (id) => {
    expect(getSourceReference(id)).toBeUndefined()
  })
})

describe('contract validation of source metadata', () => {
  it.each([
    ['tableUrl', undefined],
    ['tableUrl', 'http://www.ssb.no/'],
    ['dataUrl', 'javascript:alert(1)'],
    ['linkText', ''],
  ])('rejects reference.%s = %s', async (key, value) => {
    const { series } = await load('cpi_annual_total')
    const reference = { ...series.source.reference, [key]: value }
    expect(validateIndicatorSeries({ ...series, source: { ...series.source, reference } })).toHaveLength(1)
  })

  it('rejects an unreadable publisher date', async () => {
    const { series } = await load('cpi_annual_total')
    expect(validateIndicatorSeries({ ...series, source: { ...series.source, updatedAt: 'i går' } })).toHaveLength(1)
  })
})
