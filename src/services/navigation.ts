// The one list of areas and topics (docs/NAVIGATION.md, DEC-014). The header,
// the mobile menu, the front page and the overview pages all read from here.

export interface Topic {
  readonly slug: string
  readonly name: string
  /** What the topic page covers. */
  readonly covers: string
  /** False shows «Kommer» and no link. */
  readonly ready: boolean
}

export interface Area {
  readonly slug: string
  readonly name: string
  readonly tagline: string
  /** Front page card. */
  readonly headline: string
  readonly teaser: string
  /** File name in public/design/temaikoner-*. */
  readonly icon: string
  /** File name in public/bilder. AI-generated illustration. */
  readonly image: string
  /** CSS custom property with the theme colour. */
  readonly color: string
  readonly topics: readonly Topic[]
}

const topic = (slug: string, name: string, covers: string, ready = false): Topic => ({ slug, name, covers, ready })

export const AREAS: readonly Area[] = [
  {
    slug: 'mennesker-og-hverdag',
    name: 'Mennesker og hverdag',
    tagline: 'Hvem vi er, og hvordan vi lever',
    headline: 'Et Norge i forandring',
    teaser: 'Befolkning, arbeid, bolig og livet i hverdagen.',
    icon: 'befolkning',
    image: 'mennesker',
    color: '--tema-folk',
    topics: [
      topic('befolkning', 'Befolkning', 'Folketall, alder, fødsler, flytting, innvandring og integrering.', true),
      topic('arbeid-og-privatokonomi', 'Arbeid og privatøkonomi', 'Sysselsetting, ledighet, lønn, kjøpekraft, gjeld, sparing, ulikhet og utenforskap.'),
      topic('bolig', 'Bolig', 'Boligpriser, husleie, bokostnader, eie og leie, boligbygging og boforhold.'),
      topic('utdanning', 'Utdanning', 'Barnehage, skole, videregående, fagutdanning, høyere utdanning og kompetanse.'),
      topic('helse-og-omsorg', 'Helse og omsorg', 'Folkehelse, levealder, psykisk helse, helsehjelp og eldreomsorg.'),
      topic('kultur-og-fritid', 'Kultur og fritid', 'Kulturtilbud, idrett, frivillighet, mediebruk og sosial deltakelse.'),
    ],
  },
  {
    slug: 'okonomi-og-naringsliv',
    name: 'Økonomi og næringsliv',
    tagline: 'Hvordan Norge skaper verdier',
    headline: 'Hva skal vi leve av?',
    teaser: 'Verdiskaping, priser, næringsliv og handel.',
    icon: 'okonomi',
    image: 'okonomi',
    color: '--tema-okonomi',
    topics: [
      topic('norsk-okonomi', 'Norsk økonomi', 'BNP, Fastlands-Norge, vekst, produktivitet, investeringer og prisutvikling.', true),
      topic('bedrifter-og-naringer', 'Bedrifter og næringer', 'Næringssammensetning, etableringer, konkurser, lønnsomhet og arbeidsplasser.'),
      topic('handel-med-utlandet', 'Handel med utlandet', 'Eksport, import, handelspartnere og handelsbalanse.'),
      topic('teknologi-og-innovasjon', 'Teknologi og innovasjon', 'Forskning, utvikling, digitalisering og nye virksomheter.'),
      topic('transport-og-infrastruktur', 'Transport og infrastruktur', 'Vei, jernbane, kollektivtransport, godstransport og digital infrastruktur.'),
    ],
  },
  {
    slug: 'stat-og-samfunn',
    name: 'Stat og samfunn',
    tagline: 'Hvordan fellesskapet styres og finansieres',
    headline: 'Hva deler vi på?',
    teaser: 'Offentlig økonomi, skatter, velferd og demokrati.',
    icon: 'stat',
    image: 'samfunn',
    color: '--tema-stat',
    topics: [
      topic('offentlig-okonomi', 'Offentlig økonomi', 'Statsbudsjettet, offentlige inntekter og utgifter, Oljefondet og økonomisk handlingsrom.'),
      topic('skatter-og-avgifter', 'Skatter og avgifter', 'Personskatt, selskapsskatt, formuesskatt, merverdiavgift og øvrige avgifter.'),
      topic('velferdsordninger', 'Velferdsordninger', 'Pensjon, sykepenger, uføretrygd, dagpenger og familieytelser.'),
      topic('kommuner-og-tjenester', 'Kommuner og offentlige tjenester', 'Kommuneøkonomi, bemanning, ressursbruk og forskjeller i tjenestetilbud.'),
      topic('demokrati-og-deltakelse', 'Demokrati og deltakelse', 'Valg, representasjon, tillit, åpenhet og deltakelse.'),
      topic('trygghet-og-beredskap', 'Trygghet og beredskap', 'Kriminalitet, politi, rettsvesen, samfunnssikkerhet og forsvar.'),
    ],
  },
  {
    slug: 'natur-og-energi',
    name: 'Natur og energi',
    tagline: 'Naturressursene våre og hvordan vi forvalter dem',
    headline: 'Naturen i endring',
    teaser: 'Utslipp, energi og ressursene vi forvalter.',
    icon: 'natur',
    image: 'natur',
    color: '--tema-natur',
    topics: [
      topic('energi-og-kraft', 'Energi og kraft', 'Kraftproduksjon, strømpriser, energibruk, strømnett og forsyningssikkerhet.'),
      topic('olje-og-gass', 'Olje og gass', 'Produksjon, reserver, investeringer og aktivitet på sokkelen.'),
      topic('klima-og-utslipp', 'Klima og utslipp', 'Utslipp, utslippskilder, klimaavtrykk og utvikling mot klimamål.'),
      topic('natur-og-arealbruk', 'Natur og arealbruk', 'Naturmangfold, vern, nedbygging, jordbruk, skog og hav.'),
      topic('ressursbruk-og-avfall', 'Ressursbruk og avfall', 'Materialforbruk, avfall, gjenvinning og sirkulær økonomi.'),
    ],
  },
]

export const findArea = (slug: string) => AREAS.find((area) => area.slug === slug)
export const areaPath = (area: Area) => `#/${area.slug}`
export const topicPath = (area: Area, item: Topic) => `#/${area.slug}/${item.slug}`
