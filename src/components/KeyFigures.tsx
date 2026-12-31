import { useEffect, useState } from 'react'
import { formatValue } from '../charts/formatValue'
import type { IndicatorSeries } from '../contracts/indicator'
import { getIndicatorData, getSourceReference } from '../services/indicators'

const FIGURES = [
  { id: 'population_total', label: 'Folketall', period: (year: string) => `1. januar ${year}`, href: '#/mennesker-og-hverdag/befolkning?graf=norge' },
  { id: 'gdp_per_capita', label: 'BNP per innbygger', period: (year: string) => `${year}, kjøpekraftsjustert (PPS)`, href: '#/okonomi-og-naringsliv/norsk-okonomi?graf=bnp' },
  { id: 'cpi_annual_total', label: 'Prisvekst', period: (year: string) => `${year}, beregnet fra KPI (årsgjennomsnitt)`, href: '#/okonomi-og-naringsliv/norsk-okonomi?graf=kpi' },
] as const

const dateFormat = new Intl.DateTimeFormat('nb-NO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export function latestNorway(series: IndicatorSeries) {
  return [...series.points].reverse().find((point) => point.region === 'NO' && point.value !== null)
}

/** Change in percent from the year before the latest one; null if it is missing. */
export function yearlyChange(series: IndicatorSeries) {
  const latest = latestNorway(series)
  if (!latest || latest.value === null) return undefined
  const before = series.points.find((point) => point.region === 'NO' && point.period === String(Number(latest.period) - 1))
  return before?.value ? 100 * (latest.value / before.value - 1) : undefined
}

const percent = new Intl.NumberFormat('nb-NO', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

function figureValue(series: IndicatorSeries) {
  if (series.indicator !== 'cpi_annual_total') return formatValue(latestNorway(series)?.value ?? null, series.unit)
  const change = yearlyChange(series)
  return change === undefined ? 'Ikke tilgjengelig' : `${percent.format(change)} %`
}

function Figure({ id, label, period, href }: (typeof FIGURES)[number]) {
  const [state, setState] = useState<IndicatorSeries | 'loading' | 'error'>('loading')
  useEffect(() => {
    let active = true
    getIndicatorData(id, { periodMode: 'all', regions: ['NO'] })
      .then((series) => { if (active) setState(series) })
      .catch(() => { if (active) setState('error') })
    return () => { active = false }
  }, [id])

  const series = typeof state === 'string' ? undefined : state
  const latest = series && latestNorway(series)
  const reference = series?.source.reference ?? getSourceReference(id)
  const updated = series?.source.updatedAt ? new Date(series.source.updatedAt) : undefined

  return (
    <li>
      <h3><a href={href}>{label}</a></h3>
      <p className="key-value">
        {series && latest ? figureValue(series) : state === 'loading' ? 'Laster …' : 'Ikke tilgjengelig'}
      </p>
      {latest && <p className="key-period">{period(latest.period)}</p>}
      {updated && !Number.isNaN(updated.getTime()) && <p className="key-updated fersk">Oppdatert {dateFormat.format(updated)}</p>}
      {reference && (
        <p className="key-source">Kilde: <a className="source-link" href={reference.tableUrl} target="_blank" rel="noopener noreferrer">{reference.linkText}<span className="visually-hidden"> (åpnes i ny fane)</span></a></p>
      )}
    </li>
  )
}

export default function KeyFigures() {
  return (
    <section className="key-section" aria-labelledby="key-title">
      <h2 id="key-title">Norge i noen få tall</h2>
      <ul className="key-strip">
        {FIGURES.map((figure) => <Figure key={figure.id} {...figure} />)}
      </ul>
    </section>
  )
}
