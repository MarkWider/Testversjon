// Every table we use and the pages that use it, built from the same
// information as the charts and short facts (docs/sources/README.md).
import { factReference, FACTS } from './facts'
import { listIndicatorSources, type SourceReference } from './indicators'
import { AREAS, topicPath } from './navigation'
import { editorialSources } from './editorialData'
import { TOPIC_CHARTS } from './topicCharts'

export interface SourceUse {
  readonly label: string
  readonly href: string
  readonly dataUrl?: string
}

export interface SourceTable {
  readonly reference: SourceReference
  readonly uses: SourceUse[]
}

/** Indicators shown next to a chart rather than as one: topic slug per id. */
const ALSO_SHOWN: Record<string, string> = {
  population_comparison: 'befolkning',
  gdp_current: 'handel-med-utlandet',
  health_expenditure: 'offentlig-okonomi',
  public_expenditure_total: 'offentlig-okonomi',
}

export function listSourceTables(): SourceTable[] {
  const topics = new Map(AREAS.flatMap((area) => area.topics.map((topic) => [topic.slug, { area, topic }] as const)))
  const tables = new Map<string, SourceTable>()
  const add = (reference: SourceReference, slug: string, what: string) => {
    const page = topics.get(slug)
    if (!page) return
    const table = tables.get(reference.tableUrl) ?? { reference, uses: [] }
    table.uses.push({ label: `${page.topic.name}: ${what}`, href: topicPath(page.area, page.topic), dataUrl: reference.dataUrl })
    tables.set(reference.tableUrl, table)
  }
  for (const source of listIndicatorSources()) {
    const chart = Object.entries(TOPIC_CHARTS).find(([, charts]) => charts!.some((item) => item.indicator === source.indicator))
    const slug = chart?.[0] ?? ALSO_SHOWN[source.indicator]
    if (slug) add(source.reference, slug, source.title)
  }
  for (const source of editorialSources()) add(source.reference, source.topic, source.title)
  for (const item of FACTS) add(factReference(item), item.topic, item.question)
  return [...tables.values()].sort((a, b) => a.reference.linkText.localeCompare(b.reference.linkText, 'nb'))
}
