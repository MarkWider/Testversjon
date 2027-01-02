// Indicator-specific wording and the facts we derive for the reader. All
// sentences follow the period and countries shown in the chart.
import { formatValue } from '../charts/formatValue'
import { INDICATOR_TEXTS } from './indicatorTexts'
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
    definition: 'Verdien av alt som produseres i landet, delt på antall innbyggere, i kjøpekraftsstandard (PPS). PPS er en felles regneenhet der forskjeller i prisnivå mellom landene er fjernet.',
    caveat: 'PPS egner seg til å sammenligne land samme år, ikke til å måle vekst over tid. Petroleumsinntektene løfter Norges tall.',
  },
  population_annual_change: {
    definition: 'Folketallet 1. januar året etter minus folketallet 1. januar i kalenderåret.',
    caveat: 'Differansen kan avvike fra summen av registrerte fødsler, dødsfall og flyttinger. Manglende år utelates.',
  },
  population_total: {
    definition: 'Antall bosatte i Norge 1. januar hvert år.',
    caveat: 'Metoden for å telle har endret seg gjennom en så lang serie. Se SSBs tabell for merknader.',
  },
  population_growth: {
    definition: 'Endring i folketallet fra 1. januar året før til 1. januar i året som vises, i prosent.',
    caveat: 'Vekst i prosent sier ikke hvorfor folketallet endrer seg. Fødsler, dødsfall og flytting må ses hver for seg.',
  },
  health_expenditure_share: {
    definition: 'Offentlig forvaltnings utgifter til helse som andel av utgiftene til alle formål.',
    caveat: 'Gjelder hele offentlig forvaltning, ikke bare statsbudsjettet. Andelen kan endre seg fordi andre utgifter endres, ikke bare helseutgiftene.',
  },
  greenhouse_gas_emissions: {
    definition: 'Utslipp av klimagasser fra norsk territorium, målt i CO2-ekvivalenter.',
    caveat: 'Utenriks sjøfart og luftfart er ikke med. Tallene viser ikke klimaavtrykket av det vi forbruker.',
  },
  cpi_annual_total: {
    definition: 'Konsumprisindeksens totalindeks for Norge, som årsgjennomsnitt. Verdiene er indeksnivå, ikke prosentvis prisvekst.',
    caveat: 'Indeksen viser et samlet prisnivå. Ulike husholdninger kan oppleve prisendringer forskjellig.',
  },
}

export function describeIndicator(series: IndicatorSeries) {
  return DEFINITIONS[series.indicator] ?? INDICATOR_TEXTS[series.indicator] ?? { definition: series.title, caveat: 'Se utgiverens tabell for definisjoner og forbehold.' }
}

