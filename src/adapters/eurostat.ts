// Eurostat adapter.
//
// Translates Eurostat's dissemination API (JSON-stat 2.0) into our internal
// `IndicatorSeries` contract.
//
//   API:  https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/{dataset}
//   Auth: none (no API key)
//   CORS: `access-control-allow-origin: *` (verified 2026-12-31)
//   Body: JSON-stat 2.0 with SPARSE values: `value` is an object keyed by cell
//         index, and a missing key is a missing observation.
//
// Comparisons between Norway, Sweden and Denmark (DEC-024): GDP per capita from
// `nama_10_pc` and population on 1 January from `demo_gind`.
// See docs/sources/eurostat-gdp.md and eurostat-population.md.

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
// IndicatorError lives in the service module, so the adapter imports it from there.
import { IndicatorError } from '../services/indicators'

const EUROSTAT_API = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data'
const SOURCE_ID = 'eurostat'
const SOURCE_LABEL = 'Eurostat'
const LICENSE_URL = 'https://ec.europa.eu/eurostat/help/copyright-notice'

const DIM_GEO = 'geo'
const DIM_TIME = 'time'

interface EurostatIndicatorSpec {
  /** Dataset code, e.g. "demo_gind". */
  dataset: string
  /** One value for every dimension except geo and time. */
  selection: Readonly<Record<string, string>>
  /** Set when we compute the values ourselves from the published ones. */
  derive?: { compute: (points: IndicatorPoint[]) => IndicatorPoint[]; calculation: string }
  title: string
  subtitle?: string
  unit: IndicatorUnit
}

/**
 * Growth in percent from the year before: 100 × (this year / last year − 1).
 * The first year has nothing to compare with and is left out. A missing year,
 * or a zero to divide by, gives a gap and never a guess.
 */
export function yearlyGrowth(points: readonly IndicatorPoint[]): IndicatorPoint[] {
  const key = (region: string, year: number) => `${region} ${year}`
  const values = new Map(points.map((p) => [key(p.region, Number(p.period)), p.value]))
  const firstPeriod = points.reduce((min, p) => (p.period < min ? p.period : min), '9999')
  return points
    .filter((p) => p.period > firstPeriod)
    .map((p) => {
      const previous = values.get(key(p.region, Number(p.period) - 1))
      return { ...p, value: p.value === null || !previous ? null : 100 * (p.value / previous - 1) }
    })
}

const POPULATION = { dataset: 'demo_gind', selection: { freq: 'A', indic_de: 'JAN' } } as const

/** Our IndicatorId -> Eurostat dataset/selection + how to present it. */
export const EUROSTAT_INDICATORS: Record<string, EurostatIndicatorSpec> = {
  // Purchasing power standards remove price level differences between countries,
  // which is what a comparison of levels needs (DEC-024).
  gdp_per_capita: {
    dataset: 'nama_10_pc',
    selection: { freq: 'A', unit: 'CP_PPS_EU27_2020_HAB', na_item: 'B1GQ' },
    title: 'BNP per innbygger',
    subtitle: 'Kjøpekraftsjustert',
    unit: { code: 'PPS per innbygger', display: 'number', decimals: 0 },
  },
  population_comparison: {
    ...POPULATION,
    title: 'Folketall i Norge, Sverige og Danmark',
    subtitle: 'Per 1. januar',
    unit: { code: 'personer', display: 'number', decimals: 0 },
  },
  population_growth: {
    ...POPULATION,
    derive: {
      compute: yearlyGrowth,
      calculation: '100 × (folketall 1. januar / folketall 1. januar året før − 1)',
    },
    title: 'Årlig befolkningsvekst',
    subtitle: 'Endring fra 1. januar året før',
    unit: { code: 'prosent', display: 'percent', decimals: 2 },
  },
}

/** Own-key lookup: inherited names such as `toString` are unknown ids. */
function specFor(indicatorId: string): EurostatIndicatorSpec | undefined {
  return Object.hasOwn(EUROSTAT_INDICATORS, indicatorId) ? EUROSTAT_INDICATORS[indicatorId] : undefined
}

function requireSpec(indicatorId: string): EurostatIndicatorSpec {
  const spec = specFor(indicatorId)
  if (!spec) {
    throw new IndicatorError('not_found', `Eurostat-adapteren kjenner ikke indikatoren «${indicatorId}».`)
  }
  return spec
}

/** Eurostat uses the same two-letter codes as our contract for these countries. */
const REGIONS: readonly RegionMeta[] = [
  { code: 'NO', name: 'Norge' },
  { code: 'SE', name: 'Sverige' },
  { code: 'DK', name: 'Danmark' },
]
const REGION_ORDER = REGIONS.map((r) => r.code)

