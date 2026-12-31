// Both amounts behind the health share, for the latest year.
import { useEffect, useState } from 'react'
import type { IndicatorSeries } from '../contracts/indicator'
import { getIndicatorData } from '../services/indicators'

const whole = new Intl.NumberFormat('nb-NO', { maximumFractionDigits: 0 })

export interface Amounts { year: string; health: number; total: number }

/** The latest year for which both amounts exist. */
export function latestAmounts(health: IndicatorSeries, total: IndicatorSeries): Amounts | undefined {
  const totals = new Map(total.points.map((point) => [point.period, point.value]))
  const match = [...health.points].sort((a, b) => b.period.localeCompare(a.period))
    .find((point) => point.value !== null && totals.get(point.period) != null)
  return match && { year: match.period, health: match.value!, total: totals.get(match.period)! }
}

export default function HealthAmounts() {
  const [amounts, setAmounts] = useState<Amounts | 'loading' | 'error'>('loading')
  useEffect(() => {
    let active = true
    Promise.all([
      getIndicatorData('health_expenditure', { periodMode: 'all' }),
      getIndicatorData('public_expenditure_total', { periodMode: 'all' }),
    ])
      .then(([health, total]) => { if (active) setAmounts(latestAmounts(health, total) ?? 'error') })
      .catch(() => { if (active) setAmounts('error') })
    return () => { active = false }
  }, [])

  return (
    <section className="source-check" aria-labelledby="amounts-title">
      <h2 id="amounts-title">Beløpene bak andelen</h2>
      {amounts === 'loading' && <p role="status">Henter beløpene …</p>}
      {amounts === 'error' && <p role="status">Vi fikk ikke hentet beløpene nå. Kildelenken ved grafen viser dem hos SSB.</p>}
      {typeof amounts === 'object' && (
        <>
          <table className="check-table">
            <thead><tr><th scope="col">{amounts.year}</th><th scope="col">Millioner kroner</th></tr></thead>
            <tbody>
              <tr><th scope="row">Helse</th><td>{whole.format(amounts.health)}</td></tr>
              <tr><th scope="row">Alle formål</th><td>{whole.format(amounts.total)}</td></tr>
            </tbody>
          </table>
          <p>Andelen er 100 × helse / alle formål. Beløpene er i løpende priser.</p>
        </>
      )}
    </section>
  )
}
