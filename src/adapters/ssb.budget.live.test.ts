// NETWORK TEST — run with `pnpm test:live`.
import { describe, expect, it } from 'vitest'
import { fetchSsbSeries } from './ssb'

describe('SSB live — health share and emissions', () => {
  it('matches the values recorded 2026-12-31', async () => {
    const share = await fetchSsbSeries('health_expenditure_share')
    expect(share.points.find((p) => p.period === '2025')!.value!.toFixed(2)).toBe('14.63')
    const gas = await fetchSsbSeries('greenhouse_gas_emissions')
    expect(gas.points.find((p) => p.period === '2025')!.value).toBe(43_963)
  })
})
