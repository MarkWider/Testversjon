import { MAX_COMPARED } from '../charts/lineStyles'
import ChartLegend from './ChartLegend'
import Comparability from './Comparability'
import CountryPicker from './CountryPicker'
import Ranking, { ranking, rankingYear } from './Ranking'
import { PopulationBreakdown } from './EditorialFigures'
import DownloadButton from './DownloadButton'
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import type { IndicatorSeries, RegionCode, SourceReference } from '../contracts/indicator'
import { formatValue } from '../charts/formatValue'
import { describeIndicator, findingsFor, latestSummary, toLastCommonPeriod, type Findings as FindingsText } from './findings'

// The chart library is by far the largest part of the app, so it is only
// downloaded when a chart is shown.
const IndicatorChart = lazy(() => import('../charts/IndicatorChart'))

export type IndicatorContentState =
  | { status: 'loading' }
  | { status: 'error'; message: string; reference?: SourceReference }
  | { status: 'success'; series: IndicatorSeries }

export type PeriodSelection = 10 | 25 | 'all'

const periodLabels: Array<{ value: PeriodSelection; label: string }> = [
  { value: 10, label: '10 år' },
  { value: 25, label: '25 år' },
  { value: 'all', label: 'Hele perioden' },
]

const sourceDateFormat = new Intl.DateTimeFormat('nb-NO', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
})

function formatSourceDate(value: string | undefined) {
  const date = value ? new Date(value) : undefined
  return date && !Number.isNaN(date.getTime()) ? sourceDateFormat.format(date) : undefined
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="source-link" href={href} target="_blank" rel="noopener noreferrer">
      {children}<span className="visually-hidden"> (åpnes i ny fane)</span>
    </a>
  )
}

/** First and last observed period of the whole series, e.g. "2000–2025". */
function periodSpan(series: IndicatorSeries) {
  const periods = selectRecentPeriods(series.points, 'all')
  if (periods.length === 0) return undefined
  return periods.length === 1 ? periods[0] : `${periods[0]}–${periods.at(-1)}`
}

export function selectRecentPeriods(points: IndicatorSeries['points'], selection: PeriodSelection) {
  const periods = [...new Set(points.filter((point) => point.value !== null).map((point) => point.period))].sort()
  if (selection === 'all' || periods.length === 0) return periods
  // «10 år» means ten calendar years, also for series with gaps between them.
  const first = Number(periods[periods.length - 1].slice(0, 4)) - selection + 1
  return periods.filter((period) => Number(period.slice(0, 4)) >= first)
}

export function filterSeries(series: IndicatorSeries, selection: PeriodSelection, visibleCodes: ReadonlySet<RegionCode>): IndicatorSeries {
  const visiblePoints = series.points.filter((point) => visibleCodes.has(point.region))
  const periods = new Set(selectRecentPeriods(visiblePoints, selection))
  return {
    ...series,
    regions: series.regions.filter((region) => visibleCodes.has(region.code)),
    points: visiblePoints.filter((point) => periods.has(point.period)),
  }
}

export function getLatestObservedPeriod(series: IndicatorSeries) {
  return selectRecentPeriods(series.points, 'all')
    .reverse()
    .find((period) => series.points.some((point) => point.period === period && point.value !== null))
}

function latestValues(series: IndicatorSeries) {
  const latestPeriod = getLatestObservedPeriod(series)
  const values = series.points
    .filter((point) => point.period === latestPeriod && point.value !== null)
    .map((point) => ({
      ...point,
      name: series.regions.find((region) => region.code === point.region)?.name ?? point.region,
    }))
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0))

  return { latestPeriod, values }
}

type FindingsModel = {
  heading: string
  lead: string
  latest: string
  comparison: string
}

function highestValue(values: Array<{ region: string; value: number | null }>) {
  const valid = values.filter((value): value is { region: string; value: number } => value.value !== null)
  if (valid.length === 0) return undefined
  const highest = valid.reduce((current, value) => value.value > current.value ? value : current)
  return valid.filter((value) => value.value === highest.value).length === 1 ? highest : undefined
}

