# Temasidene: trend fra SSB og sammenligning fra Eurostat

Kildenotat for DEC-026. Kontrollert mot begge API-ene 31. desember 2026.

Hver temaside viser utviklingen i Norge med SSB-tall og sammenligner med andre
land med Eurostat-tall. **De to grafene måler ofte ikke helt det samme.**
Forbeholdet ved grafen sier hva som skiller dem (`src/components/indicatorTexts.ts`).

## SSB-trender (`src/adapters/ssbTrends.ts`)

Samme tabell og utvalg som det kontrollerte utdraget på siden.

| Indikator | SSB-tabell | Første år |
|---|---|---:|
| Arbeidsledighet, 15–74 år | 05111 | 1972 |
| Husholdninger som leier | 14068 | 2011 |
| Kort høyere utdanning | 08921 | 1980 |
| Lang høyere utdanning | 08921 | 1980 |
| Forventet levealder, kvinner | 05375 | 1986 |
| Forventet levealder, menn | 05375 | 1986 |
| Kinobesøk | 11817 | 2015 |
| Åpnede konkurser | 09694 | 1980 |
| Eksport av varer og tjenester | 09189 | 1970 |
| Utgifter til forskning og utvikling | 13509 | 1970 |
| Elektriske personbiler | 07849 | 2008 |
| Merverdiavgift til det offentlige | 14668 | 1995 |
| Utgifter til sosial beskyttelse | 14669 | 1995 |
| Utgifter i kommuneforvaltningen | 14669 | 1995 |
| Valgdeltakelse ved stortingsvalg | 11590 | 1829 |
| Anmeldte lovbrudd | 08484 | 2003 |
| Produksjon av elektrisk kraft | 08307 | 1950 |
| Produksjon av naturgass | 11561 | 1990 |
| Vernet areal på land | 08936 | 2018 |
| Avfall til behandling | 10513 | 2012 |

## Eurostat-sammenligninger (`src/adapters/eurostat.ts`)

Leseren kan velge blant landene datasettet har tall for. Norge, Sverige og
Danmark er valgt fra start; inntil fem sammenligningsland vises samtidig.
Elbilandelen er beregnet av oss (elektriske / alle personbiler).

