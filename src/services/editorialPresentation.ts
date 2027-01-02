import type { IndicatorSeries } from '../contracts/indicator'
import type { EditorialTable, Tenure } from './editorialData'
import { TOPIC_CHARTS, type TopicChart } from './topicCharts'
import type { Area, Topic } from './navigation'
import { topicPath } from './navigation'

export const FEATURED: Record<string, {topic:string; graf?:string}> = {
  'mennesker-og-hverdag': {topic:'bolig',graf:'utvikling'},
  'okonomi-og-naringsliv': {topic:'norsk-okonomi',graf:'produktivitet'},
  'stat-og-samfunn': {topic:'offentlig-okonomi'},
  'natur-og-energi': {topic:'klima-og-utslipp'},
}
export function topicQuestion(topic: Topic, graf?: string): string {
  const charts = TOPIC_CHARTS[topic.slug] ?? []
  return (charts.find(c=>c.key===graf) ?? charts[0])?.question ?? topic.name
}
export function featuredTopic(area:Area) {
  const config = FEATURED[area.slug]
  const topic = area.topics.find(t=>t.slug===config?.topic) ?? area.topics[0]
  return {topic, question:topicQuestion(topic,config?.graf), href:topicPath(area,topic)+(config?.graf?'?graf='+config.graf:'')}
}
export function editorialImage(area:Area, topic:Topic) {
  return topic.slug === 'bolig' ? 'samfunn' : topic.slug === 'befolkning' ? 'mennesker' : area.image
}
export function isShareFigure(indicator:string) {
  return ['trend_bolig','employment_rate','health_expenditure_share','trend_demokrati_og_deltakelse'].includes(indicator)
}
export function shareLabel(indicator:string) {
  return {trend_bolig:'husholdninger som leier',employment_rate:'personer 20–64 år i jobb',health_expenditure_share:'kroner til helse',trend_demokrati_og_deltakelse:'stemmeberettigede som stemte'}[indicator] ?? ''
}
export function shareCount(value:number) { return Number.isFinite(value) && value>=0 && value<=100 ? Math.round(value) : undefined }

/** Calendar-year growth from adjacent 1 January observations. No bridging gaps. */
export function annualPopulationGrowth(series:IndicatorSeries): IndicatorSeries {
  const byYear = new Map(series.points.filter(p=>p.region==='NO' && /^\d{4}$/.test(p.period)).map(p=>[p.period,p.value]))
  const points = [...byYear].sort(([a],[b])=>a.localeCompare(b)).flatMap(([period,end])=>{
    const year = String(Number(period)-1), start = byYear.get(year)
    return start == null || end == null ? [] : [{region:'NO',period:year,value:end-start}]
  })
  return {...series,indicator:'population_annual_change',title:'Årlig endring i folketallet',subtitle:'Kalenderår',calculation:'Folketall 1. januar året etter minus folketall 1. januar i året',unit:{code:'personer',display:'number',decimals:0},points}
}
export function populationHeadline(value:number,year:string) {
  const amount = new Intl.NumberFormat('nb-NO').format(Math.abs(value))
  return value===0 ? 'Folketallet var uendret i '+year : 'Vi ble '+amount+' '+(value>0?'flere':'færre')+' i '+year
}
export function housingRows(table:EditorialTable, tenure:Tenure, period:string) {
  return table.cells.filter(c=>c.metric===tenure && c.period===period && c.value!==null)
    .sort((a,b)=>a.group==='00'?-1:b.group==='00'?1:b.value!-a.value!)
}
export function populationBalance(table:EditorialTable, year:string, growth:number) {
  const value = (metric:string)=>table.cells.find(c=>c.group==='Ialt'&&c.period===year&&c.metric===metric)?.value
  const births=value('Fodte'), deaths=value('Dode'), arrivals=value('Innflyttinger'), departures=value('Utflyttinger'), published=value('Folketilvekst')
  if (births==null||deaths==null||arrivals==null||departures==null||published==null) return undefined
  return { births,deaths,arrivals,departures,net:arrivals-departures,natural:births-deaths,remainder:growth-(arrivals-departures)-(births-deaths),published,growth }
}
export function selectedQuestion(chart:TopicChart|undefined, topic:Topic) {
  if (chart?.indicator==='trend_bolig') return 'Hvem leier boligen sin?'
  return chart?.question ?? topic.name
}
