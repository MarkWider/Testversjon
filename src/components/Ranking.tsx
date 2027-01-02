// Countries side by side in one year: better than lines for reading levels.
import { useState } from 'react'
import { formatValue } from '../charts/formatValue'
import type { IndicatorSeries, RegionCode } from '../contracts/indicator'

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

/**
 * One ranking: the chosen countries, with all of them a button away. The year is
 * picked from all countries, so it does not change when the list grows.
 */
export default function Ranking({ series, selected }: { series: IndicatorSeries; selected: ReadonlySet<RegionCode> }) {
  const [showAll, setShowAll] = useState(false)
  const year = rankingYear(series)
  if (!year || series.regions.length < 2) return null
  const wanted = showAll ? series.regions : series.regions.filter((region) => selected.has(region.code))
  const rows = ranking({ ...series, regions: wanted }, year)
  const low = Math.min(0, ...rows.map((row) => row.value))
  const span = Math.max(0, ...rows.map((row) => row.value)) - low || 1
  const share = (value: number) => (100 * value) / span
  const missing = wanted.length - rows.length
  const hasMore = series.regions.some((region) => !selected.has(region.code))
  return (
    <section className="ranking" aria-labelledby="ranking-title">
      <h3 id="ranking-title">Land side om side, {year}</h3>
      <p>
        {series.unit.code}. {showAll ? 'Alle land' : 'Valgte land'}, høyest øverst.
        {missing > 0 && ` ${missing} land mangler tall for ${year} og er utelatt.`}
      </p>
      <ol id="ranking-list">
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
      {hasMore && (
        <button type="button" className="ranking-toggle" aria-expanded={showAll} aria-controls="ranking-list" onClick={() => setShowAll((value) => !value)}>
          {showAll ? 'Vis bare valgte land' : `Vis alle ${series.regions.length} land`}
        </button>
      )}
    </section>
  )
}
