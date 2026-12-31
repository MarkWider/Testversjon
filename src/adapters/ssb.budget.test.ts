// Health share (table 14669) and greenhouse gas emissions (table 13931),
// against unchanged SSB responses.
import { describe, expect, it } from 'vitest'
import { validateIndicatorSeries } from '../contracts/validate'
import { buildSsbUrl, normalizeSsb, parseSsbPayload, SSB_INDICATORS } from './ssb'
import emissions from './__fixtures__/ssb.emissions.json'
import health from './__fixtures__/ssb.healthShare.json'

const normalize = (body: unknown, id: string) => normalizeSsb(parseSsbPayload(body), id, '2026-12-31T00:00:00Z')
const at = (id: string, period: string, body: unknown = health) =>
  normalize(body, id).points.find((point) => point.period === period)?.value

describe('public health spending', () => {
  it('computes the share from the two amounts SSB publishes', () => {
    const total = at('public_expenditure_total', '2025')!
    const part = at('health_expenditure', '2025')!
    expect(total).toBe(2_687_921)
    expect(at('health_expenditure_share', '2025')).toBeCloseTo(100 * part / total, 10)
    expect(at('health_expenditure_share', '2025')!.toFixed(2)).toBe('14.63')
  })

  it('says that we computed it, from what, and stays within the contract', () => {
    const series = normalize(health, 'health_expenditure_share')
    expect(series.calculation).toBe('100 × utgifter til helse / utgifter til alle formål')
    expect(series.source.selection?.map((item) => item.value)).toEqual(expect.arrayContaining(['Helse', 'Alle formål', 'Offentlig forvaltning']))
    expect(series.points).toHaveLength(31)
    expect(validateIndicatorSeries(series)).toEqual([])
  })

  it('asks SSB for both amounts in one request', () => {
    const url = new URL(buildSsbUrl(SSB_INDICATORS.health_expenditure_share))
    expect(url.searchParams.get('valuecodes[Formaal]')).toBe('07,0')
  })

  it('leaves a gap for a missing number or a zero total', () => {
    const broken = structuredClone(health) as { value: Array<number | null> }
    broken.value[0] = null
    // Storage order: 31 years of code 07, then 31 years of code 0.
    broken.value[31 + 1] = 0
    expect(at('health_expenditure_share', '1995', broken)).toBeNull()
    expect(at('health_expenditure_share', '1996', broken)).toBeNull()
  })
})

describe('greenhouse gas emissions', () => {
  it('serves all sources, all gases, 1990 onwards', () => {
    const series = normalize(emissions, 'greenhouse_gas_emissions')
    expect(series.points[0].period).toBe('1990')
    expect(series.points.at(-1)).toEqual({ region: 'NO', period: '2025', value: 43_963 })
    expect(validateIndicatorSeries(series)).toEqual([])
  })
})
