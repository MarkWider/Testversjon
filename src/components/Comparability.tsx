import { COMPARABILITY, COMPARABILITY_LABEL } from './indicatorTexts'

/** Says up front whether a comparison measures what the Norwegian chart does. */
export default function Comparability({ indicator }: { indicator: string }) {
  const entry = COMPARABILITY[indicator]
  if (!entry) return null
  return (
    <p className={`comparability comparability--${entry.level}`}>
      <strong>{COMPARABILITY_LABEL[entry.level]}.</strong> {entry.note}
    </p>
  )
}
