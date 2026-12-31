// The design standard: every line is the text colour, and countries are told
// apart by line pattern and name. Norway is solid and thick; Sweden and Denmark
// always have their own pattern; other choices take the next free one.
import type { RegionCode } from '../contracts/indicator'

export interface LineStyle {
  readonly width: number
  /** 'solid' or an SVG/canvas dash array. */
  readonly dash: 'solid' | readonly number[]
  /** The EU average is drawn in the muted text colour. */
  readonly muted?: boolean
}

/** Norway plus this many; more lines cannot be told apart by pattern. */
export const MAX_COMPARED = 5

const FIXED: Record<string, LineStyle> = {
  NO: { width: 3.5, dash: 'solid' },
  SE: { width: 2, dash: [7, 4] },
  DK: { width: 2, dash: [2, 3] },
  EU27_2020: { width: 1.5, dash: 'solid', muted: true },
}
const OTHERS: ReadonlyArray<readonly number[]> = [[11, 4, 2, 4], [18, 6], [11, 3, 2, 3, 2, 3], [4, 8], [18, 4, 4, 4]]

/** One style per region, given the regions shown, in display order. */
export function lineStyles(codes: readonly RegionCode[]): Map<RegionCode, LineStyle> {
  let next = 0
  return new Map(codes.map((code) => [code, FIXED[code] ?? { width: 2, dash: OTHERS[next++ % OTHERS.length] }]))
}
