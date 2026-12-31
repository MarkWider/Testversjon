import { describe, expect, it } from 'vitest'
import { parseRoute } from '../router'
import { buildSearchIndex, search } from './search'

describe('search', () => {
  it('finds KPI and leads to the chart', () => {
    expect(search('kpi')[0]).toMatchObject({ label: 'Konsumprisindeks (KPI)', href: expect.stringContaining('graf=kpi') })
  })

  it('finds health spending in both places that cover it', () => {
    expect(search('helseutgifter').map((hit) => hit.label)).toEqual(expect.arrayContaining(['Offentlig økonomi', 'Helse og omsorg']))
  })

  it('gives nothing for an empty or unknown query', () => {
    expect(search('  ')).toEqual([])
    expect(search('qwxz')).toEqual([])
  })

  it('only links to pages that exist', () => {
    for (const entry of buildSearchIndex()) {
      if (entry.href) expect(parseRoute(entry.href).page).not.toBe('notfound')
    }
  })
})
