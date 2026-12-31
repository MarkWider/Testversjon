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

/** Keyed by topic slug. Topics not listed here show a short fact (facts.ts). */
export const TOPIC_CHARTS: Partial<Record<string, readonly TopicChart[]>> = {
  'offentlig-okonomi': [
    { key: 'helse', indicator: 'health_expenditure_share', label: 'Helsens andel', question: 'Hvor stor andel av offentlige utgifter går til helse?', intro: 'Andelen er beregnet av oss fra SSBs tall for hele offentlig forvaltning. Begge beløpene står under grafen.' },
  ],
  'klima-og-utslipp': [
    { key: 'utslipp', indicator: 'greenhouse_gas_emissions', label: 'Klimagassutslipp', question: 'Hvordan har norske klimagassutslipp endret seg siden 1990?', intro: 'Utslipp i tusen tonn CO2-ekvivalenter, fra Statistisk sentralbyrå.' },
  ],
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
  TOPIC_CHARTS[topic]?.find((chart) => chart.key === key) ?? TOPIC_CHARTS[topic]?.[0]
