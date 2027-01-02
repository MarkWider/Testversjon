// All countries side by side in one year: better than lines for reading levels.
import { formatValue } from '../charts/formatValue'
import type { IndicatorSeries } from '../contracts/indicator'

/**
 * The latest year that has Norway and nearly as many countries as any year, so a
 * newest year only a few have reported is not chosen.
 */
export function rankingYear(series: IndicatorSeries): string | undefined {
  const counts = new Map<string, number>()
  for (const p of series.points) if (p.value !== null) counts.set(p.period, (counts.get(p.period) ?? 0) + 1)
  const most = Math.max(0, ...counts.values())
  return [...counts.keys()].sort().reverse()
    .find((year) => counts.get(year)! >= 0.8 * most && series.points.some((p) => p.region === 'NO' && p.period === year && p.value !== null))
}

export function ranking(series: IndicatorSeries, year: string) {
  return series.regions
    .flatMap((region) => {
      const value = series.points.find((p) => p.region === region.code && p.period === year)?.value
      return value === null || value === undefined ? [] : [{ ...region, value }]
    })
    .sort((a, b) => b.value - a.value)
}

export default function Ranking({ series }: { series: IndicatorSeries }) {
  const year = rankingYear(series)
  if (!year || series.regions.length < 2) return null
  const rows = ranking(series, year)
  const low = Math.min(0, ...rows.map((row) => row.value))
  const span = Math.max(0, ...rows.map((row) => row.value)) - low || 1
  const share = (value: number) => (100 * value) / span
  const missing = series.regions.length - rows.length
  return (
    <details className="ranking">
      <summary>Alle land side om side, {year}</summary>
      <p>{series.title}, {series.unit.code}. Høyest øverst. Norge er fylt med korall-kant, EU-snittet er stiplet.</p>
      <ol>
        {rows.map((row) => (
          <li key={row.code} className={row.code === 'NO' ? 'is-norway' : row.code === 'EU27_2020' ? 'is-average' : undefined}>
            <span className="ranking-name">{row.name}</span>
            <span className="ranking-track" aria-hidden="true">
              <span className="ranking-bar" style={{ marginLeft: `${share(Math.min(row.value, 0) - low)}%`, width: `${share(Math.abs(row.value))}%` }} />
            </span>
            <span className="ranking-value">{formatValue(row.value, series.unit)}</span>
          </li>
        ))}
      </ol>
      {missing > 0 && <p>{missing} land mangler tall for {year} og er utelatt.</p>}
    </details>
  )
}
