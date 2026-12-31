// Has the publisher got a newer period than a stored fact? Used by
// `pnpm check:facts`, not by the app.
import { factDataUrl, type Fact } from './facts'

/** The part of a JSON-stat2 answer this needs. */
export interface StatDataset {
  id: string[]
  size: number[]
  value: Array<number | null>
  dimension: { Tid: { category: { index: Record<string, number> } } }
}

/** The same selection as the fact, for the three latest periods. */
export const latestPeriodsUrl = (item: Fact) =>
  factDataUrl({ ...item, query: { ...item.query, Tid: 'top(3)' } }, 'json-stat2')

/**
 * Periods after `current` where SSB has all the numbers the fact uses. A period
 * that exists but is empty is not news. Tid must be the last dimension.
 */
export function newerPeriods(dataset: StatDataset, current: string): string[] {
  if (dataset.id.at(-1) !== 'Tid') throw new Error('Tid er ikke siste dimensjon i svaret.')
  const periods = dataset.size.at(-1)!
  const rows = dataset.value.length / periods
  return Object.entries(dataset.dimension.Tid.category.index)
    .filter(([period, position]) => period > current
      && Array.from({ length: rows }, (_, row) => dataset.value[row * periods + position]).every((value) => value !== null))
    .map(([period]) => period)
    .sort()
}
