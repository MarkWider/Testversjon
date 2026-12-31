import { describe, expect, it } from 'vitest'
import { getSourceReference } from './indicators'
import { AREAS } from './navigation'
import { chartFor, TOPIC_CHARTS } from './topicCharts'

describe('theme page charts', () => {
  it('gives every ready topic a chart with a known source', () => {
    for (const topic of AREAS.flatMap((area) => area.topics).filter((item) => item.ready)) {
      expect(TOPIC_CHARTS[topic.slug]?.length).toBeGreaterThan(0)
      for (const chart of TOPIC_CHARTS[topic.slug]) expect(getSourceReference(chart.indicator)).toBeDefined()
    }
  })

  it('falls back to the first chart for an unknown address', () => {
    expect(chartFor('norsk-okonomi', 'kpi').indicator).toBe('cpi_annual_total')
    expect(chartFor('norsk-okonomi', 'finnes-ikke').indicator).toBe('gdp_per_capita')
  })
})
