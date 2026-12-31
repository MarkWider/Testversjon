// A key in ordinary HTML: it wraps on narrow screens and cannot change what the
// chart shows (countries are chosen in the controls).
import { lineStyles } from '../charts/lineStyles'
import type { RegionMeta } from '../contracts/indicator'

export default function ChartLegend({ regions }: { regions: readonly RegionMeta[] }) {
  if (regions.length < 2) return null
  const styles = lineStyles(regions.map((region) => region.code))
  return (
    <ul className="chart-legend" aria-label="Linjene i grafen">
      {regions.map((region) => {
        const style = styles.get(region.code)!
        return (
          <li key={region.code}>
            <svg width="40" height="8" aria-hidden="true" className={style.muted ? 'is-muted' : undefined}>
              <line x1="0" y1="4" x2="40" y2="4" stroke="currentColor" strokeWidth={style.width} strokeDasharray={style.dash === 'solid' ? undefined : style.dash.join(' ')} />
            </svg>
            {region.name}
          </li>
        )
      })}
    </ul>
  )
}