export function buildFindings(series: IndicatorSeries, periodSelection: PeriodSelection): FindingsModel {
  const { latestPeriod, values } = latestValues(series)
  const highest = values[0]
  const lowest = values.at(-1)
  const rangeLabel = periodSelection === 'all' ? 'hele tilgjengelige perioden' : 'de siste ' + periodSelection + ' observerte årene'
  const regionName = (code: string) => series.regions.find((region) => region.code === code)?.name ?? code
  const periods = selectRecentPeriods(series.points, 'all')
  const comparableLeaders = periods
    .map((period) => series.regions.map((region) => {
      const point = series.points.find((candidate) => candidate.period === period && candidate.region === region.code)
      return { region: region.code, value: point?.value ?? null }
    }))
    .filter((values) => values.filter((value) => value.value !== null).length >= 2)
    .map(highestValue)
  const hasComparableHistory = comparableLeaders.every(Boolean)
  const consistentLeader = hasComparableHistory && comparableLeaders.length > 0
    && comparableLeaders.every((leader) => leader?.region === comparableLeaders[0]?.region)
    ? comparableLeaders[0]
    : undefined

  if (!latestPeriod || !highest) {
    return {
      heading: 'Ingen observerte verdier i utvalget',
      lead: 'Den valgte visningen har ingen gyldige observasjoner i ' + rangeLabel + '.',
      latest: 'Siste periode med tall kunne ikke fastslås.',
      comparison: 'Prøv en annen periode eller legg til et land med tilgjengelige data.',
    }
  }

  if (series.regions.length === 1) {
    const firstPeriod = periods[0]
    return {
      heading: 'Norges utvikling i perioden',
      lead: 'Grafen viser Norges BNP per innbygger i ' + rangeLabel + (firstPeriod ? ', fra ' + firstPeriod + ' til ' + latestPeriod : '') + '.',
      latest: 'I ' + latestPeriod + ' er verdien ' + formatValue(highest.value, series.unit) + '.',
      comparison: 'Sammenligning blir tilgjengelig når Sverige eller Danmark vises i grafen.',
    }
  }

  if (values.length < 2) {
    const onlyValue = values[0]
    return {
      heading: 'Bare ' + onlyValue.name + ' har tall i siste observerte år',
      lead: 'I ' + latestPeriod + ' har bare ' + onlyValue.name + ' en registrert verdi blant landene som vises. Det er derfor ikke mulig å sammenligne nivået mellom landene dette året.',
      latest: 'Den registrerte verdien for ' + onlyValue.name + ' i ' + latestPeriod + ' er ' + formatValue(onlyValue.value, series.unit) + '.',
      comparison: 'En sammenligning krever at minst ett annet synlig land har en gyldig verdi i samme periode.',
    }
  }

  const highestName = highest.name
  const latest = 'I ' + latestPeriod + ' ligger ' + highestName + ' høyest, på ' + formatValue(highest.value, series.unit) + '.'
  const comparison = lowest && lowest.region !== highest.region
    ? 'Blant landene med tall i siste observerte år går spennet fra ' + formatValue(lowest.value, series.unit) + ' til ' + formatValue(highest.value, series.unit) + '.'
    : 'Bare ett land har en gyldig verdi i siste observerte år.'

  if (consistentLeader) {
    const leaderName = regionName(consistentLeader.region)
    return {
      heading: leaderName + ' ligger gjennomgående høyest',
      lead: 'I alle perioder med sammenlignbare tall i ' + rangeLabel + ' ligger ' + leaderName + ' høyest blant landene som vises.',
      latest,
      comparison,
    }
  }

  if (highest.region === 'NO') {
    return {
      heading: 'Norge ligger høyest i siste observerte år',
      lead: 'Norge ligger høyest nå, men har ikke gjort det i ' + rangeLabel + '.',
      latest,
      comparison,
    }
  }

  return {
    heading: highestName + ' ligger høyest i siste observerte år',
    lead: highestName + ' ligger høyest nå. Datagrunnlaget viser ikke en gjennomgående leder for hele ' + rangeLabel + '.',
    latest,
    comparison,
  }
}

