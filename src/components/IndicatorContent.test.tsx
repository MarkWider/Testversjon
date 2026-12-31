import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { IndicatorSeries } from '../contracts/indicator'
import IndicatorContent, { buildFindings, filterSeries, getLatestObservedPeriod, selectRecentPeriods } from './IndicatorContent'

function createSeries(): IndicatorSeries {
  const periods = Array.from({ length: 30 }, (_, index) => String(1995 + index))
  return {
  indicator: 'gdp_per_capita',
  title: 'BNP per innbygger',
  unit: { code: 'USD', display: 'currency', currency: 'USD' },
  source: { id: 'worldbank', label: 'Verdensbanken', official: true, updatedAt: '2026-07-13', fetchedAt: '2026-12-31T12:00:00Z' },
  regions: [{ code: 'NO', name: 'Norge' }, { code: 'SE', name: 'Sverige' }, { code: 'DK', name: 'Danmark' }],
   points: [
     ...periods.flatMap((period, index) => [
       { period, region: 'NO', value: index < 15 ? 60_000 + index : 90_000 + index },
       { period, region: 'SE', value: index < 15 ? 80_000 + index : 70_000 + index },
       { period, region: 'DK', value: 50_000 + index },
     ]),
     // The source can append a not-yet-observed year. It must not become the latest chart marker or finding.
     { period: '2025', region: 'NO', value: null },
     { period: '2025', region: 'SE', value: null },
     { period: '2025', region: 'DK', value: null },
   ],
  }
}

const series = createSeries()

describe('period selection', () => {
  it('uses the last 10 or 25 observed periods without calendar-year knowledge', () => {
    expect(selectRecentPeriods(series.points, 10)).toEqual(Array.from({ length: 10 }, (_, index) => String(2015 + index)))
    expect(selectRecentPeriods(series.points, 25)).toEqual(Array.from({ length: 25 }, (_, index) => String(2000 + index)))
    expect(selectRecentPeriods(series.points, 'all')).toEqual(Array.from({ length: 30 }, (_, index) => String(1995 + index)))
  })

  it('filters periods and comparison countries while keeping Norway visible', () => {
    const filtered = filterSeries(series, 10, new Set(['NO', 'DK']))
    expect(filtered.regions.map((region) => region.code)).toEqual(['NO', 'DK'])
    expect(filtered.points.every((point) => point.region === 'NO' || point.region === 'DK')).toBe(true)
    expect(new Set(filtered.points.map((point) => point.period))).toHaveLength(10)
    expect(new Set(filtered.points.map((point) => point.period))).toEqual(new Set(Array.from({ length: 10 }, (_, index) => String(2015 + index))))
  })

  it('does not count data from hidden countries as an active observed period', () => {
    const withDenmarkOnlyInTail = createSeries()
    withDenmarkOnlyInTail.points = withDenmarkOnlyInTail.points.map((point) => point.period === '2025' && point.region === 'DK'
      ? { ...point, value: 55_000 }
      : point)

    const filtered = filterSeries(withDenmarkOnlyInTail, 10, new Set(['NO', 'SE']))
    expect(new Set(filtered.points.map((point) => point.period))).toEqual(new Set(Array.from({ length: 10 }, (_, index) => String(2015 + index))))
    expect(filtered.points.some((point) => point.period === '2025')).toBe(false)
  })

  it('uses the last valid observed period when a trailing period has only null values', () => {
    expect(getLatestObservedPeriod(series)).toBe('2024')
  })
})

describe('data-derived findings', () => {
  it('does not make a comparison claim when only Norway is visible', () => {
    const norwayOnly = filterSeries(series, 'all', new Set(['NO']))
    const findings = buildFindings(norwayOnly, 'all')

    expect(findings.heading).toBe('Norges utvikling i perioden')
    expect(findings.lead).not.toContain('høyest')
  })

  it('separates the latest leader from a historical lead that changes', () => {
    const findings = buildFindings(series, 'all')

    expect(findings.heading).toBe('Norge ligger høyest i siste observerte år')
    expect(findings.lead).toContain('har ikke gjort det i hele tilgjengelige perioden')
    expect(findings.latest).toContain('2024')
  })

  it('names another country when it has the latest observed lead', () => {
    const swedenLeads = createSeries()
    swedenLeads.points = swedenLeads.points.map((point) => point.period === '2024' && point.region === 'SE'
      ? { ...point, value: 100_000 }
      : point)

    expect(buildFindings(swedenLeads, 'all').heading).toBe('Sverige ligger høyest i siste observerte år')
  })

  it('uses a through-period claim only when one country has the unique lead in every comparable period', () => {
    const norwayLeads = createSeries()
    norwayLeads.points = norwayLeads.points.map((point) => point.value === null
      ? point
      : point.region === 'NO' ? { ...point, value: 100_000 } : point)

    expect(buildFindings(norwayLeads, 'all').heading).toBe('Norge ligger gjennomgående høyest')
  })

  it('uses a defensive, data-derived message when only Norway has a value', () => {
    const insufficientComparison: IndicatorSeries = {
      ...createSeries(),
      points: [
        { period: '2024', region: 'NO', value: 100_000 },
        { period: '2024', region: 'SE', value: null },
        { period: '2024', region: 'DK', value: null },
      ],
    }

    const findings = buildFindings(insufficientComparison, 'all')
    expect(findings.heading).toBe('Bare Norge har tall i siste observerte år')
    expect(findings.lead).toContain('ikke mulig å sammenligne')
    expect(findings.latest).toMatch(/^Den registrerte verdien for Norge i 2024 er 100\s000\sUSD\.$/)
    expect(findings.comparison).toContain('minst ett annet synlig land')
    expect([findings.heading, findings.lead, findings.latest, findings.comparison].join(' ')).not.toContain('høyest')
  })

  it('names the country with data without assuming Norway is the only value', () => {
    const onlySweden: IndicatorSeries = {
      ...createSeries(),
      points: [
        { period: '2024', region: 'NO', value: null },
        { period: '2024', region: 'SE', value: 80_000 },
        { period: '2024', region: 'DK', value: null },
      ],
    }

    const findings = buildFindings(onlySweden, 'all')
    expect(findings.heading).toBe('Bare Sverige har tall i siste observerte år')
    expect(findings.latest).toMatch(/^Den registrerte verdien for Sverige i 2024 er 80\s000\sUSD\.$/)
  })
})

