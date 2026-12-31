// Indicator-specific wording and the facts we derive for the reader. All
// sentences follow the period and countries shown in the chart.
import { formatValue } from '../charts/formatValue'
import type { IndicatorSeries, RegionCode } from '../contracts/indicator'

export interface Findings {
  heading: string
  lead: string
  notes: string[]
}

const oneDecimal = new Intl.NumberFormat('nb-NO', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
export const percent = (value: number) => `${oneDecimal.format(value)}\u00a0%`

/** Observed values for one region, oldest first. */
export function observed(series: IndicatorSeries, region: RegionCode = 'NO') {
  return series.points
    .filter((point): point is typeof point & { value: number } => point.region === region && point.value !== null)
    .sort((a, b) => a.period.localeCompare(b.period))
}

/** Change in percent from the year before; undefined if that year is missing or zero. */
export function changeFromYearBefore(series: IndicatorSeries, period: string, region: RegionCode = 'NO') {
  const values = observed(series, region)
  const now = values.find((point) => point.period === period)
  const before = values.find((point) => point.period === String(Number(period) - 1))
  return now && before?.value ? 100 * (now.value / before.value - 1) : undefined
}

const DEFINITIONS: Record<string, { definition: string; caveat: string }> = {
  gdp_per_capita: {
    definition: 'BNP per innbygger i løpende amerikanske dollar.',
    caveat: 'Valutakurser og petroleumsinntekter påvirker sammenligningen. Indikatoren kan ikke alene si noe sikkert om produktivitet eller kjøpekraft.',
  },
  cpi_annual_total: {
    definition: 'Konsumprisindeksens totalindeks for Norge, som årsgjennomsnitt. Verdiene er indeksnivå, ikke prosentvis prisvekst.',
    caveat: 'Indeksen viser et samlet prisnivå. Ulike husholdninger kan oppleve prisendringer forskjellig.',
  },
}

export function describeIndicator(series: IndicatorSeries) {
  return DEFINITIONS[series.indicator] ?? { definition: series.title, caveat: 'Se utgiverens tabell for definisjoner og forbehold.' }
}

export function periodLabel(series: IndicatorSeries, period: string) {
  if (series.indicator === 'cpi_annual_total') return `årsgjennomsnitt ${period}`
  return period
}

export interface LatestSummary {
  value: string
  period: string
  change?: string
}

/** The latest Norwegian value with its date and the change from the year before. */
export function latestSummary(series: IndicatorSeries): LatestSummary | undefined {
  const values = observed(series)
  const latest = values.at(-1)
  if (!latest) return undefined
  const previous = String(Number(latest.period) - 1)
  const change = changeFromYearBefore(series, latest.period)
  let changeText: string | undefined
  if (change !== undefined) {
    changeText = series.indicator === 'cpi_annual_total'
      ? `Prisvekst fra ${previous}: ${percent(change)} (beregnet av oss)`
      : `Endring fra ${previous}: ${change > 0 ? '+' : ''}${percent(change)} (beregnet av oss)`
  }
  return { value: formatValue(latest.value, series.unit), period: periodLabel(series, latest.period), change: changeText }
}

export function cpiFindings(series: IndicatorSeries): Findings {
  const values = observed(series)
  const first = values[0]
  const last = values.at(-1)
  const notes = [
    `Verdiene i grafen er indeksnivå, ikke prosentvis prisvekst. Enhet: ${series.unit.code}.`,
    'Indeksen viser et samlet prisnivå. Din husholdning kan ha merket noe annet.',
  ]
  if (!first || !last || first === last || !first.value) {
    return { heading: 'Prisnivået over tid', lead: 'Utvalget har for få år til å beskrive en utvikling.', notes }
  }
  const total = 100 * (last.value / first.value - 1)
  const yearly = values
    .map((point) => ({ period: point.period, change: changeFromYearBefore(series, point.period) }))
    .filter((point): point is { period: string; change: number } => point.change !== undefined)
  const highest = yearly.reduce<{ period: string; change: number } | undefined>(
    (best, point) => (!best || point.change > best.change ? point : best), undefined)
  const latest = yearly.find((point) => point.period === last.period)
  return {
    heading: `Prisnivået var ${percent(Math.abs(total))} ${total >= 0 ? 'høyere' : 'lavere'} i ${last.period} enn i ${first.period}`,
    lead: latest
      ? `Fra ${Number(last.period) - 1} til ${last.period} ${latest.change >= 0 ? 'steg' : 'falt'} prisnivået med ${percent(Math.abs(latest.change))}.`
      : `Endringen det siste året kan ikke beregnes, fordi året før ${last.period} mangler.`,
    notes: highest ? [`Den største årsveksten i utvalget var ${percent(highest.change)}, i ${highest.period}.`, ...notes] : notes,
  }
}
