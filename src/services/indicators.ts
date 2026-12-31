// Stable, frontend-facing entry point to the data layer.
//
// The frontend imports ONLY from this module and from ../contracts/indicator.
// It must never need to import ../data/* or ../adapters/* directly.
//
// Active sources: comparisons between countries, GDP per capita included, come
// from the Eurostat adapter (DEC-024); Norwegian series from the SSB adapter
// (DEC-010, DEC-015). `sampleSource` is kept in the codebase for reversibility
// but is not wired in here.
//
// `periodMode` (DEC-008) is stripped before the source is called. Every source
// now returns its full series by default.

import type {
  GetIndicatorOptions,
  IndicatorId,
  IndicatorSeries,
  SourceReference,
} from '../contracts/indicator'
import { validateIndicatorSeries } from '../contracts/validate'
import { EUROSTAT_INDICATORS, eurostatReference, eurostatSource } from '../adapters/eurostat'
import { SSB_INDICATORS, ssbReference, ssbSource } from '../adapters/ssb'
import type { IndicatorSource } from '../data/source'

export type {
  GetIndicatorOptions,
  IndicatorId,
  IndicatorSeries,
  IndicatorPoint,
  IndicatorUnit,
  RegionCode,
  RegionMeta,
  SourceMeta,
  SourceReference,
  SourceSelection,
} from '../contracts/indicator'

export type IndicatorErrorCode = 'not_found' | 'source_unavailable' | 'invalid'

/**
 * Error thrown (as a rejected promise) by {@link getIndicatorData}.
 * `code` is stable and meant for UI branching.
 */
export class IndicatorError extends Error {
  readonly code: IndicatorErrorCode

  constructor(code: IndicatorErrorCode, message: string) {
    super(message)
    this.name = 'IndicatorError'
    this.code = code
  }
}

/**
 * `'all'` and `'default'` give the same full series since no source has a
 * default window any more. Kept so callers need no change.
 */
export type PeriodMode = 'default' | 'all'

/**
 * Options for {@link getIndicatorData}: the source-facing {@link GetIndicatorOptions}
 * plus the service-level {@link PeriodMode}. `periodMode` never reaches a data
 * source — it is removed before the source is called.
 */
export interface GetIndicatorDataOptions extends GetIndicatorOptions {
  periodMode?: PeriodMode
}

/** SSB ids go to SSB; everything else to Eurostat, which answers `not_found` for
 * unknown ids. Own-key check on purpose: inherited names such as `toString` are
 * unknown ids, never SSB indicators. */
function routeFor(id: IndicatorId): IndicatorSource {
  return Object.hasOwn(SSB_INDICATORS, id) ? ssbSource : eurostatSource
}

/**
 * Fetch one indicator as a normalized {@link IndicatorSeries}.
 *
 * Guarantees on the resolved value:
 *  - `points` is sorted by `period` ascending, then by `regions` order
 *  - the shape has been validated against the contract
 *
 * Rejects with {@link IndicatorError}:
 *  - `not_found`          — unknown indicator id, or the source has no data for it
 *  - `source_unavailable` — upstream source unreachable / unexpected failure
 *  - `invalid`            — source returned data that violates the contract
 */
export async function getIndicatorData(
  id: IndicatorId,
  options?: GetIndicatorDataOptions,
): Promise<IndicatorSeries> {
  const { periodMode: _periodMode, ...sourceOptions } = options ?? {}

  const source = routeFor(id)

  let raw: IndicatorSeries | null
  try {
    raw = await source.fetch(id, sourceOptions)
  } catch (err) {
    // A typed IndicatorError from the source already carries the right code —
    // pass it through unchanged. Only genuinely unexpected failures become
    // `source_unavailable`.
    if (err instanceof IndicatorError) throw err
    throw new IndicatorError(
      'source_unavailable',
      `Kilden «${source.id}» kunne ikke levere «${id}».`,
    )
  }

  if (raw === null) {
    throw new IndicatorError('not_found', `Ukjent indikator: «${id}».`)
  }

  const problems = validateIndicatorSeries(raw)
  if (problems.length > 0) {
    throw new IndicatorError(
      'invalid',
      `Kilden returnerte data som bryter kontrakten: ${problems.join('; ')}`,
    )
  }

  return sortPoints(raw)
}

/** One indicator and where its numbers come from. */
export interface IndicatorSourceEntry {
  indicator: IndicatorId
  title: string
  reference: SourceReference
}

/** Every indicator we publish with its source, without fetching. For «Kilder». */
export function listIndicatorSources(): IndicatorSourceEntry[] {
  return [
    ...Object.entries(SSB_INDICATORS).map(([indicator, spec]) => ({
      indicator,
      title: spec.title,
      reference: ssbReference(spec),
    })),
    ...Object.entries(EUROSTAT_INDICATORS).map(([indicator, spec]) => ({
      indicator,
      title: spec.title,
      reference: eurostatReference(spec),
    })),
  ]
}

/** Links for one indicator without fetching, e.g. when the source is down. */
export function getSourceReference(id: IndicatorId): SourceReference | undefined {
  return listIndicatorSources().find((entry) => entry.indicator === id)?.reference
}

/** Apply the contract's sorting guarantee: period ascending, then regions order. */
function sortPoints(series: IndicatorSeries): IndicatorSeries {
  const regionOrder = new Map(series.regions.map((r, i) => [r.code, i]))
  const points = [...series.points].sort((a, b) => {
    if (a.period !== b.period) return a.period < b.period ? -1 : 1
    return (regionOrder.get(a.region) ?? 0) - (regionOrder.get(b.region) ?? 0)
  })
  return { ...series, points }
}
