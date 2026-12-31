import { describe, expect, it } from 'vitest'
import { factReference, FACTS } from './facts'
import { AREAS } from './navigation'
import { TOPIC_CHARTS } from './topicCharts'

/** Pages that get charts instead of a short fact (POC roadmap). */
const CHART_PAGES = ['befolkning', 'norsk-okonomi', 'offentlig-okonomi', 'klima-og-utslipp']

describe('short facts', () => {
  it('covers exactly the 18 topics without a chart', () => {
    const slugs = AREAS.flatMap((area) => area.topics.map((topic) => topic.slug)).filter((slug) => !CHART_PAGES.includes(slug))
    expect(FACTS.map((item) => item.topic).sort()).toEqual(slugs.sort())
    expect(FACTS).toHaveLength(18)
    expect(Object.keys(TOPIC_CHARTS).every((slug) => CHART_PAGES.includes(slug))).toBe(true)
  })

  it.each(FACTS)('$topic states its numbers, period and source', (item) => {
    const text = item.statement.replace(/(\d) (?=\d)/g, '$1')
    for (const value of item.values) {
      const shown = [String(value), value.toFixed(1), String(Math.round(value))].map((form) => form.replace('.', ','))
      expect(shown.some((form) => text.includes(form)), `${value} in «${item.statement}»`).toBe(true)
    }
    expect(item.statement).toContain(item.period)
    expect(item.query.Tid).toBe(item.period)
    expect(item.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(factReference(item).dataUrl).toContain(`/tables/${item.tableId}/data?`)
  })
})
