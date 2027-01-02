// What goes into a download: the numbers as shown (years as columns, earliest
// first) and a sheet that describes where they come from.
import { describeIndicator } from '../components/findings'
import type { IndicatorSeries } from '../contracts/indicator'
import type { Cell, Sheet } from './xlsx'

const dateFormat = new Intl.DateTimeFormat('nb-NO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const date = (value: string | undefined) => (value ? dateFormat.format(new Date(value)) : '')

/** What the year in a column heading stands for, where that is not obvious. */
const YEAR_MEANING: Record<string, string> = {
  population_annual_change: 'Kalenderårets endring: folketall 1. januar året etter minus folketall 1. januar i året.',
  population_total: 'Hvert år viser folketallet 1. januar.',
  population_comparison: 'Hvert år viser folketallet 1. januar.',
  population_growth: 'Hvert år viser veksten fra 1. januar året før til 1. januar i året.',
}

export function fileName(series: IndicatorSeries) {
  const slug = series.title.toLowerCase()
    .replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/å/g, 'a')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return `norge-i-tall-${slug}.xlsx`
}

function numberSheet(series: IndicatorSeries): Sheet {
  // Years nobody has a number for are left out.
  const years = [...new Set(series.points.filter((p) => p.value !== null).map((p) => p.period))].sort()
  const values = new Map(series.points.map((p) => [`${p.region} ${p.period}`, p.value]))
  const bold = (text: string) => ({ text, bold: true })
  return {
    name: 'Tall',
    decimals: series.unit.decimals ?? 0,
    widths: [34, ...years.map(() => 12)],
    freeze: { rows: 4, columns: 1 },
    rows: [
      [bold(series.title)],
      [`Enhet: ${series.unit.code}`],
      [],
      [bold(`Land (${series.unit.code})`), ...years.map((year) => ({ ...bold(year), right: true }))],
      ...series.regions.map((region): Cell[] => [region.name, ...years.map((year) => values.get(`${region.code} ${year}`) ?? null)]),
    ],
  }
}

function sourceSheet(series: IndicatorSeries, pageUrl: string, now: Date): Sheet {
  const { definition, caveat } = describeIndicator(series)
  const { source } = series
  const { reference } = source
  const years = series.points.filter((p) => p.value !== null).map((p) => p.period).sort()
  const row = (label: string, value: Cell): Cell[][] => (value === null || value === '' ? [] : [[{ text: label, bold: true }, value]])
  const link = (url: string | undefined) => (url ? { text: url, link: url } : null)

  return {
    name: 'Kilde',
    widths: [30, 100],
    rows: [
      [{ text: 'Om tallene i arket «Tall»', bold: true }],
      [],
      ...row('Indikator', series.title),
      ...row('Merknad', series.subtitle ?? null),
      ...row('Enhet', series.unit.code),
      ...row('Definisjon', definition),
      ...row('Forbehold', caveat),
      ...row('Beregnet av Norge i tall', series.calculation ?? null),
      ...row('Om årene', YEAR_MEANING[series.indicator] ?? null),
      ...row('Land i filen', series.regions.map((region) => region.name).join(', ')),
      ...row('Periode i filen', years.length ? `${years[0]}–${years[years.length - 1]}` : null),
      ...row('Tomme celler', 'Kilden har ikke tall for dette året og landet.'),
      [],
      ...row('Utgiver', reference?.publisher ?? source.label),
      ...row('Tabell', reference?.tableId ?? null),
      ...row('Tabellnavn', source.tableName ?? null),
      ...(source.selection ?? []).flatMap((item) => row(`Utvalg: ${item.label}`, item.value)),
      ...row('Tabellen hos utgiveren', link(reference?.tableUrl)),
      ...row('Akkurat tallene hos utgiveren', link(reference?.dataUrl)),
      ...row('Vilkår for bruk', link(reference?.licenseUrl)),
      ...row('Sist oppdatert av utgiveren', date(source.updatedAt)),
      ...row('Hentet fra utgiveren', date(source.fetchedAt)),
      ...row('Lastet ned', date(now.toISOString())),
      ...row('Siden i Norge i tall', link(pageUrl)),
    ],
  }
}

export const workbookSheets = (series: IndicatorSeries, pageUrl: string, now: Date): Sheet[] =>
  [numberSheet(series), sourceSheet(series, pageUrl, now)]