function Findings({ series, periodSelection }: { series: IndicatorSeries; periodSelection: PeriodSelection }) {
  const findings = buildFindings(series, periodSelection)
  return (
    <section className="reading" aria-labelledby="findings-title">
      <p className="eyebrow">HVA VISER DETTE?</p>
      <h2 id="findings-title">{findings.heading}</h2>
      <p className="reading-lead">{findings.lead}</p>
      <div className="reading-notes">
        <p>{findings.latest}</p>
        <p>{findings.comparison}</p>
        <p>Tallene er kjøpekraftsjustert (PPS). De egner seg til å sammenligne landene samme år, ikke til å måle vekst over tid. Petroleumsinntektene løfter Norges tall.</p>
      </div>
    </section>
  )
}

function Reading({ findings }: { findings: FindingsText }) {
  return (
    <section className="reading" aria-labelledby="findings-title">
      <p className="eyebrow">HVA VISER DETTE?</p>
      <h2 id="findings-title">{findings.heading}</h2>
      <p className="reading-lead">{findings.lead}</p>
      <div className="reading-notes">
        {findings.notes.map((note) => <p key={note}>{note}</p>)}
      </div>
    </section>
  )
}

function Latest({ series }: { series: IndicatorSeries }) {
  const latest = latestSummary(series)
  if (!latest) return null
  return (
    <div className="latest">
      <p className="latest-label">Siste tall for Norge, {latest.period}</p>
      <p className="latest-value">{latest.value}</p>
      {latest.change && <p className="latest-change">{latest.change}</p>}
    </div>
  )
}

