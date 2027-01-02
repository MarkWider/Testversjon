import { describe, expect, it } from 'vitest'
import { parseRoute } from '../router'
import { FACTS } from './facts'
import { listIndicatorSources } from './indicators'
import { AREAS, topicPath } from './navigation'
import { RELATED } from './related'
import { editorialSources } from './editorialData'
import { listSourceTables } from './sourceList'

const tables = listSourceTables()
const uses = tables.flatMap((table) => table.uses)

describe('list of sources', () => {
  it('has every table behind a chart or a short fact, once', () => {
    const expected = new Set([...listIndicatorSources().map((s) => s.reference.tableId), ...FACTS.map((item) => item.tableId), ...editorialSources().map(s=>s.reference.tableId)])
    expect(tables.map((table) => table.reference.tableId).sort()).toEqual([...expected].sort())
    expect(uses).toHaveLength(listIndicatorSources().length + FACTS.length + editorialSources().length)
  })

  it('names all 22 theme pages that use them', () => {
    const paths = AREAS.flatMap((area) => area.topics.map((topic) => topicPath(area, topic)))
    expect([...new Set(uses.map((use) => use.href))].sort()).toEqual(paths.sort())
  })
})

describe('related links', () => {
  it('lead to pages that exist, from topics that exist', () => {
    const slugs = AREAS.flatMap((area) => area.topics.map((topic) => topic.slug))
    for (const [slug, links] of Object.entries(RELATED)) {
      expect(slugs).toContain(slug)
      for (const link of links) expect(parseRoute(link.href).page).toBe('topic')
    }
  })

  it('reach health spending and prices from the other theme', () => {
    expect(RELATED['helse-og-omsorg'][0].href).toContain('offentlig-okonomi')
    expect(RELATED['arbeid-og-privatokonomi'][0].href).toContain('graf=kpi')
  })
})
