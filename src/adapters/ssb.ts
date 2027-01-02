// Statistics Norway (SSB) adapter.
//
// Translates SSB's PxWebApi v2 (JSON-stat2) into our internal `IndicatorSeries`
// contract. After this module, nothing else in the app needs to know how the
// SSB API is shaped.
//
//   API:   https://data.ssb.no/api/pxwebapi/v2  (docs: https://www.ssb.no/api/pxwebapiv2)
//   Auth:  none (no API key)
//   CORS:  `access-control-allow-origin: *` (verified 2026-10-31)
//   Limit: 40 calls per 60 s per client (`x-ratelimit-*` headers)
//   Body:  JSON-stat 2.0 dataset — see SsbDataset below
//
// First indicator: `cpi_annual_total` = the official ANNUAL AVERAGE consumer
// price index (KPI), total index ("I alt"), Norway, from table 14701
// (2025=100). Table 14700 is the MONTHLY twin and is deliberately not used:
// the annual series is published by SSB and is not derived here from months.
//
// Index LEVEL only. Year-on-year percentage change ("Aarsendring") is a
// different measure and is never mixed into this series.
//
// Second indicator: `population_total` = Norway's population on 1 January,
// table 05803, the national series, from 1816 (earlier years are estimated
// mean population, a different definition). Table 06913 is deliberately not
// used: it differs for several years before 1971. See
// docs/sources/ssb-population-annual.md.

import type {
  GetIndicatorOptions,
  IndicatorId,
  IndicatorPoint,
  IndicatorSeries,
  IndicatorUnit,
  RegionMeta,
  SourceReference,
  SourceSelection,
} from '../contracts/indicator'
import { validateIndicatorSeries } from '../contracts/validate'
import { withinPeriodRange, sortPointsByPeriodThenRegion } from '../data/period'
import type { IndicatorSource } from '../data/source'
import { SSB_TRENDS } from './ssbTrends'
// Same layering note as eurostat.ts: IndicatorError lives in the service module.
import { IndicatorError } from '../services/indicators'

const SSB_API = 'https://data.ssb.no/api/pxwebapi/v2'
const SOURCE_ID = 'ssb'
const SOURCE_LABEL = 'Statistisk sentralbyrå'
const LICENSE_URL = 'https://www.ssb.no/diverse/lisens'

/** SSB dimension ids every table we use has. */
const DIM_CONTENTS = 'ContentsCode'
const DIM_TIME = 'Tid'

export interface SsbIndicatorSpec {
  /** SSB table id, e.g. "14701". */
  tableId: string
  /** Value of the ContentsCode dimension, e.g. "KpiAar" (index level). */
  contentsCode: string
  /**
   * One value for every other dimension of the table, e.g.
   * `{ VareTjenesteGrp: '00' }`. Together with contents and time this is the
   * exact dimension set the response must have.
   */
  selection: Readonly<Record<string, string>>
  /**
   * Set for a share we compute: the dimension codes of the total. The value is
   * 100 × the number for `selection` / the number with these codes instead.
   */
  shareOf?: { codes: Readonly<Record<string, string>>; calculation: string }
  /**
   * Set when we divide by a second SSB series of the same year: GDP for a share,
   * the price index for fixed prices.
   */
  per?: {
    indicator: 'gdp_current' | 'cpi_annual_total'
    /** 100 × value / other, or with `baseYear` an index that is 100 that year. */
    baseYear?: string
    calculation: string
    /** How the second series is described under «Utvalg». */
    divisor: string
  }
  /** Time definition SSB must report, e.g. "Average" or "Stock". */
  measuringType: string
  /** Base period SSB must report (indices only); guards the unit label. */
  basePeriod?: string
  /** Reference date SSB must report (stocks); guards the subtitle. */
  refPeriod?: string
  /** Regex a period code must match (annual: four digits). */
  periodPattern: RegExp
  /** Earliest period we publish; earlier ones have another definition. */
  firstPeriod?: string
  title: string
  subtitle?: string
  unit: IndicatorUnit
}