describe('IndicatorContent', () => {
  it('renders a loading state with reserved graph content', () => {
    const markup = renderToStaticMarkup(<IndicatorContent onRetry={() => undefined} state={{ status: 'loading' }} />)
    expect(markup).toContain('Laster grafen')
    expect(markup).toContain('data-state')
  })

  it('renders an accessible error state and retry action', () => {
    const markup = renderToStaticMarkup(<IndicatorContent onRetry={() => undefined} state={{ status: 'error', message: 'Kilden er utilgjengelig.' }} />)
    expect(markup).toContain('role="alert"')
    expect(markup).toContain('Prøv igjen')
  })

  it('renders controls, source metadata and a keyboard-accessible data alternative', () => {
    const markup = renderToStaticMarkup(<IndicatorContent onRetry={() => undefined} state={{ status: 'success', series }} />)
    expect(markup).toContain('aria-pressed="true"')
    expect(markup).toContain('Hele perioden')
    expect(markup).toContain('Verdensbanken')
    expect(markup).toMatch(/<span class="fersk">Oppdatert <time datetime="2026-07-13">/i)
    expect(markup).toContain('Se verdier i tabell')
    expect(markup).toContain('Om tallene')
    expect(markup).toContain('id="chart-data-description"')
    expect(markup.indexOf('id="chart-data-description"')).toBeLessThan(markup.indexOf('<details class="data-details"'))
  })

  it('renders SSB CPI metadata and period controls without GDP or country comparisons', () => {
    const cpi: IndicatorSeries = {
      indicator: 'cpi_annual_total',
      title: 'Konsumprisindeks (KPI), totalindeks',
      subtitle: 'Årsgjennomsnitt, indeksnivå',
      unit: { code: 'Indeks (2025=100)', display: 'number', decimals: 1 },
      source: { id: 'ssb', label: 'Statistisk sentralbyrå, tabell 14701', official: true, fetchedAt: '2026-10-31T12:00:00Z' },
      regions: [{ code: 'NO', name: 'Norge' }],
      points: [{ region: 'NO', period: '2024', value: 97.1 }, { region: 'NO', period: '2025', value: 100 }],
    }
    const markup = renderToStaticMarkup(<IndicatorContent onRetry={() => undefined} state={{ status: 'success', series: cpi }} />)
    expect(markup).toContain('Statistisk sentralbyrå, tabell 14701')
    expect(markup).toContain('Indeks (2025=100)')
    expect(markup).toContain('Årsgjennomsnitt')
    expect(markup).toContain('Hele perioden')
    expect(markup).toContain('2025')
    expect(markup).toContain('hentet 31. oktober 2026')
    expect(markup).toMatch(/Hentet <time datetime="2026-10-31T12:00:00Z">/i)
    expect(markup).not.toContain('class="fersk"')
    expect(markup).not.toContain('BNP per innbygger')
    expect(markup).not.toContain('Sammenlign med')
    expect(markup).not.toContain('Sverige')
    expect(markup).not.toContain('Danmark')
    expect(markup).not.toContain('kjøpekraft')
  })
})

describe('source links', () => {
  const reference = {
    publisher: 'Statistisk sentralbyrå',
    tableId: '14701',
    linkText: 'SSB, tabell 14701',
    tableUrl: 'https://www.ssb.no/statbank/table/14701/',
    dataUrl: 'https://data.ssb.no/exact',
    licenseUrl: 'https://www.ssb.no/diverse/lisens',
  }
  const render = (state: Parameters<typeof IndicatorContent>[0]['state']) =>
    renderToStaticMarkup(<IndicatorContent onRetry={() => undefined} state={state} />)

  it('links to the table by the chart, and to table, exact numbers and terms in «Om tallene»', () => {
    const markup = render({ status: 'success', series: { ...series, source: {
      ...series.source, reference, tableName: 'Konsumprisindeks, etter gruppe', selection: [{ label: 'gruppe', value: 'I alt' }],
    } } })
    const [chart, about] = markup.split('class="about-data"')
    expect(chart).toMatch(/Kilde: <a[^>]*href="https:\/\/www\.ssb\.no\/statbank\/table\/14701\/"[^>]*>SSB, tabell 14701/)
    expect(chart).toContain('Tall for 1995–2024')
    for (const url of [reference.tableUrl, reference.dataUrl, reference.licenseUrl]) {
      expect(about).toContain(`href="${url}"`)
    }
    expect(about).toContain('Konsumprisindeks, etter gruppe')
    expect(about).toContain('gruppe: I alt')
  })

  it('still links to the source when the data cannot be loaded', () => {
    const markup = render({ status: 'error', message: 'Kilden er utilgjengelig.', reference })
    expect(markup).toContain(`href="${reference.tableUrl}"`)
  })

  it('shows the source as text when there is no reference', () => {
    expect(render({ status: 'success', series })).not.toContain('source-link')
  })
})
