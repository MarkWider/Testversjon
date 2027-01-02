// NETWORK TEST — run with `pnpm test:live`. Checks that the links we show
// readers open, and that the exact-numbers link holds our latest value.
import { describe, expect, it } from 'vitest'
import { SSB_INDICATORS } from '../adapters/ssb'
import { getIndicatorData, listIndicatorSources } from './indicators'

// A computed share links to the two amounts instead, and has its own test below.
const ssb = listIndicatorSources().filter((s) => s.reference.dataUrl && s.indicator !== 'health_expenditure_share' && !(SSB_INDICATORS[s.indicator]?.per))

describe('source links live', () => {
  it.each(ssb)('$indicator: links open and show the same numbers', { timeout: 120_000 }, async ({ indicator, reference }) => {
    // SSB allows 40 calls per 60 seconds, and each test makes three.
    await new Promise((resolve) => setTimeout(resolve, 5000))
    const [table, data, license, series] = await Promise.all([
      fetch(reference.tableUrl),
      fetch(reference.dataUrl!),
      fetch(reference.licenseUrl),
      getIndicatorData(indicator, { periodMode: 'all' }),
    ])
    expect([table.status, data.status, license.status]).toEqual([200, 200, 200])

    const html = new TextDecoder('iso-8859-1').decode(await data.arrayBuffer())
    const rows = [...html.matchAll(/<th scope="row">(\d{4})<\/th>\s*(?:<\/tr>\s*<tr>\s*)?<td>([^<]*)<\/td>/g)]
    // SSB writes «..» (or «.», «:») where it has no number; the series has a gap there.
    const shown = rows.map(([, year, value]) => [year, /\d/.test(value) ? Number(value.replace(/\s|&nbsp;/g, '').replace(',', '.')) : null])
    expect(shown).toEqual(series.points.map((p) => [p.period, p.value]))
  })

  it('health_expenditure_share: the linked amounts give the share we show', async () => {
    const { reference } = listIndicatorSources().find((s) => s.indicator === 'health_expenditure_share')!
    const [data, series] = await Promise.all([
      fetch(reference.dataUrl!),
      getIndicatorData('health_expenditure_share', { periodMode: 'all' }),
    ])
    expect(data.status).toBe(200)
    const html = new TextDecoder('iso-8859-1').decode(await data.arrayBuffer())
    const rows = [...html.matchAll(/<th scope="row">(\d{4})<\/th>\s*(?:<\/tr>\s*<tr>\s*)?<td>([^<]*)<\/td>\s*<td>([^<]*)<\/td>/g)]
    const number = (text: string) => Number(text.replace(/\s|&nbsp;/g, '').replace(',', '.'))
    // Columns follow the request: health (07) first, then all purposes (0).
    const shown = rows.map(([, year, health, total]) => [year, ((100 * number(health)) / number(total)).toFixed(6)])
    expect(shown).toEqual(series.points.map((p) => [p.period, p.value!.toFixed(6)]))
  })

  it('Eurostat: table and terms open', async () => {
    const { reference } = listIndicatorSources().find((s) => s.indicator === 'population_growth')!
    const answers = await Promise.all([fetch(reference.tableUrl), fetch(reference.licenseUrl)])
    expect(answers.map((r) => r.status)).toEqual([200, 200])
  })

  it('gdp_per_capita: Eurostat answers, and the table and terms open', async () => {
    const series = await getIndicatorData('gdp_per_capita')
    const { reference } = series.source
    const answers = await Promise.all([fetch(reference!.tableUrl), fetch(reference!.licenseUrl)])
    expect(answers.map((r) => r.status)).toEqual([200, 200])
    expect(series.regions.map((r) => r.code).slice(0, 3)).toEqual(['NO', 'SE', 'DK'])
    expect(series.points.filter((p) => p.value !== null).length).toBeGreaterThanOrEqual(93)
  })

  const compared = listIndicatorSources().filter((s) => s.indicator.startsWith('land_'))

  it.each(compared)('$indicator: Eurostat has numbers for Norway', { timeout: 60_000 }, async ({ indicator }) => {
    const series = await getIndicatorData(indicator)
    expect(series.points.some((p) => p.region === 'NO' && p.value !== null)).toBe(true)
  })

  // Our shares of GDP must land close to Eurostat's own for the same year.
  it.each(['handel_med_utlandet', 'teknologi_og_innovasjon', 'skatter_og_avgifter', 'velferdsordninger', 'kommuner_og_tjenester'])('%s: our share of GDP agrees with Eurostat', { timeout: 120_000 }, async (topic) => {
    await new Promise((resolve) => setTimeout(resolve, 5000))
    const [ours, theirs] = await Promise.all([getIndicatorData(`trend_${topic}`), getIndicatorData(`land_${topic}`, { regions: ['NO'] })])
    const last = theirs.points.filter((p) => p.value !== null && ours.points.some((o) => o.period === p.period && o.value !== null)).at(-1)!
    expect(Math.abs(ours.points.find((o) => o.period === last.period)!.value! - last.value!)).toBeLessThan(1)
  })
})
