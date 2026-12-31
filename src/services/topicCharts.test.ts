import { describe, expect, it } from 'vitest'
import { FACTS } from './facts'
import { getSourceReference } from './indicators'
import { AREAS } from './navigation'
import { chartFor, TOPIC_CHARTS } from './topicCharts'

describe('theme page charts', () => {
  it('gives every one of the 22 topics a chart with a known source, or a fact', () => {
    const topics = AREAS.flatMap((area) => area.topics)
    expect(topics).toHaveLength(22)
    for (const topic of topics) {
      const charts = TOPIC_CHARTS[topic.slug] ?? []
      expect(charts.length > 0 || FACTS.some((item) => item.topic === topic.slug), topic.slug).toBe(true)
      for (const chart of charts) expect(getSourceReference(chart.indicator)).toBeDefined()
    }
  })

  it('has no chart for a topic with a short fact, without failing', () => {
    expect(chartFor('bolig', null)).toBeUndefined()
  })

  it('compares countries with Eurostat only', () => {
    expect(TOPIC_CHARTS.befolkning!.map((chart) => chart.indicator)).toEqual(['population_total', 'population_growth'])
  })

  it('falls back to the first chart for an unknown address', () => {
    expect(chartFor('norsk-okonomi', 'kpi')!.indicator).toBe('cpi_annual_total')
    expect(chartFor('norsk-okonomi', 'finnes-ikke')!.indicator).toBe('gdp_per_capita')
  })
})