export function periodLabel(series: IndicatorSeries, period: string) {
  if (series.indicator === 'cpi_annual_total') return `årsgjennomsnitt ${period}`
  if (series.indicator === 'population_total') return `1. januar ${period}`
  if (series.indicator === 'population_growth') return `1. januar ${Number(period) - 1} til 1. januar ${period}`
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
  if (series.unit.display === 'percent' || series.indicator === 'gdp_per_capita' || series.unit.code === 'år' || series.unit.code.startsWith('poeng') || series.unit.code.startsWith('indeks')) {
    // A percent of a percent, of an age or of an index means little, and PPS is
    // not meant for measuring growth; say what the year before was.
    const before = values.find((point) => point.period === previous)
    changeText = before ? `Året før: ${formatValue(before.value, series.unit)}` : undefined
  } else if (change !== undefined) {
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

/** Cut a comparison at the last period where every shown country has a value. */
export function toLastCommonPeriod(series: IndicatorSeries): IndicatorSeries {
  const common = observed(series, series.regions[0]?.code).map((point) => point.period)
    .filter((period) => series.regions.every((region) => observed(series, region.code).some((point) => point.period === period)))
    .at(-1)
  return common ? { ...series, points: series.points.filter((point) => point.period <= common) } : series
}

const whole = new Intl.NumberFormat('nb-NO', { maximumFractionDigits: 0 })

export function populationFindings(series: IndicatorSeries): Findings {
  const values = observed(series)
  const first = values[0]
  const last = values.at(-1)
  const notes = ['Tallene gjelder antall bosatte 1. januar.']
  if (!last) return { heading: 'Ingen tall i utvalget', lead: 'Prøv en annen periode.', notes }
  const heading = `Norge hadde ${whole.format(last.value)} innbyggere 1. januar ${last.period}`
  const before = values.find((point) => point.period === String(Number(last.period) - 1))
  const lead = before
    ? `Det var ${whole.format(Math.abs(last.value - before.value))} ${last.value >= before.value ? 'flere' : 'færre'} enn ett år tidligere.`
    : 'Året før mangler, så årsendringen kan ikke beregnes.'
  if (first && first !== last && first.value) {
    const diff = last.value - first.value
    notes.unshift(`Fra ${first.period} til ${last.period} ${diff >= 0 ? 'økte' : 'sank'} folketallet med ${whole.format(Math.abs(diff))}, eller ${percent(Math.abs(100 * diff / first.value))}.`)
  }
  return { heading, lead, notes }
}

const listFormat = new Intl.ListFormat('nb-NO', { type: 'conjunction' })

/**
 * Only years where every shown country has a value are used in statements.
 * `series` should be cut with toLastCommonPeriod; `full` is the uncut one.
 */
export function growthFindings(series: IndicatorSeries, full: IndicatorSeries): Findings {
  const periods = observed(series, series.regions[0]?.code).map((point) => point.period)
    .filter((period) => series.regions.every((region) => observed(series, region.code).some((point) => point.period === period)))
  const year = periods.at(-1)
  const notes = ['Prosent gjør at land av ulik størrelse kan sammenlignes.']
  if (!year) return { heading: 'Ingen felles år i utvalget', lead: 'Prøv en annen periode eller andre land.', notes }
  const at = (period: string) => series.regions.flatMap((region) => {
    const point = observed(series, region.code).find((item) => item.period === period)
    return point ? [{ name: region.name, value: point.value }] : []
  })
  const latest = at(year).sort((a, b) => b.value - a.value)
  const listed = listFormat.format(latest.map((item) => `${item.name} ${formatValue(item.value, series.unit)}`))
  const newest = full.points.filter((point) => point.value !== null).reduce((max, point) => (point.period > max ? point.period : max), year)
  if (newest > year) {
    const missing = full.regions.filter((region) => !observed(full, region.code).some((point) => point.period === newest))
    if (missing.length) notes.unshift(`${listFormat.format(missing.map((region) => region.name))} mangler tall for ${newest}, så sammenligningen stopper i ${year}.`)
  }
  if (series.regions.length < 2) {
    return { heading: `Befolkningsveksten i ${latest[0].name}`, lead: `Fra ${Number(year) - 1} til ${year} var veksten ${formatValue(latest[0].value, series.unit)}.`, notes }
  }
  const norwayOnTop = periods.filter((period) => {
    const [top, second] = at(period).sort((a, b) => b.value - a.value)
    return top.name === 'Norge' && second !== undefined && top.value > second.value
  }).length
  notes.unshift(`Norge hadde høyest vekst alene i ${norwayOnTop} av ${periods.length} år i utvalget.`)
  return {
    heading: latest[0].value > latest[1].value ? `${latest[0].name} vokste raskest til 1. januar ${year}` : `Delt toppvekst til 1. januar ${year}`,
    lead: `Fra 1. januar ${Number(year) - 1} til 1. januar ${year}: ${listed}.`,
    notes,
  }
}

export function healthFindings(series: IndicatorSeries): Findings {
  const values = observed(series)
  const first = values[0]
  const last = values.at(-1)
  const notes = ['Andelen gjelder hele offentlig forvaltning, både stat og kommuner.', 'En andel kan endre seg både fordi helseutgiftene endres og fordi andre utgifter endres.']
  if (!first || !last) return { heading: 'Ingen tall i utvalget', lead: 'Prøv en annen periode.', notes }
  const highest = values.reduce((best, point) => (point.value > best.value ? point : best))
  notes.unshift(`Høyeste andel i utvalget var ${formatValue(highest.value, series.unit)}, i ${highest.period}.`)
  return {
    heading: `Helse utgjorde ${formatValue(last.value, series.unit)} av de offentlige utgiftene i ${last.period}`,
    lead: first === last ? 'Utvalget har bare ett år.' : `I ${first.period} var andelen ${formatValue(first.value, series.unit)}.`,
    notes,
  }
}

/** `full` gives the comparison with the first published year, whatever the period. */
export function emissionFindings(series: IndicatorSeries, full: IndicatorSeries): Findings {
  const values = observed(series)
  const first = values[0]
  const last = values.at(-1)
  const notes = ['Utslippene er regnet om til CO2-ekvivalenter, slik at ulike gasser kan summeres.', 'Utenriks sjøfart og luftfart er ikke med.']
  if (!first || !last || !first.value) return { heading: 'Ingen tall i utvalget', lead: 'Prøv en annen periode.', notes }
  const compare = (from: number) => {
    const change = 100 * (last.value / from - 1)
    return `${percent(Math.abs(change))} ${change >= 0 ? 'høyere' : 'lavere'}`
  }
  const start = observed(full)[0]
  if (start && start.period !== first.period && start.value) notes.unshift(`Sammenlignet med ${start.period} var utslippene ${compare(start.value)} i ${last.period}.`)
  return {
    heading: first === last ? `Utslippene i ${last.period}` : `Utslippene var ${compare(first.value)} i ${last.period} enn i ${first.period}`,
    lead: `I ${last.period} var utslippene ${formatValue(last.value, series.unit)} tusen tonn CO2-ekvivalenter.`,
    notes,
  }
}

/** Findings for every indicator except GDP, which compares countries itself. */
export function findingsFor(visible: IndicatorSeries, full: IndicatorSeries): Findings {
  switch (visible.indicator) {
    case 'population_total': return populationFindings(visible)
    case 'population_growth': return growthFindings(visible, full)
    case 'health_expenditure_share': return healthFindings(visible)
    case 'greenhouse_gas_emissions': return emissionFindings(visible, full)
    case 'cpi_annual_total': return cpiFindings(visible)
    case 'mainland_growth': return growthRateFindings(visible)
    default: return visible.indicator.startsWith('land_') ? compareFindings(visible) : trendFindings(visible)
  }
}

/** One Norwegian series: where it started, where it is, and the extremes. */
export function trendFindings(series: IndicatorSeries): Findings {
  const values = observed(series)
  const first = values[0]
  const last = values.at(-1)
  if (!first || !last) return { heading: 'Ingen tall i utvalget', lead: 'Prøv en annen periode.', notes: [] }
  const show = (value: number) => formatValue(value, series.unit)
  const highest = values.reduce((best, point) => (point.value > best.value ? point : best))
  const lowest = values.reduce((best, point) => (point.value < best.value ? point : best))
  const direction = last.value > first.value ? 'Høyere' : last.value < first.value ? 'Lavere' : 'Samme nivå'
  return {
    heading: first === last ? `${series.title} i ${last.period}` : `${direction} i ${last.period} enn i ${first.period}`,
    lead: first === last
      ? `Tallet var ${show(last.value)}.`
      : `${series.title} gikk fra ${show(first.value)} i ${first.period} til ${show(last.value)} i ${last.period}. Enhet: ${series.unit.code}.`,
    notes: values.length > 2 ? [`Høyest i utvalget: ${show(highest.value)} i ${highest.period}. Lavest: ${show(lowest.value)} i ${lowest.period}.`] : [],
  }
}

/** A yearly growth rate: two single years say little, so compare with the average. */
export function growthRateFindings(series: IndicatorSeries): Findings {
  const values = observed(series)
  const last = values.at(-1)
  if (!last) return { heading: 'Ingen tall i utvalget', lead: 'Prøv en annen periode.', notes: [] }
  const show = (value: number) => formatValue(value, series.unit)
  const average = values.reduce((sum, point) => sum + point.value, 0) / values.length
  const side = last.value > average + 0.25 ? 'over' : last.value < average - 0.25 ? 'under' : 'nær'
  const negative = values.filter((point) => point.value < 0).map((point) => point.period)
  return {
    heading: `Veksten i ${last.period} var ${side} gjennomsnittet`,
    lead: `${series.title} var ${show(last.value)} i ${last.period}. Gjennomsnittet for ${values[0].period}–${last.period} var ${show(average)}.`,
    notes: negative.length ? [`År med nedgang i utvalget: ${listFormat.format(negative)}.`] : ['Ingen år med nedgang i utvalget.'],
  }
}

/** Norway against the chosen countries, in the latest year they all have. */
export function compareFindings(series: IndicatorSeries): Findings {
  const notes = ['Sammenligningen bruker siste år der alle viste land har tall.']
  if (series.indicator === 'land_vekst' || series.indicator === 'land_produktivitet') {
    notes.push('Vekst svinger mye fra år til år. Se flere år i grafen før du konkluderer.')
  }
  const year = observed(series).map((point) => point.period)
    .filter((period) => series.regions.every((region) => observed(series, region.code).some((point) => point.period === period)))
    .at(-1)
  if (!year) return { heading: 'Ingen felles år i utvalget', lead: 'Prøv en annen periode eller andre land.', notes }
  const ranked = series.regions
    .map((region) => ({ code: region.code, name: region.name, value: observed(series, region.code).find((point) => point.period === year)!.value }))
    .sort((a, b) => b.value - a.value)
  const norway = ranked.find((item) => item.code === 'NO')!
  // The EU average is a yardstick, not a country to be ranked among.
  const average = ranked.find((item) => item.code === 'EU27_2020')
  const countries = ranked.filter((item) => item !== average)
  if (average) {
    const side = norway.value > average.value ? 'over' : norway.value < average.value ? 'under' : 'likt med'
    notes.unshift(`Norge lå ${side} EU-snittet, som var ${formatValue(average.value, series.unit)}.`)
  }
  if (ranked.length < 2) return { heading: `Norge i ${year}`, lead: `Tallet var ${formatValue(norway.value, series.unit)}. Velg et land for å sammenligne.`, notes }
  const higher = countries.filter((item) => item.value > norway.value).length
  const equal = countries.some((item) => item.code !== 'NO' && item.value === norway.value)
  const place = higher === 0 ? (equal ? 'delt høyest' : 'høyest') : higher === countries.length - 1 && !equal ? 'lavest' : `nummer ${higher + 1} av ${countries.length}, regnet fra høyest,`
  return {
    heading: countries.length < 2 ? `Norge og EU-snittet i ${year}` : `Norge lå ${place} i ${year}`,
    lead: `${listFormat.format(ranked.map((item) => `${item.name} ${formatValue(item.value, series.unit)}`))}. Enhet: ${series.unit.code}.`,
    notes,
  }
}
