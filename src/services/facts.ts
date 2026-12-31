// One checked fact for each of the 18 theme pages without a chart (task F,
// docs/POC-ROADMAP.md). The numbers are stored here and do not update
// themselves: change value, period, link and check date together
// (docs/sources/README.md, rule 5). `pnpm test:live` compares every value
// with SSB.
import type { SourceReference } from '../contracts/indicator'

export interface Fact {
  /** Topic slug in navigation.ts. */
  readonly topic: string
  readonly question: string
  readonly statement: string
  /** What the number measures, in plain words. */
  readonly explanation: string
  /** What the reader must not conclude from it. */
  readonly caveat: string
  /** The period the numbers are for. */
  readonly period: string
  /** The numbers in the statement, in SSB's unit and in the order of the query. */
  readonly values: readonly number[]
  readonly unit: string
  readonly tableId: string
  /** The exact selection in the table. */
  readonly query: Readonly<Record<string, string>>
  /** When a person or test last compared the values with SSB (ISO date). */
  readonly checked: string
}

const CHECKED = '2026-12-31'
const fact = (topic: string, tableId: string, query: Record<string, string>, period: string, unit: string, values: number[], question: string, statement: string): Fact =>
  ({ topic, tableId, query, period, unit, values, question, statement, ...TEXTS[topic], checked: CHECKED })

/** Explanation and reservation per topic. */
const TEXTS: Record<string, { explanation: string; caveat: string }> = {
  'arbeid-og-privatokonomi': { explanation: 'Arbeidsledige er de som er uten arbeid, har søkt jobb og kan begynne. Arbeidsstyrken er de sysselsatte og de ledige.', caveat: 'Tallet kommer fra en utvalgsundersøkelse, og måten å måle på ble endret i 2006 og 2021. NAVs tall over registrerte ledige er noe annet.' },
  'bolig': { explanation: 'Andelen viser hvor mange husholdninger som leier, av alle husholdninger.', caveat: 'Andelen husholdninger er ikke det samme som andelen personer, og den varierer mye med alder og bosted.' },
  'utdanning': { explanation: 'Kort høyere utdanning er til og med fire år, lang er mer enn fire år.', caveat: 'Fagskole og videregående opplæring er ikke med i disse to andelene.' },
  'helse-og-omsorg': { explanation: 'Forventet levealder er hvor mange år et nyfødt barn ville levd hvis dødeligheten i året holdt seg uendret.', caveat: 'Tallet er ikke en spådom om hvor gammel et barn født dette året faktisk blir.' },
  'kultur-og-fritid': { explanation: 'Ett besøk er én billett til én forestilling.', caveat: 'Tallet viser ikke hvor mange forskjellige personer som gikk på kino.' },
  'bedrifter-og-naringer': { explanation: 'En konkurs åpnes av retten når en virksomhet eller person ikke kan betale gjelden sin.', caveat: 'Antallet sier ikke hvor store virksomhetene var eller hvor mange som mistet jobben.' },
  'handel-med-utlandet': { explanation: 'Eksport er varer og tjenester solgt til utlandet.', caveat: 'Beløpet er i løpende priser. Store endringer kan skyldes priser på olje og gass og valutakurs, ikke bare mengde.' },
  'teknologi-og-innovasjon': { explanation: 'Forskning og utvikling i næringslivet, instituttene og universitetene og høgskolene.', caveat: '2024 er det siste året med publiserte tall. Utgifter sier ikke hva forskningen har gitt.' },
  'transport-og-infrastruktur': { explanation: 'Personbiler registrert med elektrisitet som drivstoff.', caveat: 'Ladbare hybrider er ikke med. Fra 2025 plasseres leasede biler hos leietakeren.' },
  'skatter-og-avgifter': { explanation: 'Merverdiavgiften (moms) legges på salg av de fleste varer og tjenester.', caveat: 'Beløpet er i løpende priser, så en økning inneholder prisvekst.' },
  'velferdsordninger': { explanation: 'Sosial beskyttelse er en internasjonal formålsgruppe som blant annet omfatter pensjon, sykdom og uførhet, familie og arbeidsledighet.', caveat: 'Gruppen er bredere enn trygdeutbetalinger, og helseutgifter er ikke med.' },
  'kommuner-og-tjenester': { explanation: 'Kommuneforvaltningen omfatter kommuner og fylkeskommuner.', caveat: 'Totalen viser ikke forskjeller mellom kommunene eller hvor gode tjenestene er.' },
  'demokrati-og-deltakelse': { explanation: 'Andelen av de stemmeberettigede som stemte.', caveat: 'Tallet sier ikke hvorfor folk stemte eller lot være.' },
  'trygghet-og-beredskap': { explanation: 'Lovbrudd som er anmeldt til politiet i løpet av året.', caveat: 'Endringer kan skyldes anmeldelser og politiets prioriteringer, ikke bare antall lovbrudd.' },
  'energi-og-kraft': { explanation: 'All elektrisk kraft produsert i Norge i løpet av året.', caveat: 'Produksjonen varierer mye med nedbør og vind. Den er ikke det samme som forbruket.' },
  'olje-og-gass': { explanation: 'Produksjonen av naturgass målt som energiinnhold.', caveat: 'Olje og andre væsker fra sokkelen er ikke med i tallet.' },
  'natur-og-arealbruk': { explanation: 'Areal på land som er vernet etter naturvernlovgivningen.', caveat: 'Tallet inkluderer Svalbard, og sier ikke noe om naturen utenfor verneområdene.' },
  'ressursbruk-og-avfall': { explanation: 'Avfall som ble levert til behandling i Norge, etter SSBs avfallsregnskap.', caveat: 'Forurensede masser er ikke med. Mengden sier ikke hvor mye som gjenvinnes.' },
}

