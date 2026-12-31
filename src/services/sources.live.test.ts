// NETWORK TEST — run with `pnpm test:live`. Checks that the links we show
// readers open, and that the exact-numbers link holds our latest value.
// The World Bank's website refuses automated calls (403), so its page link is
// checked by hand; its API is checked here.
import { describe, expect, it } from 'vitest'
import { getIndicatorData, listIndicatorSources } from './indicators'

// A computed share links to the two amounts instead, and has its own test below.
const ssb = listIndicatorSources().filter((s) => s.reference.dataUrl && s.indicator !== 'health_expenditure_share')

describe('source links live', () => {
  it.each(ssb)('$indicator: links open and show the same numbers', async ({ indicator, reference }) => {
    const [table, data, license, series] = await Promise.all([
      fetch(reference.tableUrl),
      fetch(reference.dataUrl!),
      fetch(reference.licenseUrl),
      getIndicatorData(indicator, { periodMode: 'all' }),
    ])
    expect([table.status, data.status, license.status]).toEqual([200, 200, 200])

    const html = new TextDecoder('iso-8859-1').decode(await data.arrayBuffer())
    const rows = [...html.matchAll(/<th scope="row">(\d{4})<\/th>\s*(?:<\/tr>\s*<tr>\s*)?<td>([^<]*)<\/td>/g)]
    const shown = rows.map(([, year, value]) => [year, Number(value.replace(/\s/g, '').replace(',', '.'))])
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

  it('gdp_per_capita: the World Bank API reports the series we link to', async () => {
    const { source } = await getIndicatorData('gdp_per_capita')
    expect(source.tableName).toBe('GDP per capita (current US$)')
    expect(source.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})
