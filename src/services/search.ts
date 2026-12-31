// Simple search over the same list of areas and topics as the menus, plus the
// indicators we show. Runs in the browser; no server.
import { AREAS, areaPath, topicPath } from './navigation'

export interface SearchEntry {
  readonly label: string
  readonly context: string
  readonly href: string
  readonly words: string
}

const NORSK_OKONOMI = '#/okonomi-og-naringsliv/norsk-okonomi'
const BEFOLKNING = '#/mennesker-og-hverdag/befolkning'
const INDICATORS: SearchEntry[] = [
  { label: 'Helsens andel av offentlige utgifter', context: 'Indikator i Offentlig økonomi', href: '#/stat-og-samfunn/offentlig-okonomi', words: 'helseutgifter helse kroner' },
  { label: 'Norske klimagassutslipp', context: 'Indikator i Klima og utslipp', href: '#/natur-og-energi/klima-og-utslipp', words: 'klimagasser co2 utslipp' },
  { label: 'Folketall i Norge', context: 'Indikator i Befolkning', href: `${BEFOLKNING}?graf=norge`, words: 'innbyggere befolkning' },
  { label: 'Befolkningsvekst i Norge, Sverige og Danmark', context: 'Indikator i Befolkning', href: `${BEFOLKNING}?graf=land`, words: 'folketall sammenligne land' },
  { label: 'BNP per innbygger', context: 'Indikator i Norsk økonomi', href: `${NORSK_OKONOMI}?graf=bnp`, words: 'bruttonasjonalprodukt verdiskaping' },
  { label: 'Konsumprisindeks (KPI)', context: 'Indikator i Norsk økonomi', href: `${NORSK_OKONOMI}?graf=kpi`, words: 'priser prisvekst inflasjon' },
]
/** Words readers may use that the topic texts do not contain. */
const EXTRA_WORDS: Record<string, string> = {
  befolkning: 'folketall innbyggere befolkningsvekst',
  'offentlig-okonomi': 'helseutgifter offentlige utgifter',
  'helse-og-omsorg': 'helseutgifter sykehus',
  'klima-og-utslipp': 'klimagasser co2 klimagassutslipp',
  'arbeid-og-privatokonomi': 'jobb kpi prisvekst',
}

export function buildSearchIndex(): SearchEntry[] {
  return [
    ...INDICATORS,
    ...AREAS.flatMap((area) => [
      { label: area.name, context: 'Område', href: areaPath(area), words: area.tagline },
      ...area.topics.map((topic) => ({
        label: topic.name,
        context: area.name,
        href: topicPath(area, topic),
        words: `${topic.covers} ${EXTRA_WORDS[topic.slug] ?? ''}`,
      })),
    ]),
  ]
}

/** Every word in the query must match; hits in the name come first. */
export function search(query: string, index: SearchEntry[] = buildSearchIndex()) {
  const words = query.toLocaleLowerCase('nb').split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  const has = (text: string) => words.every((word) => text.toLocaleLowerCase('nb').includes(word))
  const rank = (entry: SearchEntry) => (has(entry.label) ? 0 : 1)
  return index
    .filter((entry) => has(`${entry.label} ${entry.words}`))
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, 8)
}
