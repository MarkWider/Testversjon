// Which charts each theme page shows, in order, with the question they answer.
import { ECONOMY_MENU } from './economyMenu'
import type { IndicatorId } from './indicators'

export interface TopicChart {
  /** Used in the address: ?graf=key */
  readonly key: string
  readonly indicator: IndicatorId
  readonly label: string
  readonly question: string
  readonly intro: string
}

const economy = (indicator: (typeof ECONOMY_MENU.items)[number]['id'], key: string, question: string, intro: string): TopicChart => ({
  key, indicator, question, intro, label: ECONOMY_MENU.items.find((item) => item.id === indicator)!.label,
})

/** Keyed by topic slug. Every ready topic has at least one chart. */
export const TOPIC_CHARTS: Record<string, readonly TopicChart[]> = {
  befolkning: [
    { key: 'norge', indicator: 'population_total', label: 'Norge', question: 'Hvor mange bor i Norge?', intro: 'Folketallet 1. januar hvert år, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'population_growth', label: 'Sammenlign land', question: 'Vokser Norge raskere enn Sverige og Danmark?', intro: 'Årlig vekst i prosent, beregnet av oss fra Eurostats folketall for alle tre land.' },
  ],
  'norsk-okonomi': [
    economy('gdp_per_capita', 'bnp', 'Hvor mye verdi skaper Norge per innbygger?', 'BNP per innbygger i løpende amerikanske dollar, sammenlignet med Sverige og Danmark. Løpende dollar betyr at både prisvekst og valutakurs påvirker tallene.'),
    economy('cpi_annual_total', 'kpi', 'Hvor mye har prisene steget?', 'Konsumprisindeksen viser prisnivået som årsgjennomsnitt. Nivået og den årlige prisveksten er to forskjellige tall.'),
  ],
}

export const chartFor = (topic: string, key: string | null) =>
  TOPIC_CHARTS[topic].find((chart) => chart.key === key) ?? TOPIC_CHARTS[topic][0]
