import { useEffect, useState } from 'react'
import IndicatorContent, { type IndicatorContentState } from './components/IndicatorContent'
import { ECONOMY_MENU, type EconomyIndicatorId } from './services/economyMenu'
import { IndicatorError, getIndicatorData, getSourceReference } from './services/indicators'

export function startIndicatorRequest(
  indicator: EconomyIndicatorId,
  onSuccess: (series: Awaited<ReturnType<typeof getIndicatorData>>) => void,
  onError: (error: unknown) => void,
  load: typeof getIndicatorData = getIndicatorData,
) {
  let active = true
  load(indicator, { periodMode: 'all' })
    .then((series) => { if (active) onSuccess(series) })
    .catch((error: unknown) => { if (active) onError(error) })
  return () => { active = false }
}

function IndicatorPanel({ indicator }: { indicator: EconomyIndicatorId }) {
  const [state, setState] = useState<IndicatorContentState>({ status: 'loading' })
  const [request, setRequest] = useState(0)

  useEffect(() => {
    setState({ status: 'loading' })
    return startIndicatorRequest(indicator,
      (series) => setState({ status: 'success', series }),
      (error) => {
        const message = error instanceof IndicatorError
          ? error.message
          : 'Vi fikk ikke hentet tallene akkurat nå. Prøv igjen om litt.'
        setState({ status: 'error', message, reference: getSourceReference(indicator) })
      },
    )
  }, [indicator, request])

  return <IndicatorContent state={state} onRetry={() => setRequest((value) => value + 1)} />
}

export default function App() {
  const [selection, setSelection] = useState(ECONOMY_MENU.items[0])
  const indicator = selection.id
  const isCpi = indicator === 'cpi_annual_total'
  const themeIcon = isCpi ? 'priser' : 'okonomi'

  return (
    <main>
      <header className="site-header">
        <a className="wordmark" href="#main-content" aria-label="Norge i tall, til innholdet">
          <picture>
            <source media="(prefers-color-scheme: dark)" srcSet={`${import.meta.env.BASE_URL}design/logo/logo-mork.svg`} />
            <img src={`${import.meta.env.BASE_URL}design/logo/logo-lys.svg`} width="477" height="148" alt="" />
          </picture>
        </a>
        <label className="economy-menu">
          {ECONOMY_MENU.label}
          <select value={indicator} onChange={(event) => {
            const next = ECONOMY_MENU.items.find(({ id }) => id === event.target.value)
            if (next) setSelection(next)
          }}>
            {ECONOMY_MENU.items.map(({ id, label }) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        </label>
        <p>Data om Norge, forklart</p>
      </header>

      <section className={isCpi ? 'hero hero--cpi' : 'hero'} aria-labelledby="page-title">
        <p className="eyebrow topic">
          <picture>
            <source media="(prefers-color-scheme: dark)" srcSet={`${import.meta.env.BASE_URL}design/temaikoner-mork/${themeIcon}.svg`} />
            <img src={`${import.meta.env.BASE_URL}design/temaikoner-lys/${themeIcon}.svg`} width="40" height="40" alt="" />
          </picture>
          {isCpi ? 'Økonomi / Priser' : 'Økonomi / Innsikt'}
        </p>
        <h1 id="page-title">{selection.label}</h1>
        <div className="linje hero-line" aria-hidden="true" />
        <p className="intro">
          {isCpi
            ? 'Hvordan har det samlede prisnivået i Norge utviklet seg over tid? Se SSBs årlige gjennomsnitt for konsumprisindeksen.'
            : 'Hvor mye økonomisk verdi skaper Norge per innbygger, og hvordan skiller utviklingen seg fra Sverige og Danmark?'}
        </p>
      </section>

      <IndicatorPanel key={indicator} indicator={indicator} />
    </main>
  )
}