export const FACTS: readonly Fact[] = [
  fact('arbeid-og-privatokonomi', '05111', { ArbStyrkStatus: '2', Kjonn: '0', Alder: '15-74', ContentsCode: 'Prosent', Tid: '2025' }, '2025', 'prosent', [4.5],
    'Hvor mange er arbeidsledige?', 'I 2025 var 4,5 % av arbeidsstyrken i alderen 15–74 år arbeidsledige, ifølge arbeidskraftundersøkelsen.'),
  fact('bolig', '14068', { HusholdType: '00', ContentsCode: 'Leier', Tid: '2025' }, '2025', 'prosent', [25.6],
    'Hvor mange leier bolig?', 'I 2025 leide 25,6 % av husholdningene boligen sin.'),
  fact('utdanning', '08921', { Region: '0', Kjonn: '0', Alder: '00000', UtdanNivaa: '03a,04a', ContentsCode: 'PersonPros', Tid: '2025' }, '2025', 'prosent', [25.3, 13],
    'Hvor mange har høyere utdanning?', 'I 2025 hadde 25,3 % av alle på 16 år og over kort universitets- eller høgskoleutdanning, og 13,0 % hadde lang.'),
  fact('helse-og-omsorg', '05375', { Kjonn: '2,1', Alder: '000', ContentsCode: 'Levetid', Tid: '2025' }, '2025', 'år', [84.85, 81.61],
    'Hvor lenge lever vi?', 'Forventet levealder ved fødselen var 84,85 år for kvinner og 81,61 år for menn i 2025.'),
  fact('kultur-og-fritid', '11817', { KOKkommuneregion0000: 'EAK', ContentsCode: 'KOSbesokkinosaml0000', Tid: '2025' }, '2025', 'besøk', [8366031],
    'Går vi fortsatt på kino?', 'I 2025 var det 8 366 031 kinobesøk i Norge.'),
  fact('bedrifter-og-naringer', '09694', { ContentsCode: 'Konkursar', Tid: '2025' }, '2025', 'konkurser', [4245],
    'Hvor mange går konkurs?', 'I 2025 ble det åpnet 4 245 konkurser.'),
  fact('handel-med-utlandet', '09189', { Makrost: 'eks.nrtot', ContentsCode: 'Priser', Tid: '2025' }, '2025', 'mill. kr, løpende priser', [2507343],
    'Hvor mye selger vi til utlandet?', 'I 2025 eksporterte Norge varer og tjenester for 2 507 343 millioner kroner.'),
  fact('teknologi-og-innovasjon', '13509', { Sektor: '0', Utgiftsart: '0', ContentsCode: 'FoUutgifter', Tid: '2024' }, '2024', 'mill. kr, løpende priser', [94441],
    'Hvor mye bruker vi på forskning?', 'I 2024 ble det brukt 94 441 millioner kroner på forskning og utvikling i Norge.'),
  fact('transport-og-infrastruktur', '07849', { Region: '0', DrivstoffType: '5', ContentsCode: 'Personbil1', Tid: '2025' }, '2025', 'personbiler', [945182],
    'Hvor mange elbiler finnes det?', 'I 2025 var det registrert 945 182 elektriske personbiler.'),
  fact('skatter-og-avgifter', '14668', { Art: 'A21', Sektor: 'C_OFF', ContentsCode: 'Belop', Tid: '2025' }, '2025', 'mill. kr, løpende priser', [405300],
    'Hvor mye får det offentlige inn i moms?', 'I 2025 ga merverdiavgiften offentlig forvaltning 405 300 millioner kroner.'),
  fact('velferdsordninger', '14669', { Sektor: 'C_OFF', Art: 'E', Formaal: '10', ContentsCode: 'Belop', Tid: '2025' }, '2025', 'mill. kr, løpende priser', [1049435],
    'Hvor mye går til sosial beskyttelse?', 'I 2025 brukte offentlig forvaltning 1 049 435 millioner kroner på sosial beskyttelse, blant annet trygd og pensjon.'),
  fact('kommuner-og-tjenester', '14669', { Sektor: '6500', Art: 'E', Formaal: '0', ContentsCode: 'Belop', Tid: '2025' }, '2025', 'mill. kr, løpende priser', [860137],
    'Hvor mye bruker kommunene?', 'I 2025 var de samlede utgiftene i kommuneforvaltningen 860 137 millioner kroner.'),
  fact('demokrati-og-deltakelse', '11590', { Kjonn: '0', ContentsCode: 'Deltakelse', Tid: '2025' }, '2025', 'prosent', [80],
    'Hvor mange stemmer?', 'Valgdeltakelsen ved stortingsvalget i 2025 var 80,0 %.'),
  fact('trygghet-og-beredskap', '08484', { LovbruddKrim: '1AAAAA-9ZZZZz', ContentsCode: 'AnmeldteLovbrudd', Tid: '2025' }, '2025', 'anmeldte lovbrudd', [348508],
    'Hvor mange lovbrudd blir anmeldt?', 'I 2025 ble 348 508 lovbrudd anmeldt. Tallet sier ikke hvor mange lovbrudd som faktisk ble begått.'),
  fact('energi-og-kraft', '08307', { ContentsCode: 'ProdTotal', Tid: '2025' }, '2025', 'GWh', [161793],
    'Hvor mye strøm produserer vi?', 'I 2025 produserte Norge 161 793 GWh elektrisk kraft.'),
  fact('olje-og-gass', '11561', { Energibalanse: 'EB01', EnergiProdukt: 'EP030', ContentsCode: 'EnergibalansenGWh', Tid: '2025' }, '2025', 'GWh', [1243782],
    'Hvor mye gass produserer vi?', 'I 2025 tilsvarte produksjonen av naturgass 1 243 782 GWh.'),
  fact('natur-og-arealbruk', '08936', { Region: '0', VerneOmrader: '0', ContentsCode: 'VernetAreal', Tid: '2025' }, '2025', 'km² på land', [99416.44],
    'Hvor mye natur er vernet?', 'I 2025 var 99 416 km² på land vernet, Svalbard medregnet.'),
  fact('ressursbruk-og-avfall', '10513', { AvfallsBehand: '00', AvfallsType: '00c', ContentsCode: 'Avfall', Tid: '2025' }, '2025', '1 000 tonn', [11357],
    'Hvor mye avfall behandles?', 'I 2025 ble 11 357 tusen tonn avfall behandlet, forurensede masser ikke medregnet.'),
]

const API = 'https://data.ssb.no/api/pxwebapi/v2'

/** The request for a fact's numbers; the reader's link uses the same selection. */
export function factDataUrl(item: Fact, outputFormat: 'html' | 'json-stat2' = 'html') {
  const params = new URLSearchParams({ lang: 'no', outputFormat })
  for (const [dimension, code] of Object.entries(item.query)) params.set(`valuecodes[${dimension}]`, code)
  return `${API}/tables/${item.tableId}/data?${params.toString()}`
}

export function factReference(item: Fact): SourceReference {
  return {
    publisher: 'Statistisk sentralbyrå',
    tableId: item.tableId,
    linkText: `SSB, tabell ${item.tableId}`,
    tableUrl: `https://www.ssb.no/statbank/table/${item.tableId}/`,
    dataUrl: factDataUrl(item),
    licenseUrl: 'https://www.ssb.no/diverse/lisens',
  }
}
