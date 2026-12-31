import { describe, expect, it } from 'vitest'
import { parseRoute } from './router'
import { AREAS, areaPath, topicPath } from './services/navigation'

describe('navigation list', () => {
  it('has the four decided menus with 22 unique topics', () => {
    expect(AREAS.map((area) => area.name)).toEqual(['Mennesker og hverdag', 'Økonomi og næringsliv', 'Stat og samfunn', 'Natur og energi'])
    expect(AREAS.map((area) => area.topics.length)).toEqual([6, 5, 6, 5])
    expect(new Set(AREAS.flatMap((area) => area.topics.map((topic) => topicPath(area, topic)))).size).toBe(22)
  })
})

describe('routes', () => {
  it('opens the front page without a hash', () => {
    for (const hash of ['', '#', '#/']) expect(parseRoute(hash).page).toBe('front')
  })

  it('opens every area and every ready topic from its own path', () => {
    for (const area of AREAS) {
      expect(parseRoute(areaPath(area))).toEqual({ page: 'area', area })
      for (const topic of area.topics) {
        expect(parseRoute(topicPath(area, topic)).page).toBe(topic.ready ? 'topic' : 'notfound')
      }
    }
  })

  it('keeps the chosen chart in the address', () => {
    const route = parseRoute('#/okonomi-og-naringsliv/norsk-okonomi?graf=kpi')
    expect(route.page === 'topic' && route.params.get('graf')).toBe('kpi')
  })

  it('opens the pages linked from the footer', () => {
    for (const name of ['om', 'metode', 'kilder']) expect(parseRoute(`#/${name}`)).toEqual({ page: 'info', name })
  })

  it('reports unknown paths', () => {
    for (const hash of ['#/finnes-ikke', '#/natur-og-energi/bolig', '#/stat-og-samfunn/a/b']) {
      expect(parseRoute(hash).page).toBe('notfound')
    }
  })
})
