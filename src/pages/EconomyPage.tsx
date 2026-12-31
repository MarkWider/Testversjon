import { useEffect, useState } from 'react'
import IndicatorContent, { type IndicatorContentState } from '../components/IndicatorContent'
import { ECONOMY_MENU, type EconomyIndicatorId } from '../services/economyMenu'
import { IndicatorError, getIndicatorData, getSourceReference } from '../services/indicators'
import { startIndicatorRequest } from './startIndicatorRequest'

const PATH = '#/okonomi-og-naringsliv/norsk-okonomi'
const CHARTS: Record<EconomyIndicatorId, { key: string; question: string }> = {
  gdp_per_capita: { key: 'bnp', question: 'Hvor mye økonomisk verdi skaper Norge per innbygger, og hvordan skiller utviklingen seg fra Sverige og Danmark?' },
  cpi_annual_total: { key: 'kpi', question: 'Hvordan har det samlede prisnivået i Norge utviklet seg over tid? Se SSBs årlige gjennomsnitt for konsumprisindeksen.' },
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
      getIndicatorData,
    )
  }, [indicator, request])

  return <IndicatorContent state={state} onRetry={() => setRequest((value) => value + 1)} />
}

export default function EconomyPage({ params }: { params: URLSearchParams }) {
  const selected = ECONOMY_MENU.items.find(({ id }) => CHARTS[id].key === params.get('graf')) ?? ECONOMY_MENU.items[0]

  return (
    <>
      <section className="page-head" aria-labelledby="page-title">
        <p className="eyebrow">ØKONOMI OG NÆRINGSLIV</p>
        <h1 id="page-title">Norsk økonomi</h1>
        <div className="linje" aria-hidden="true" />
        <p className="intro">{CHARTS[selected.id].question}</p>
        <nav className="chart-tabs" aria-label="Velg graf">
          {ECONOMY_MENU.items.map(({ id, label }) => (
            <a key={id} href={`${PATH}?graf=${CHARTS[id].key}`} aria-current={id === selected.id ? 'page' : undefined}>{label}</a>
          ))}
        </nav>
      </section>
      <IndicatorPanel key={selected.id} indicator={selected.id} />
    </>
  )
}
