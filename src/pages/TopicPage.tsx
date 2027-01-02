import { useEffect, useState } from 'react'
import { asset, ThemeBadge } from '../components/Brand'
import FactCard from '../components/FactCard'
import HealthAmounts from '../components/HealthAmounts'
import IndicatorContent, { type IndicatorContentState } from '../components/IndicatorContent'
import SourceCheck from '../components/SourceCheck'
import { HousingDistribution, SeriesShare } from '../components/EditorialFigures'
import { latestSummary } from '../components/findings'
import { IndicatorError, getIndicatorData, getSourceReference, type IndicatorId } from '../services/indicators'
import { FACTS } from '../services/facts'
import { AREAS, areaPath, topicPath, type Area, type Topic } from '../services/navigation'
import { RELATED } from '../services/related'
import { chartFor, TOPIC_CHARTS, type TopicChart } from '../services/topicCharts'
import { annualPopulationGrowth, editorialImage, isShareFigure, populationHeadline, selectedQuestion, topicQuestion } from '../services/editorialPresentation'
import { startIndicatorRequest } from './startIndicatorRequest'

function Related({ area, topic }: { area:Area; topic:Topic }) {
  const targetSlug=topic.slug==='bolig'?'befolkning':topic.slug==='befolkning'?'bolig':undefined
  const links=RELATED[topic.slug]??[]
  const featured=targetSlug ? area.topics.find(t=>t.slug===targetSlug) : AREAS.flatMap(a=>a.topics.map(t=>({a,t}))).find(({a,t})=>links[0]?.href.split('?')[0]===topicPath(a,t))?.t ?? area.topics.find(t=>t.slug!==topic.slug)
  const targetArea=AREAS.find(a=>a.topics.some(t=>t.slug===featured?.slug))
  const href=featured&&targetArea?(links[0]?.href.split('?')[0]===topicPath(targetArea,featured)?links[0].href:topicPath(targetArea,featured)+(featured.slug==='bolig'?'?graf=utvikling':'')):undefined
  return <nav className="related editorial-related" aria-labelledby="related-title">
    <h2 id="related-title">Les videre</h2>
    {featured&&targetArea&&href&&<a className="related-feature" href={href}>
      <img src={asset('bilder/'+editorialImage(targetArea,featured)+'.jpg')} alt="" loading="lazy" width="640" height="960"/>
      <span><small>{featured.name}</small><strong>{topicQuestion(featured,featured.slug==='bolig'?'utvikling':undefined)}</strong></span>
    </a>}
    <ul>{links.filter(l=>l.href!==href).map(link=><li key={link.href}><a className="source-link" href={link.href}>{link.label}</a></li>)}</ul>
  </nav>
}
function Questions({area,topic,selected}:{area:Area;topic:Topic;selected?:TopicChart}) {
  const charts=TOPIC_CHARTS[topic.slug]??[]
  if(charts.length<2)return null
  return <nav className="chart-tabs editorial-tabs" aria-label="Velg graf">
    {charts.map(chart=><a key={chart.key} href={topicPath(area,topic)+'?graf='+chart.key} aria-current={chart===selected?'page':undefined}>{chart.label}</a>)}
  </nav>
}
function Article({area,topic,selected,indicator}:{area:Area;topic:Topic;selected:TopicChart;indicator:IndicatorId}) {
  const [state,setState]=useState<IndicatorContentState>({status:'loading'})
  const [request,setRequest]=useState(0)
  const [populationMode,setPopulationMode]=useState<'change'|'total'>('change')
  useEffect(()=>{
    setState({status:'loading'})
    return startIndicatorRequest(indicator, series=>setState({status:'success',series}), error=>{
      const message=error instanceof IndicatorError?error.message:'Vi fikk ikke hentet tallene akkurat nå. Prøv igjen om litt.'
      setState({status:'error',message,reference:getSourceReference(indicator)})
    },getIndicatorData)
  },[indicator,request])
  const series=state.status==='success'?state.series:undefined
  const population=indicator==='population_total'
  const growth=population&&series?annualPopulationGrowth(series):undefined
  const lastGrowth=growth?.points.at(-1)
  const latest=series&&latestSummary(series)
  const heading=lastGrowth&&lastGrowth.value!==null?populationHeadline(lastGrowth.value,lastGrowth.period):selectedQuestion(selected,topic)
  const intro=population&&latest? 'Ved inngangen til '+series!.points.filter(p=>p.region==='NO'&&p.value!==null).at(-1)?.period+' bodde det '+latest.value+' mennesker i Norge. Se utviklingen i folketallet og hvor mye det endrer seg fra år til år.'
    : indicator==='trend_bolig'&&latest? 'I '+latest.period+' leide '+latest.value+' av husholdningene boligen sin. Utforsk hvordan eierformen varierer mellom husholdningstyper.'
    : latest? selected.intro+' Siste tall for Norge ('+latest.period+'): '+latest.value+(series!.unit.display==='number'?' '+series!.unit.code:'')+'.'
    : selected.intro
  const showImage=selected===TOPIC_CHARTS[topic.slug]?.[0]||indicator==='trend_bolig'
  const showGrowth=populationMode==='change'&&growth&&growth.points.length>0
  const graphState:IndicatorContentState=showGrowth?{status:'success',series:growth}:state
  return <>
    <section className={'editorial-hero'+(showImage?' has-image':'')+(population?' panorama-hero':'')} aria-labelledby="page-title">
      <div className="editorial-copy">
        <p className="eyebrow editorial-kicker">{topic.name}{lastGrowth&&' / '+lastGrowth.period}</p>
        <h1 id="page-title">{heading}</h1><div className="linje" aria-hidden="true"/>
        <p className="intro">{intro}</p>
        {series?.source.reference&&<p className="figure-caption"><a className="source-link" href={series.source.reference.tableUrl}>{series.source.reference.linkText}</a></p>}
      </div>
      {showImage&&<figure className="editorial-image"><img src={asset('bilder/'+editorialImage(area,topic)+'.jpg')} alt="" width="640" height="960"/><figcaption>KI-illustrasjon</figcaption></figure>}
    </section>
    <Questions area={area} topic={topic} selected={selected}/>
    {indicator==='trend_bolig'&&series?<HousingDistribution series={series}/>:series&&isShareFigure(indicator)&&<SeriesShare series={series}/>}
    {population&&growth&&growth.points.length>0&&<div className="population-control control-group" aria-label="Velg befolkningsmål">
      <button type="button" aria-pressed={populationMode==='change'} className={populationMode==='change'?'is-active':''} onClick={()=>setPopulationMode('change')}>Årlig vekst</button>
      <button type="button" aria-pressed={populationMode==='total'} className={populationMode==='total'?'is-active':''} onClick={()=>setPopulationMode('total')}>Folketall</button>
    </div>}
    <IndicatorContent key={graphState.status==='success'?graphState.series.indicator:indicator} state={graphState} onRetry={()=>setRequest(n=>n+1)} editorial/>
  </>
}
export default function TopicPage({ area, topic, params }: { area: Area; topic: Topic; params: URLSearchParams }) {
  const selected = chartFor(topic.slug, params.get('graf'))
  const fact = FACTS.find(item=>item.topic===topic.slug)
  const icon=topic.slug==='bolig'?'bolig':area.icon
  return <article className="editorial-topic">
    <nav className="editorial-breadcrumb" aria-label="Du er her"><ThemeBadge icon={icon} color={topic.slug==='bolig'?'--tema-bolig':area.color}/><a className="source-link" href={areaPath(area)}>{area.name}</a><span aria-hidden="true">/</span><span>{topic.name}</span></nav>
    {selected?<Article key={selected.indicator} area={area} topic={topic} selected={selected} indicator={selected.indicator}/>:<section className="page-head"><h1>{topic.name}</h1><p className="intro">{topic.covers}</p></section>}
    {fact&&<details className="editorial-fact"><summary>Kontrollert opplysning og kilde</summary><FactCard fact={fact}/></details>}
    {topic.slug==='befolkning'&&<SourceCheck/>}
    {topic.slug==='offentlig-okonomi'&&<HealthAmounts/>}
    <Related area={area} topic={topic}/>
  </article>
}