/** Links back to Eurostat. It has no readable page for an exact selection. */
export function eurostatReference(spec: EurostatIndicatorSpec): SourceReference {
  return {
    publisher: SOURCE_LABEL,
    tableId: spec.dataset,
    linkText: `Eurostat, ${spec.dataset}`,
    tableUrl: `https://ec.europa.eu/eurostat/databrowser/view/${spec.dataset}/default/table?lang=en`,
    licenseUrl: LICENSE_URL,
  }
}

/** All countries and all years; regions and period are applied afterwards. */
export function buildEurostatUrl(spec: EurostatIndicatorSpec): string {
  const params = new URLSearchParams({ format: 'JSON', lang: 'EN', ...spec.selection })
  for (const code of REGION_ORDER) params.append(DIM_GEO, code)
  return `${EUROSTAT_API}/${spec.dataset}?${params.toString()}`
}

export interface EurostatDeps {
  /** Fetch and JSON-parse a URL. Injectable so unit tests stay offline. */
  fetchJson?: (url: string) => Promise<unknown>
  /** Clock for `source.fetchedAt`. Injectable so tests are deterministic. */
  now?: () => Date
}

// --- pure: parse the raw body and normalise into the contract ----------------

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function invalid(message: string): IndicatorError {
  return new IndicatorError('invalid', message)
}

interface Dimension {
  label?: string
  /** Category codes in positional order. */
  codes: string[]
  labels: Record<string, unknown>
}

function parseDimension(id: string, raw: unknown, size: unknown): Dimension {
  if (!isObject(raw) || !isObject(raw.category) || !isObject(raw.category.index)) {
    throw invalid(`Eurostat-dimensjonen «${id}» mangler category.index.`)
  }
  const codes: string[] = []
  for (const [code, position] of Object.entries(raw.category.index)) codes[Number(position)] = code
  if (codes.length !== size || Object.keys(codes).length !== size) {
    throw invalid(`Eurostat-dimensjonen «${id}» passer ikke til size.`)
  }
  return {
    ...(typeof raw.label === 'string' ? { label: raw.label } : {}),
    codes,
    labels: isObject(raw.category.label) ? raw.category.label : {},
  }
}

/**
 * Eurostat writes the offset without a colon ("+0100"), which not every browser
 * can parse. Returned as plain ISO 8601 in UTC.
 */
function parseUpdated(raw: unknown): string | undefined {
  if (raw === undefined) return undefined
  const time = typeof raw === 'string' ? Date.parse(raw.replace(/([+-]\d{2})(\d{2})$/, '$1:$2')) : NaN
  if (Number.isNaN(time)) throw invalid('Eurostat-datasettets updated er ikke et gyldig tidsstempel.')
  return new Date(time).toISOString()
}

/**
 * Drop years at either end where no country has a number: a dataset's time axis
 * can reach further back than the countries we show. Gaps inside stay.
 */
function trimEmptyYears(points: IndicatorPoint[]): IndicatorPoint[] {
  const years = points.filter((p) => p.value !== null).map((p) => p.period).sort()
  return points.filter((p) => p.period >= years[0] && p.period <= years[years.length - 1])
}

/**
 * Map a Eurostat JSON-stat body onto an {@link IndicatorSeries}. Cells are
 * located by dimension id, never by assumed position. Missing cells become
 * contract gaps. `fetchedAt` is the actual retrieval time.
 */