| Indikator | Datasett | Utvalg |
|---|---|---|
| Arbeidsledighet | [`une_rt_a`](https://ec.europa.eu/eurostat/databrowser/view/une_rt_a/default/table?lang=en) | `freq: A, age: Y15-74, unit: PC_ACT, sex: T` |
| Andel av befolkningen som leier | [`ilc_lvho02`](https://ec.europa.eu/eurostat/databrowser/view/ilc_lvho02/default/table?lang=en) | `freq: A, rskpovth: TOTAL, hhcomp: TOTAL, tenure: RENT, unit: PC` |
| Andel med høyere utdanning, 25–64 år | [`edat_lfse_03`](https://ec.europa.eu/eurostat/databrowser/view/edat_lfse_03/default/table?lang=en) | `freq: A, sex: T, age: Y25-64, unit: PC, isced11: ED5-8` |
| Forventet levealder ved fødselen | [`demo_mlexpec`](https://ec.europa.eu/eurostat/databrowser/view/demo_mlexpec/default/table?lang=en) | `freq: A, unit: YR, sex: T, age: Y_LT1` |
| Sysselsatte i kultur | [`cult_emp_sex`](https://ec.europa.eu/eurostat/databrowser/view/cult_emp_sex/default/table?lang=en) | `freq: A, sex: T, unit: PC_EMP` |
| Konkurser, indeks (2021 = 100) | [`sts_rb_a`](https://ec.europa.eu/eurostat/databrowser/view/sts_rb_a/default/table?lang=en) | `freq: A, indic_bt: BKRT, nace_r2: B-S_X_O_S94, s_adj: NSA, unit: I21` |
| Eksport i prosent av BNP | [`nama_10_gdp`](https://ec.europa.eu/eurostat/databrowser/view/nama_10_gdp/default/table?lang=en) | `freq: A, unit: PC_GDP, na_item: P6` |
| Forskning og utvikling i prosent av BNP | [`rd_e_gerdtot`](https://ec.europa.eu/eurostat/databrowser/view/rd_e_gerdtot/default/table?lang=en) | `freq: A, sectperf: TOTAL, unit: PC_GDP` |
| Elbilenes andel av personbilene | [`road_eqs_carpda`](https://ec.europa.eu/eurostat/databrowser/view/road_eqs_carpda/default/table?lang=en) | `freq: A, unit: NR, mot_nrg: ELC, leg_form: TOTAL` |
| Merverdiavgift i prosent av BNP | [`gov_10a_taxag`](https://ec.europa.eu/eurostat/databrowser/view/gov_10a_taxag/default/table?lang=en) | `freq: A, unit: PC_GDP, sector: S13_S212, na_item: D211` |
| Sosial beskyttelse i prosent av BNP | [`gov_10a_exp`](https://ec.europa.eu/eurostat/databrowser/view/gov_10a_exp/default/table?lang=en) | `freq: A, unit: PC_GDP, sector: S13, cofog99: GF10, na_item: TE` |
| Kommunesektorens utgifter i prosent av BNP | [`gov_10a_exp`](https://ec.europa.eu/eurostat/databrowser/view/gov_10a_exp/default/table?lang=en) | `freq: A, unit: PC_GDP, sector: S1313, cofog99: TOTAL, na_item: TE` |
| Helsens andel av offentlige utgifter | [`gov_10a_exp`](https://ec.europa.eu/eurostat/databrowser/view/gov_10a_exp/default/table?lang=en) | `freq: A, unit: PC_TOT, sector: S13, cofog99: GF07, na_item: TE` |
| Forsettlige drap per 100 000 innbyggere | [`crim_off_cat`](https://ec.europa.eu/eurostat/databrowser/view/crim_off_cat/default/table?lang=en) | `freq: A, iccs: ICCS0101, unit: P_HTHAB` |
| Fornybar andel av strømforbruket | [`nrg_ind_ren`](https://ec.europa.eu/eurostat/databrowser/view/nrg_ind_ren/default/table?lang=en) | `freq: A, nrg_bal: REN_ELC, unit: PC` |
| Produksjon av naturgass | [`nrg_bal_c`](https://ec.europa.eu/eurostat/databrowser/view/nrg_bal_c/default/table?lang=en) | `freq: A, nrg_bal: PPRD, siec: G3000, unit: GWH` |
| Vernet andel av landarealet | [`env_bio4`](https://ec.europa.eu/eurostat/databrowser/view/env_bio4/default/table?lang=en) | `freq: A, areaprot: TPA, unit: PC` |
| Klimagassutslipp per innbygger | [`sdg_13_10`](https://ec.europa.eu/eurostat/databrowser/view/sdg_13_10/default/table?lang=en) | `freq: A, src_crf: TOTXMEMO, unit: T_HAB` |
| Husholdningsavfall og lignende per innbygger | [`env_wasmun`](https://ec.europa.eu/eurostat/databrowser/view/env_wasmun/default/table?lang=en) | `freq: A, wst_oper: GEN, unit: KG_HAB` |
| Prisvekst, harmonisert indeks (HICP) | [`prc_hicp_ainr`](https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_ainr/default/table?lang=en) | `freq: A, unit: RCH_A_AVG, coicop18: TOTAL` |

## Andeler, faste priser og nye indikatorer (DEC-028)

| Indikator | Kilde og tabell | Beregning |
|---|---|---|
| Eksport, FoU, merverdiavgift, sosial beskyttelse og kommunesektorens utgifter | SSB, tabellene over, delt på 09189 (BNP, løpende priser) | 100 × beløp / BNP |
| Boligpriser justert for prisvekst | SSB 07230 og 14701 | prisindeks / KPI, 2015 = 100 |
| Medianinntekt etter skatt | SSB 09903 og 14701 | faste 2025-kroner |
| Sysselsatte 20–64 år | SSB 05111 | ingen |
| Realvekst i BNP Fastlands-Norge | SSB 09189 | ingen |
| Bokostnader og trangboddhet | Eurostat ilc_lvho07a og ilc_lvho05a | ingen |
| Sysselsetting, unge utenfor, ulikhet | Eurostat lfsi_emp_a, edat_lfse_20 og ilc_di12 | ingen |
| Vekst, produktivitet, forbruk | Eurostat nama_10_gdp, nama_10_lp_ulc og nama_10_pc | ingen |

De beregnede SSB-seriene har lenke til tallene for telleren. Nevneren står under
«Utvalg» på siden og i Excel-filen. Nettverkstestene holder BNP-andelene opp mot
Eurostats egne.

## Mangler

- **Demokrati og deltakelse:** Eurostat har ikke valgdeltakelse.
- **Kultur og fritid:** Eurostat har ikke sammenlignbare kinotall; sammenligningen
  viser sysselsatte i kultur.

## Redaksjonelle figurer (DEC-029)

- Bolig, SSB 14068: HusholdType 00,01,02,03,04,05,06,07,08a,09a,10a,11,
  ContentsCode Leier,Selveier,Andelseier og alle år. Andeler innen hver
  husholdningstype, prosent. Totalen legges først; hundre hus er avrundet til
  nærmeste hele, mens tallet viser kildens presisjon. Innsamling januar–mai.
  Eurostat ilc_lvho02 gjelder personer og vises separat.
- Befolkning, SSB 05803: kalenderår t = folketall 1. januar t+1 minus
  folketall 1. januar t. Ingen endring beregnes over manglende år.
  Eurostat-veksten har fortsatt egen prosentvisning med referanseår ved 1. januar.
- Befolkning, SSB 10516: InnvandrKat Ialt; ContentsCode Fodte,Dode,Innflyttinger,
  Utflyttinger,Folketilvekst; alle år. Nettoinnflytting = innflyttinger minus
  utflyttinger; fødselsoverskudd = fødte minus døde. Restdifferanse = endringen
  fra 05803 minus disse to bidragene. Hvis SSB 10516 har en annen folketilvekst
  enn 05803, vises begge med forklaring. Manglende komponenter utelater
  regnestykket. Kontrollert mot faktiske API-svar 2. januar 2027.
- De to flerdimensjonale uttrekkene og kildelenkene bygges i
  src/adapters/ssbEditorial.ts. Grunnseriene er uendret.
