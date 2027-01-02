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
  /** A share we compute: 100 × `selection` / the same cells with `total` in `dimension`. */
  shareOf?: { dimension: string; total: string; calculation: string }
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
  // One comparison per theme page (DEC-026).
  land_arbeid_og_privatokonomi: {
    dataset: 'une_rt_a', selection: { freq: 'A', age: 'Y15-74', unit: 'PC_ACT', sex: 'T' },
    title: 'Arbeidsledighet', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  land_bolig: {
    dataset: 'ilc_lvho02', selection: { freq: 'A', rskpovth: 'TOTAL', hhcomp: 'TOTAL', tenure: 'RENT', unit: 'PC' },
    title: 'Andel av befolkningen som leier', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  land_utdanning: {
    dataset: 'edat_lfse_03', selection: { freq: 'A', sex: 'T', age: 'Y25-64', unit: 'PC', isced11: 'ED5-8' },
    title: 'Andel med høyere utdanning, 25–64 år', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  land_helse_og_omsorg: {
    dataset: 'demo_mlexpec', selection: { freq: 'A', unit: 'YR', sex: 'T', age: 'Y_LT1' },
    title: 'Forventet levealder ved fødselen', unit: { code: 'år', display: 'number', decimals: 1 },
  },
  land_kultur_og_fritid: {
    dataset: 'cult_emp_sex', selection: { freq: 'A', sex: 'T', unit: 'PC_EMP' },
    title: 'Sysselsatte i kultur', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  land_bedrifter_og_naringer: {
    dataset: 'sts_rb_a', selection: { freq: 'A', indic_bt: 'BKRT', nace_r2: 'B-S_X_O_S94', s_adj: 'NSA', unit: 'I21' },
    title: 'Konkurser, indeks (2021 = 100)', unit: { code: 'indeks (2021=100)', display: 'number', decimals: 1 },
  },
  land_handel_med_utlandet: {
    dataset: 'nama_10_gdp', selection: { freq: 'A', unit: 'PC_GDP', na_item: 'P6' },
    title: 'Eksport i prosent av BNP', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  land_teknologi_og_innovasjon: {
    dataset: 'rd_e_gerdtot', selection: { freq: 'A', sectperf: 'TOTAL', unit: 'PC_GDP' },
    title: 'Forskning og utvikling i prosent av BNP', unit: { code: 'prosent', display: 'percent', decimals: 2 },
  },
  land_transport_og_infrastruktur: {
    dataset: 'road_eqs_carpda', selection: { freq: 'A', unit: 'NR', mot_nrg: 'ELC', leg_form: 'TOTAL' }, shareOf: { dimension: 'mot_nrg', total: 'TOTAL', calculation: '100 × elektriske personbiler / alle personbiler' },
    title: 'Elbilenes andel av personbilene', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  land_skatter_og_avgifter: {
    dataset: 'gov_10a_taxag', selection: { freq: 'A', unit: 'PC_GDP', sector: 'S13_S212', na_item: 'D211' },
    title: 'Merverdiavgift i prosent av BNP', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  land_velferdsordninger: {
    dataset: 'gov_10a_exp', selection: { freq: 'A', unit: 'PC_GDP', sector: 'S13', cofog99: 'GF10', na_item: 'TE' },
    title: 'Sosial beskyttelse i prosent av BNP', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  land_kommuner_og_tjenester: {
    dataset: 'gov_10a_exp', selection: { freq: 'A', unit: 'PC_GDP', sector: 'S1313', cofog99: 'TOTAL', na_item: 'TE' },
    title: 'Kommunesektorens utgifter i prosent av BNP', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  land_offentlig_okonomi: {
    dataset: 'gov_10a_exp', selection: { freq: 'A', unit: 'PC_TOT', sector: 'S13', cofog99: 'GF07', na_item: 'TE' },
    title: 'Helsens andel av offentlige utgifter', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  land_trygghet_og_beredskap: {
    dataset: 'crim_off_cat', selection: { freq: 'A', iccs: 'ICCS0101', unit: 'P_HTHAB' },
    title: 'Forsettlige drap per 100 000 innbyggere', unit: { code: 'per 100 000', display: 'number', decimals: 2 },
  },
  land_energi_og_kraft: {
    dataset: 'nrg_ind_ren', selection: { freq: 'A', nrg_bal: 'REN_ELC', unit: 'PC' },
    title: 'Fornybar andel av strømforbruket', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  land_olje_og_gass: {
    dataset: 'nrg_bal_c', selection: { freq: 'A', nrg_bal: 'PPRD', siec: 'G3000', unit: 'GWH' },
    title: 'Produksjon av naturgass', unit: { code: 'GWh', display: 'number', decimals: 0 },
  },
  land_natur_og_arealbruk: {
    dataset: 'env_bio4', selection: { freq: 'A', areaprot: 'TPA', unit: 'PC' },
    title: 'Vernet andel av landarealet', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  land_klima_og_utslipp: {
    dataset: 'sdg_13_10', selection: { freq: 'A', src_crf: 'TOTXMEMO', unit: 'T_HAB' },
    title: 'Klimagassutslipp per innbygger', unit: { code: 'tonn CO2-ekvivalenter', display: 'number', decimals: 1 },
  },
  land_ressursbruk_og_avfall: {
    dataset: 'env_wasmun', selection: { freq: 'A', wst_oper: 'GEN', unit: 'KG_HAB' },
    title: 'Husholdningsavfall og lignende per innbygger', unit: { code: 'kg per innbygger', display: 'number', decimals: 0 },
  },
  land_prisvekst: {
    // ECOICOP 2. The old prc_hicp_aind stops at 2025.
    dataset: 'prc_hicp_ainr', selection: { freq: 'A', unit: 'RCH_A_AVG', coicop18: 'TOTAL' },
    title: 'Prisvekst, harmonisert indeks (HICP)', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  land_boligkostnader: {
    dataset: 'ilc_lvho07a', selection: { freq: 'A', unit: 'PC', rskpovth: 'TOTAL', age: 'TOTAL', sex: 'T' },
    title: 'Andel med høye bokostnader', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  land_trangboddhet: {
    dataset: 'ilc_lvho05a', selection: { freq: 'A', unit: 'PC', rskpovth: 'TOTAL', age: 'TOTAL', sex: 'T' },
    title: 'Andel som bor trangt', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  land_sysselsetting: {
    dataset: 'lfsi_emp_a', selection: { freq: 'A', indic_em: 'EMP_LFS', sex: 'T', age: 'Y20-64', unit: 'PC_POP' },
    title: 'Sysselsatte, 20–64 år', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  land_unge_utenfor: {
    dataset: 'edat_lfse_20', selection: { freq: 'A', sex: 'T', age: 'Y15-29', training: 'NO_FE_NO_NFE', wstatus: 'NEMP', unit: 'PC' },
    title: 'Unge utenfor arbeid og utdanning, 15–29 år', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  land_ulikhet: {
    dataset: 'ilc_di12', selection: { freq: 'A', statinfo: 'GINI_HND', age: 'TOTAL' },
    title: 'Inntektsulikhet (Gini)', unit: { code: 'poeng (0–100)', display: 'number', decimals: 1 },
  },
  land_vekst: {
    dataset: 'nama_10_gdp', selection: { freq: 'A', unit: 'CLV_PCH_PRE', na_item: 'B1GQ' },
    title: 'Realvekst i BNP', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  land_produktivitet: {
    dataset: 'nama_10_lp_ulc', selection: { freq: 'A', unit: 'PCH_PRE', na_item: 'RLPR_HW' },
    title: 'Produktivitetsvekst per arbeidstime', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  land_konsum: {
    dataset: 'nama_10_pc', selection: { freq: 'A', unit: 'CP_PPS_EU27_2020_HAB', na_item: 'P41' },
    title: 'Faktisk individuelt konsum per innbygger', unit: { code: 'PPS per innbygger', display: 'number', decimals: 0 },
  },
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

/**
 * The countries a reader can choose, in display order: Norway, Sweden and
 * Denmark first, then the EU average, then the rest by Norwegian name. The
 * key is Eurostat's code; Greece and the United Kingdom have ISO codes with us.
 */
const COUNTRIES: ReadonlyArray<readonly [geo: string, code: string, name: string]> = [
  ['NO', 'NO', 'Norge'], ['SE', 'SE', 'Sverige'], ['DK', 'DK', 'Danmark'], ['EU27_2020', 'EU27_2020', 'EU-snittet'],
  ['BE', 'BE', 'Belgia'], ['BG', 'BG', 'Bulgaria'], ['EE', 'EE', 'Estland'], ['FI', 'FI', 'Finland'],
  ['FR', 'FR', 'Frankrike'], ['EL', 'GR', 'Hellas'], ['IE', 'IE', 'Irland'], ['IS', 'IS', 'Island'],
  ['IT', 'IT', 'Italia'], ['HR', 'HR', 'Kroatia'], ['CY', 'CY', 'Kypros'], ['LV', 'LV', 'Latvia'],
  ['LT', 'LT', 'Litauen'], ['LU', 'LU', 'Luxembourg'], ['MT', 'MT', 'Malta'], ['NL', 'NL', 'Nederland'],
  ['PL', 'PL', 'Polen'], ['PT', 'PT', 'Portugal'], ['RO', 'RO', 'Romania'], ['SK', 'SK', 'Slovakia'],
  ['SI', 'SI', 'Slovenia'], ['ES', 'ES', 'Spania'], ['UK', 'GB', 'Storbritannia'], ['CH', 'CH', 'Sveits'],
  ['CZ', 'CZ', 'Tsjekkia'], ['DE', 'DE', 'Tyskland'], ['HU', 'HU', 'Ungarn'], ['AT', 'AT', 'Østerrike'],
]
const REGION_ORDER = COUNTRIES.map(([, code]) => code)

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
  if (spec.shareOf) params.append(spec.shareOf.dimension, spec.shareOf.total)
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

  // For a share: how far from a cell its total is.
  let totalOffset: number | undefined
  if (spec.shareOf) {
    const { dimension: dim, total } = spec.shareOf
    const codes = dims.get(dim)!.codes
    if (!codes.includes(total)) throw invalid(`Eurostat-datasettet har ikke «${total}» i dimensjonen «${dim}».`)
    totalOffset = (codes.indexOf(total) - codes.indexOf(spec.selection[dim])) * strides.get(dim)!
  }
  const countries = COUNTRIES.filter(([code]) => geo.includes(code))

  const all: IndicatorPoint[] = countries.flatMap(([geoCode, code, name]) =>
    time.map((period, timePos) => {
      if (!/^\d{4}$/.test(period)) throw invalid(`Eurostat-perioden «${period}» er ikke et årstall.`)
      const cell = base + geo.indexOf(geoCode) * strides.get(DIM_GEO)! + timePos * strides.get(DIM_TIME)!
      const read = (at: number) => {
        const found = values[at] ?? null
        if (found !== null && (typeof found !== 'number' || !Number.isFinite(found))) {
          throw invalid(`Eurostat-verdien for ${name} ${period} er ikke et tall.`)
        }
        return found
      }
      let value = read(cell)
      if (totalOffset !== undefined) {
        const total = read(cell + totalOffset)
        // A missing number or a zero total is a gap, never a guess.
        value = value === null || !total ? null : (100 * value) / total
      }
      return { region: code, period, value }
    }),
  )
  // Only countries that have numbers can be chosen.
  const regions: RegionMeta[] = countries
    .filter(([, code]) => all.some((p) => p.region === code && p.value !== null))
    .map(([, code, name]) => ({ code, name }))
  const published = all.filter((p) => regions.some((r) => r.code === p.region))
  if (published.every((p) => p.value === null)) {
    throw new IndicatorError('not_found', `Eurostat returnerte ingen observasjoner for «${indicatorId}».`)
  }

  const updatedAt = parseUpdated(payload.updated)
  return {
    indicator: indicatorId,
    title: spec.title,
    ...(spec.subtitle ? { subtitle: spec.subtitle } : {}),
    ...(spec.derive ? { calculation: spec.derive.calculation } : {}),
    ...(spec.shareOf ? { calculation: spec.shareOf.calculation } : {}),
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
