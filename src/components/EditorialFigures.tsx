import { useEffect, useState } from 'react'
import type { IndicatorSeries, SourceMeta } from '../contracts/indicator'
import { formatValue } from '../charts/formatValue'
import { fetchEditorial, editorialReference, TENURES, type EditorialExtract, type EditorialTable, type Tenure } from '../services/editorialData'
import { housingRows, populationBalance, shareCount, shareLabel } from '../services/editorialPresentation'

const number = new Intl.NumberFormat('nb-NO')
const signed = (value:number) => (value>0?'+':'')+number.format(value)
const date = new Intl.DateTimeFormat('nb-NO',{dateStyle:'medium',timeZone:'UTC'})
const percentUnit = {code:'prosent',display:'percent',decimals:1} as const

function useEditorial(kind:EditorialExtract) {
  const [state,setState] = useState<EditorialTable|'loading'|'error'>('loading')
  const [attempt,setAttempt] = useState(0)
  useEffect(()=>{
    let active=true
    fetchEditorial(kind).then(table=>{if(active)setState(table)}).catch(()=>{if(active)setState('error')})
    return ()=>{active=false}
  },[kind,attempt])
  return {state,retry:()=>{setState('loading');setAttempt(n=>n+1)}}
}
function EditorialSource({source,period}:{source:SourceMeta;period:string}) {
  const ref=source.reference
  return <div className="editorial-source">
    <p className="data-notice"><span>{period}</span>
      {source.updatedAt && <span className="fersk">Oppdatert {date.format(new Date(source.updatedAt))}</span>}
      {source.fetchedAt && <span>Hentet {date.format(new Date(source.fetchedAt))}</span>}
      {ref && <a className="source-link" href={ref.tableUrl}>{ref.linkText}</a>}
    </p>
    <details className="data-details"><summary>Om tallene</summary>
      <p>{source.tableName}. {ref && <><a className="source-link" href={ref.dataUrl}>Se uttrekket hos SSB</a> · <a className="source-link" href={ref.licenseUrl}>Vilkår for bruk</a></>}</p>
    </details>
  </div>
}
function ExtractStatus({kind,state,retry}:{kind:EditorialExtract;state:'loading'|'error';retry:()=>void}) {
  return <p className="editorial-status" role="status">{state==='loading'?'Henter tall fra SSB …':'Vi fikk ikke hentet detaljene nå.'} {state==='error'&&<><a className="source-link" href={editorialReference(kind).tableUrl}>{editorialReference(kind).linkText}</a> · <button className="retry-button" onClick={retry}>Prøv igjen</button></>}</p>
}
export function HundredFigure({value,label,houses=false,decimals=1}:{value:number;label:string;houses?:boolean;decimals?:number}) {
  const count=shareCount(value)
  if(count===undefined)return null
  return <div className={'hundred-figure'+(houses?' hundred-houses':'')}>
    <p className="hundred-number"><strong>{formatValue(value,{...percentUnit,decimals})}</strong><span>{label}</span></p>
    <div className="hundred-grid" aria-hidden="true">{Array.from({length:100},(_,i)=><span key={i} className={i<count?'filled':''}/>)}</div>
    <p className="figure-caption">{count} av 100 {label}. Figur avrundet til nærmeste hele.</p>
  </div>
}
export function SeriesShare({series}:{series:IndicatorSeries}) {
  const last=series.points.filter(p=>p.region==='NO'&&p.value!==null).at(-1)
  if(!last || !shareLabel(series.indicator))return null
  return <section className="share-intro" aria-label="Andelen av 100">
    <HundredFigure value={last.value!} label={shareLabel(series.indicator)} houses={series.indicator==='trend_bolig'} decimals={series.unit.decimals??0}/>
    <p className="figure-caption">{last.period} · {series.source.reference && <a className="source-link" href={series.source.reference.tableUrl}>{series.source.reference.linkText}</a>}</p>
  </section>
}
export function HousingDistribution({series}:{series:IndicatorSeries}) {
  const {state,retry}=useEditorial('housing')
  const [tenure,setTenure]=useState<Tenure>('Leier')
  const [group,setGroup]=useState('00')
  if(typeof state!=='object')return <section className="editorial-block"><h2>Hvem eier, og hvem leier?</h2><SeriesShare series={series}/><ExtractStatus kind="housing" state={state} retry={retry}/></section>
  const year=state.cells.filter(c=>c.group==='00'&&c.metric===tenure&&c.value!==null).map(c=>c.period).sort().at(-1)
  if(!year)return <section className="editorial-block"><SeriesShare series={series}/><p>Ingen tilgjengelige gruppetall.</p></section>
  const rows=housingRows(state,tenure,year)
  const active=rows.find(r=>r.group===group)??rows.find(r=>r.group==='00')
  if(!active)return <section className="editorial-block"><SeriesShare series={series}/><p>SSB mangler en verdi for valgt gruppe.</p></section>
  return <section className="editorial-block housing-distribution" aria-labelledby="housing-title">
    <div className="distribution-lead">
      <div>
        <p className="eyebrow">BOLIG / {year}</p>
        <h2 id="housing-title">Hvem eier, og hvem leier?</h2>
        <p>Se hvor stor andel av hver husholdningstype som har den valgte eierformen.</p>
        <label className="group-label" htmlFor="housing-group">Husholdningstype</label>
        <select id="housing-group" value={active.group} onChange={e=>setGroup(e.target.value)}>{rows.map(r=><option key={r.group} value={r.group}>{r.label}</option>)}</select>
      </div>
      <HundredFigure value={active.value!} label={tenure==='Leier'?'husholdninger som leier':tenure==='Selveier'?'husholdninger som er selveiere':'husholdninger som er andelseiere'} houses/>
    </div>
    <div className="control-group tenure-control" aria-label="Eierform">{TENURES.map(t=><button type="button" key={t} aria-pressed={t===tenure} className={t===tenure?'is-active':''} onClick={()=>{setTenure(t);setGroup('00')}}>{t}</button>)}</div>
    <p className="figure-caption">Andel innen hver husholdningstype, {year}. Alle husholdninger vises først.</p>
    <div className="distribution-rows">{rows.map(r=><button type="button" key={r.group} className={'distribution-row'+(r.group===active.group?' selected':'')} onClick={()=>setGroup(r.group)} aria-pressed={r.group===active.group}>
      <span>{r.label}</span><span className="distribution-track" aria-hidden="true"><span style={{width:r.value+'%'}}/></span><strong>{formatValue(r.value,percentUnit)}</strong>
    </button>)}</div>
    <p className="figure-caption">Innsamlet januar–mai. Andel husholdninger, ikke andel personer. Tallene er fra undersøkelsen om boforhold.</p>
    <EditorialSource source={state.source} period={year}/>
  </section>
}
export function PopulationBreakdown({year,growth}:{year:string;growth:number}) {
  const {state,retry}=useEditorial('population')
  const balance=typeof state==='object'?populationBalance(state,year,growth):undefined
  return <section className="balance-panel" aria-labelledby="balance-title">
    <div><h2 id="balance-title">Hva består veksten av?</h2><p>Fødsler, dødsfall, innflytting og utflytting i {year}.</p></div>
    <div>
      {typeof state!=='object'?<ExtractStatus kind="population" state={state} retry={retry}/>:balance?<>
        <dl className="balance-list">
          <div><dt>Nettoinnflytting<small>{number.format(balance.arrivals)} inn − {number.format(balance.departures)} ut</small></dt><dd>{signed(balance.net)}</dd></div>
          <div><dt>Fødselsoverskudd<small>{number.format(balance.births)} fødte − {number.format(balance.deaths)} døde</small></dt><dd>{signed(balance.natural)}</dd></div>
          {balance.remainder!==0&&<div><dt>Restdifferanse</dt><dd>{signed(balance.remainder)}</dd></div>}
          <div><dt>Folketallsendring i {year}</dt><dd>{signed(balance.growth)}</dd></div>
        </dl>
        <p className="figure-caption">Folketallsendringen er differansen mellom to 1. januar-tall i <a className="source-link" href="https://www.ssb.no/statbank/table/05803/">SSB 05803</a>. Restdifferansen dekker avvik fra summen av inn- og utflytting og fødsler og dødsfall. {balance.published!==growth&&<>SSB 10516 oppgir folketilvekst på {signed(balance.published)} i samme år.</>}</p>
        <EditorialSource source={state.source} period={year}/>
      </>:<p>SSB-tabellen har ikke fullstendige bidrag for {year}. <a className="source-link" href={editorialReference('population').tableUrl}>{editorialReference('population').linkText}</a></p>}
    </div>
  </section>
}
