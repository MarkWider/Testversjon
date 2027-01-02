// Norwegian trends for the theme pages (DEC-026): the same table and selection
// as the checked fact on the page (services/facts.ts), for every year SSB has.
import type { SsbIndicatorSpec } from './ssb'

const YEAR = /^\d{4}$/

/** Amounts in current kroner grow with prices alone, so these are shown against GDP (DEC-028). */
const SHARE_OF_GDP = {
  indicator: 'gdp_current',
  calculation: '100 × beløpet / BNP i løpende priser',
  divisor: 'BNP, markedsverdi, løpende priser, SSB tabell 09189',
} as const

export const SSB_TRENDS: Record<string, SsbIndicatorSpec> = {
  trend_arbeid_og_privatokonomi: {
    tableId: '05111', contentsCode: 'Prosent', selection: { ArbStyrkStatus: '2', Kjonn: '0', Alder: '15-74' },
    measuringType: 'Average', refPeriod: 'Løpende referanseuker', periodPattern: YEAR, firstPeriod: '1972',
    title: 'Arbeidsledighet, 15–74 år', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  trend_bolig: {
    tableId: '14068', contentsCode: 'Leier', selection: { HusholdType: '00' },
    measuringType: 'Average', refPeriod: 'Datainnsamling mellom januar og mai', periodPattern: YEAR, firstPeriod: '2011',
    title: 'Husholdninger som leier', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  trend_utdanning: {
    tableId: '08921', contentsCode: 'PersonPros', selection: { Region: '0', Kjonn: '0', Alder: '00000', UtdanNivaa: '03a' },
    measuringType: 'Average', refPeriod: '01.10.', periodPattern: YEAR, firstPeriod: '1980',
    title: 'Kort høyere utdanning', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  trend_utdanning_lang: {
    tableId: '08921', contentsCode: 'PersonPros', selection: { Region: '0', Kjonn: '0', Alder: '00000', UtdanNivaa: '04a' },
    measuringType: 'Average', refPeriod: '01.10.', periodPattern: YEAR, firstPeriod: '1980',
    title: 'Lang høyere utdanning', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  trend_helse_og_omsorg: {
    tableId: '05375', contentsCode: 'Levetid', selection: { Kjonn: '2', Alder: '000' },
    measuringType: 'Flow', refPeriod: 'År', periodPattern: YEAR, firstPeriod: '1986',
    title: 'Forventet levealder, kvinner', unit: { code: 'år', display: 'number', decimals: 2 },
  },
  trend_helse_og_omsorg_menn: {
    tableId: '05375', contentsCode: 'Levetid', selection: { Kjonn: '1', Alder: '000' },
    measuringType: 'Flow', refPeriod: 'År', periodPattern: YEAR, firstPeriod: '1986',
    title: 'Forventet levealder, menn', unit: { code: 'år', display: 'number', decimals: 2 },
  },
  trend_kultur_og_fritid: {
    tableId: '11817', contentsCode: 'KOSbesokkinosaml0000', selection: { KOKkommuneregion0000: 'EAK' },
    measuringType: 'Flow', refPeriod: '31.12', periodPattern: YEAR, firstPeriod: '2015',
    title: 'Kinobesøk', unit: { code: 'besøk', display: 'number', decimals: 0 },
  },
  trend_bedrifter_og_naringer: {
    tableId: '09694', contentsCode: 'Konkursar', selection: {},
    measuringType: 'Flow', refPeriod: '01.01.-31.12.', periodPattern: YEAR, firstPeriod: '1980',
    title: 'Åpnede konkurser', unit: { code: 'konkurser', display: 'number', decimals: 0 },
  },
  trend_handel_med_utlandet: {
    tableId: '09189', contentsCode: 'Priser', selection: { Makrost: 'eks.nrtot' },
    measuringType: 'Flow', refPeriod: '31.12.', periodPattern: YEAR, firstPeriod: '1970',
    per: SHARE_OF_GDP,
    title: 'Eksport i prosent av BNP', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  trend_teknologi_og_innovasjon: {
    tableId: '13509', contentsCode: 'FoUutgifter', selection: { Sektor: '0', Utgiftsart: '0' },
    measuringType: 'Flow', refPeriod: '31.12.', periodPattern: YEAR, firstPeriod: '1970',
    per: SHARE_OF_GDP,
    title: 'Forskning og utvikling i prosent av BNP', unit: { code: 'prosent', display: 'percent', decimals: 2 },
  },
  trend_transport_og_infrastruktur: {
    tableId: '07849', contentsCode: 'Personbil1', selection: { Region: '0', DrivstoffType: '5' },
    measuringType: 'Stock', refPeriod: '31. desember', periodPattern: YEAR, firstPeriod: '2008',
    title: 'Elektriske personbiler', unit: { code: 'personbiler', display: 'number', decimals: 0 },
  },
  trend_skatter_og_avgifter: {
    tableId: '14668', contentsCode: 'Belop', selection: { Art: 'A21', Sektor: 'C_OFF' },
    measuringType: 'Flow', refPeriod: '31.12.', periodPattern: YEAR, firstPeriod: '1995',
    per: SHARE_OF_GDP,
    title: 'Merverdiavgift i prosent av BNP', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  trend_velferdsordninger: {
    tableId: '14669', contentsCode: 'Belop', selection: { Sektor: 'C_OFF', Art: 'E', Formaal: '10' },
    measuringType: 'Flow', refPeriod: '31.12.', periodPattern: YEAR, firstPeriod: '1995',
    per: SHARE_OF_GDP,
    title: 'Sosial beskyttelse i prosent av BNP', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  trend_kommuner_og_tjenester: {
    tableId: '14669', contentsCode: 'Belop', selection: { Sektor: '6500', Art: 'E', Formaal: '0' },
    measuringType: 'Flow', refPeriod: '31.12.', periodPattern: YEAR, firstPeriod: '1995',
    per: SHARE_OF_GDP,
    title: 'Kommunesektorens utgifter i prosent av BNP', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  trend_demokrati_og_deltakelse: {
    tableId: '11590', contentsCode: 'Deltakelse', selection: { Kjonn: '0' },
    measuringType: 'Stock', refPeriod: 'Valgdagen', periodPattern: YEAR, firstPeriod: '1829',
    title: 'Valgdeltakelse ved stortingsvalg', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  },
  trend_trygghet_og_beredskap: {
    tableId: '08484', contentsCode: 'AnmeldteLovbrudd', selection: { LovbruddKrim: '1AAAAA-9ZZZZz' },
    measuringType: 'Flow', refPeriod: '31.12.', periodPattern: YEAR, firstPeriod: '2003',
    title: 'Anmeldte lovbrudd', unit: { code: 'anmeldte lovbrudd', display: 'number', decimals: 0 },
  },
  trend_energi_og_kraft: {
    tableId: '08307', contentsCode: 'ProdTotal', selection: {},
    measuringType: 'Flow', refPeriod: 'Hele kalenderåret', periodPattern: YEAR, firstPeriod: '1950',
    title: 'Produksjon av elektrisk kraft', unit: { code: 'GWh', display: 'number', decimals: 0 },
  },
  trend_olje_og_gass: {
    tableId: '11561', contentsCode: 'EnergibalansenGWh', selection: { Energibalanse: 'EB01', EnergiProdukt: 'EP030' },
    measuringType: 'Flow', refPeriod: '31.12.', periodPattern: YEAR, firstPeriod: '1990',
    title: 'Produksjon av naturgass', unit: { code: 'GWh', display: 'number', decimals: 0 },
  },
  trend_natur_og_arealbruk: {
    tableId: '08936', contentsCode: 'VernetAreal', selection: { Region: '0', VerneOmrader: '0' },
    measuringType: 'Stock', refPeriod: '31.12', periodPattern: YEAR, firstPeriod: '2018',
    title: 'Vernet areal på land', unit: { code: 'km²', display: 'number', decimals: 0 },
  },
  trend_ressursbruk_og_avfall: {
    tableId: '10513', contentsCode: 'Avfall', selection: { AvfallsBehand: '00', AvfallsType: '00c' },
    measuringType: 'Flow', refPeriod: '31.12.', periodPattern: YEAR, firstPeriod: '2012',
    title: 'Avfall til behandling', unit: { code: '1 000 tonn', display: 'number', decimals: 0 },
  },
}
