import { MAX_COMPARED } from '../charts/lineStyles'
import type { RegionCode, RegionMeta } from '../contracts/indicator'

export default function CountryPicker({ regions, selected, onToggle }: {
  regions: readonly RegionMeta[]
  selected: ReadonlySet<RegionCode>
  onToggle: (code: RegionCode) => void
}) {
  const others = regions.filter((region) => region.code !== 'NO')
  const count = others.filter((region) => selected.has(region.code)).length
  const full = count >= MAX_COMPARED
  return (
    <details className="country-picker">
      <summary>Velg land ({count} valgt)</summary>
      <fieldset>
        <legend>Sammenlign Norge med, inntil {MAX_COMPARED}</legend>
        <ul>
          {others.map((region) => (
            <li key={region.code}>
              <label>
                <input type="checkbox" checked={selected.has(region.code)} disabled={full && !selected.has(region.code)} onChange={() => onToggle(region.code)} />
                {region.name}
              </label>
            </li>
          ))}
        </ul>
        <p role="status">{full ? `Du har valgt ${MAX_COMPARED}. Fjern ett for å velge et annet.` : ''}</p>
      </fieldset>
      <p>Listen viser landene Eurostat har tall for i dette datasettet.</p>
    </details>
  )
}
