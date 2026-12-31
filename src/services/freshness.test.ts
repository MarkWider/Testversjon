import { describe, expect, it } from 'vitest'
import { FACTS } from './facts'
import { latestPeriodsUrl, newerPeriods, type StatDataset } from './freshness'

const answer = (value: Array<number | null>): StatDataset => ({
  id: ['Kjonn', 'Tid'], size: [2, 3], value,
  dimension: { Tid: { category: { index: { '2024': 0, '2025': 1, '2026': 2 } } } },
})

describe('fact freshness', () => {
  it('reports a newer period that has all numbers', () => {
    expect(newerPeriods(answer([1, 2, 3, 4, 5, 6]), '2025')).toEqual(['2026'])
  })

  it('ignores a newer period with a missing number', () => {
    expect(newerPeriods(answer([1, 2, 3, 4, 5, null]), '2025')).toEqual([])
  })

  it('asks for the latest periods with the same selection', () => {
    const url = new URL(latestPeriodsUrl(FACTS[0]))
    expect(url.searchParams.get('valuecodes[Tid]')).toBe('top(3)')
    expect(url.searchParams.get('valuecodes[ArbStyrkStatus]')).toBe('2')
  })
})