export function normalizeEurostat(
  payload: unknown,
  indicatorId: IndicatorId,
  fetchedAt: string,
): IndicatorSeries {
  const spec = requireSpec(indicatorId)

  if (!isObject(payload) || payload.class !== 'dataset' || !isObject(payload.dimension)) {
    throw invalid('Eurostat-svaret er ikke et JSON-stat-datasett.')
  }
  const { id: ids, size: sizes, value: values, dimension } = payload
  if (!Array.isArray(ids) || !Array.isArray(sizes) || ids.length !== sizes.length || !isObject(values)) {
    throw invalid('Eurostat-datasettet mangler gyldig id, size eller value.')
  }

  // Exactly the dimensions we expect. An extra one means the dataset changed
  // shape, and we must not silently pick one of its categories.
  const expected = [...Object.keys(spec.selection), DIM_GEO, DIM_TIME]
  if (ids.length !== expected.length || expected.some((dim) => !ids.includes(dim))) {
    throw invalid(`Eurostat-datasettet har dimensjonene ${ids.join(', ')}, forventet ${expected.join(', ')}.`)
  }

  const dims = new Map(ids.map((id: string, i) => [id, parseDimension(id, dimension[id], sizes[i])]))
  const strides = new Map<string, number>()
  let stride = 1
  for (let i = ids.length - 1; i >= 0; i -= 1) {
    strides.set(ids[i], stride)
    stride *= sizes[i]
  }

  const selection: SourceSelection[] = []
  let base = 0
  for (const [dim, code] of Object.entries(spec.selection)) {
    const { codes, label, labels } = dims.get(dim)!
    const position = codes.indexOf(code)
    if (position < 0) throw invalid(`Eurostat-datasettet har ikke «${code}» i dimensjonen «${dim}».`)
    base += position * strides.get(dim)!
    const value = labels[code]
    if (label && typeof value === 'string') selection.push({ label, value })
  }

  const geo = dims.get(DIM_GEO)!.codes
  const time = dims.get(DIM_TIME)!.codes
  const regions = REGIONS.filter((r) => geo.includes(r.code)).map((r) => ({ ...r }))

  const published: IndicatorPoint[] = regions.flatMap((region) =>
    time.map((period, timePos) => {
      if (!/^\d{4}$/.test(period)) throw invalid(`Eurostat-perioden «${period}» er ikke et årstall.`)
      const cell = base + geo.indexOf(region.code) * strides.get(DIM_GEO)! + timePos * strides.get(DIM_TIME)!
      const value = values[cell] ?? null
      if (value !== null && (typeof value !== 'number' || !Number.isFinite(value))) {
        throw invalid(`Eurostat-verdien for ${region.code} ${period} er ikke et tall.`)
      }
      return { region: region.code, period, value }
    }),
  )
  if (published.every((p) => p.value === null)) {
    throw new IndicatorError('not_found', `Eurostat returnerte ingen observasjoner for «${indicatorId}».`)
  }

  const updatedAt = parseUpdated(payload.updated)
  return {
    indicator: indicatorId,
    title: spec.title,
    ...(spec.subtitle ? { subtitle: spec.subtitle } : {}),
    ...(spec.derive ? { calculation: spec.derive.calculation } : {}),
    unit: { ...spec.unit },
    source: {
      id: SOURCE_ID,
      label: `${SOURCE_LABEL}, ${spec.dataset}`,
      official: true,
      fetchedAt,
      ...(updatedAt ? { updatedAt } : {}),
      ...(typeof payload.label === 'string' ? { tableName: payload.label } : {}),
      ...(selection.length > 0 ? { selection } : {}),
      reference: eurostatReference(spec),
    },
    regions,
    points: sortPointsByPeriodThenRegion(
      spec.derive ? spec.derive.compute(trimEmptyYears(published)) : trimEmptyYears(published),
      REGION_ORDER,
    ),
  }
}

// --- fetch orchestration ---------------------------------------------------

async function defaultFetchJson(url: string): Promise<unknown> {
  const res = await fetch(url)
  if (!res.ok) {
    throw new IndicatorError(
      res.status === 404 ? 'not_found' : 'source_unavailable',
      `Eurostat svarte HTTP ${res.status}.`,
    )
  }
  return res.json() as Promise<unknown>
}

/**
 * Fetch one Eurostat indicator as a validated, sorted {@link IndicatorSeries}.
 * Growth is computed on the full series before `from`/`to` trims it, so the
 * first year shown still has its growth.
 *
 * Rejects with {@link IndicatorError}: `not_found`, `source_unavailable` or
 * `invalid`, as described for {@link getIndicatorData}.
 */
export async function fetchEurostatSeries(
  indicatorId: IndicatorId,
  options?: GetIndicatorOptions,
  deps?: EurostatDeps,
): Promise<IndicatorSeries> {
  const spec = requireSpec(indicatorId)
  const wanted = options?.regions?.length ? options.regions : REGION_ORDER
  if (!wanted.some((code) => REGION_ORDER.includes(code))) {
    throw invalid('Ingen kjente regioner å hente fra Eurostat.')
  }

  const fetchJson = deps?.fetchJson ?? defaultFetchJson
  const now = deps?.now ?? (() => new Date())
  let body: unknown
  try {
    body = await fetchJson(buildEurostatUrl(spec))
  } catch (err) {
    if (err instanceof IndicatorError) throw err
    throw new IndicatorError(
      'source_unavailable',
      `Eurostat-henting feilet: ${err instanceof Error ? err.message : String(err)}`,
    )
  }

  const full = normalizeEurostat(body, indicatorId, now().toISOString())
  const series: IndicatorSeries = {
    ...full,
    regions: full.regions.filter((r) => wanted.includes(r.code)),
    points: full.points.filter(
      (p) => wanted.includes(p.region) && withinPeriodRange(p.period, options?.from, options?.to),
    ),
  }

  const problems = validateIndicatorSeries(series)
  if (problems.length > 0) throw invalid(`Eurostat-data bryter kontrakten: ${problems.join('; ')}`)
  return series
}

// --- IndicatorSource wrapper ---------------------------------------------------

/** Create a Eurostat {@link IndicatorSource}, optionally with injected deps. */
export function createEurostatSource(deps?: EurostatDeps): IndicatorSource {
  return {
    id: SOURCE_ID,
    fetch(id, options) {
      if (!specFor(id)) return Promise.resolve(null)
      return fetchEurostatSeries(id, options, deps)
    },
  }
}

/** Default Eurostat source (real network fetch). */
export const eurostatSource: IndicatorSource = createEurostatSource()
