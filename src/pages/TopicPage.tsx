import { useEffect, useState } from 'react'
import { ThemeBadge } from '../components/Brand'
import FactCard from '../components/FactCard'
import HealthAmounts from '../components/HealthAmounts'
import IndicatorContent, { type IndicatorContentState } from '../components/IndicatorContent'
import SourceCheck from '../components/SourceCheck'
import { IndicatorError, getIndicatorData, getSourceReference, type IndicatorId } from '../services/indicators'
import { FACTS } from '../services/facts'
import { areaPath, topicPath, type Area, type Topic } from '../services/navigation'
import { RELATED } from '../services/related'
import { chartFor, TOPIC_CHARTS } from '../services/topicCharts'
import { startIndicatorRequest } from './startIndicatorRequest'

function IndicatorPanel({ indicator }: { indicator: IndicatorId }) {
  const [state, setState] = useState<IndicatorContentState>({ status: 'loading' })
  const [request, setRequest] = useState(0)

  useEffect(() => {
    setState({ status: 'loading' })
    return startIndicatorRequest(indicator,
      (series) => setState({ status: 'success', series }),
      (error) => {
        const message = error instanceof IndicatorError
          ? error.message
          : 'Vi fikk ikke hentet tallene akkurat nå. Prøv igjen om litt.'
        setState({ status: 'error', message, reference: getSourceReference(indicator) })
      },
      getIndicatorData,
    )
  }, [indicator, request])

  return <IndicatorContent state={state} onRetry={() => setRequest((value) => value + 1)} />
}

function Related({ slug }: { slug: string }) {
  const links = RELATED[slug]
  if (!links) return null
  return (
    <nav className="related" aria-labelledby="related-title">
      <h2 id="related-title">Se også</h2>
      <ul>{links.map((link) => <li key={link.href}><a className="source-link" href={link.href}>{link.label}</a></li>)}</ul>
    </nav>
  )
}

export default function TopicPage({ area, topic, params }: { area: Area; topic: Topic; params: URLSearchParams }) {
  const charts = TOPIC_CHARTS[topic.slug] ?? []
  const selected = chartFor(topic.slug, params.get('graf'))
  const fact = FACTS.find((item) => item.topic === topic.slug)

  return (
    <>
      <section className="page-head" aria-labelledby="page-title">
        <p className="eyebrow topic"><ThemeBadge icon={area.icon} color={area.color} /><a className="source-link" href={areaPath(area)}>{area.name}</a></p>
        <h1 id="page-title">{topic.name}</h1>
        <div className="linje" aria-hidden="true" />
        {charts.length > 1 && (
          <nav className="chart-tabs" aria-label="Velg graf">
            {charts.map((chart) => (
              <a key={chart.key} href={`${topicPath(area, topic)}?graf=${chart.key}`} aria-current={chart === selected ? 'page' : undefined}>{chart.label}</a>
            ))}
          </nav>
        )}
        <h2 className="question">{selected?.question ?? fact?.question}</h2>
        <p className="intro">{selected?.intro ?? topic.covers}</p>
      </section>
      {selected && <IndicatorPanel key={selected.indicator} indicator={selected.indicator} />}
      {fact && <FactCard fact={fact} />}
      {topic.slug === 'befolkning' && <SourceCheck />}
      {topic.slug === 'offentlig-okonomi' && <HealthAmounts />}
      <Related slug={topic.slug} />
    </>
  )
}
