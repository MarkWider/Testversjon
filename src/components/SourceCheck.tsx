// «Stemmer kildene?» – Norway's population on the same date at both publishers.
import { useEffect, useState } from 'react'
import type { IndicatorSeries, SourceReference } from '../contracts/indicator'
import { getIndicatorData, getSourceReference } from '../services/indicators'

const whole = new Intl.NumberFormat('nb-NO', { maximumFractionDigits: 0 })
/** A year where the two publishers differ by one person. */
const KNOWN_DIFFERENCE = '1973'

export interface CheckRow { year: string; ssb: number; eurostat: number }

/** The latest year both have, and the known difference year. */
export function checkRows(ssb: IndicatorSeries, eurostat: IndicatorSeries): CheckRow[] {
  const values = (series: IndicatorSeries) => new Map(series.points
    .filter((point) => point.region === 'NO' && point.value !== null)
    .map((point) => [point.period, point.value as number]))
  const a = values(ssb)
  const b = values(eurostat)
  const latest = [...a.keys()].filter((year) => b.has(year)).sort().at(-1)
  return [...new Set([latest, KNOWN_DIFFERENCE])]
    .filter((year): year is string => year !== undefined && a.has(year) && b.has(year))
    .map((year) => ({ year, ssb: a.get(year)!, eurostat: b.get(year)! }))
}

function Link({ reference }: { reference?: SourceReference }) {
  return reference
    ? <a className="source-link" href={reference.tableUrl} target="_blank" rel="noopener noreferrer">{reference.linkText}<span className="visually-hidden"> (åpnes i ny fane)</span></a>
    : null
}

export default function SourceCheck() {
  const [rows, setRows] = useState<CheckRow[] | 'loading' | 'error'>('loading')
  useEffect(() => {
    let active = true
    Promise.all([
      getIndicatorData('population_total', { periodMode: 'all' }),
      getIndicatorData('population_comparison', { periodMode: 'all', regions: ['NO'] }),
    ])
      .then(([ssb, eurostat]) => { if (active) setRows(checkRows(ssb, eurostat)) })
      .catch(() => { if (active) setRows('error') })
    return () => { active = false }
  }, [])

  return (
    <section className="source-check" aria-labelledby="check-title">
      <h2 id="check-title">Stemmer kildene?</h2>
      <p>Folketallet i Norge 1. januar hos to utgivere: <Link reference={getSourceReference('population_total')} /> og <Link reference={getSourceReference('population_comparison')} />.</p>
      {rows === 'loading' && <p role="status">Sammenligner …</p>}
      {rows === 'error' && <p role="status">Vi fikk ikke hentet begge kildene nå. Lenkene over viser tallene hos utgiverne.</p>}
      {Array.isArray(rows) && (
        <>
          <table className="check-table">
            <thead><tr><th scope="col">1. januar</th><th scope="col">SSB</th><th scope="col">Eurostat</th><th scope="col">Forskjell</th></tr></thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.year}><th scope="row">{row.year}</th><td>{whole.format(row.ssb)}</td><td>{whole.format(row.eurostat)}</td><td>{whole.format(row.ssb - row.eurostat)}</td></tr>
              ))}
            </tbody>
          </table>
          {rows.some((row) => row.ssb !== row.eurostat) && <p>Der tallene er ulike, viser vi begge. Vi kjenner ikke årsaken.</p>}
        </>
      )}
    </section>
  )
}
