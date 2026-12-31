// «Se også»: the same number can be reached from more than one theme, but each
// chart has one fixed address (POC roadmap).

export interface RelatedLink {
  readonly label: string
  readonly href: string
}

const HEALTH_SPENDING = { label: 'Offentlige utgifter til helse, i Offentlig økonomi', href: '#/stat-og-samfunn/offentlig-okonomi' }
const PRICES = { label: 'Konsumprisindeksen (KPI), i Norsk økonomi', href: '#/okonomi-og-naringsliv/norsk-okonomi?graf=kpi' }

/** Keyed by topic slug. */
export const RELATED: Record<string, readonly RelatedLink[]> = {
  'helse-og-omsorg': [HEALTH_SPENDING],
  'arbeid-og-privatokonomi': [PRICES],
  'offentlig-okonomi': [{ label: 'Helse og omsorg', href: '#/mennesker-og-hverdag/helse-og-omsorg' }],
  'norsk-okonomi': [{ label: 'Arbeid og privatøkonomi', href: '#/mennesker-og-hverdag/arbeid-og-privatokonomi' }],
  'klima-og-utslipp': [{ label: 'Energi og kraft', href: '#/natur-og-energi/energi-og-kraft' }],
  'energi-og-kraft': [{ label: 'Klimagassutslipp, i Klima og utslipp', href: '#/natur-og-energi/klima-og-utslipp' }],
}
