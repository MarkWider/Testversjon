import type { IndicatorId, IndicatorSeries, getIndicatorData } from '../services/indicators'

/** Load one indicator and ignore the answer if the reader has moved on. */
export function startIndicatorRequest(
  indicator: IndicatorId,
  onSuccess: (series: IndicatorSeries) => void,
  onError: (error: unknown) => void,
  load: typeof getIndicatorData,
) {
  let active = true
  load(indicator, { periodMode: 'all' })
    .then((series) => { if (active) onSuccess(series) })
    .catch((error: unknown) => { if (active) onError(error) })
  return () => { active = false }
}
