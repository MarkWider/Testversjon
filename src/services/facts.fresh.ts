// NETWORK CHECK — run with `pnpm check:facts`. Fails when SSB has published a
// newer period than a stored fact, so that someone updates it
// (docs/sources/short-facts.md). One call at a time: SSB allows 40 per 60 s.
import { describe, expect, it } from 'vitest'
import { FACTS } from './facts'
import { latestPeriodsUrl, newerPeriods, type StatDataset } from './freshness'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

describe('short facts are up to date', () => {
  it.each(FACTS)('$topic: no newer period than $period in SSB table $tableId', { timeout: 90_000 }, async (item) => {
    await wait(1600)
    let response = await fetch(latestPeriodsUrl(item))
    for (let attempt = 0; response.status === 429 && attempt < 3; attempt += 1) {
      await wait(20_000)
      response = await fetch(latestPeriodsUrl(item))
    }
    expect(response.status).toBe(200)
    expect(newerPeriods((await response.json()) as StatDataset, item.period)).toEqual([])
  })
})
