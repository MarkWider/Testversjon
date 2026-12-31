// NETWORK TEST — run with `pnpm test:live`. Compares every stored fact with SSB
// and opens the reader's link. One call at a time: SSB allows 40 per 60 s.
import { describe, expect, it } from 'vitest'
import { factDataUrl, FACTS } from './facts'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function get(url: string): Promise<Response> {
  for (let attempt = 0; ; attempt += 1) {
    const response = await fetch(url)
    if (response.status !== 429 || attempt === 3) return response
    await wait(20_000)
  }
}

describe('short facts live', () => {
  it.each(FACTS)('$topic matches SSB table $tableId', { timeout: 90_000 }, async (item) => {
    await wait(1600)
    const data = await get(factDataUrl(item, 'json-stat2'))
    expect(data.status).toBe(200)
    expect(((await data.json()) as { value: number[] }).value).toEqual(item.values)
    await wait(1600)
    expect((await get(factDataUrl(item))).status).toBe(200)
  })
})