function DataTable({ series }: { series: IndicatorSeries }) {
  const periods = selectRecentPeriods(series.points, 'all')
  const pointByKey = new Map(series.points.map((point) => [point.period + ':' + point.region, point.value]))

  return (
    <details className="data-details">
      <summary>Se verdier i tabell</summary>
      <p>Tabellen inneholder de eksakte verdiene som vises i grafen for valgt periode og land.</p>
      <div className="table-scroll" role="region" aria-label={`Tabell: ${series.title}`} tabIndex={0}>
        <table className={series.regions.length === 1 ? 'single-region-table' : undefined}>
          <caption>{series.title}, {series.unit.code}</caption>
          <thead>
            <tr>
              <th scope="col">År</th>
              {series.regions.map((region) => <th key={region.code} scope="col">{region.name}</th>)}
            </tr>
          </thead>
          <tbody>
            {periods.map((period) => (
              <tr key={period}>
                <th scope="row">{period}</th>
                {series.regions.map((region) => (
                  <td key={region.code}>{formatValue(pointByKey.get(period + ':' + region.code) ?? null, series.unit)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}

function AboutData({ series }: { series: IndicatorSeries }) {
  const { definition, caveat } = describeIndicator(series)
  const { source } = series
  const { reference } = source
  const updated = formatSourceDate(source.updatedAt)
  const fetched = formatSourceDate(source.fetchedAt)
  return (
    <details className="about-data">
      <summary>Om tallene</summary>
      <div>
        <p><strong>Definisjon:</strong> {definition}</p>
        {series.calculation && <p><strong>Beregnet av oss:</strong> {series.calculation}.</p>}
        <p><strong>Kilde:</strong> {reference ? <ExternalLink href={reference.tableUrl}>{reference.linkText}</ExternalLink> : source.label}{updated && `, sist oppdatert ${updated}`}{fetched && `, hentet ${fetched}`}.</p>
        {source.tableName && <p><strong>Tabell:</strong> {source.tableName}.</p>}
        {source.selection && <p><strong>Utvalg:</strong> {source.selection.map(({ label, value }) => `${label}: ${value}`).join('; ')}.</p>}
        {reference?.dataUrl && <p><strong>Finn igjen tallene:</strong> <ExternalLink href={reference.dataUrl}>Se akkurat tallene vi bruker hos {reference.publisher}</ExternalLink></p>}
        {reference && <p><strong>Lisens:</strong> <ExternalLink href={reference.licenseUrl}>Vilkår for bruk hos {reference.publisher}</ExternalLink></p>}
        <p><strong>Forbehold:</strong> {caveat}</p>
      </div>
    </details>
  )
}

function ChartSource({ series }: { series: IndicatorSeries }) {
  const { source } = series
  // The publisher's own date when we have it, otherwise when we fetched.
  const updated = formatSourceDate(source.updatedAt)
  const fetched = formatSourceDate(source.fetchedAt)
  const span = periodSpan(series)
  return (
    <p className="data-notice">
      {updated && (
        <span className="fersk">Oppdatert <time dateTime={source.updatedAt}>{updated}</time></span>
      )}
      {!updated && fetched && (
        <span>Hentet <time dateTime={source.fetchedAt}>{fetched}</time></span>
      )}
      {span && <span>Tall for {span}</span>}
      <span className="source-label">
        <span>Kilde: {source.reference
          ? <ExternalLink href={source.reference.tableUrl}>{source.reference.linkText}</ExternalLink>
          : source.label}</span>
      </span>
    </p>
  )
}

/** Norway, Sweden and Denmark from the start; the rest are there to be chosen. */
export function initialCountries(series: IndicatorSeries): Set<RegionCode> {
  return new Set(series.regions.map((region) => region.code).filter((code) => ['NO', 'SE', 'DK'].includes(code)))
}

function SuccessContent({ series, editorial = false }: { series: IndicatorSeries; editorial?: boolean }) {
  const [periodSelection, setPeriodSelection] = useState<PeriodSelection>(25)
  const [visibleCodes, setVisibleCodes] = useState<Set<RegionCode>>(() => initialCountries(series))
  const [chosenYear, setChosenYear] = useState<string>()
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReducedMotion(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  // Growth is only compared over years every shown country has.
  const isGrowth = series.indicator === 'population_growth'
  const fullSeries = isGrowth ? toLastCommonPeriod({ ...series, regions: series.regions.filter((region) => visibleCodes.has(region.code)) }) : series
  const visibleSeries = filterSeries(fullSeries, periodSelection, visibleCodes)
  const latestPeriod = getLatestObservedPeriod(visibleSeries)
  const annual = series.indicator === 'population_annual_change'
  const years = annual ? selectRecentPeriods(visibleSeries.points, 'all') : []
  const year = chosenYear && years.includes(chosenYear) ? chosenYear : years.at(-1)
  const selectedGrowth = year ? visibleSeries.points.find(p=>p.period===year&&p.region==='NO')?.value : undefined
  const rankYear = editorial && visibleSeries.regions.length > 1 ? rankingYear(visibleSeries) : undefined
  const rankRows = rankYear ? ranking(visibleSeries, rankYear) : []
  const rankLow = Math.min(0,...rankRows.map(r=>r.value))
  const rankSpan = Math.max(0,...rankRows.map(r=>r.value))-rankLow || 1


  const toggleRegion = (code: RegionCode) => {
    if (code === 'NO') return
    setVisibleCodes((current) => {
      const next = new Set(current)
      if (next.has(code)) next.delete(code)
      else if (next.size <= MAX_COMPARED) next.add(code)
      return next
    })
  }

  return (
    <>
      <section id="main-content" className={editorial ? "visual-section editorial-visual" : "visual-section"} aria-labelledby="chart-title">
        <div className="chart-intro">
          <div>
            <p className="eyebrow">{editorial ? "UTFORSK TALLENE" : "OVERSIKT"}</p>
            <h2 id="chart-title">{series.title}</h2>
          </div>
          <p className="unit">{series.unit.code}{series.subtitle ? ' / ' + series.subtitle : ''}</p>
        </div>
        <Comparability indicator={series.indicator} />
        {!editorial && <Latest series={isGrowth ? toLastCommonPeriod(series) : series} />}
        <div className="chart-controls" aria-label="Grafvalg">
          <fieldset>
            <legend>Periode</legend>
            <div className="control-group">
              {periodLabels.map((period) => (
                <button aria-pressed={periodSelection === period.value} className={periodSelection === period.value ? 'is-active' : ''} key={String(period.value)} onClick={() => setPeriodSelection(period.value)} type="button">{period.label}</button>
              ))}
            </div>
          </fieldset>
          {series.regions.some((region) => region.code !== 'NO') && <CountryPicker regions={series.regions} selected={visibleCodes} onToggle={toggleRegion} />}
        </div>
        {rankYear && rankRows.length>1 && <section className="editorial-country-ranking" aria-label="Land side om side">
          <h3>Land side om side, {rankYear}</h3>
          <p className="figure-caption">{series.unit.code}. Valgte land med tall for samme år. {visibleSeries.regions.length>rankRows.length&&`${visibleSeries.regions.length-rankRows.length} valgte land mangler tall.`}</p>
          <ol>{rankRows.map(row=><li key={row.code} className={row.code==='NO'?'is-norway':''}><span>{row.name}</span><span className="ranking-track" aria-hidden="true"><span className="ranking-bar" style={{marginLeft:100*(Math.min(row.value,0)-rankLow)/rankSpan+'%',width:100*Math.abs(row.value)/rankSpan+'%'}}/></span><strong>{formatValue(row.value,series.unit)}</strong></li>)}</ol>
        </section>}
        <p id="chart-data-description" className="visually-hidden">
          Graf med {series.title} for valgt periode og land. Eksakte verdier finnes i tabellen under grafen.
          {latestPeriod && ` Korallprikken markerer siste periode med tall i utvalget, ${latestPeriod}.`}
        </p>
        <div className={annual ? 'population-chart-layout' : undefined}><div className="chart-column">
        <ChartLegend regions={visibleSeries.regions} />
        <Suspense fallback={<div className="chart" role="status">Laster grafen …</div>}>
          <IndicatorChart reducedMotion={reducedMotion} series={visibleSeries} latestPeriod={latestPeriod} descriptionId="chart-data-description" selectedPeriod={annual?year:undefined} />
        </Suspense>
        </div>
        {annual && year && selectedGrowth!=null && <aside className="year-insight">
          <label htmlFor="population-year">Årsvekst i {year}</label>
          <strong>{selectedGrowth>0?'+':''}{formatValue(selectedGrowth,series.unit)}</strong>
          <p>{selectedGrowth===0?'Uendret folketall':selectedGrowth>0?'flere innbyggere':'færre innbyggere'} i løpet av året.</p>
          <input id="population-year" aria-label="Velg år" type="range" min={0} max={years.length-1} value={years.indexOf(year)} onChange={e=>setChosenYear(years[Number(e.target.value)])} aria-valuetext={year}/>
          <div className="range-labels"><span>{years[0]}</span><span>{years.at(-1)}</span></div>
        </aside>}
        </div>
        <ChartSource series={{ ...series, points: series.points.filter((point) => visibleCodes.has(point.region)) }} />
        <Ranking series={series} />
        <DownloadButton series={visibleSeries} />
        <DataTable series={visibleSeries} />
      </section>
      {annual && year && selectedGrowth!=null && <PopulationBreakdown year={year} growth={selectedGrowth}/>}
      {series.indicator === 'gdp_per_capita'
        ? <Findings series={visibleSeries} periodSelection={periodSelection} />
        : !annual && <Reading findings={findingsFor(visibleSeries, series)} />}
      <AboutData series={series} />
    </>
  )
}

export default function IndicatorContent({ state, onRetry, editorial }: { state: IndicatorContentState; onRetry: () => void; editorial?: boolean }) {
  if (state.status === 'loading') {
    return <section id="main-content" className="data-state" aria-live="polite"><p className="eyebrow">DATA</p><h2>Laster grafen</h2><p>Vi henter den tilgjengelige tidsserien.</p></section>
  }
  if (state.status === 'error') {
    return <section id="main-content" className="data-state data-state--error" role="alert"><p className="eyebrow">DATA</p><h2>Data kunne ikke lastes</h2><p>{state.message}</p>{state.reference && <p>Du kan se tallene direkte hos kilden: <ExternalLink href={state.reference.tableUrl}>{state.reference.linkText}</ExternalLink></p>}<button className="retry-button" onClick={onRetry} type="button">Prøv igjen</button></section>
  }
  return <SuccessContent series={state.series} editorial={editorial} />
}