/** General government (C_OFF), total expenditure (E), table 14669. */
const EXPENDITURE = {
  tableId: '14669',
  contentsCode: 'Belop',
  measuringType: 'Flow',
  refPeriod: '31.12.',
  periodPattern: /^\d{4}$/,
  subtitle: 'Offentlig forvaltning, løpende priser',
  unit: { code: 'mill. kroner', display: 'number', decimals: 0 },
} as const

/** Our IndicatorId -> SSB table/selection + how to present it. */
export const SSB_INDICATORS: Record<string, SsbIndicatorSpec> = {
  ...SSB_TRENDS,
  // Denominator for the shares of GDP.
  gdp_current: {
    tableId: '09189', contentsCode: 'Priser', selection: { Makrost: 'bnpb.nr23_9' },
    measuringType: 'Flow', refPeriod: '31.12.', periodPattern: /^\d{4}$/, firstPeriod: '1970',
    title: 'Bruttonasjonalprodukt, løpende priser', unit: { code: 'mill. kroner', display: 'number', decimals: 0 },
  },
  mainland_growth: {
    tableId: '09189', contentsCode: 'Volum', selection: { Makrost: 'bnpb.nr23_9fn' },
    measuringType: 'Flow', refPeriod: '31.12.', periodPattern: /^\d{4}$/, firstPeriod: '1971',
    title: 'Realvekst i BNP Fastlands-Norge', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  employment_rate: {
    tableId: '05111', contentsCode: 'Prosent', selection: { ArbStyrkStatus: '1', Kjonn: '0', Alder: '20-64' },
    measuringType: 'Average', periodPattern: /^\d{4}$/,
    title: 'Sysselsatte, 20–64 år', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  housing_price_real: {
    tableId: '07230', contentsCode: 'BruktBlindex', selection: { Region: 'TOTAL', Boligtype: '00' },
    measuringType: 'Average', periodPattern: /^\d{4}$/,
    per: { indicator: 'cpi_annual_total', baseYear: '2015', calculation: 'boligprisindeks / konsumprisindeks, satt til 100 i 2015', divisor: 'Konsumprisindeksen, SSB tabell 14701' },
    title: 'Boligpriser justert for prisvekst', unit: { code: 'indeks (2015=100)', display: 'number', decimals: 1 },
  },
  median_income_real: {
    tableId: '09903', contentsCode: 'InntSkattMedian', selection: { Region: '0', HusholdType: '0000', Kjonn: '0', Alder: '999D' },
    measuringType: 'Other', periodPattern: /^\d{4}$/,
    per: { indicator: 'cpi_annual_total', calculation: '100 × medianinntekt / konsumprisindeks (2025=100)', divisor: 'Konsumprisindeksen (2025=100), SSB tabell 14701' },
    title: 'Husholdningenes medianinntekt etter skatt', subtitle: 'Faste 2025-kroner', unit: { code: '2025-kroner', display: 'number', decimals: 0 },
  },
  cpi_annual_total: {
    tableId: '14701',
    contentsCode: 'KpiAar',
    selection: { VareTjenesteGrp: '00' },
    measuringType: 'Average',
    basePeriod: '2025',
    periodPattern: /^\d{4}$/,
    title: 'Konsumprisindeks (KPI), totalindeks',
    subtitle: 'Årsgjennomsnitt, indeksnivå',
    unit: { code: 'Indeks (2025=100)', display: 'number', decimals: 1 },
  },
  population_total: {
    tableId: '05803',
    contentsCode: 'Personer',
    selection: {},
    measuringType: 'Stock',
    refPeriod: '1.1.',
    periodPattern: /^\d{4}$/,
    firstPeriod: '1816',
    title: 'Folketall',
    subtitle: 'Per 1. januar',
    unit: { code: 'personer', display: 'number', decimals: 0 },
  },
  health_expenditure: {
    ...EXPENDITURE,
    selection: { Sektor: 'C_OFF', Art: 'E', Formaal: '07' },
    title: 'Offentlige utgifter til helse',
  },
  public_expenditure_total: {
    ...EXPENDITURE,
    selection: { Sektor: 'C_OFF', Art: 'E', Formaal: '0' },
    title: 'Offentlige utgifter til alle formål',
  },
  health_expenditure_share: {
    ...EXPENDITURE,
    selection: { Sektor: 'C_OFF', Art: 'E', Formaal: '07' },
    shareOf: { codes: { Formaal: '0' }, calculation: '100 × utgifter til helse / utgifter til alle formål' },
    title: 'Helsens andel av offentlige utgifter',
    subtitle: 'Hele offentlig forvaltning',
    unit: { code: 'prosent', display: 'percent', decimals: 2 },
  },
  greenhouse_gas_emissions: {
    tableId: '13931',
    contentsCode: 'UtslippCO2ekvival',
    selection: { UtslpTilLuft: '0', UtslpEnergivare: 'VT0', UtslpKomp: 'A10' },
    measuringType: 'Flow',
    refPeriod: 'I løpet av året',
    periodPattern: /^\d{4}$/,
    title: 'Norske klimagassutslipp',
    subtitle: 'Uten utenriks sjøfart og luftfart',
    unit: { code: '1 000 tonn CO2-ekvivalenter', display: 'number', decimals: 0 },
  },
}

/**
 * Own-key lookup. Indicator ids come from callers, so inherited names such as
 * `toString`, `constructor` or `__proto__` must be unknown, not "found".
 */
function specFor(indicatorId: string): SsbIndicatorSpec | undefined {
  return Object.hasOwn(SSB_INDICATORS, indicatorId) ? SSB_INDICATORS[indicatorId] : undefined
}

/** The single region this adapter serves: every indicator is national. */
const NORWAY: RegionMeta = { code: 'NO', name: 'Norge' }
const REGION_ORDER = [NORWAY.code]

// --- JSON-stat2 shapes -------------------------------------------------------

interface SsbCategory {
  /** Category codes in positional order (JSON-stat allows array or code->position). */
  codes: string[]
  /** The dimension's own name, e.g. "vare- og tjenestegruppe". */
  label?: string
  /** Category code -> name, e.g. "00" -> "I alt". */
  labels: Record<string, unknown>
  /** Extension block of the dimension (refperiod, basePeriod, ...). */
  extension: Record<string, unknown>
}

export interface SsbDataset {
  /** Dimension ids in storage order. Value index = row-major over this order. */
  ids: string[]
  sizes: number[]
  dimensions: Record<string, SsbCategory>
  values: Array<number | null>
  /** SSB's own "table last updated" timestamp (ISO 8601), if present. */
  updated?: string
  /** The table's name in the response, e.g. "14701: Konsumprisindeks, …". */
  label?: string
}

export interface SsbDeps {
  /** Fetch and JSON-parse a URL. Injectable so unit tests stay offline. */
  fetchJson?: (url: string) => Promise<unknown>
  /** Clock for `source.fetchedAt`. Injectable so tests are deterministic. */
  now?: () => Date
}

// --- pure: parse + validate the raw envelope ---------------------------------

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function invalid(message: string): IndicatorError {
  return new IndicatorError('invalid', message)
}

function parseCategory(dimId: string, raw: unknown): SsbCategory {
  if (!isObject(raw) || !isObject(raw.category)) {
    throw invalid(`SSB-dimensjonen «${dimId}» mangler category.`)
  }
  const index = raw.category.index
  let codes: string[]
  if (Array.isArray(index)) {
    codes = index.map(String)
  } else if (isObject(index)) {
    // code -> position. Order by position so sorting never depends on key order.
    codes = Object.entries(index)
      .sort(([, a], [, b]) => Number(a) - Number(b))
      .map(([code]) => code)
  } else {
    throw invalid(`SSB-dimensjonen «${dimId}» mangler category.index.`)
  }
  return {
    codes,
    ...(typeof raw.label === 'string' ? { label: raw.label } : {}),
    labels: isObject(raw.category.label) ? raw.category.label : {},
    extension: isObject(raw.extension) ? raw.extension : {},
  }
}

/**
 * Turn an unknown SSB JSON body into a typed {@link SsbDataset}.
 * Throws {@link IndicatorError} `invalid` on anything that is not a JSON-stat2
 * dataset with a consistent size/value layout, and `not_found` on an SSB error
 * body (`{ status, title, ... }`).
 */
export function parseSsbPayload(payload: unknown): SsbDataset {
  if (!isObject(payload)) {
    throw invalid('SSB-svaret er ikke et objekt.')
  }

  // PxWebApi v2 error bodies are problem-details objects (no `class`).
  if (payload.class === undefined && typeof payload.status === 'number') {
    const text = typeof payload.title === 'string' ? payload.title : 'ukjent feil'
    throw new IndicatorError(
      payload.status === 404 ? 'not_found' : 'source_unavailable',
      `SSB avviste forespørselen (${payload.status}): ${text}`,
    )
  }
  if (payload.class !== 'dataset') {
    throw invalid('SSB-svaret er ikke et JSON-stat2-datasett.')
  }

  const ids = payload.id
  const sizes = payload.size
  if (!Array.isArray(ids) || ids.some((x) => typeof x !== 'string') || ids.length === 0) {
    throw invalid('SSB-datasettet mangler gyldig id-liste.')
  }
  if (
    !Array.isArray(sizes) ||
    sizes.length !== ids.length ||
    sizes.some((n) => !Number.isInteger(n) || (n as number) < 0)
  ) {
    throw invalid('SSB-datasettets size passer ikke til id-listen.')
  }
  if (!isObject(payload.dimension)) {
    throw invalid('SSB-datasettet mangler dimension.')
  }

  if (new Set(ids as string[]).size !== ids.length) {
    throw invalid('SSB-datasettets id-liste har duplikate dimensjoner.')
  }

  // Null-prototype map: a dimension named `__proto__` or `constructor` can
  // never alter the object or be mistaken for an inherited member.
  const dimensions: Record<string, SsbCategory> = Object.create(null)
  const rawDimensions = payload.dimension
  ids.forEach((dimId, i) => {
    const rawDim = Object.hasOwn(rawDimensions, dimId as string)
      ? rawDimensions[dimId as string]
      : undefined
    const cat = parseCategory(dimId as string, rawDim)
    if (cat.codes.length !== sizes[i]) {
      throw invalid(`SSB-dimensjonen «${dimId}» har ${cat.codes.length} kategorier, men size sier ${sizes[i]}.`)
    }
    dimensions[dimId as string] = cat
  })

  const expectedCells = (sizes as number[]).reduce((a, b) => a * b, 1)
  if (!Array.isArray(payload.value) || payload.value.length !== expectedCells) {
    throw invalid(`SSB-datasettet har ${Array.isArray(payload.value) ? payload.value.length : 'ingen'} verdier, forventet ${expectedCells}.`)
  }
  const values = payload.value.map((v, i) => {
    // Missing data stays null. It is never coerced to 0.
    if (v === null) return null
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      throw invalid(`SSB-verdi ${i} er verken tall eller null.`)
    }
    return v
  })

  let updated: string | undefined
  if (payload.updated !== undefined) {
    if (typeof payload.updated !== 'string' || Number.isNaN(Date.parse(payload.updated))) {
      throw invalid('SSB-datasettets updated er ikke et gyldig tidsstempel.')
    }
    updated = payload.updated
  }

  return {
    ids: ids as string[],
    sizes: sizes as number[],
    dimensions,
    values,
    ...(updated ? { updated } : {}),
    ...(typeof payload.label === 'string' ? { label: payload.label } : {}),
  }
}

// --- pure: normalise into the contract --------------------------------------

/** Read `extension[key][code]` as a string, or undefined. */
function extString(ext: Record<string, unknown>, key: string, code: string): string | undefined {
  const block = ext[key]
  if (!isObject(block)) return undefined
  const v = block[code]
  return typeof v === 'string' ? v : undefined
}

/**
 * Map a parsed SSB dataset onto an {@link IndicatorSeries}. Cells are located by
 * DIMENSION ID, never by assumed position, so a reordered `id` list still maps
 * correctly. `null` values are kept as contract gaps. Points are returned sorted
 * by period ascending. `fetchedAt` is the actual retrieval time.
 */
export function normalizeSsb(
  dataset: SsbDataset,
  indicatorId: IndicatorId,
  fetchedAt: string,
): IndicatorSeries {
  const spec = specFor(indicatorId)
  if (!spec) {
    throw new IndicatorError(
      'not_found',
      `SSB-adapteren kjenner ikke indikatoren «${indicatorId}».`,
    )
  }

  // Exactly the expected dimension set, in any storage order. An extra
  // dimension (even a one-category one) means SSB changed the table shape; we
  // must not silently pick one of its categories and present a sub-series as
  // the national total.
  const expected = [...Object.keys(spec.selection), DIM_CONTENTS, DIM_TIME]
  const unexpected = dataset.ids.filter((d) => !expected.includes(d))
  if (unexpected.length > 0) {
    throw invalid(
      `SSB-datasettet har uventede dimensjoner: ${unexpected.map((d) => `«${d}»`).join(', ')}. ` +
        `Adapteren godtar bare nøyaktig ${expected.map((d) => `«${d}»`).join(', ')}.`,
    )
  }
  for (const dim of expected) {
    if (!Object.hasOwn(dataset.dimensions, dim)) {
      throw invalid(`SSB-datasettet mangler dimensjonen «${dim}».`)
    }
  }

  const contents = dataset.dimensions[DIM_CONTENTS]
  const time = dataset.dimensions[DIM_TIME]
  const fixed: Array<[string, string]> = [[DIM_CONTENTS, spec.contentsCode], ...Object.entries(spec.selection)]
  const positions = fixed.map(([dim, code]) => {
    const pos = dataset.dimensions[dim].codes.indexOf(code)
    if (pos < 0) throw invalid(`SSB-datasettet har ikke «${code}» i dimensjonen «${dim}».`)
    return [dim, pos] as const
  })

  // The total a share is measured against: the same cells with other codes.
  const totals = spec.shareOf?.codes
  const totalPositions = totals && positions.map(([dim, pos]) => {
    if (!Object.hasOwn(totals, dim)) return [dim, pos] as const
    const other = dataset.dimensions[dim].codes.indexOf(totals[dim])
    if (other < 0) throw invalid(`SSB-datasettet har ikke «${totals[dim]}» i dimensjonen «${dim}».`)
    return [dim, other] as const
  })

  // What we selected, in SSB's own words. Read from the response, so it cannot
  // describe anything but the data we got.
  const described = [...fixed, ...Object.entries(totals ?? {})]
  const selection: SourceSelection[] = described.flatMap(([dim, code]) => {
    const { label, labels } = dataset.dimensions[dim]
    const value = Object.hasOwn(labels, code) ? labels[code] : undefined
    return label && typeof value === 'string' ? [{ label, value }] : []
  })
  const tableName = dataset.label?.replace(/^\d+:\s*/, '')

  // Guard the hard-coded presentation: fail loudly if SSB changes the base
  // year or the time definition instead of silently mislabelling the series.
  const guard = (key: string, wanted: string, what: string) => {
    const actual = extString(contents.extension, key, spec.contentsCode)
    if (actual !== wanted) {
      throw invalid(`SSB-${what} er «${actual ?? 'ukjent'}», forventet «${wanted}». Merkingen må oppdateres.`)
    }
  }
  if (spec.basePeriod) guard('basePeriod', spec.basePeriod, 'basisåret')
  if (spec.refPeriod) guard('refperiod', spec.refPeriod, 'referansetidspunktet')
  guard('measuringType', spec.measuringType, 'målingstypen')

  // Row-major strides over the storage order given by `id`.
  const strides = new Array<number>(dataset.ids.length).fill(1)
  for (let i = dataset.ids.length - 2; i >= 0; i -= 1) {
    strides[i] = strides[i + 1] * dataset.sizes[i + 1]
  }
  const stride = (dim: string) => strides[dataset.ids.indexOf(dim)]
  const base = positions.reduce((sum, [dim, pos]) => sum + pos * stride(dim), 0)

  const allPoints: IndicatorPoint[] = time.codes.map((period, timePos) => {
    if (!spec.periodPattern.test(period)) {
      throw invalid(`SSB-perioden «${period}» er ikke et årstall.`)
    }
    const offset = timePos * stride(DIM_TIME)
    let value = dataset.values[base + offset]
    if (totalPositions) {
      const total = dataset.values[totalPositions.reduce((sum, [dim, pos]) => sum + pos * stride(dim), 0) + offset]
      // A missing number or a zero total is a gap, never a guess.
      value = value === null || !total ? null : (100 * value) / total
    }
    return { region: NORWAY.code, period, value }
  })

  const { firstPeriod } = spec
  const points = firstPeriod ? allPoints.filter((p) => p.period >= firstPeriod) : allPoints

  if (points.length === 0) {
    throw new IndicatorError('not_found', `SSB returnerte ingen observasjoner for «${indicatorId}».`)
  }

  return {
    indicator: indicatorId,
    title: spec.title,
    ...(spec.subtitle ? { subtitle: spec.subtitle } : {}),
    ...(spec.shareOf ? { calculation: spec.shareOf.calculation } : {}),
    unit: { ...spec.unit },
    source: {
      id: SOURCE_ID,
      label: `${SOURCE_LABEL}, tabell ${spec.tableId}`,
      official: true,
      fetchedAt,
      ...(dataset.updated ? { updatedAt: dataset.updated } : {}),
      ...(tableName ? { tableName } : {}),
      ...(selection.length > 0 ? { selection } : {}),
      reference: ssbReference(spec),
    },
    regions: [{ ...NORWAY }],
    points: sortPointsByPeriodThenRegion(points, REGION_ORDER),
  }
}

/**
 * Set one series against another, year by year. Years the divisor does not cover
 * are left out; a missing number or a zero stays a gap.
 */
export function dividedBy(series: IndicatorSeries, other: IndicatorSeries, per: NonNullable<SsbIndicatorSpec['per']>): IndicatorSeries {
  const divisors = new Map(other.points.map((p) => [p.period, p.value]))
  const ratio = (period: string, value: number | null) => {
    const divisor = divisors.get(period)
    return value === null || !divisor ? null : value / divisor
  }
  let scale = 100
  if (per.baseYear) {
    const base = ratio(per.baseYear, series.points.find((p) => p.period === per.baseYear)?.value ?? null)
    if (!base) throw invalid(`SSB mangler tall for basisåret ${per.baseYear}.`)
    scale = 100 / base
  }
  return {
    ...series,
    calculation: per.calculation,
    source: { ...series.source, selection: [...(series.source.selection ?? []), { label: 'Delt på', value: per.divisor }] },
    points: series.points
      .filter((p) => divisors.has(p.period))
      .map((p) => {
        const value = ratio(p.period, p.value)
        return { ...p, value: value === null ? null : scale * value }
      }),
  }
}

// --- fetch orchestration ---------------------------------------------------

/** One table, one value per non-time dimension. Shared by the request and the reader's link. */
function ssbTableUrl(spec: SsbIndicatorSpec, outputFormat: string, periods: string): string {
  const params = new URLSearchParams({ lang: 'no', outputFormat })
  params.set(`valuecodes[${DIM_CONTENTS}]`, spec.contentsCode)
  for (const [dim, code] of Object.entries(spec.selection)) {
    const total = spec.shareOf?.codes[dim]
    params.set(`valuecodes[${dim}]`, total === undefined ? code : `${code},${total}`)
  }
  params.set(`valuecodes[${DIM_TIME}]`, periods)
  return `${SSB_API}/tables/${spec.tableId}/data?${params.toString()}`
}

/**
 * Build the data request. All periods; the period window is applied client-side
 * so the request is identical whatever from/to a caller passes (one cacheable,
 * tiny call).
 */
export function buildSsbUrl(spec: SsbIndicatorSpec): string {
  return ssbTableUrl(spec, 'json-stat2', '*')
}

/** Links back to SSB, from the same table and selection as {@link buildSsbUrl}. */
export function ssbReference(spec: SsbIndicatorSpec): SourceReference {
  const periods = spec.firstPeriod ? `from(${spec.firstPeriod})` : '*'
  return {
    publisher: SOURCE_LABEL,
    tableId: spec.tableId,
    linkText: `SSB, tabell ${spec.tableId}`,
    tableUrl: `https://www.ssb.no/statbank/table/${spec.tableId}/`,
    // A readable table with one row per year.
    dataUrl: `${ssbTableUrl(spec, 'html', periods)}&stub=${DIM_TIME}`,
    licenseUrl: LICENSE_URL,
  }
}

async function defaultFetchJson(url: string): Promise<unknown> {
  const res = await fetch(url)
  if (!res.ok) {
    throw new IndicatorError(
      res.status === 404 ? 'not_found' : 'source_unavailable',
      `SSB svarte HTTP ${res.status}.`,
    )
  }
  return res.json() as Promise<unknown>
}

/**
 * Fetch one SSB indicator and return it as a validated, sorted
 * {@link IndicatorSeries}.
 *
 * Rejects with {@link IndicatorError}: `not_found` (unknown indicator / no data),
 * `source_unavailable` (network / HTTP failure), `invalid` (unexpected body, a
 * changed base year/definition, or a result that violates the contract).
 */
export async function fetchSsbSeries(
  indicatorId: IndicatorId,
  options?: GetIndicatorOptions,
  deps?: SsbDeps,
): Promise<IndicatorSeries> {
  const spec = specFor(indicatorId)
  if (!spec) {
    throw new IndicatorError(
      'not_found',
      `SSB-adapteren kjenner ikke indikatoren «${indicatorId}».`,
    )
  }
  if (options?.regions && options.regions.length > 0 && !options.regions.includes(NORWAY.code)) {
    throw new IndicatorError('invalid', 'SSB-indikatoren dekker bare Norge (NO).')
  }

  const fetchJson = deps?.fetchJson ?? defaultFetchJson
  const now = deps?.now ?? (() => new Date())

  let body: unknown
  try {
    body = await fetchJson(buildSsbUrl(spec))
  } catch (err) {
    if (err instanceof IndicatorError) throw err
    throw new IndicatorError(
      'source_unavailable',
      `SSB-henting feilet: ${err instanceof Error ? err.message : String(err)}`,
    )
  }
  const fetchedAt = now().toISOString()

  let series = normalizeSsb(parseSsbPayload(body), indicatorId, fetchedAt)
  if (spec.per) {
    const other = await fetchSsbSeries(spec.per.indicator, undefined, deps)
    series = dividedBy(series, other, spec.per)
  }

  if (options?.from !== undefined || options?.to !== undefined) {
    series = {
      ...series,
      points: series.points.filter((p) =>
        withinPeriodRange(p.period, options?.from, options?.to),
      ),
    }
  }

  const problems = validateIndicatorSeries(series)
  if (problems.length > 0) {
    throw new IndicatorError('invalid', `SSB-data bryter kontrakten: ${problems.join('; ')}`)
  }
  return series
}

// --- IndicatorSource wrapper ---------------------------------------------------

/** Create an SSB {@link IndicatorSource}, optionally with injected deps. */
export function createSsbSource(deps?: SsbDeps): IndicatorSource {
  return {
    id: SOURCE_ID,
    fetch(id, options) {
      if (!specFor(id)) return Promise.resolve(null)
      return fetchSsbSeries(id, options, deps)
    },
  }
}

/** Default SSB source (real network fetch). */
export const ssbSource: IndicatorSource = createSsbSource()
