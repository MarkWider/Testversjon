// Which charts each theme page shows, in order, with the question they answer.
import { ECONOMY_MENU } from './economyMenu'
import type { IndicatorId } from './indicators'

export interface TopicChart {
  /** Used in the address: ?graf=key */
  readonly key: string
  readonly indicator: IndicatorId
  readonly label: string
  readonly question: string
  readonly intro: string
}

const economy = (indicator: (typeof ECONOMY_MENU.items)[number]['id'], key: string, question: string, intro: string): TopicChart => ({
  key, indicator, question, intro, label: ECONOMY_MENU.items.find((item) => item.id === indicator)!.label,
})

/** Keyed by topic slug: SSB for the Norwegian trend, Eurostat for comparisons (DEC-026). */
export const TOPIC_CHARTS: Partial<Record<string, readonly TopicChart[]>> = {
  'arbeid-og-privatokonomi': [
    { key: 'sysselsetting', indicator: 'employment_rate', label: 'Sysselsetting', question: 'Hvor stor andel er i jobb?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'sysselsetting-land', indicator: 'land_sysselsetting', label: 'Jobb: andre land', question: 'Er flere i jobb i Norge enn ellers?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
    { key: 'utvikling', indicator: 'trend_arbeid_og_privatokonomi', label: 'Ledighet', question: 'Hvor mange er arbeidsledige?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'land_arbeid_og_privatokonomi', label: 'Ledighet: andre land', question: 'Er arbeidsledigheten høy i Norge?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
    { key: 'inntekt', indicator: 'median_income_real', label: 'Inntekt', question: 'Har husholdningene fått bedre råd?', intro: 'Medianinntekt etter skatt fra SSB, justert for prisvekst av oss.' },
    { key: 'ulikhet', indicator: 'land_ulikhet', label: 'Ulikhet', question: 'Hvor jevnt er inntektene fordelt?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
    { key: 'unge', indicator: 'land_unge_utenfor', label: 'Unge utenfor', question: 'Hvor mange unge står utenfor?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  'bolig': [
    { key: 'priser', indicator: 'housing_price_real', label: 'Boligpriser', question: 'Hvor mye dyrere er boligene blitt?', intro: 'SSBs boligprisindeks justert for den generelle prisveksten av oss.' },
    { key: 'bokostnader', indicator: 'land_boligkostnader', label: 'Høye bokostnader', question: 'Hvor mange bruker mye av inntekten på å bo?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
    { key: 'trangboddhet', indicator: 'land_trangboddhet', label: 'Trangboddhet', question: 'Hvor mange bor trangt?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
    { key: 'utvikling', indicator: 'trend_bolig', label: 'Leie i Norge', question: 'Hvor mange leier bolig?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'land_bolig', label: 'Leie: andre land', question: 'Leier vi mer enn andre?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  'utdanning': [
    { key: 'utvikling', indicator: 'trend_utdanning', label: 'Kort utdanning', question: 'Hvor mange har høyere utdanning?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'lang', indicator: 'trend_utdanning_lang', label: 'Lang utdanning', question: 'Hvor mange har høyere utdanning?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'land_utdanning', label: 'Sammenlign land', question: 'Har vi mer utdanning enn andre?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  'helse-og-omsorg': [
    { key: 'utvikling', indicator: 'trend_helse_og_omsorg', label: 'Kvinner', question: 'Hvor lenge lever vi?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'menn', indicator: 'trend_helse_og_omsorg_menn', label: 'Menn', question: 'Hvor lenge lever vi?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'land_helse_og_omsorg', label: 'Sammenlign land', question: 'Lever vi lenger enn andre?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  'kultur-og-fritid': [
    { key: 'utvikling', indicator: 'trend_kultur_og_fritid', label: 'Utvikling i Norge', question: 'Går vi fortsatt på kino?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'land_kultur_og_fritid', label: 'Sammenlign land', question: 'Hvor mange jobber med kultur?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  'bedrifter-og-naringer': [
    { key: 'utvikling', indicator: 'trend_bedrifter_og_naringer', label: 'Utvikling i Norge', question: 'Hvor mange går konkurs?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'land_bedrifter_og_naringer', label: 'Sammenlign land', question: 'Øker konkursene mer enn i andre land?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  'handel-med-utlandet': [
    { key: 'utvikling', indicator: 'trend_handel_med_utlandet', label: 'Utvikling i Norge', question: 'Hvor mye selger vi til utlandet?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'land_handel_med_utlandet', label: 'Sammenlign land', question: 'Hvor avhengige er vi av eksport?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  'teknologi-og-innovasjon': [
    { key: 'utvikling', indicator: 'trend_teknologi_og_innovasjon', label: 'Utvikling i Norge', question: 'Hvor mye bruker vi på forskning?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'land_teknologi_og_innovasjon', label: 'Sammenlign land', question: 'Bruker vi mer på forskning enn andre?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  'transport-og-infrastruktur': [
    { key: 'utvikling', indicator: 'trend_transport_og_infrastruktur', label: 'Utvikling i Norge', question: 'Hvor mange elbiler finnes det?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'land_transport_og_infrastruktur', label: 'Sammenlign land', question: 'Har vi flere elbiler enn andre?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  'skatter-og-avgifter': [
    { key: 'utvikling', indicator: 'trend_skatter_og_avgifter', label: 'Utvikling i Norge', question: 'Hvor mye får det offentlige inn i moms?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'land_skatter_og_avgifter', label: 'Sammenlign land', question: 'Betaler vi mer moms enn andre?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  'velferdsordninger': [
    { key: 'utvikling', indicator: 'trend_velferdsordninger', label: 'Utvikling i Norge', question: 'Hvor mye går til sosial beskyttelse?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'land_velferdsordninger', label: 'Sammenlign land', question: 'Bruker vi mer på velferd enn andre?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  'kommuner-og-tjenester': [
    { key: 'utvikling', indicator: 'trend_kommuner_og_tjenester', label: 'Utvikling i Norge', question: 'Hvor mye bruker kommunene?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'land_kommuner_og_tjenester', label: 'Sammenlign land', question: 'Hvor stor er kommunesektoren?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  'demokrati-og-deltakelse': [
    { key: 'utvikling', indicator: 'trend_demokrati_og_deltakelse', label: 'Utvikling i Norge', question: 'Hvor mange stemmer?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå. Eurostat har ikke valgdeltakelse, så temaet har ingen sammenligning mellom land.' },
  ],
  'trygghet-og-beredskap': [
    { key: 'utvikling', indicator: 'trend_trygghet_og_beredskap', label: 'Utvikling i Norge', question: 'Hvor mange lovbrudd blir anmeldt?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'land_trygghet_og_beredskap', label: 'Sammenlign land', question: 'Er det tryggere her enn i andre land?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  'energi-og-kraft': [
    { key: 'utvikling', indicator: 'trend_energi_og_kraft', label: 'Utvikling i Norge', question: 'Hvor mye strøm produserer vi?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'land_energi_og_kraft', label: 'Sammenlign land', question: 'Hvor fornybar er strømmen?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  'olje-og-gass': [
    { key: 'utvikling', indicator: 'trend_olje_og_gass', label: 'Utvikling i Norge', question: 'Hvor mye gass produserer vi?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'land_olje_og_gass', label: 'Sammenlign land', question: 'Hvor stor gassprodusent er Norge?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  'natur-og-arealbruk': [
    { key: 'utvikling', indicator: 'trend_natur_og_arealbruk', label: 'Utvikling i Norge', question: 'Hvor mye natur er vernet?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'land_natur_og_arealbruk', label: 'Sammenlign land', question: 'Verner vi mer natur enn andre?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  'ressursbruk-og-avfall': [
    { key: 'utvikling', indicator: 'trend_ressursbruk_og_avfall', label: 'Utvikling i Norge', question: 'Hvor mye avfall behandles?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'land_ressursbruk_og_avfall', label: 'Sammenlign land', question: 'Kaster vi mer enn andre?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  'offentlig-okonomi': [
    { key: 'helse', indicator: 'health_expenditure_share', label: 'Helsens andel', question: 'Hvor stor andel av offentlige utgifter går til helse?', intro: 'Andelen er beregnet av oss fra SSBs tall for hele offentlig forvaltning. Begge beløpene står under grafen.' },
    { key: 'land', indicator: 'land_offentlig_okonomi', label: 'Sammenlign land', question: 'Går mer til helse i Norge enn i andre land?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  'klima-og-utslipp': [
    { key: 'utslipp', indicator: 'greenhouse_gas_emissions', label: 'Klimagassutslipp', question: 'Hvordan har norske klimagassutslipp endret seg siden 1990?', intro: 'Utslipp i tusen tonn CO2-ekvivalenter, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'land_klima_og_utslipp', label: 'Sammenlign land', question: 'Slipper vi ut mer enn andre?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  befolkning: [
    { key: 'norge', indicator: 'population_total', label: 'Norge', question: 'Hvor mange bor i Norge?', intro: 'Folketallet 1. januar hvert år, fra Statistisk sentralbyrå.' },
    { key: 'land', indicator: 'population_growth', label: 'Sammenlign land', question: 'Vokser Norge raskere enn andre land?', intro: 'Årlig vekst i prosent, beregnet av oss fra Eurostats folketall. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
  ],
  'norsk-okonomi': [
    economy('gdp_per_capita', 'bnp', 'Hvor mye verdi skaper Norge per innbygger?', 'BNP per innbygger fra Eurostat, justert for forskjeller i prisnivå slik at landene kan sammenlignes. Velg land under grafvalgene.'),
    { key: 'konsum', indicator: 'land_konsum', label: 'Forbruk', question: 'Hvor mye forbruker vi per person?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
    { key: 'vekst', indicator: 'mainland_growth', label: 'Vekst fastland', question: 'Vokser økonomien utenom olje og gass?', intro: 'Utviklingen i Norge, fra Statistisk sentralbyrå.' },
    { key: 'vekstland', indicator: 'land_vekst', label: 'Vekst: andre land', question: 'Vokser Norge raskere enn andre?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
    { key: 'produktivitet', indicator: 'land_produktivitet', label: 'Produktivitet', question: 'Får vi mer ut av hver arbeidstime?', intro: 'Norge sammenlignet med andre land, med tall fra Eurostat. Sverige og Danmark vises fra start; velg flere under grafvalgene.' },
    economy('cpi_annual_total', 'kpi', 'Hvor mye har prisene steget?', 'Konsumprisindeksen viser prisnivået som årsgjennomsnitt. Nivået og den årlige prisveksten er to forskjellige tall.'),
    { key: 'prisvekst', indicator: 'land_prisvekst', label: 'Prisvekst i andre land', question: 'Stiger prisene raskere i Norge?', intro: 'Årlig prisvekst etter EUs harmoniserte indeks, fra Eurostat.' },
  ],
}

export const chartFor = (topic: string, key: string | null) =>
  TOPIC_CHARTS[topic]?.find((chart) => chart.key === key) ?? TOPIC_CHARTS[topic]?.[0]
